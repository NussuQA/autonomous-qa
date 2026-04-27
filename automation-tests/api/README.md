# Playwright API Test Suite — Dynamic Onboarding Service

Automated API tests for the Dynamic Onboarding Service, built with [Playwright](https://playwright.dev/docs/test-api-testing), TypeScript, Zod schema validation, MSW mocks, and Pact consumer-driven contract testing.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Architecture & Best Practices](#architecture--best-practices)
  - [1. Service Object Model (SOM)](#1-service-object-model-som)
  - [2. Schema-First Validation](#2-schema-first-validation)
  - [3. Hybrid Authentication](#3-hybrid-authentication)
  - [4. Contract Testing](#4-contract-testing)
  - [5. External API Mocking](#5-external-api-mocking)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Running Tests](#running-tests)
- [Writing New Tests](#writing-new-tests)
  - [Adding a New Service](#adding-a-new-service)
  - [Adding a New Schema](#adding-a-new-schema)
  - [Adding a Mock Handler](#adding-a-mock-handler)
  - [Adding a Pact Contract](#adding-a-pact-contract)

---

## Project Structure

```
automation-tests/api/
│
├── config/
│   ├── api.config.ts           # Environment-aware base URLs and auth file paths
│   └── environments.ts         # Typed env var helpers (requireEnv / optionalEnv)
│
├── contracts/
│   ├── schemas/                # Zod schemas — the source of truth for response shapes
│   │   ├── common.schema.ts    # PaginatedResponseSchema, ApiErrorSchema
│   │   ├── auth.schema.ts      # LoginResponseSchema, UserSchema
│   │   ├── partner.schema.ts   # PartnerSchema, ProgramSchema + paginated wrappers
│   │   └── application.schema.ts
│   │
│   └── pact/                   # Consumer-driven contract tests (Pact V3)
│       ├── consumer.ts         # PactV3 provider instances
│       └── auth.pact.spec.ts   # Auth API contract: valid login, 401, 403 cases
│
├── fixtures/
│   ├── api.fixture.ts          # Custom Playwright fixtures (auth contexts + services)
│   ├── factories/
│   │   ├── partner.factory.ts  # Random test-data builders for Partner / Program
│   │   └── application.factory.ts
│   └── storage/
│       └── .gitignore          # Excludes cms-auth.json from git (written by global.setup)
│
├── mocks/
│   ├── server.ts               # MSW Node server — start/stop in test hooks
│   └── handlers/
│       ├── twilio.handler.ts   # Intercepts Twilio SMS calls
│       ├── aex.handler.ts      # Intercepts AEX underwriting calls
│       └── docusign.handler.ts # Intercepts Docusign envelope calls
│
├── services/                   # Service Object Model — one file per domain
│   ├── BaseService.ts          # Shared HTTP client with Zod parsing + raw variants
│   ├── AuthService.ts
│   ├── PartnerService.ts
│   ├── ProgramService.ts
│   ├── ApplicationService.ts
│   ├── WebhookService.ts
│   └── index.ts
│
├── tests/
│   ├── auth/
│   │   └── authentication.spec.ts
│   ├── partners/
│   │   └── partner-management.spec.ts
│   ├── applications/
│   │   ├── application-crud.spec.ts
│   │   └── application-workflow.spec.ts
│   └── webhooks/
│       └── aex-webhook.spec.ts
│
├── types/
│   └── api.types.ts            # All TypeScript request/response types + ApiErrorCode union
│
├── global.setup.ts             # One-time CMS login; persists token to fixtures/storage/
├── playwright.config.ts        # API-specific Playwright config (3 projects)
└── tsconfig.json
```

---

## Architecture & Best Practices

### 1. Service Object Model (SOM)

Each API domain is encapsulated in its own **Service class** under `services/`. Tests never call `request.get(...)` directly — they call a typed service method instead.

```
BaseService          (shared HTTP + schema parsing)
  └── AuthService          POST /auth/login, SSO, logout
  └── PartnerService       CRUD /partners
  └── ProgramService       CRUD /partners/:id/programs + activate/deactivate
  └── ApplicationService   CRUD + all workflow events (reject/accept/reopen/…)
  └── WebhookService       Inbound AEX and Docusign webhook endpoints
```

**`BaseService`** provides two tiers of methods:

| Tier | Method | Purpose |
|---|---|---|
| Typed | `get / post / patch / delete` | Happy-path calls — parse response, validate schema, return typed value |
| Raw | `rawGet / rawPost / rawPatch / rawDelete` | Return `APIResponse` directly for negative tests that need to assert on status codes and error bodies |

Each domain service exposes its own named raw methods (e.g. `createPartnerRaw`, `rejectApplicationRaw`) so the intent is explicit at the call site.

```typescript
// Happy path — schema validated, typed return
const partner = await partnerService.createPartner(payload);
expect(partner.status).toBe("active");

// Negative path — assert on HTTP status + error code
const response = await partnerService.createPartnerRaw({ name: "" });
expect(response.status()).toBe(400);
expect((await response.json()).code).toBe("INVALID_REQUEST_PARAMETERS");
```

---

### 2. Schema-First Validation

Every API response is validated against a **Zod schema** the moment it is received. Schema definitions live in `contracts/schemas/` and are the single source of truth for response shapes.

```typescript
// contracts/schemas/partner.schema.ts
export const PartnerSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  status: z.enum(["active", "inactive"]),
  created_at: z.string().datetime(),
  // ...
});
```

`BaseService.parseResponse()` runs `schema.safeParse(body)` on every successful response. If the real API returns a shape that no longer matches the schema (e.g. a field is renamed or a type changes), the test throws `SchemaValidationError` immediately — before any assertion in the test body runs.

**Benefits:**
- Catches contract drift between the API and test assumptions automatically
- No need to assert every field manually — the schema is the assertion
- Zod infers TypeScript types from schemas, so `Partner` type is always in sync with the schema

---

### 3. Hybrid Authentication

The test suite supports all four authentication methods defined in the test matrix:

| Method | Fixture / Context | Use case |
|---|---|---|
| JWT Bearer token | `cmsRequest` | CMS operator endpoints |
| X-API-Key header | `publicRequest` | Partner / public API endpoints |
| No auth | `unauthRequest` | Testing 401/403 error paths |
| Bearer session token | Create manually with `playwright.request.newContext` | Merchant form endpoints |

**How token reuse works:**

1. `global.setup.ts` runs **once** before any test file — it calls `POST /auth/login` and writes the token to `fixtures/storage/cms-auth.json`.
2. The `cmsRequest` fixture reads the saved token and injects it as an `Authorization: Bearer ...` header on every request.
3. Tests never re-authenticate unless the token has expired, keeping the suite fast.

```typescript
// fixtures/api.fixture.ts — the fixture handles auth transparently
export const test = base.extend<ApiFixtures>({
  cmsRequest: async ({ playwright }, use) => {
    const { token } = JSON.parse(fs.readFileSync(CMS_AUTH_FILE, "utf-8"));
    const ctx = await playwright.request.newContext({
      baseURL: apiConfig.baseUrl,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    await use(ctx);
    await ctx.dispose();
  },
});
```

Tests declare only the fixtures they need:

```typescript
test("creates a partner", async ({ partnerService }) => { ... });
test("rejects unauthenticated request", async ({ unauthRequest }) => { ... });
test("public API accepts API key", async ({ publicRequest }) => { ... });
```

---

### 4. Contract Testing

Consumer-driven contract tests live in `contracts/pact/` and use **Pact V3**. They run against a Pact mock provider — not the real API — and generate pact files that the provider team uses to verify their implementation.

**Flow:**

```
Consumer test runs             →  Pact mock server intercepts calls
                               →  Interaction assertions pass
                               →  Pact file written to pacts/
Provider team runs verifier    →  Pact file replayed against real API
                               →  Fails if provider response no longer matches
```

**Why this matters:** If the API team renames `expires_at` to `expiry`, the contract test catches it before the change reaches staging — not after a deployment breaks the front-end.

```typescript
// contracts/pact/auth.pact.spec.ts
await authProvider.addInteraction({
  uponReceiving: "a valid login request",
  willRespondWith: {
    status: 200,
    body: {
      token: MatchersV3.string("jwt.token"),
      expires_at: MatchersV3.iso8601DateTime("2024-12-31T00:00:00Z"),
      user: { membership_status: MatchersV3.regex("^(active|pending|revoked)$", "active") },
    },
  },
});
```

---

### 5. External API Mocking

All outbound calls to third-party services are intercepted by a **MSW (Mock Service Worker) Node server** configured in `mocks/server.ts`. This keeps tests:

- **Deterministic** — no flaky network, no rate limits
- **Free** — no Twilio SMS charges, no Docusign envelopes sent, no AEX underwriting costs
- **Complete** — all three AEX decision outcomes (Approve/Decline/Cancel) can be tested independently

Each handler file owns one external service. Tests that need a failure path override a specific handler for that test only:

```typescript
test.beforeAll(() => mockServer.listen({ onUnhandledRequest: "warn" }));
test.afterEach(() => mockServer.resetHandlers()); // undo per-test overrides
test.afterAll(() => mockServer.close());

test("handles AEX service down", async ({ webhookService }) => {
  mockServer.use(
    http.post(`${apiConfig.aexApiUrl}/v1/applications`, () =>
      HttpResponse.json({ error: "Service Unavailable" }, { status: 503 })
    )
  );
  // ... assert THIRD_PARTY_UNAVAILABLE error code
});
```

---

## Getting Started

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | 18 or later |
| npm | 9 or later |

### Installation

```bash
# From the repository root
npm install

# Install Playwright browser binaries (only Chromium needed for API tests)
npx playwright install --with-deps chromium
```

### Environment Setup

Copy the example env file and fill in the values for your target environment:

```bash
cp automation-tests/api/.env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `TEST_ENV` | `local` | `local` or `staging` |
| `API_BASE_URL` | `http://localhost:4000` | Dynamic Onboarding Service base URL |
| `PUBLIC_API_URL` | `http://localhost:4000/api/v1` | Partner public API base URL |
| `CMS_EMAIL` | `admin@example.com` | CMS operator email for global setup login |
| `CMS_PASSWORD` | `password` | CMS operator password |
| `ORG_ID` | `org-001` | Organisation ID used in seeding |
| `PARTNER_API_KEY` | `test-api-key` | API key for public API tests |
| `AEX_WEBHOOK_USERNAME` | `aex-user` | Basic auth username for AEX webhook |
| `AEX_WEBHOOK_PASSWORD` | `aex-pass` | Basic auth password for AEX webhook |
| `DOCUSIGN_HMAC_KEY` | `docusign-hmac-key` | HMAC key for Docusign webhook signature |
| `TEST_PROGRAM_ID` | _(required for app tests)_ | ID of a pre-seeded active onboarding program |

> **Note:** `fixtures/storage/cms-auth.json` is written at test runtime and is excluded from git by `fixtures/storage/.gitignore`. Never commit this file.

### Running Tests

```bash
# Run the full API suite (global setup + all API tests)
npm run test:api

# Run only the API tests (skip contract tests)
npm run test:api:only

# Run only contract (Pact) tests
npm run test:api:contracts

# Run a specific spec file
npx playwright test --config=automation-tests/api/playwright.config.ts tests/auth

# Run in headed mode (useful for debugging — though API tests have no UI)
npx playwright test --config=automation-tests/api/playwright.config.ts --headed

# Show the HTML report after a run
npx playwright show-report playwright-report/api
```

**Running against staging:**

```bash
TEST_ENV=staging \
API_BASE_URL=https://staging.onboarding.example.com \
CMS_EMAIL=your-email@example.com \
CMS_PASSWORD=your-password \
npm run test:api
```

---

## Writing New Tests

### Adding a New Service

1. Create `services/MyDomainService.ts` extending `BaseService`:

```typescript
import { APIRequestContext } from "@playwright/test";
import { BaseService } from "./BaseService";
import { MyResponseSchema } from "../contracts/schemas/my-domain.schema";
import type { MyRequest } from "../types/api.types";

export class MyDomainService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, `${baseUrl}/my-domain`);
  }

  async getItem(id: string) {
    return this.get(`/${id}`, undefined, MyResponseSchema);
  }

  async createItemRaw(data: unknown) {
    return this.rawPost("", data); // For negative tests
  }
}
```

2. Export it from `services/index.ts`.
3. Add it as a fixture in `fixtures/api.fixture.ts`.

---

### Adding a New Schema

Add to the appropriate file in `contracts/schemas/` or create a new one:

```typescript
// contracts/schemas/my-domain.schema.ts
import { z } from "zod";
import { PaginatedResponseSchema } from "./common.schema";

export const MyItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  created_at: z.string().datetime(),
});

export const PaginatedMyItemsSchema = PaginatedResponseSchema(MyItemSchema);

export type MyItem = z.infer<typeof MyItemSchema>;
```

Pass the schema as the last argument to any `BaseService` method to enable automatic validation:

```typescript
return this.get(`/${id}`, undefined, MyItemSchema);
```

---

### Adding a Mock Handler

Add a new handler file under `mocks/handlers/` and register it in `mocks/server.ts`:

```typescript
// mocks/handlers/core.handler.ts
import { http, HttpResponse } from "msw";
import { apiConfig } from "../../config/api.config";

export const coreHandlers = [
  http.post(`${apiConfig.coreApiUrl}/v1/accounts`, () =>
    HttpResponse.json({ account_uid: "acc-mock-001" }, { status: 201 })
  ),
];
```

```typescript
// mocks/server.ts
import { coreHandlers } from "./handlers/core.handler";

export const mockServer = setupServer(
  ...twilioHandlers,
  ...aexHandlers,
  ...docusignHandlers,
  ...coreHandlers,  // add here
);
```

---

### Adding a Pact Contract

1. Add a new `PactV3` instance to `contracts/pact/consumer.ts` if testing a new provider boundary.
2. Create a new spec file `contracts/pact/my-domain.pact.spec.ts`:

```typescript
import { test, expect, request } from "@playwright/test";
import { MatchersV3 } from "@pact-foundation/pact";
import { myDomainProvider } from "./consumer";
import { MyDomainService } from "../../services";

test.describe("MyDomain API — Consumer Contract", () => {
  test("GET /my-domain/:id returns expected shape", async () => {
    await myDomainProvider.addInteraction({
      states: [{ description: "an item exists with the given ID" }],
      uponReceiving: "a request to retrieve an item by ID",
      withRequest: { method: "GET", path: "/my-domain/some-id" },
      willRespondWith: {
        status: 200,
        body: {
          id: MatchersV3.uuid("some-id"),
          name: MatchersV3.string("Item Name"),
        },
      },
    });

    await myDomainProvider.executeTest(async (mockServer) => {
      const ctx = await request.newContext({ baseURL: mockServer.url });
      const service = new MyDomainService(ctx, mockServer.url);
      const item = await service.getItem("some-id");
      expect(item.name).toBeTruthy();
      await ctx.dispose();
    });
  });
});
```

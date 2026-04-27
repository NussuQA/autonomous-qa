# Playwright Web UI Test Suite — Payment Links+ Dashboard

Automated browser tests for the **Payment Links+ Dashboard** (Next.js merchant-facing app), built with [Playwright](https://playwright.dev), TypeScript, and a full Page Object Model.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Architecture & Best Practices](#architecture--best-practices)
  - [1. Built-in Locators](#1-built-in-locators)
  - [2. Advanced Page Object Model with Fixtures](#2-advanced-page-object-model-with-fixtures)
  - [3. Auto-Wait Logic](#3-auto-wait-logic)
  - [4. UI + API Shortcuts](#4-ui--api-shortcuts)
  - [5. Smart Configuration & CI Optimization](#5-smart-configuration--ci-optimization)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Running Tests](#running-tests)
- [Writing New Tests](#writing-new-tests)
  - [Adding a New Page Object](#adding-a-new-page-object)
  - [Adding a New Test Spec](#adding-a-new-test-spec)
  - [Using the API Helper](#using-the-api-helper)
  - [Testing a Specific Role](#testing-a-specific-role)
  - [Handling PSP Feature Flags](#handling-psp-feature-flags)

---

## Project Structure

```
automation-tests/web/
│
├── playwright.config.ts          # Multi-project config (setup, chromium, firefox, mobile, rbac)
├── tsconfig.json                 # TypeScript config scoped to this folder
├── global.setup.ts               # One-time auth: logs in as each role, saves storageState
├── global.teardown.ts            # Removes storageState files after the suite finishes
│
├── config/
│   ├── environments.ts           # requireEnv / optionalEnv helpers + typed env object
│   └── web.config.ts             # Base URLs, route paths, storage file paths, timeouts
│
├── pages/                        # Page Object Model — one class per screen / component
│   ├── BasePage.ts               # Shared locators (nav, toasts, dialogs, pagination)
│   ├── LoginPage.ts              # Keycloak / NextAuth login flow
│   ├── OverviewPage.ts           # Payment link list (search, filter, pagination)
│   ├── CreateLinkModal.ts        # Create payment link modal
│   ├── BulkCreateModal.ts        # Bulk CSV creation modal
│   ├── PaymentLinkDetailPage.ts  # Link detail (copy URL, QR, disable, charges)
│   ├── PaymentLinkEditPage.ts    # Edit link name, notes, expiry, custom fields
│   ├── OnboardingPage.ts         # Merchant onboarding v2 (3-step form)
│   ├── settings/
│   │   ├── BrandingPage.ts       # Settings › Branding (colors, logo, language)
│   │   ├── ApiKeysPage.ts        # Settings › API Keys (generate, roll, copy)
│   │   ├── TeamsPage.ts          # Settings › Teams list (search, create)
│   │   └── TeamDetailPage.ts     # Settings › Team detail (members, roles, bulk actions)
│   └── index.ts                  # Barrel export — import all pages from here
│
├── helpers/
│   └── api.helper.ts             # API shortcuts: create/delete links, templates, teams
│
├── fixtures/
│   ├── web.fixture.ts            # Extended test with all page objects + apiHelper
│   ├── factories/
│   │   ├── payment-link.factory.ts   # Random payment link payload builders
│   │   └── team.factory.ts           # Random team / member payload builders
│   └── storage/
│       └── .gitignore            # Excludes *.json (auth state files) from git
│
└── tests/
    ├── auth/
    │   └── authentication.spec.ts        # Login, session, redirect, forgot password
    ├── overview/
    │   └── payment-link-list.spec.ts     # Pagination, search, filter, empty state
    ├── payment-links/
    │   ├── create-link.spec.ts           # Modal, validation, PSP-specific rules
    │   ├── link-detail.spec.ts           # Copy URL, QR, sections, disable
    │   └── edit-link.spec.ts             # Edit fields, blocked states (paid/expired)
    ├── charges/
    │   └── charge-management.spec.ts     # Charge list, filter, search, refund (RBAC)
    ├── templates/
    │   └── template-management.spec.ts   # Create, validate, delete templates
    ├── settings/
    │   ├── branding.spec.ts              # Color pickers, language, role restrictions
    │   ├── api-keys.spec.ts              # Generate, roll, copy internal API key
    │   └── teams.spec.ts                 # Create team, list, detail, member management
    └── rbac/
        └── role-based-access.spec.ts     # Per-role storageState: admin/mangr/linkg/tmplc/viewer
```

---

## Architecture & Best Practices

### 1. Built-in Locators

Playwright provides semantic locators that mirror how a real user finds elements — by visible label, role, or placeholder text — not by fragile CSS selectors or XPath.

**Prefer these in every Page Object:**

| Locator | When to use |
|---|---|
| `getByRole('button', { name: '...' })` | Buttons, links, checkboxes, tabs |
| `getByLabel('...')` | Form fields bound to a `<label>` |
| `getByPlaceholder('...')` | Inputs with placeholder text only |
| `getByText('...')` | Static text, headings, descriptions |
| `getByTestId('...')` | Elements with `data-testid` (use sparingly) |
| `.filter({ hasText: '...' })` | Narrow a broad locator to a specific item |

**What to avoid:**

```typescript
// ❌ Brittle — breaks when class names change
page.locator('.payment-link-row:nth-child(2)');
page.locator('#btn-create-link');
page.locator('//div[@class="modal"]/button[1]');

// ✅ Resilient — survives DOM restructures
page.getByRole('button', { name: /create.*link/i });
page.getByRole('row').filter({ hasText: 'Black Friday' });
page.getByLabel('Link Name');
```

**Scoping to a container** prevents accidental matches on hidden elements behind a modal:

```typescript
// Scoped to the dialog — won't match elements behind it
get modal(): Locator {
  return this.page.getByRole('dialog', { name: /create.*link/i });
}

get linkNameInput(): Locator {
  return this.modal.getByLabel(/link name/i); // scoped inside modal
}
```

---

### 2. Advanced Page Object Model with Fixtures

Each screen or reusable component has its own class under `pages/`. Tests never instantiate pages directly — Playwright fixtures handle that.

**Page Object anatomy:**

```typescript
// pages/OverviewPage.ts
export class OverviewPage extends BasePage {
  constructor(page: Page) { super(page); }

  // Locators are GETTERS (Locator, not ElementHandle)
  // — Playwright resolves them lazily on each interaction
  get createLinkButton(): Locator {
    return this.page.getByRole('button', { name: /create.*link/i });
  }

  // Navigation returns a typed page object for chaining
  async clickLinkRow(name: string): Promise<PaymentLinkDetailPage> {
    await this.page.getByRole('row').filter({ hasText: name }).click();
    await expect(this.page).toHaveURL(/\/links\//);
    return new PaymentLinkDetailPage(this.page);
  }
}
```

**Fixture injection** — tests declare only what they need:

```typescript
// fixtures/web.fixture.ts
export const test = base.extend<WebFixtures>({
  overviewPage: async ({ page }, use) => {
    const p = new OverviewPage(page);
    await p.goto();      // navigate before handing to the test
    await use(p);        // test runs here
  },                     // context disposed automatically after
  apiHelper: async ({ request }, use) => {
    await use(new ApiHelper(request)); // shares Playwright's request context
  },
});
```

**Tests stay clean** — no setup boilerplate, no manual `new`:

```typescript
// tests/overview/payment-link-list.spec.ts
import { test, expect } from '../../fixtures/web.fixture';

test('search filters the list', async ({ overviewPage }) => {
  await overviewPage.searchByName('Black Friday');
  await overviewPage.expectLinkVisible('Black Friday');
});
```

---

### 3. Auto-Wait Logic

Playwright auto-waits on every **action** (`click`, `fill`, `check`) and every **assertion** (`expect(locator).toBeVisible()`). Explicit waits are almost never needed.

**Rules:**

| Instead of… | Use… |
|---|---|
| `await page.waitForTimeout(2000)` | `await expect(locator).toBeVisible()` |
| `await page.waitForSelector('.spinner', { state: 'hidden' })` | `await expect(spinner).toBeHidden()` |
| Polling in a loop | `await expect(locator).toHaveText('Done')` (retries automatically) |
| `await page.waitForLoadState('networkidle')` in every test | Wrap in `waitForPageLoad()` only after navigations |

**Waiting for an API response** triggered by a UI action:

```typescript
// Don't: wait for a fixed timeout hoping the debounce fires
await overviewPage.searchInput.fill('sale');
await page.waitForTimeout(1500); // ❌

// Do: race the network response and the action together
await Promise.all([
  this.waitForApiResponse(/\/api\/payment-links/),
  this.searchInput.fill('sale'),                    // ✅
]);
```

**`waitForApiResponse`** is defined in `BasePage` and wraps `page.waitForResponse()`:

```typescript
async waitForApiResponse(urlPattern: string | RegExp): Promise<void> {
  await this.page.waitForResponse(urlPattern);
}
```

**Combining locators with `.or()`** avoids brittle conditional logic:

```typescript
// Assert the form OR the blocked banner is visible — whichever appears first
await expect(this.saveButton.or(this.editBlockedBanner)).toBeVisible();
```

---

### 4. UI + API Shortcuts

A test should only drive the feature it is testing. Everything else (setup data, teardown) should go through the API — it is 10–50× faster than UI flows.

**The three patterns:**

#### a) Skip the login UI with `storageState`

`global.setup.ts` logs in once per role before any tests run and saves the browser cookies + localStorage to a JSON file. Every subsequent test starts already authenticated.

```
Without storageState: 50 tests × 2-second login = 100 extra seconds
With storageState:    50 tests × 0-second login =   0 extra seconds
```

```typescript
// global.setup.ts — runs ONCE
await loginPage.loginAndWaitForOverview(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
await context.storageState({ path: webConfig.adminStorageState });

// playwright.config.ts — applied to every test in the project
{
  name: 'web-chromium',
  use: { storageState: webConfig.adminStorageState },
}
```

#### b) Create test data via API (`ApiHelper`)

```typescript
test.describe('Edit Payment Link', () => {
  let linkId: string;

  // Fast: API call, not a 5-step UI form
  test.beforeAll(async ({ apiHelper }) => {
    const { id } = await apiHelper.createPaymentLink({
      name: 'Edit Me',
      templateId: TEMPLATE_ID,
    });
    linkId = id;
  });

  // Test only the edit interaction — not the creation
  test('updates link name', async ({ linkEditPage, linkDetailPage }) => {
    await linkEditPage.goto(linkId);
    await linkEditPage.updateLinkName('Updated Name');
    await linkEditPage.save();
  });

  // Clean up via API — no UI teardown needed
  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deletePaymentLink(linkId).catch(() => {});
  });
});
```

#### c) Batch cleanup with `apiHelper.cleanup()`

```typescript
test.afterAll(async ({ apiHelper }) => {
  await apiHelper.cleanup([
    { type: 'payment-link', id: link1Id },
    { type: 'payment-link', id: link2Id },
    { type: 'template',     id: templateId },
  ]);
});
```

---

### 5. Smart Configuration & CI Optimization

`playwright.config.ts` is tuned so that the suite is fast locally and reliable on CI.

**Project dependency graph:**

```
web-setup (global.setup.ts)
  ├── web-chromium   ← primary; always runs
  ├── web-firefox    ← cross-browser; CI only
  ├── web-mobile     ← responsive layout
  └── web-manager    ← RBAC tests under manager storageState
```

**Key settings:**

| Setting | Local | CI |
|---|---|---|
| `retries` | 0 | 2 |
| `workers` | uncapped | 4 |
| `trace` | off | on-first-retry |
| `screenshot` | on-failure | on-failure |
| `video` | off | on-first-retry |
| `forbidOnly` | false | true |

**Horizontal sharding** for large CI pipelines:

```bash
# CI job 1 of 4
TEST_SHARD="1/4" npm run test:web

# CI job 2 of 4
TEST_SHARD="2/4" npm run test:web
```

**Tag-based filtering** — mark tests with `@smoke` to build a fast gate:

```typescript
test('creates a link @smoke', async ({ overviewPage }) => { ... });
```

```bash
npm run test:web:smoke   # runs only @smoke tagged tests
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
# From the repository root — installs all devDependencies
npm install

# Install Playwright browser binaries
npx playwright install --with-deps chromium firefox webkit
```

### Environment Setup

Copy the example env file and fill in the values:

```bash
cp automation-tests/web/.env.example automation-tests/web/.env
```

| Variable | Default | Description |
|---|---|---|
| `TEST_ENV` | `local` | `local` or `staging` |
| `BASE_URL` | `http://localhost:3000` | Dashboard application URL |
| `API_BASE_URL` | `http://localhost:3000/api` | API base URL for `ApiHelper` |
| `API_BEARER_TOKEN` | _(empty)_ | Service account token for `ApiHelper` |
| `ADMIN_EMAIL` | `admin@example.com` | Company admin credentials |
| `ADMIN_PASSWORD` | `Admin@12345` | |
| `MANAGER_EMAIL` | `manager@example.com` | Store manager (mangr) |
| `MANAGER_PASSWORD` | `Manager@12345` | |
| `LINK_GENERATOR_EMAIL` | `linkg@example.com` | Link generator (linkg) |
| `LINK_GENERATOR_PASSWORD` | `Linkg@12345` | |
| `TEMPLATE_CREATOR_EMAIL` | `tmplc@example.com` | Template creator (tmplc) |
| `TEMPLATE_CREATOR_PASSWORD` | `Tmplc@12345` | |
| `VIEWER_EMAIL` | `viewer@example.com` | Read-only viewer (user) |
| `VIEWER_PASSWORD` | `Viewer@12345` | |
| `TEST_TEMPLATE_ID` | `template-001` | ID of a pre-seeded active template for link creation |
| `PSP` | `default` | PSP variant: `kgp` \| `ktc` \| `icbc` \| `jp` \| `default` |

> **Note:** `fixtures/storage/*.json` are written at runtime and excluded from git by `fixtures/storage/.gitignore`. Never commit them.

### Running Tests

```bash
# Full suite (all projects: chromium + firefox + mobile)
npm run test:web

# Smoke tests only (fast gate — @smoke tagged tests)
npm run test:web:smoke

# Single browser
npm run test:web:chrome
npm run test:web:firefox
npm run test:web:mobile

# RBAC tests under manager storageState
npm run test:web:rbac

# Auth-specific tests (start unauthenticated)
npm run test:web:auth

# Open the HTML report after a run
npm run test:web:report
```

**Run a specific spec file:**

```bash
npx playwright test \
  --config=automation-tests/web/playwright.config.ts \
  tests/payment-links/create-link.spec.ts
```

**Run a specific test by title:**

```bash
npx playwright test \
  --config=automation-tests/web/playwright.config.ts \
  --grep "creates a basic link"
```

**Debug a test with Playwright Inspector:**

```bash
npx playwright test \
  --config=automation-tests/web/playwright.config.ts \
  --debug \
  tests/payment-links/create-link.spec.ts
```

**Run against staging:**

```bash
TEST_ENV=staging \
BASE_URL=https://staging.linkplus.example.com \
API_BASE_URL=https://staging.linkplus.example.com/api \
ADMIN_EMAIL=your-email@example.com \
ADMIN_PASSWORD=your-password \
npm run test:web
```

---

## Writing New Tests

### Adding a New Page Object

1. Create `pages/MyNewPage.ts` extending `BasePage`:

```typescript
import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { webConfig } from '../config/web.config';

export class MyNewPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ── Locators ──────────────────────────────────────────────────────────────
  // Use getters (Locator, not ElementHandle) so Playwright resolves them
  // lazily on every interaction — no stale element errors.

  get heading(): Locator {
    return this.page.getByRole('heading', { name: /my feature/i });
  }

  get saveButton(): Locator {
    return this.page.getByRole('button', { name: /save/i });
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto('/my-feature');
    await expect(this.heading).toBeVisible(); // auto-wait: confirm page loaded
  }

  async save(): Promise<void> {
    await this.saveButton.click();
    await this.expectSuccessToast(); // inherited from BasePage
  }
}
```

2. Export it from `pages/index.ts`:

```typescript
export { MyNewPage } from './MyNewPage';
```

3. Add it as a fixture in `fixtures/web.fixture.ts`:

```typescript
type WebFixtures = {
  // ... existing fixtures
  myNewPage: MyNewPage;
};

export const test = base.extend<WebFixtures>({
  // ... existing fixtures
  myNewPage: async ({ page }, use) => {
    const p = new MyNewPage(page);
    await p.goto();
    await use(p);
  },
});
```

---

### Adding a New Test Spec

Create `tests/my-feature/my-feature.spec.ts`:

```typescript
import { test, expect } from '../../fixtures/web.fixture';
import { createPaymentLinkPayload } from '../../fixtures/factories/payment-link.factory';

const TEMPLATE_ID = process.env.TEST_TEMPLATE_ID ?? 'template-001';

test.describe('My Feature @smoke', () => {
  // Best Practice #4 — seed data via API, not UI
  let linkId: string;

  test.beforeAll(async ({ apiHelper }) => {
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: 'Feature Test Link' })
    );
    linkId = id;
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deletePaymentLink(linkId).catch(() => {});
  });

  test('my new scenario', async ({ myNewPage }) => {
    // Best Practice #3 — use semantic assertions, no waitForTimeout
    await expect(myNewPage.heading).toBeVisible();
    await myNewPage.save();
  });
});
```

---

### Using the API Helper

`ApiHelper` methods are available as the `apiHelper` fixture. Call them in `beforeAll` / `afterAll` hooks:

```typescript
// Create a payment link
const { id, url } = await apiHelper.createPaymentLink({
  name: 'My Link',
  templateId: 'template-001',
  amount: 5000,
  currency: 'THB',
  usage: 'multiple',
});

// Create a template
const { id: templateId } = await apiHelper.createTemplate({
  name: 'My Template',
  paymentMethods: ['card'],
});

// Create a team
const { id: teamId } = await apiHelper.createTeam({ name: 'My Team' });

// Delete multiple resources in parallel (safe in afterAll — ignores 404s)
await apiHelper.cleanup([
  { type: 'payment-link', id },
  { type: 'template', id: templateId },
  { type: 'team', id: teamId },
]);
```

To add a new API method, extend `ApiHelper` in `helpers/api.helper.ts`:

```typescript
async createCharge(options: { linkId: string; amount: number }): Promise<{ id: string }> {
  const response = await this.request.post(`${this.baseUrl}/charges`, {
    headers: this.headers,
    data: { link_id: options.linkId, amount: options.amount },
  });
  if (!response.ok()) throw new Error(`createCharge failed: ${response.status()}`);
  return response.json();
}
```

---

### Testing a Specific Role

Every role has a pre-saved `storageState` file. Use `test.use()` to override the project default for a specific describe block:

```typescript
import { test, expect } from '@playwright/test';
import { webConfig } from '../../config/web.config';

test.describe('Viewer role restrictions', () => {
  // Override storageState for this block only
  test.use({ storageState: webConfig.viewerStorageState });

  test('viewer cannot see Create Link button', async ({ page }) => {
    await page.goto('/overview');
    await expect(page.getByRole('button', { name: /create.*link/i })).toBeHidden();
  });
});
```

Available `storageState` paths (from `webConfig`):

| Path | Role | Permissions |
|---|---|---|
| `adminStorageState` | Company admin | Full access |
| `managerStorageState` | Store manager (mangr) | Most features, no team creation |
| `linkGeneratorStorageState` | Link generator (linkg) | Create own links only |
| `templateCreatorStorageState` | Template creator (tmplc) | Manage templates only |
| `viewerStorageState` | Viewer (user) | Read-only |

> **Auth-specific tests** that test the login page itself must clear the storageState so they start unauthenticated:
>
> ```typescript
> test.use({ storageState: { cookies: [], origins: [] } });
> ```

---

### Handling PSP Feature Flags

The dashboard behaves differently per PSP subdomain. Use `test.skip()` with a condition so PSP-specific tests are self-documenting and non-blocking on unrelated environments:

```typescript
test('kgp PSP: expiry date is required', async ({ createLinkModal }) => {
  test.skip(process.env.PSP !== 'kgp', 'Only relevant for kgp PSP');
  // ... test body
});

test('NPA template hidden for icbc', async ({ page }) => {
  test.skip(
    !['icbc', 'ktc', 'kgp'].includes(process.env.PSP ?? ''),
    'NPA is only hidden for icbc/ktc/kgp PSPs'
  );
  // ... test body
});
```

Set the `PSP` env variable when running against a PSP-specific environment:

```bash
PSP=kgp BASE_URL=https://kgp.example.com npm run test:web:smoke
```

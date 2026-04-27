import { setupServer } from "msw/node";
import { twilioHandlers } from "./handlers/twilio.handler";
import { aexHandlers } from "./handlers/aex.handler";
import { docusignHandlers } from "./handlers/docusign.handler";

/**
 * MSW Node server — intercepts HTTP calls from the system under test to
 * external third-party APIs, keeping tests deterministic and free of charge.
 *
 * Usage in a spec file:
 *
 *   import { mockServer } from "../../mocks/server";
 *
 *   test.beforeAll(() => mockServer.listen({ onUnhandledRequest: "warn" }));
 *   test.afterEach(() => mockServer.resetHandlers()); // undo per-test overrides
 *   test.afterAll(() => mockServer.close());
 *
 * To override a handler for a single test:
 *
 *   import { http, HttpResponse } from "msw";
 *   test("handles AEX unavailable", async () => {
 *     mockServer.use(
 *       http.post(`${apiConfig.aexApiUrl}/v1/applications`, () =>
 *         HttpResponse.json({ error: "Service Unavailable" }, { status: 503 })
 *       )
 *     );
 *     // ... test body
 *   });
 */
export const mockServer = setupServer(
  ...twilioHandlers,
  ...aexHandlers,
  ...docusignHandlers
);

import { defineConfig } from "@playwright/test";

/**
 * Playwright config for API tests only.
 * Run with: npx playwright test --config=automation-tests/api/playwright.config.ts
 *
 * Projects:
 *   api-setup  — global setup: authenticates and persists auth tokens to disk
 *   api        — main API test suite (depends on api-setup)
 *   contracts  — Pact consumer-driven contract tests (standalone, no auth dependency)
 */
export default defineConfig({
  testDir: ".",
  fullyParallel: false, // API tests may share seeded data; default serial per file
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [
    ["html", { outputFolder: "../../playwright-report/api" }],
    ["list"],
  ],
  use: {
    baseURL: process.env.API_BASE_URL ?? "http://localhost:4000",
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  },
  projects: [
    {
      name: "api-setup",
      testMatch: /global\.setup\.ts/,
    },
    {
      name: "api",
      dependencies: ["api-setup"],
      testMatch: /tests\/.+\.spec\.ts/,
    },
    {
      name: "contracts",
      testMatch: /contracts\/pact\/.+\.spec\.ts/,
    },
  ],
});

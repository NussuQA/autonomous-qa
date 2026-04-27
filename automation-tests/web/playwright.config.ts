import { defineConfig, devices } from "@playwright/test";
import path from "path";
import { webConfig } from "./config/web.config";

/**
 * Web UI test suite configuration.
 *
 * Project dependency graph:
 *
 *   web-setup ──┬──► web-chromium     (primary, always runs)
 *               ├──► web-firefox      (CI cross-browser)
 *               └──► web-mobile       (responsive viewport)
 *
 * Best Practice #5 — Smart Configuration & CI Optimization:
 *  - `forbidOnly` catches accidentally committed `test.only` in CI
 *  - `retries` absorbs transient network blips in CI without masking real failures
 *  - `workers` is tuned per environment: parallel locally, controlled on CI
 *  - `trace / screenshot / video` are on-failure only so artifacts are small
 *  - `shard` is enabled via SHARD env var for horizontal CI scaling
 */
export default defineConfig({
  testDir: ".",

  /* Run test files in parallel; individual tests within a file run serially */
  fullyParallel: true,

  /* Catch accidental test.only commits */
  forbidOnly: !!process.env.CI,

  /* Retry flaky tests on CI; never locally to keep the feedback loop fast */
  retries: process.env.CI ? 2 : 0,

  /* Parallelism: uncapped locally, capped on CI to keep memory predictable */
  workers: process.env.CI ? 4 : undefined,

  /* Shard support: TEST_SHARD="1/4" splits the suite for parallel CI jobs */
  ...(process.env.TEST_SHARD
    ? (() => {
        const [current, total] = process.env.TEST_SHARD.split("/").map(Number);
        return { shard: { current, total } };
      })()
    : {}),

  /* Reporter: HTML locally, JUnit + GitHub annotations in CI */
  reporter: [
    ["html", { outputFolder: "../../playwright-report/web", open: "never" }],
    ["junit", { outputFile: "../../test-results/web/junit.xml" }],
    ...(process.env.CI ? ([["github"]] as any) : []),
  ],

  /* Shared settings applied to every project */
  use: {
    baseURL: webConfig.baseUrl,

    /* Traces: capture on first retry only — keeps storage manageable */
    trace: "on-first-retry",

    /* Screenshots: only when a test fails */
    screenshot: "only-on-failure",

    /* Video: record on first retry for debugging */
    video: "on-first-retry",

    /* Timeouts */
    actionTimeout: webConfig.actionTimeout,
    navigationTimeout: webConfig.navigationTimeout,

    /* Accessibility-friendly locale */
    locale: "en-US",
    timezoneId: "Asia/Bangkok",
  },

  /* ─── Projects ─────────────────────────────────────────────────────────── */
  projects: [
    /**
     * Auth setup project (Best Practice #4 — UI + API Shortcuts):
     * Runs global.setup.ts ONCE before any test project.
     * Creates one storageState file per role so tests skip the login UI entirely.
     */
    {
      name: "web-setup",
      testMatch: "global.setup.ts",
      teardown: "web-teardown",
    },
    {
      name: "web-teardown",
      testMatch: "global.teardown.ts",
    },

    /**
     * Primary Chromium project — used for all smoke and regression tests.
     * storageState is set here so every test starts already logged in as admin.
     * Individual tests can override by explicitly navigating to /login.
     */
    {
      name: "web-chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: webConfig.adminStorageState,
        viewport: { width: 1440, height: 900 },
      },
      dependencies: ["web-setup"],
      testMatch: "tests/**/*.spec.ts",
    },

    /**
     * Cross-browser: Firefox — runs in CI for regression coverage.
     * Skip locally with: --project=web-chromium
     */
    {
      name: "web-firefox",
      use: {
        ...devices["Desktop Firefox"],
        storageState: webConfig.adminStorageState,
      },
      dependencies: ["web-setup"],
      testMatch: "tests/**/*.spec.ts",
    },

    /**
     * Mobile viewport — validates responsive layout.
     * Pixel 7 approximates Android Chrome.
     */
    {
      name: "web-mobile",
      use: {
        ...devices["Pixel 7"],
        storageState: webConfig.adminStorageState,
      },
      dependencies: ["web-setup"],
      testMatch: "tests/**/*.spec.ts",
    },

    /**
     * RBAC project — loads MANAGER storageState for role-based access tests.
     * Add more role-specific projects as coverage requires.
     */
    {
      name: "web-manager",
      use: {
        ...devices["Desktop Chrome"],
        storageState: webConfig.managerStorageState,
        viewport: { width: 1440, height: 900 },
      },
      dependencies: ["web-setup"],
      testMatch: "tests/rbac/**/*.spec.ts",
    },
  ],

  /* Output directories */
  outputDir: "../../test-results/web/artifacts",
});

import path from "path";
import { env } from "./environments";

/**
 * Central configuration for the web test suite.
 * All paths, URLs and timeouts are defined here — never hardcoded in tests.
 */

const STORAGE_DIR = path.resolve(__dirname, "../fixtures/storage");

export const webConfig = {
  /** Application base URL */
  baseUrl: env.BASE_URL,

  /** API base URL used by ApiHelper for creating/deleting test data */
  apiBaseUrl: env.API_BASE_URL,

  /** PSP subdomain feature-flag variant */
  psp: env.PSP,

  // ─── Storage state paths (one file per role) ──────────────────────────────
  /** storageState for company admin — saved by global.setup.ts */
  adminStorageState: path.join(STORAGE_DIR, "admin.json"),
  /** storageState for store manager */
  managerStorageState: path.join(STORAGE_DIR, "manager.json"),
  /** storageState for link generator */
  linkGeneratorStorageState: path.join(STORAGE_DIR, "link-generator.json"),
  /** storageState for template creator */
  templateCreatorStorageState: path.join(STORAGE_DIR, "template-creator.json"),
  /** storageState for read-only viewer */
  viewerStorageState: path.join(STORAGE_DIR, "viewer.json"),

  // ─── Timeouts ──────────────────────────────────────────────────────────────
  /** Default action timeout: how long to wait for a locator to be actionable */
  actionTimeout: 10_000,
  /** Navigation timeout: how long to wait for a page load / URL change */
  navigationTimeout: 30_000,
  /** API shortcut timeout: max wait for an API response in helpers */
  apiTimeout: 15_000,

  // ─── Application routes ────────────────────────────────────────────────────
  routes: {
    login: "/login",
    overview: "/overview",
    onboarding: "/onboardv2",
    settings: {
      branding: "/settings/branding",
      omiseKeys: "/settings/omise-keys",
      apiKeys: "/settings/api-keys",
      webhooks: "/settings/webhooks",
      returnUrl: "/settings/return-url",
      googlePay: "/settings/payment-methods-configurations",
      teams: "/settings/teams",
    },
  },
} as const;

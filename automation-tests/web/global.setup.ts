import { chromium, expect, type FullConfig } from "@playwright/test";
import fs from "fs";
import path from "path";
import { webConfig } from "./config/web.config";
import { env } from "./config/environments";
import { LoginPage } from "./pages/LoginPage";

/**
 * Global setup — runs ONCE before any test project.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Creates one storageState file per role so every test can skip the login
 *   flow entirely. A test that starts with storageState already has valid
 *   session cookies and localStorage — it goes straight to the feature.
 *
 *   Without this: each of 50 tests logs in separately → 50× network round-trips.
 *   With this:    one login per role → all tests in that role skip the UI login.
 *
 * How it works:
 *   1. Launch a headless Chromium browser (not a test browser — no fixtures).
 *   2. For each role, navigate to /login, fill credentials, assert redirect.
 *   3. Save context.storageState() to a JSON file.
 *   4. playwright.config.ts loads that file into the storageState option for
 *      each project, so every page.goto() starts already authenticated.
 */

interface RoleSetup {
  name: string;
  email: string;
  password: string;
  storageStatePath: string;
}

const roles: RoleSetup[] = [
  {
    name: "admin",
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
    storageStatePath: webConfig.adminStorageState,
  },
  {
    name: "manager",
    email: env.MANAGER_EMAIL,
    password: env.MANAGER_PASSWORD,
    storageStatePath: webConfig.managerStorageState,
  },
  {
    name: "link-generator",
    email: env.LINK_GENERATOR_EMAIL,
    password: env.LINK_GENERATOR_PASSWORD,
    storageStatePath: webConfig.linkGeneratorStorageState,
  },
  {
    name: "template-creator",
    email: env.TEMPLATE_CREATOR_EMAIL,
    password: env.TEMPLATE_CREATOR_PASSWORD,
    storageStatePath: webConfig.templateCreatorStorageState,
  },
  {
    name: "viewer",
    email: env.VIEWER_EMAIL,
    password: env.VIEWER_PASSWORD,
    storageStatePath: webConfig.viewerStorageState,
  },
];

export default async function globalSetup(_config: FullConfig): Promise<void> {
  // Ensure the storage directory exists
  const storageDir = path.dirname(webConfig.adminStorageState);
  fs.mkdirSync(storageDir, { recursive: true });

  // Process roles sequentially to avoid port/resource conflicts
  for (const role of roles) {
    console.log(`[web-setup] Authenticating role: ${role.name}`);

    const browser = await chromium.launch();
    const context = await browser.newContext({
      baseURL: webConfig.baseUrl,
      // No storageState here — we're creating it fresh
    });

    const page = await context.newPage();
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(role.email, role.password);

    // Auto-Wait: assert the redirect happened before saving state
    await expect(page).toHaveURL(/overview/, {
      timeout: webConfig.navigationTimeout,
    });

    await context.storageState({ path: role.storageStatePath });
    console.log(`[web-setup] Saved storageState → ${path.basename(role.storageStatePath)}`);

    await browser.close();
  }

  console.log("[web-setup] All roles authenticated. Tests will skip login UI.");
}

import { test as setup, request } from "@playwright/test";
import fs from "fs";
import { apiConfig, AUTH_STORAGE_DIR, CMS_AUTH_FILE } from "./config/api.config";
import { env } from "./config/environments";
import { AuthService } from "./services";

/**
 * Global setup — runs once before any API test.
 *
 * Authenticates the CMS operator and writes the token to disk so that
 * every test file can reuse it via the cmsRequest fixture without
 * triggering a fresh login on every test.
 *
 * The token file is excluded from git (see fixtures/storage/.gitignore).
 */
setup("authenticate CMS operator", async () => {
  fs.mkdirSync(AUTH_STORAGE_DIR, { recursive: true });

  const ctx = await request.newContext({ baseURL: apiConfig.baseUrl });
  const authService = new AuthService(ctx, apiConfig.baseUrl);

  await authService.loginAndSave(
    { email: env.CMS_EMAIL, password: env.CMS_PASSWORD },
    CMS_AUTH_FILE
  );

  await ctx.dispose();
});

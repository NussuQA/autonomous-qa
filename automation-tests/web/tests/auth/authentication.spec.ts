import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { webConfig } from "../../config/web.config";
import { env } from "../../config/environments";

/**
 * Authentication & Session Management tests — business flow §1.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   These tests CANNOT use storageState because they exercise the login page
 *   itself. They deliberately start without any session state.
 *
 * Best Practice #3 — Auto-Wait:
 *   All assertions use `expect(locator).toBeVisible()` or `expect(page).toHaveURL()`.
 *   No `page.waitForTimeout()` calls anywhere in this file.
 */

// Override the project's storageState — auth tests must start unauthenticated
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Authentication", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("valid credentials → redirects to /overview @smoke", async ({ page }) => {
    await loginPage.loginAndWaitForOverview(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
    await expect(page).toHaveURL(/overview/);
  });

  test("wrong password → shows invalid credentials error", async () => {
    await loginPage.login(env.ADMIN_EMAIL, "WrongPass!999");
    await expect(loginPage.invalidCredentialsError).toBeVisible();
    // Still on login page
    await expect(loginPage.signInButton).toBeVisible();
  });

  test("empty email → form prevents submission", async () => {
    await loginPage.passwordInput.fill(env.ADMIN_PASSWORD);
    // Browser validation blocks submit; sign-in button remains visible
    await loginPage.submit();
    await expect(loginPage.signInButton).toBeVisible();
  });

  test("empty password → form prevents submission", async () => {
    await loginPage.emailInput.fill(env.ADMIN_EMAIL);
    await loginPage.submit();
    await expect(loginPage.signInButton).toBeVisible();
  });

  test("forgot password link → navigates to reset request page", async ({ page }) => {
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/forgot-password|reset/i);
    await expect(loginPage.forgotPasswordEmailInput).toBeVisible();
  });

  test("forgot password → success message shown for valid email", async () => {
    await loginPage.requestPasswordReset(env.ADMIN_EMAIL);
    await expect(
      loginPage.page.getByText(/check.*email|reset link sent/i)
    ).toBeVisible();
  });
});

test.describe("Session Management", () => {
  test("authenticated user visiting /login → redirects to /overview @smoke", async ({ page }) => {
    // This test USES storageState (admin logged in)
    await page.goto(webConfig.routes.login);
    await expect(page).toHaveURL(/overview/);
  });

  test("unauthenticated user visiting /overview → redirects to /login", async ({ page }) => {
    // Override storageState to remove session
    test.use({ storageState: { cookies: [], origins: [] } });
    await page.goto(webConfig.routes.overview);
    await expect(page).toHaveURL(/login/);
  });

  test("non-onboarded user visiting /overview → redirects to /onboardv2", async ({ page }) => {
    // This test relies on a dedicated non-onboarded account in the env
    // TODO: wire up NON_ONBOARDED_EMAIL / NON_ONBOARDED_PASSWORD env vars
    test.skip(true, "Requires a non-onboarded test account");
  });
});

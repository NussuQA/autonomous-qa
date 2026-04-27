import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";
import { webConfig } from "../config/web.config";

/**
 * LoginPage — Keycloak / NextAuth login flow.
 *
 * Best Practice #1 — Semantic locators:
 *   `getByLabel` binds to the visible label text; it survives input ID changes.
 *   `getByRole('button')` matches by accessible role + name.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   In tests that DON'T exercise the login page itself (the majority), this page
 *   is bypassed entirely by loading a pre-saved storageState. See global.setup.ts.
 *   Only auth-specific tests (e.g. "wrong password → 401 message") actually use
 *   this page object.
 */
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Locators ─────────────────────────────────────────────────────────────

  get emailInput(): Locator {
    return this.page.getByLabel(/email/i);
  }

  get passwordInput(): Locator {
    return this.page.getByLabel(/password/i);
  }

  get signInButton(): Locator {
    return this.page.getByRole("button", { name: /sign in|log in/i });
  }

  get forgotPasswordLink(): Locator {
    return this.page.getByRole("link", { name: /forgot password/i });
  }

  get errorMessage(): Locator {
    return this.page.getByRole("alert");
  }

  get invalidCredentialsError(): Locator {
    return this.errorMessage.filter({ hasText: /invalid credentials|incorrect/i });
  }

  get sessionExpiredBanner(): Locator {
    return this.page.getByText(/session expired|please log in again/i);
  }

  // ─── Forgot / Reset Password ──────────────────────────────────────────────

  get forgotPasswordEmailInput(): Locator {
    return this.page.getByLabel(/email/i);
  }

  get sendResetLinkButton(): Locator {
    return this.page.getByRole("button", { name: /send reset link|submit/i });
  }

  get resetPasswordInput(): Locator {
    return this.page.getByLabel(/new password/i);
  }

  get confirmResetPasswordInput(): Locator {
    return this.page.getByLabel(/confirm.*password/i);
  }

  get saveNewPasswordButton(): Locator {
    return this.page.getByRole("button", { name: /save|set password/i });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.login);
    // Auto-wait: assert the form is visible before returning
    await expect(this.emailInput).toBeVisible();
  }

  /**
   * Fill credentials and submit. Does NOT assert success so it can be used
   * for both happy-path (expect redirect) and negative tests (expect error).
   */
  async fillCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async submit(): Promise<void> {
    await this.signInButton.click();
  }

  /** Convenience: fill + submit in one call */
  async login(email: string, password: string): Promise<void> {
    await this.fillCredentials(email, password);
    await this.submit();
  }

  /** Login and wait for the overview page to appear */
  async loginAndWaitForOverview(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await expect(this.page).toHaveURL(/overview/);
  }

  /** Request a password reset email */
  async requestPasswordReset(email: string): Promise<void> {
    await this.forgotPasswordLink.click();
    await this.forgotPasswordEmailInput.fill(email);
    await this.sendResetLinkButton.click();
  }
}

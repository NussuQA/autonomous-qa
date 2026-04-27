import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../BasePage";
import { webConfig } from "../../config/web.config";

/**
 * ApiKeysPage — Settings › API Keys (internal — generate / rotate).
 *
 * Business flow §13: view masked API key, generate new, roll existing,
 * copy new API key to clipboard after generation.
 */
export class ApiKeysPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Locators ─────────────────────────────────────────────────────────────

  get heading(): Locator {
    return this.page.getByRole("heading", { name: /api keys/i });
  }

  get maskedApiKey(): Locator {
    return this.page.getByTestId("masked-api-key");
  }

  get generateKeyButton(): Locator {
    return this.page.getByRole("button", { name: /generate.*key/i });
  }

  get rollKeyButton(): Locator {
    return this.page.getByRole("button", { name: /roll|rotate/i });
  }

  get newKeyDisplay(): Locator {
    return this.page.getByTestId("new-api-key-value");
  }

  get copyNewKeyButton(): Locator {
    return this.page.getByRole("button", { name: /copy.*key/i });
  }

  get rollConfirmDialog(): Locator {
    return this.page.getByRole("dialog", { name: /roll.*key|rotate/i });
  }

  get rollConfirmButton(): Locator {
    return this.rollConfirmDialog.getByRole("button", { name: /confirm|roll/i });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.settings.apiKeys);
    await expect(this.heading).toBeVisible();
  }

  async generateApiKey(): Promise<string> {
    await this.generateKeyButton.click();
    await expect(this.newKeyDisplay).toBeVisible();
    return (await this.newKeyDisplay.textContent()) ?? "";
  }

  async rollApiKey(): Promise<string> {
    await this.rollKeyButton.click();
    await expect(this.rollConfirmDialog).toBeVisible();
    await this.rollConfirmButton.click();
    await expect(this.newKeyDisplay).toBeVisible();
    return (await this.newKeyDisplay.textContent()) ?? "";
  }

  async copyNewKey(): Promise<void> {
    await this.copyNewKeyButton.click();
    await this.expectSuccessToast();
  }
}

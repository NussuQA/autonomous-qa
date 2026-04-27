import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../BasePage";
import { webConfig } from "../../config/web.config";

/**
 * BrandingPage — Settings › Branding.
 *
 * Business flow §11: logo preview, store name, description, primary color,
 * accent/button color, default language. Save restricted to company admin.
 */
export class BrandingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Locators ─────────────────────────────────────────────────────────────

  get heading(): Locator {
    return this.page.getByRole("heading", { name: /branding/i });
  }

  get logoPreview(): Locator {
    return this.page.getByRole("img", { name: /store logo/i });
  }

  get storeNameDisplay(): Locator {
    return this.page.getByText(/store name/i).locator("+ *");
  }

  get primaryColorInput(): Locator {
    return this.page.getByLabel(/primary.*color|background.*color/i);
  }

  get accentColorInput(): Locator {
    return this.page.getByLabel(/accent.*color|button.*color/i);
  }

  get languageSelect(): Locator {
    return this.page.getByRole("combobox", { name: /default language/i });
  }

  get saveButton(): Locator {
    return this.page.getByRole("button", { name: /save/i });
  }

  get saveButtonDisabled(): Locator {
    return this.page.getByRole("button", { name: /save/i, disabled: true });
  }

  get viewOnlyBanner(): Locator {
    return this.page.getByText(/view only|read only/i);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.settings.branding);
    await expect(this.heading).toBeVisible();
  }

  async updatePrimaryColor(hex: string): Promise<void> {
    await this.primaryColorInput.fill(hex);
  }

  async updateAccentColor(hex: string): Promise<void> {
    await this.accentColorInput.fill(hex);
  }

  async setLanguage(lang: "th" | "en" | "jp"): Promise<void> {
    await this.languageSelect.selectOption(lang);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
    await this.expectSuccessToast();
  }

  async expectSaveRestricted(): Promise<void> {
    await expect(this.saveButtonDisabled).toBeVisible();
  }
}

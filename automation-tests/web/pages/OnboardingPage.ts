import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";
import { webConfig } from "../config/web.config";

/**
 * OnboardingPage — merchant onboarding v2 (3-step checklist form).
 *
 * Business flow §2: store profile (name required, email pre-filled), logo,
 * refund policy (conditionally required for ktc/kgp PSPs).
 */
export class OnboardingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Step counter ─────────────────────────────────────────────────────────

  get stepCounter(): Locator {
    return this.page.getByText(/step \d+ of \d+/i);
  }

  // ─── Step 1: Store profile ─────────────────────────────────────────────────

  get storeNameInput(): Locator {
    return this.page.getByLabel(/store name/i);
  }

  get storeEmailInput(): Locator {
    return this.page.getByLabel(/store email|email/i);
  }

  get storeDescriptionInput(): Locator {
    return this.page.getByLabel(/description/i);
  }

  get descriptionCharCount(): Locator {
    return this.page.getByText(/\d+\s*\/\s*100/);
  }

  // ─── Step 2: Store logo ────────────────────────────────────────────────────

  get logoUploadInput(): Locator {
    return this.page.getByLabel(/logo/i).locator('input[type="file"]');
  }

  get logoPreview(): Locator {
    return this.page.getByRole("img", { name: /logo preview/i });
  }

  // ─── Step 3: Refund policy (ktc/kgp) ─────────────────────────────────────

  get refundPolicyUploadInput(): Locator {
    return this.page.getByLabel(/refund policy|notation on the act/i).locator('input[type="file"]');
  }

  get refundPolicyRequiredNote(): Locator {
    return this.page.getByText(/refund policy.*required|notation.*required/i);
  }

  // ─── Navigation buttons ───────────────────────────────────────────────────

  get nextButton(): Locator {
    return this.page.getByRole("button", { name: /next/i });
  }

  get backButton(): Locator {
    return this.page.getByRole("button", { name: /back/i });
  }

  get submitButton(): Locator {
    return this.page.getByRole("button", { name: /submit|complete/i });
  }

  // ─── Status pages ─────────────────────────────────────────────────────────

  get pendingStatusPage(): Locator {
    return this.page.getByRole("heading", { name: /pending|under review/i });
  }

  get approvedStatusPage(): Locator {
    return this.page.getByRole("heading", { name: /approved|welcome/i });
  }

  get rejectedStatusPage(): Locator {
    return this.page.getByRole("heading", { name: /rejected/i });
  }

  get contactSupportLink(): Locator {
    return this.page.getByRole("link", { name: /contact support/i });
  }

  // ─── Validation errors ────────────────────────────────────────────────────

  get storeNameError(): Locator {
    return this.page.getByText(/store name.*required/i);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.onboarding);
    await expect(this.stepCounter.or(this.pendingStatusPage)).toBeVisible();
  }

  async fillStoreProfile(options: {
    name: string;
    description?: string;
  }): Promise<void> {
    await this.storeNameInput.fill(options.name);
    if (options.description) {
      await this.storeDescriptionInput.fill(options.description);
    }
  }

  async uploadLogo(filePath: string): Promise<void> {
    await this.logoUploadInput.setInputFiles(filePath);
    await expect(this.logoPreview).toBeVisible();
  }

  async uploadRefundPolicy(filePath: string): Promise<void> {
    await this.refundPolicyUploadInput.setInputFiles(filePath);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
    await expect(this.page).toHaveURL(/onboardv2\/pending/);
    await expect(this.pendingStatusPage).toBeVisible();
  }
}

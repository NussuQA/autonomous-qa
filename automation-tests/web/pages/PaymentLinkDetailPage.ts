import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * PaymentLinkDetailPage — view link detail, copy URL, download QR, send email,
 * view charges, disable link.
 *
 * Business flow §6: breadcrumb, name + status chip, copy URL, QR, email,
 * expand product/payment-method/charges sections, disable via dialog.
 */
export class PaymentLinkDetailPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Header ───────────────────────────────────────────────────────────────

  get breadcrumb(): Locator {
    return this.page.getByRole("navigation", { name: /breadcrumb/i });
  }

  get linkNameHeading(): Locator {
    return this.page.getByRole("heading", { level: 1 });
  }

  get statusChip(): Locator {
    return this.page.getByTestId("link-status-chip");
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  get copyUrlButton(): Locator {
    return this.page.getByRole("button", { name: /copy.*url|copy.*link/i });
  }

  get downloadQrButton(): Locator {
    return this.page.getByRole("button", { name: /download.*qr|qr code/i });
  }

  get sendEmailButton(): Locator {
    return this.page.getByRole("button", { name: /send.*email|share.*email/i });
  }

  get editLinkButton(): Locator {
    return this.page.getByRole("link", { name: /edit/i });
  }

  get disableLinkButton(): Locator {
    return this.page.getByRole("button", { name: /disable/i });
  }

  // ─── Expandable sections ──────────────────────────────────────────────────

  get productDetailsSection(): Locator {
    return this.page.getByRole("region", { name: /product details/i });
  }

  get productDetailsToggle(): Locator {
    return this.page.getByRole("button", { name: /product details/i });
  }

  get paymentMethodsSection(): Locator {
    return this.page.getByRole("region", { name: /payment methods/i });
  }

  get paymentMethodsToggle(): Locator {
    return this.page.getByRole("button", { name: /payment methods/i });
  }

  get chargesSection(): Locator {
    return this.page.getByRole("region", { name: /charges/i });
  }

  get chargesToggle(): Locator {
    return this.page.getByRole("button", { name: /charges/i });
  }

  get emailLogsSection(): Locator {
    return this.page.getByRole("region", { name: /email logs/i });
  }

  // ─── Charges list (within the section) ───────────────────────────────────

  get chargesTable(): Locator {
    return this.chargesSection.getByRole("table");
  }

  get chargesRows(): Locator {
    return this.chargesTable
      .getByRole("row")
      .filter({ hasNot: this.page.getByRole("columnheader") });
  }

  // ─── Disable confirmation dialog ──────────────────────────────────────────

  get disableConfirmDialog(): Locator {
    return this.page.getByRole("dialog", { name: /disable.*link/i });
  }

  get disableConfirmButton(): Locator {
    return this.disableConfirmDialog.getByRole("button", { name: /confirm|disable/i });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(linkId: string): Promise<void> {
    await this.page.goto(`/links/${linkId}`);
    await expect(this.linkNameHeading).toBeVisible();
  }

  async copyPaymentUrl(): Promise<void> {
    await this.copyUrlButton.click();
    // Toast confirms the copy succeeded
    await this.expectSuccessToast();
  }

  async downloadQrCode(): Promise<void> {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      this.downloadQrButton.click(),
    ]);
    return download as any;
  }

  async expandSection(section: "product" | "payment-methods" | "charges" | "email-logs"): Promise<void> {
    const toggleMap = {
      product: this.productDetailsToggle,
      "payment-methods": this.paymentMethodsToggle,
      charges: this.chargesToggle,
      "email-logs": this.emailLogsSection.getByRole("button"),
    };
    await toggleMap[section].click();
  }

  async disableLink(): Promise<void> {
    await this.disableLinkButton.click();
    await expect(this.disableConfirmDialog).toBeVisible();
    await this.disableConfirmButton.click();
    // Auto-wait: chip should update to "disabled"
    await expect(this.statusChip).toHaveText(/disabled/i);
  }

  async expectStatus(status: "active" | "pending" | "paid" | "expired" | "disabled"): Promise<void> {
    await expect(this.statusChip).toHaveText(new RegExp(status, "i"));
  }
}

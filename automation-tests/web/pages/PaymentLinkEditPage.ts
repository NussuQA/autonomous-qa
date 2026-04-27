import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * PaymentLinkEditPage — edit link name, notes, expiry, custom fields.
 *
 * Business flow §7: blocked for paid/expired links; save disabled when
 * form is clean or link is not editable.
 */
export class PaymentLinkEditPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Form fields ──────────────────────────────────────────────────────────

  get linkNameInput(): Locator {
    return this.page.getByLabel(/link name/i);
  }

  get notesTextarea(): Locator {
    return this.page.getByLabel(/additional notes|notes/i);
  }

  get expiryDateInput(): Locator {
    return this.page.getByLabel(/expiry date/i);
  }

  get expiryTimeInput(): Locator {
    return this.page.getByLabel(/expiry time/i);
  }

  // ─── Custom feature fields ────────────────────────────────────────────────

  /** Dynamic locator: find a custom field by its label/title */
  getCustomField(label: string): Locator {
    return this.page.getByLabel(label);
  }

  // ─── Save / Cancel ────────────────────────────────────────────────────────

  get saveButton(): Locator {
    return this.page.getByRole("button", { name: /save/i });
  }

  get saveButtonDisabled(): Locator {
    return this.page.getByRole("button", { name: /save/i, disabled: true });
  }

  get cancelButton(): Locator {
    return this.page.getByRole("link", { name: /cancel/i });
  }

  // ─── Error states ─────────────────────────────────────────────────────────

  get editBlockedBanner(): Locator {
    return this.page.getByRole("alert").filter({ hasText: /paid|expired|cannot edit/i });
  }

  get templateGoneError(): Locator {
    return this.page.getByText(/template.*no longer exists/i);
  }

  get linkNameError(): Locator {
    return this.page.getByText(/name.*required|too long/i);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(linkId: string): Promise<void> {
    await this.page.goto(`/links/${linkId}/edit`);
    // Either the form loads or the blocked banner appears
    await expect(this.saveButton.or(this.editBlockedBanner)).toBeVisible();
  }

  async updateLinkName(name: string): Promise<void> {
    await this.linkNameInput.clear();
    await this.linkNameInput.fill(name);
  }

  async updateNotes(notes: string): Promise<void> {
    await this.notesTextarea.clear();
    await this.notesTextarea.fill(notes);
  }

  async updateExpiryDate(date: string, time?: string): Promise<void> {
    await this.expiryDateInput.fill(date);
    if (time) await this.expiryTimeInput.fill(time);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
    await this.expectSuccessToast();
  }

  async expectSaveDisabled(): Promise<void> {
    await expect(this.saveButtonDisabled).toBeVisible();
  }

  async expectEditBlocked(): Promise<void> {
    await expect(this.editBlockedBanner).toBeVisible();
    await expect(this.saveButtonDisabled).toBeVisible();
  }
}

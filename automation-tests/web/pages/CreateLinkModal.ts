import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * CreateLinkModal — modal for creating a new payment link.
 *
 * Business flow §4: select template, name (45), amount/currency, notes (255),
 * return URL, usage (multi/one-time), expiry, custom feature fields.
 *
 * Best Practice #1 — Semantic locators:
 *   `getByRole('dialog')` scopes all locators to the modal so they can't
 *   accidentally match elements behind it.
 */
export class CreateLinkModal extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Modal root ───────────────────────────────────────────────────────────

  get modal(): Locator {
    return this.page.getByRole("dialog", { name: /create.*link/i });
  }

  get closeButton(): Locator {
    return this.modal.getByRole("button", { name: /close/i });
  }

  // ─── Template selection step ──────────────────────────────────────────────

  get templateSelectButton(): Locator {
    return this.modal.getByRole("button", { name: /select.*template|choose.*template/i });
  }

  get templateSearchInput(): Locator {
    return this.modal.getByPlaceholder(/search.*template/i);
  }

  getTemplateOption(name: string): Locator {
    return this.modal.getByRole("option", { name });
  }

  // ─── Link details step ────────────────────────────────────────────────────

  get linkNameInput(): Locator {
    return this.modal.getByLabel(/link name/i);
  }

  get linkNameCharCount(): Locator {
    return this.modal.getByText(/\d+\s*\/\s*45/);
  }

  get amountInput(): Locator {
    return this.modal.getByLabel(/amount/i);
  }

  get currencySelect(): Locator {
    return this.modal.getByRole("combobox", { name: /currency/i });
  }

  get notesInput(): Locator {
    return this.modal.getByLabel(/additional notes|notes/i);
  }

  get notesCharCount(): Locator {
    return this.modal.getByText(/\d+\s*\/\s*255/);
  }

  get returnUrlInput(): Locator {
    return this.modal.getByLabel(/return url/i);
  }

  // ─── Usage options ────────────────────────────────────────────────────────

  get multipleUseRadio(): Locator {
    return this.modal.getByRole("radio", { name: /multiple use/i });
  }

  get oneTimeUseRadio(): Locator {
    return this.modal.getByRole("radio", { name: /one.?time/i });
  }

  // ─── Expiry date/time ─────────────────────────────────────────────────────

  get expiryDateInput(): Locator {
    return this.modal.getByLabel(/expiry date/i);
  }

  get expiryTimeInput(): Locator {
    return this.modal.getByLabel(/expiry time/i);
  }

  // ─── Submit ───────────────────────────────────────────────────────────────

  get createButton(): Locator {
    return this.modal.getByRole("button", { name: /^create$/i });
  }

  get createButtonDisabled(): Locator {
    return this.modal.getByRole("button", { name: /^create$/i, disabled: true });
  }

  // ─── Validation errors ────────────────────────────────────────────────────

  get linkNameError(): Locator {
    return this.modal.getByText(/link name.*required|name.*too long/i);
  }

  get returnUrlError(): Locator {
    return this.modal.getByText(/must be https|invalid url/i);
  }

  get paymentMethodError(): Locator {
    return this.modal.getByText(/at least one.*payment method/i);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async isVisible(): Promise<void> {
    await expect(this.modal).toBeVisible();
  }

  async selectTemplate(templateName: string): Promise<void> {
    await this.templateSelectButton.click();
    await this.templateSearchInput.fill(templateName);
    await this.getTemplateOption(templateName).click();
  }

  async fillLinkDetails(options: {
    name: string;
    amount?: string;
    currency?: string;
    notes?: string;
    returnUrl?: string;
  }): Promise<void> {
    await this.linkNameInput.fill(options.name);
    if (options.amount) await this.amountInput.fill(options.amount);
    if (options.currency) await this.currencySelect.selectOption(options.currency);
    if (options.notes) await this.notesInput.fill(options.notes);
    if (options.returnUrl) await this.returnUrlInput.fill(options.returnUrl);
  }

  async setUsage(type: "multiple" | "one-time"): Promise<void> {
    if (type === "multiple") {
      await this.multipleUseRadio.check();
    } else {
      await this.oneTimeUseRadio.check();
    }
  }

  async setExpiryDate(date: string, time?: string): Promise<void> {
    await this.expiryDateInput.fill(date);
    if (time) await this.expiryTimeInput.fill(time);
  }

  async submit(): Promise<void> {
    await this.createButton.click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
    await expect(this.modal).toBeHidden();
  }
}

import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * BulkCreateModal — bulk payment link creation from CSV.
 *
 * Business flow §5: select template, download CSV template, upload CSV
 * (picker or drag-and-drop), submit, view report documents.
 */
export class BulkCreateModal extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get modal(): Locator {
    return this.page.getByRole("dialog", { name: /bulk.*create/i });
  }

  get closeButton(): Locator {
    return this.modal.getByRole("button", { name: /close/i });
  }

  get templateSelect(): Locator {
    return this.modal.getByRole("combobox", { name: /template/i });
  }

  get downloadTemplateButton(): Locator {
    return this.modal.getByRole("button", { name: /download.*template|download.*csv/i });
  }

  get csvFileInput(): Locator {
    return this.modal.locator('input[type="file"][accept=".csv"]');
  }

  get dropZone(): Locator {
    return this.modal.getByTestId("csv-drop-zone");
  }

  get uploadedFileName(): Locator {
    return this.modal.getByTestId("uploaded-file-name");
  }

  get submitButton(): Locator {
    return this.modal.getByRole("button", { name: /submit|upload/i });
  }

  get submittingSpinner(): Locator {
    return this.modal.getByRole("progressbar");
  }

  // ─── Report documents section ─────────────────────────────────────────────

  get reportDocumentsList(): Locator {
    return this.page.getByRole("list", { name: /bulk.*report/i });
  }

  getReportRow(index: number): Locator {
    return this.reportDocumentsList.getByRole("listitem").nth(index);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async isVisible(): Promise<void> {
    await expect(this.modal).toBeVisible();
  }

  async selectTemplate(name: string): Promise<void> {
    await this.templateSelect.selectOption({ label: name });
  }

  async downloadCsvTemplate(): Promise<void> {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      this.downloadTemplateButton.click(),
    ]);
    return download as any;
  }

  async uploadCsvFile(filePath: string): Promise<void> {
    await this.csvFileInput.setInputFiles(filePath);
    await expect(this.uploadedFileName).toBeVisible();
  }

  async submit(): Promise<void> {
    await Promise.all([
      this.waitForApiResponse(/\/api\/payment-links\/bulk/),
      this.submitButton.click(),
    ]);
  }

  async close(): Promise<void> {
    await this.closeButton.click();
    await expect(this.modal).toBeHidden();
  }
}

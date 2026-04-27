import { type Page, type Locator, expect } from "@playwright/test";

/**
 * BasePage — shared foundation for all Page Object Model classes.
 *
 * Best Practice #1 — Built-in Locators:
 *   All locators use semantic Playwright built-ins (getByRole, getByText,
 *   getByLabel, getByTestId) rather than CSS/XPath selectors. This makes
 *   tests resilient to markup changes and mirrors how real users find elements.
 *
 * Best Practice #3 — Auto-Wait Logic:
 *   Page Objects expose Locator getters (not resolved elements). Playwright
 *   auto-waits on every interaction and assertion, so explicit waits are
 *   removed from the happy path. `waitForPageLoad` is provided only for
 *   cases where the network must settle before the next action.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  // ─── Navigation ───────────────────────────────────────────────────────────

  /** Wait for the network to settle — use only after navigations, not in assertions */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Wait for an API response triggered by a UI action.
   * Wraps `page.waitForResponse` in a race to surface slow-API failures clearly.
   *
   * @example
   * await Promise.all([
   *   overviewPage.waitForApiResponse('/api/payment-links'),
   *   overviewPage.searchInput.fill('Black Friday'),
   * ]);
   */
  async waitForApiResponse(urlPattern: string | RegExp): Promise<void> {
    await this.page.waitForResponse(urlPattern);
  }

  // ─── Sidebar navigation locators ──────────────────────────────────────────

  get sidebarOverviewLink(): Locator {
    return this.page.getByRole("link", { name: "Overview" });
  }

  get sidebarSettingsLink(): Locator {
    return this.page.getByRole("link", { name: "Settings" });
  }

  get sidebarAccountLink(): Locator {
    return this.page.getByRole("link", { name: "Account" });
  }

  get sidebarLogoutButton(): Locator {
    return this.page.getByRole("button", { name: "Logout" });
  }

  // ─── Toast / notification locators ────────────────────────────────────────

  get successToast(): Locator {
    return this.page.getByRole("alert").filter({ hasText: /success/i });
  }

  get errorToast(): Locator {
    return this.page.getByRole("alert").filter({ hasText: /error|fail/i });
  }

  // ─── Confirmation dialog ──────────────────────────────────────────────────

  get confirmDialog(): Locator {
    return this.page.getByRole("dialog");
  }

  get confirmDialogConfirmButton(): Locator {
    return this.confirmDialog.getByRole("button", { name: /confirm|yes|delete/i });
  }

  get confirmDialogCancelButton(): Locator {
    return this.confirmDialog.getByRole("button", { name: /cancel|no/i });
  }

  async confirmDialog_confirm(): Promise<void> {
    await this.confirmDialogConfirmButton.click();
  }

  async confirmDialog_cancel(): Promise<void> {
    await this.confirmDialogCancelButton.click();
  }

  // ─── Pagination ──────────────────────────────────────────────────────────

  get paginationNextButton(): Locator {
    return this.page.getByRole("button", { name: /next page/i });
  }

  get paginationPrevButton(): Locator {
    return this.page.getByRole("button", { name: /previous page/i });
  }

  get paginationCurrentPage(): Locator {
    return this.page.getByRole("button", { name: /page \d+/i, pressed: true });
  }

  // ─── Shared assertions ────────────────────────────────────────────────────

  /** Assert that the page URL contains the given path segment */
  async expectUrl(path: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(path.replace("/", "\\/")));
  }

  /** Assert the page title */
  async expectTitle(title: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  /** Assert a success toast is visible and dismiss it */
  async expectSuccessToast(): Promise<void> {
    await expect(this.successToast).toBeVisible();
  }

  /** Assert an error toast with optional message */
  async expectErrorToast(message?: string | RegExp): Promise<void> {
    if (message) {
      await expect(this.errorToast.filter({ hasText: message })).toBeVisible();
    } else {
      await expect(this.errorToast).toBeVisible();
    }
  }
}

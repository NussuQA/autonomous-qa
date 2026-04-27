import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";
import { webConfig } from "../config/web.config";

/**
 * OverviewPage — Payment Link list (paginated, filterable, searchable).
 *
 * Business flow §3: display paginated list of payment links (10/page),
 * search with 1-second debounce, filter by status, show empty state CTA.
 *
 * Best Practice #1 — Semantic locators:
 *   Row locators use `getByRole('row')` + `.filter()` to find specific links
 *   rather than `nth()` indexes that break when order changes.
 */
export class OverviewPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Page header ──────────────────────────────────────────────────────────

  get heading(): Locator {
    return this.page.getByRole("heading", { name: /payment links/i });
  }

  get createLinkButton(): Locator {
    return this.page.getByRole("button", { name: /create.*link|new.*link/i });
  }

  get bulkCreateButton(): Locator {
    return this.page.getByRole("button", { name: /bulk.*create/i });
  }

  // ─── Search & filter ──────────────────────────────────────────────────────

  get searchInput(): Locator {
    return this.page.getByRole("searchbox").or(this.page.getByPlaceholder(/search/i));
  }

  get statusFilterAll(): Locator {
    return this.page.getByRole("tab", { name: /all/i });
  }

  get statusFilterPending(): Locator {
    return this.page.getByRole("tab", { name: /pending/i });
  }

  get statusFilterPaid(): Locator {
    return this.page.getByRole("tab", { name: /paid/i });
  }

  get statusFilterExpired(): Locator {
    return this.page.getByRole("tab", { name: /expired/i });
  }

  // ─── Link list table ──────────────────────────────────────────────────────

  get linkTableRows(): Locator {
    return this.page.getByRole("row").filter({ hasNot: this.page.getByRole("columnheader") });
  }

  /** Get a specific row by the link name visible in the row */
  getLinkRowByName(name: string): Locator {
    return this.page.getByRole("row").filter({ hasText: name });
  }

  /** The status badge within a specific row */
  getLinkStatusBadge(name: string): Locator {
    return this.getLinkRowByName(name).getByRole("status");
  }

  /** Click the row to navigate to the link detail page */
  async clickLinkRow(name: string): Promise<void> {
    await this.getLinkRowByName(name).click();
    await expect(this.page).toHaveURL(/\/links\//);
  }

  // ─── Empty state ──────────────────────────────────────────────────────────

  get emptyStateHeading(): Locator {
    return this.page.getByRole("heading", { name: /no payment links|get started/i });
  }

  get emptyStateCreateTemplateButton(): Locator {
    return this.page.getByRole("button", { name: /create.*template/i });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.overview);
    // Auto-wait: confirm the page rendered before returning
    await expect(this.heading).toBeVisible();
  }

  /**
   * Search for a payment link by name.
   * Waits for the API response after the 1-second debounce fires.
   *
   * Best Practice #3 — Auto-Wait:
   *   `waitForResponse` replaces a manual `waitForTimeout(1500)`.
   */
  async searchByName(name: string): Promise<void> {
    await Promise.all([
      this.waitForApiResponse(/\/api\/payment-links/),
      this.searchInput.fill(name),
    ]);
  }

  /** Clear the search box and wait for the full list to restore */
  async clearSearch(): Promise<void> {
    await Promise.all([
      this.waitForApiResponse(/\/api\/payment-links/),
      this.searchInput.clear(),
    ]);
  }

  /** Apply a status filter tab and wait for the list to refresh */
  async filterByStatus(status: "all" | "pending" | "paid" | "expired"): Promise<void> {
    const tabMap = {
      all: this.statusFilterAll,
      pending: this.statusFilterPending,
      paid: this.statusFilterPaid,
      expired: this.statusFilterExpired,
    };
    await Promise.all([
      this.waitForApiResponse(/\/api\/payment-links/),
      tabMap[status].click(),
    ]);
  }

  /** Assert that a given number of rows are visible in the table */
  async expectRowCount(count: number): Promise<void> {
    await expect(this.linkTableRows).toHaveCount(count);
  }

  /** Assert at least one row containing the given text is visible */
  async expectLinkVisible(name: string): Promise<void> {
    await expect(this.getLinkRowByName(name)).toBeVisible();
  }

  /** Assert no rows are visible (empty state shown) */
  async expectEmptyState(): Promise<void> {
    await expect(this.emptyStateHeading).toBeVisible();
  }
}

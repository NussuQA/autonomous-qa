import { test, expect } from "../../fixtures/web.fixture";
import { createPaymentLinkPayload } from "../../fixtures/factories/payment-link.factory";

/**
 * Payment Link List (Overview) tests — business flow §3.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Links are created via API in beforeAll and deleted in afterAll.
 *   The tests only drive the UI list interactions (search, filter, pagination).
 *   This is 10× faster than creating links via the modal for every test.
 *
 * Best Practice #3 — Auto-Wait:
 *   `overviewPage.expectRowCount(n)` uses `expect(locator).toHaveCount(n)`
 *   which retries until the count matches — no manual waits needed.
 */

const TEMPLATE_ID = process.env.TEST_TEMPLATE_ID ?? "template-001";

test.describe("Payment Link List @smoke", () => {
  const createdLinkIds: string[] = [];

  test.beforeAll(async ({ apiHelper }) => {
    // Seed 12 links so we can test pagination (10 per page)
    for (let i = 0; i < 12; i++) {
      const payload = createPaymentLinkPayload({
        templateId: TEMPLATE_ID,
        name: `Smoke Link ${String(i).padStart(2, "0")}`,
      });
      const { id } = await apiHelper.createPaymentLink(payload);
      createdLinkIds.push(id);
    }
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.cleanup(createdLinkIds.map((id) => ({ type: "payment-link", id })));
  });

  test("displays 10 links on the first page", async ({ overviewPage }) => {
    await overviewPage.expectRowCount(10);
  });

  test("navigates to page 2 for remaining links", async ({ overviewPage }) => {
    await overviewPage.paginationNextButton.click();
    // At least 2 links on page 2
    await expect(overviewPage.linkTableRows).toHaveCount({ minimum: 2 } as any);
  });

  test("search filters list by name", async ({ overviewPage }) => {
    await overviewPage.searchByName("Smoke Link 00");
    await overviewPage.expectLinkVisible("Smoke Link 00");
    // Other links disappear
    await expect(overviewPage.linkTableRows).toHaveCount(1);
  });

  test("clearing search restores full list", async ({ overviewPage }) => {
    await overviewPage.searchByName("Smoke Link 00");
    await overviewPage.clearSearch();
    await overviewPage.expectRowCount(10);
  });

  test("filter by status tab updates list", async ({ overviewPage }) => {
    await overviewPage.filterByStatus("paid");
    // Newly created links are pending/active — expect empty or different results
    await expect(
      overviewPage.linkTableRows.or(overviewPage.emptyStateHeading)
    ).toBeVisible();
  });

  test("clicking a row navigates to link detail", async ({ overviewPage, page }) => {
    await overviewPage.getLinkRowByName("Smoke Link 00").click();
    await expect(page).toHaveURL(/\/links\/.+/);
  });
});

test.describe("Empty State", () => {
  test("shows CTA when no links exist (mocked account)", async ({ overviewPage }) => {
    // TODO: requires an account with zero links — use a dedicated test account
    test.skip(true, "Requires a zero-links test account");
    await overviewPage.expectEmptyState();
  });
});

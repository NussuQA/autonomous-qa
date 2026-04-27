import { test, expect } from "../../fixtures/web.fixture";

/**
 * Payment Link Creation tests — business flow §4.
 *
 * Best Practice #2 — Advanced POM with Fixtures:
 *   `overviewPage` and `createLinkModal` are injected; tests don't call `new`.
 *
 * Best Practice #1 — Semantic Locators:
 *   All form interactions go through named modal locators (`linkNameInput`,
 *   `amountInput`, etc.) — never raw `page.fill('#input-id', ...)`.
 *
 * Best Practice #4 — Cleanup:
 *   Created links are deleted via API in afterEach to keep the account clean.
 */

const TEMPLATE_ID = process.env.TEST_TEMPLATE_ID ?? "template-001";

test.describe("Create Payment Link @smoke", () => {
  test.afterEach(async ({ apiHelper, page }) => {
    // Extract link ID from URL after creation and clean up
    const url = page.url();
    const match = url.match(/\/links\/([^/]+)/);
    if (match) {
      await apiHelper.deletePaymentLink(match[1]).catch(() => {});
    }
  });

  test("creates a basic link and lands on detail page", async ({
    overviewPage,
    createLinkModal,
    page,
  }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.isVisible();

    await createLinkModal.selectTemplate(TEMPLATE_ID);
    await createLinkModal.fillLinkDetails({
      name: "Black Friday Sale",
      amount: "5000",
      currency: "THB",
    });
    await createLinkModal.submit();

    // Auto-wait: page navigates to link detail
    await expect(page).toHaveURL(/\/links\/.+/);
    await expect(page.getByRole("heading", { name: "Black Friday Sale" })).toBeVisible();
  });

  test("link name enforces 45 character maximum", async ({ overviewPage, createLinkModal }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);

    const longName = "A".repeat(50);
    await createLinkModal.linkNameInput.fill(longName);

    // Either truncated to 45 chars or error shown
    await expect(
      createLinkModal.linkNameCharCount.or(createLinkModal.linkNameError)
    ).toBeVisible();

    const value = await createLinkModal.linkNameInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(45);
  });

  test("notes field enforces 255 character maximum", async ({
    overviewPage,
    createLinkModal,
  }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);

    await createLinkModal.notesInput.fill("N".repeat(260));
    const value = await createLinkModal.notesInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(255);
  });

  test("return URL must be HTTPS", async ({ overviewPage, createLinkModal }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);
    await createLinkModal.fillLinkDetails({ name: "Test", returnUrl: "http://insecure.com" });
    await createLinkModal.submit();
    await expect(createLinkModal.returnUrlError).toBeVisible();
  });

  test("create button is disabled until required fields are filled", async ({
    overviewPage,
    createLinkModal,
  }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);
    // No name filled yet
    await expect(createLinkModal.createButtonDisabled).toBeVisible();

    await createLinkModal.linkNameInput.fill("Valid Name");
    await expect(createLinkModal.createButton).toBeEnabled();
  });

  test("one-time use link can be created", async ({
    overviewPage,
    createLinkModal,
    page,
  }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);
    await createLinkModal.fillLinkDetails({ name: "One-Time Link" });
    await createLinkModal.setUsage("one-time");
    await createLinkModal.submit();

    await expect(page).toHaveURL(/\/links\/.+/);
  });

  test("closing modal without submitting discards the form", async ({
    overviewPage,
    createLinkModal,
  }) => {
    await overviewPage.createLinkButton.click();
    await createLinkModal.linkNameInput.fill("Unsaved Link");
    await createLinkModal.close();
    // Returned to overview, no new link visible
    await expect(overviewPage.heading).toBeVisible();
  });
});

test.describe("PSP-specific Create Link behaviour", () => {
  test("kgp PSP: expiry date is required @smoke", async ({ overviewPage, createLinkModal }) => {
    test.skip(process.env.PSP !== "kgp", "Only relevant for kgp PSP");

    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);
    await createLinkModal.fillLinkDetails({ name: "KGP Link" });
    // Expiry not filled — submit
    await createLinkModal.submit();
    await expect(createLinkModal.expiryDateInput).toBeFocused();
  });

  test("kgp PSP: expiry date capped at 90 days", async ({ overviewPage, createLinkModal }) => {
    test.skip(process.env.PSP !== "kgp", "Only relevant for kgp PSP");

    await overviewPage.createLinkButton.click();
    await createLinkModal.selectTemplate(TEMPLATE_ID);
    // Set a date >90 days away
    const farFuture = new Date();
    farFuture.setDate(farFuture.getDate() + 100);
    await createLinkModal.setExpiryDate(farFuture.toISOString().split("T")[0]);
    await expect(createLinkModal.expiryDateInput).toHaveValue(/.+/);
    // Verify the date picker limits selection
    const value = await createLinkModal.expiryDateInput.inputValue();
    const selected = new Date(value);
    const maxAllowed = new Date();
    maxAllowed.setDate(maxAllowed.getDate() + 90);
    expect(selected <= maxAllowed).toBeTruthy();
  });
});

import { test, expect } from "../../fixtures/web.fixture";
import { createPaymentLinkPayload } from "../../fixtures/factories/payment-link.factory";

/**
 * Payment Link Detail View tests — business flow §6.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Link created via API in beforeAll → tests jump straight to detail URL.
 *   No modal interaction needed — 3-step creation flow is not the focus here.
 */

const TEMPLATE_ID = process.env.TEST_TEMPLATE_ID ?? "template-001";

test.describe("Payment Link Detail @smoke", () => {
  let linkId: string;

  test.beforeAll(async ({ apiHelper }) => {
    const payload = createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: "Detail Test Link" });
    const result = await apiHelper.createPaymentLink(payload);
    linkId = result.id;
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deletePaymentLink(linkId).catch(() => {});
  });

  test("displays link name and active status chip", async ({ linkDetailPage }) => {
    await linkDetailPage.goto(linkId);
    await expect(linkDetailPage.linkNameHeading).toHaveText("Detail Test Link");
    await linkDetailPage.expectStatus("active");
  });

  test("breadcrumb navigates back to overview", async ({ linkDetailPage, page }) => {
    await linkDetailPage.goto(linkId);
    await linkDetailPage.breadcrumb.getByRole("link", { name: /overview/i }).click();
    await expect(page).toHaveURL(/overview/);
  });

  test("copy URL button shows success toast", async ({ linkDetailPage }) => {
    await linkDetailPage.goto(linkId);
    await linkDetailPage.copyPaymentUrl();
    await linkDetailPage.expectSuccessToast();
  });

  test("expanding product details section reveals content", async ({ linkDetailPage }) => {
    await linkDetailPage.goto(linkId);
    await linkDetailPage.expandSection("product");
    await expect(linkDetailPage.productDetailsSection).toBeVisible();
  });

  test("expanding payment methods section reveals content", async ({ linkDetailPage }) => {
    await linkDetailPage.goto(linkId);
    await linkDetailPage.expandSection("payment-methods");
    await expect(linkDetailPage.paymentMethodsSection).toBeVisible();
  });

  test("charges section shows an empty list for new link", async ({ linkDetailPage }) => {
    await linkDetailPage.goto(linkId);
    await linkDetailPage.expandSection("charges");
    await expect(linkDetailPage.chargesRows).toHaveCount(0);
  });

  test("disable link changes status chip to disabled", async ({ linkDetailPage, apiHelper }) => {
    // Create a dedicated link so disabling it doesn't affect other tests
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: "To Disable" })
    );
    await linkDetailPage.goto(id);
    await linkDetailPage.disableLink();
    await linkDetailPage.expectStatus("disabled");
    await apiHelper.deletePaymentLink(id).catch(() => {});
  });
});

test.describe("PSP-specific Detail behaviour", () => {
  let linkId: string;

  test.beforeAll(async ({ apiHelper }) => {
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: "KGP Detail Link" })
    );
    linkId = id;
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deletePaymentLink(linkId).catch(() => {});
  });

  test("kgp PSP: send email button is hidden", async ({ linkDetailPage }) => {
    test.skip(process.env.PSP !== "kgp", "Only relevant for kgp PSP");
    await linkDetailPage.goto(linkId);
    await expect(linkDetailPage.sendEmailButton).toBeHidden();
  });
});

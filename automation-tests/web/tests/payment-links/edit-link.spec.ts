import { test, expect } from "../../fixtures/web.fixture";
import { createPaymentLinkPayload } from "../../fixtures/factories/payment-link.factory";

/**
 * Payment Link Editing tests — business flow §7.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Paid/expired links are set up via API (status change) rather than
 *   completing a full payment flow through the UI.
 */

const TEMPLATE_ID = process.env.TEST_TEMPLATE_ID ?? "template-001";

test.describe("Edit Payment Link @smoke", () => {
  let editableLinkId: string;

  test.beforeAll(async ({ apiHelper }) => {
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: "Editable Link" })
    );
    editableLinkId = id;
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deletePaymentLink(editableLinkId).catch(() => {});
  });

  test("edit page loads with current values pre-filled", async ({ linkEditPage }) => {
    await linkEditPage.goto(editableLinkId);
    await expect(linkEditPage.linkNameInput).toHaveValue("Editable Link");
  });

  test("save button is disabled until form is dirtied", async ({ linkEditPage }) => {
    await linkEditPage.goto(editableLinkId);
    await linkEditPage.expectSaveDisabled();
  });

  test("updating link name enables save and persists change", async ({
    linkEditPage,
    linkDetailPage,
  }) => {
    await linkEditPage.goto(editableLinkId);
    await linkEditPage.updateLinkName("Edited Link Name");
    await linkEditPage.save();

    // Verify the change was saved — navigate to detail and check heading
    await linkDetailPage.goto(editableLinkId);
    await expect(linkDetailPage.linkNameHeading).toHaveText("Edited Link Name");
  });

  test("updating notes saves successfully", async ({ linkEditPage }) => {
    await linkEditPage.goto(editableLinkId);
    await linkEditPage.updateNotes("Updated notes content.");
    await linkEditPage.save();
    await linkEditPage.expectSuccessToast();
  });

  test("cancel returns to detail page without saving", async ({
    linkEditPage,
    page,
  }) => {
    await linkEditPage.goto(editableLinkId);
    await linkEditPage.updateLinkName("Should Not Be Saved");
    await linkEditPage.cancelButton.click();
    await expect(page).toHaveURL(new RegExp(`/links/${editableLinkId}$`));
  });
});

test.describe("Edit blocked states", () => {
  test("paid link → edit page shows blocked banner", async ({
    linkEditPage,
    apiHelper,
  }) => {
    // TODO: set link status to 'paid' via API when endpoint is available
    test.skip(true, "Requires API endpoint to set link status to 'paid'");
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({ templateId: TEMPLATE_ID, name: "Paid Link" })
    );
    await linkEditPage.goto(id);
    await linkEditPage.expectEditBlocked();
    await apiHelper.deletePaymentLink(id).catch(() => {});
  });

  test("expired link → edit page shows blocked banner", async ({
    linkEditPage,
    apiHelper,
  }) => {
    // Create with past expiry — depends on API accepting past dates
    const { id } = await apiHelper.createPaymentLink(
      createPaymentLinkPayload({
        templateId: TEMPLATE_ID,
        name: "Expired Link",
        expiresAt: new Date(Date.now() - 86_400_000).toISOString(),
      })
    );
    await linkEditPage.goto(id);
    await linkEditPage.expectEditBlocked();
    await apiHelper.deletePaymentLink(id).catch(() => {});
  });
});

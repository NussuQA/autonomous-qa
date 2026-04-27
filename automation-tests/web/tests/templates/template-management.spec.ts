import { test, expect } from "../../fixtures/web.fixture";
import { createTeamPayload } from "../../fixtures/factories/team.factory";
import crypto from "crypto";

/**
 * Template Management tests — business flow §9.
 *
 * Best Practice #4 — API Shortcuts:
 *   Templates created during tests are cleaned up via API in afterEach/afterAll.
 *   The template gallery is opened from the overview page.
 */

const uid = () => crypto.randomBytes(3).toString("hex");

test.describe("Template Management @smoke", () => {
  const createdTemplateIds: string[] = [];

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.cleanup(createdTemplateIds.map((id) => ({ type: "template", id })));
  });

  test("template gallery opens from overview", async ({ overviewPage, page }) => {
    await overviewPage.createLinkButton.click();
    // The template step should be visible inside the create-link modal
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText(/select.*template/i)).toBeVisible();
  });

  test("create base template with name and payment methods", async ({
    overviewPage,
    createLinkModal,
    page,
    apiHelper,
  }) => {
    // Navigate to template management (Settings or modal gallery)
    await page.goto("/settings/templates");
    await expect(page.getByRole("heading", { name: /templates/i })).toBeVisible();

    // Click create new template
    await page.getByRole("button", { name: /create.*template/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const templateName = `Base Template ${uid()}`;
    await dialog.getByLabel(/template name/i).fill(templateName);
    // Select at least one payment method
    await dialog.getByRole("checkbox", { name: /credit card|card/i }).check();
    await dialog.getByRole("button", { name: /create|save/i }).click();

    // Template appears in gallery
    await expect(page.getByText(templateName)).toBeVisible();

    // Cleanup — extract id from URL or response
    // TODO: capture id from API response when template creation returns it
  });

  test("template name enforces 45 character limit", async ({ page }) => {
    await page.goto("/settings/templates");
    await page.getByRole("button", { name: /create.*template/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/template name/i).fill("T".repeat(50));
    const value = await dialog.getByLabel(/template name/i).inputValue();
    expect(value.length).toBeLessThanOrEqual(45);
  });

  test("at least one payment method must be selected to create", async ({ page }) => {
    await page.goto("/settings/templates");
    await page.getByRole("button", { name: /create.*template/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/template name/i).fill("No Methods Template");
    // Deselect all methods first (if any pre-checked)
    const checkboxes = dialog.getByRole("checkbox");
    const count = await checkboxes.count();
    for (let i = 0; i < count; i++) {
      if (await checkboxes.nth(i).isChecked()) {
        await checkboxes.nth(i).uncheck();
      }
    }
    await dialog.getByRole("button", { name: /create|save/i }).click();
    await expect(dialog.getByText(/at least one.*payment method/i)).toBeVisible();
  });

  test("NPA template type is hidden for icbc/ktc/kgp PSPs", async ({ page }) => {
    test.skip(
      !["icbc", "ktc", "kgp"].includes(process.env.PSP ?? ""),
      "Only relevant for icbc/ktc/kgp PSPs"
    );
    await page.goto("/settings/templates");
    await page.getByRole("button", { name: /create.*template/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("radio", { name: /npa|save.?card/i })).toBeHidden();
  });

  test("delete own template via confirmation dialog", async ({ page, apiHelper }) => {
    // Create via API then delete via UI
    const { id } = await apiHelper.createTemplate({
      name: `To Delete ${uid()}`,
      paymentMethods: ["card"],
    });

    await page.goto("/settings/templates");
    await expect(page.getByTestId(`template-${id}`)).toBeVisible();

    await page.getByTestId(`template-${id}`).getByRole("button", { name: /delete/i }).click();
    const dialog = page.getByRole("dialog", { name: /delete.*template/i });
    await dialog.getByRole("button", { name: /confirm|delete/i }).click();

    await expect(page.getByTestId(`template-${id}`)).toBeHidden();
    // Ensure API cleanup doesn't throw on 404
    await apiHelper.deleteTemplate(id).catch(() => {});
  });
});

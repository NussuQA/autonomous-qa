import { test, expect } from "../../fixtures/web.fixture";

/**
 * Settings — Branding tests — business flow §11.
 *
 * Best Practice #3 — Auto-Wait:
 *   `brandingPage.save()` asserts the success toast is visible before returning.
 *   No explicit waits needed.
 */

test.describe("Branding Settings @smoke", () => {
  test("branding page loads with current settings visible", async ({ brandingPage }) => {
    await expect(brandingPage.heading).toBeVisible();
    await expect(brandingPage.logoPreview.or(brandingPage.primaryColorInput)).toBeVisible();
  });

  test("admin can update primary color and save", async ({ brandingPage }) => {
    await brandingPage.updatePrimaryColor("#FF5733");
    await brandingPage.save();
  });

  test("admin can update accent color and save", async ({ brandingPage }) => {
    await brandingPage.updateAccentColor("#33C4FF");
    await brandingPage.save();
  });

  test("admin can change default language to Thai", async ({ brandingPage }) => {
    await brandingPage.setLanguage("th");
    await brandingPage.save();
    // Restore to English
    await brandingPage.setLanguage("en");
    await brandingPage.save();
  });
});

test.describe("Branding Settings — Role Restrictions", () => {
  test("store manager (mangr): can VIEW but save is restricted", async ({
    brandingPage,
    page,
  }) => {
    // Load the page with manager storageState
    // In practice, this spec would belong to the web-manager project
    // or use a page.context().storageState override
    test.skip(true, "Run under web-manager project or with manager storageState override");

    await expect(brandingPage.heading).toBeVisible();
    await brandingPage.expectSaveRestricted();
  });
});

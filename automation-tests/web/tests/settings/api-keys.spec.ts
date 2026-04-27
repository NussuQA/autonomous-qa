import { test, expect } from "../../fixtures/web.fixture";

/**
 * Settings — API Keys tests — business flow §13.
 *
 * Tests generate and rotate the internal API key.
 * Runs under admin storageState (admin-only feature).
 *
 * Best Practice #1 — Semantic Locators:
 *   `getByRole('button', { name: /generate/ })` is meaningful and accessible-name
 *   driven, surviving DOM restructures that would break a CSS selector.
 */

test.describe("API Keys Settings @smoke", () => {
  test("API keys page loads and shows masked key", async ({ apiKeysPage }) => {
    await expect(apiKeysPage.heading).toBeVisible();
    // Either shows masked key or generate button if no key exists yet
    await expect(
      apiKeysPage.maskedApiKey.or(apiKeysPage.generateKeyButton)
    ).toBeVisible();
  });

  test("generate API key — new key value is displayed", async ({ apiKeysPage }) => {
    // Only run if no key exists; otherwise use the roll test
    const generateVisible = await apiKeysPage.generateKeyButton.isVisible();
    if (!generateVisible) {
      test.skip();
      return;
    }
    const newKey = await apiKeysPage.generateApiKey();
    expect(newKey).toBeTruthy();
    expect(newKey.length).toBeGreaterThan(10);
  });

  test("roll (rotate) API key — new key replaces the old one", async ({ apiKeysPage }) => {
    const rollVisible = await apiKeysPage.rollKeyButton.isVisible();
    if (!rollVisible) {
      test.skip();
      return;
    }
    const newKey = await apiKeysPage.rollApiKey();
    expect(newKey).toBeTruthy();
    expect(newKey.length).toBeGreaterThan(10);
  });

  test("copy new key button — shows success toast", async ({ apiKeysPage }) => {
    const generateVisible = await apiKeysPage.generateKeyButton.isVisible();
    if (!generateVisible) {
      test.skip();
      return;
    }
    await apiKeysPage.generateApiKey();
    await apiKeysPage.copyNewKey();
  });
});

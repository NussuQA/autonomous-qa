import { test, expect } from "@playwright/test";
import { OverviewPage } from "../../pages/OverviewPage";
import { webConfig } from "../../config/web.config";

/**
 * Role-Based Access Control tests — business flow §24.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Each test block uses a different `storageState` so it starts already logged
 *   in as the correct role. No UI login required per test.
 *
 * Best Practice #5 — Smart Config:
 *   These tests run in the `web-manager` project (manager storageState) and also
 *   demonstrate overriding storageState per test block using `test.use()`.
 *
 * Tip: to run only RBAC tests:
 *   npx playwright test --project=web-manager tests/rbac/
 */

test.describe("Admin (full access)", () => {
  // Uses the default web-chromium admin storageState
  test("admin sees Create Team button on Teams page @smoke", async ({ page }) => {
    await page.goto(webConfig.routes.settings.teams);
    await expect(page.getByRole("button", { name: /create.*team/i })).toBeVisible();
  });

  test("admin sees API Keys settings link", async ({ page }) => {
    await page.goto(webConfig.routes.settings.apiKeys);
    await expect(page.getByRole("heading", { name: /api keys/i })).toBeVisible();
  });

  test("admin can access Webhooks settings", async ({ page }) => {
    await page.goto(webConfig.routes.settings.webhooks);
    await expect(page.getByRole("heading", { name: /webhook/i })).toBeVisible();
  });
});

test.describe("Store Manager (mangr)", () => {
  test.use({ storageState: webConfig.managerStorageState });

  test("manager cannot see Create Team button @smoke", async ({ page }) => {
    await page.goto(webConfig.routes.settings.teams);
    await expect(page.getByRole("button", { name: /create.*team/i })).toBeHidden();
  });

  test("manager cannot access API Keys settings (redirected or 403)", async ({ page }) => {
    await page.goto(webConfig.routes.settings.apiKeys);
    // Either redirected or shows access-denied message
    await expect(
      page.getByText(/access denied|not authorized|permission/i).or(
        page.getByRole("heading", { name: /overview/i })
      )
    ).toBeVisible();
  });

  test("manager can view overview links", async ({ page }) => {
    await page.goto(webConfig.routes.overview);
    await expect(page.getByRole("heading", { name: /payment links/i })).toBeVisible();
  });
});

test.describe("Link Generator (linkg)", () => {
  test.use({ storageState: webConfig.linkGeneratorStorageState });

  test("link generator can access overview and create link button @smoke", async ({ page }) => {
    await page.goto(webConfig.routes.overview);
    await expect(page.getByRole("button", { name: /create.*link/i })).toBeVisible();
  });

  test("link generator cannot create templates", async ({ page }) => {
    await page.goto("/settings/templates");
    // Either hidden or disabled
    const createBtn = page.getByRole("button", { name: /create.*template/i });
    const isVisible = await createBtn.isVisible();
    if (isVisible) {
      await expect(createBtn).toBeDisabled();
    } else {
      await expect(createBtn).toBeHidden();
    }
  });
});

test.describe("Template Creator (tmplc)", () => {
  test.use({ storageState: webConfig.templateCreatorStorageState });

  test("template creator can access template management @smoke", async ({ page }) => {
    await page.goto("/settings/templates");
    await expect(page.getByRole("button", { name: /create.*template/i })).toBeVisible();
  });

  test("template creator cannot create payment links", async ({ page }) => {
    await page.goto(webConfig.routes.overview);
    const createLinkBtn = page.getByRole("button", { name: /create.*link/i });
    const isVisible = await createLinkBtn.isVisible();
    if (isVisible) {
      await expect(createLinkBtn).toBeDisabled();
    } else {
      await expect(createLinkBtn).toBeHidden();
    }
  });
});

test.describe("Viewer (read-only)", () => {
  test.use({ storageState: webConfig.viewerStorageState });

  test("viewer can see payment link list @smoke", async ({ page }) => {
    await page.goto(webConfig.routes.overview);
    await expect(page.getByRole("heading", { name: /payment links/i })).toBeVisible();
  });

  test("viewer cannot see Create Link button", async ({ page }) => {
    await page.goto(webConfig.routes.overview);
    await expect(page.getByRole("button", { name: /create.*link/i })).toBeHidden();
  });

  test("viewer cannot access settings pages (API Keys, Webhooks, etc.)", async ({
    page,
  }) => {
    for (const route of [
      webConfig.routes.settings.apiKeys,
      webConfig.routes.settings.webhooks,
      webConfig.routes.settings.omiseKeys,
    ]) {
      await page.goto(route);
      await expect(
        page.getByText(/access denied|not authorized|permission/i).or(
          page.getByRole("heading", { name: /overview/i })
        )
      ).toBeVisible();
    }
  });
});

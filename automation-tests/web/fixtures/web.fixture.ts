import { test as base, type Page, type APIRequestContext } from "@playwright/test";
import {
  LoginPage,
  OverviewPage,
  CreateLinkModal,
  BulkCreateModal,
  PaymentLinkDetailPage,
  PaymentLinkEditPage,
  OnboardingPage,
  BrandingPage,
  ApiKeysPage,
  TeamsPage,
  TeamDetailPage,
} from "../pages";
import { ApiHelper } from "../helpers/api.helper";

/**
 * WebFixtures — typed fixture definitions for all page objects and helpers.
 *
 * Best Practice #2 — Advanced POM with Fixtures:
 *   Tests declare ONLY the fixtures they need. Playwright creates each page
 *   object lazily, and disposes the underlying browser context automatically.
 *   No manual `new LoginPage(page)` in test files — that coupling is here.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   `apiHelper` uses the test's built-in `request` context so it shares
 *   the session without extra overhead (no new browser context needed).
 */
type WebFixtures = {
  /** Pre-navigated login page (only for auth-spec tests) */
  loginPage: LoginPage;

  /** Pre-navigated overview / payment link list */
  overviewPage: OverviewPage;

  /** Create link modal (opened from overview) */
  createLinkModal: CreateLinkModal;

  /** Bulk create modal (opened from overview) */
  bulkCreateModal: BulkCreateModal;

  /** Payment link detail page */
  linkDetailPage: PaymentLinkDetailPage;

  /** Payment link edit page */
  linkEditPage: PaymentLinkEditPage;

  /** Onboarding page */
  onboardingPage: OnboardingPage;

  /** Settings › Branding */
  brandingPage: BrandingPage;

  /** Settings › Internal API Keys */
  apiKeysPage: ApiKeysPage;

  /** Settings › Teams list */
  teamsPage: TeamsPage;

  /** Settings › Team detail */
  teamDetailPage: TeamDetailPage;

  /**
   * API helper for creating / deleting test data without touching the UI.
   * Uses Playwright's built-in `request` fixture — no extra context overhead.
   */
  apiHelper: ApiHelper;
};

export const test = base.extend<WebFixtures>({
  loginPage: async ({ page }: { page: Page }, use: (page: LoginPage) => Promise<void>) => {
    const p = new LoginPage(page);
    await p.goto();
    await use(p);
  },

  overviewPage: async ({ page }: { page: Page }, use: (page: OverviewPage) => Promise<void>) => {
    const p = new OverviewPage(page);
    await p.goto();
    await use(p);
  },

  createLinkModal: async ({ page }: { page: Page }, use: (page: CreateLinkModal) => Promise<void>) => {
    await use(new CreateLinkModal(page));
  },

  bulkCreateModal: async ({ page }: { page: Page }, use: (page: BulkCreateModal) => Promise<void>) => {
    await use(new BulkCreateModal(page));
  },

  linkDetailPage: async ({ page }: { page: Page }, use: (page: PaymentLinkDetailPage) => Promise<void>) => {
    await use(new PaymentLinkDetailPage(page));
  },

  linkEditPage: async ({ page }: { page: Page }, use: (page: PaymentLinkEditPage) => Promise<void>) => {
    await use(new PaymentLinkEditPage(page));
  },

  onboardingPage: async ({ page }: { page: Page }, use: (page: OnboardingPage) => Promise<void>) => {
    const p = new OnboardingPage(page);
    await p.goto();
    await use(p);
  },

  brandingPage: async ({ page }: { page: Page }, use: (page: BrandingPage) => Promise<void>) => {
    const p = new BrandingPage(page);
    await p.goto();
    await use(p);
  },

  apiKeysPage: async ({ page }: { page: Page }, use: (page: ApiKeysPage) => Promise<void>) => {
    const p = new ApiKeysPage(page);
    await p.goto();
    await use(p);
  },

  teamsPage: async ({ page }: { page: Page }, use: (page: TeamsPage) => Promise<void>) => {
    const p = new TeamsPage(page);
    await p.goto();
    await use(p);
  },

  teamDetailPage: async ({ page }: { page: Page }, use: (page: TeamDetailPage) => Promise<void>) => {
    await use(new TeamDetailPage(page));
  },

  apiHelper: async (
    { request }: { request: APIRequestContext },
    use: (helper: ApiHelper) => Promise<void>
  ) => {
    await use(new ApiHelper(request));
  },
});

export { expect } from "@playwright/test";

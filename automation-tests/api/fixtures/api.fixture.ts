import { test as base, APIRequestContext } from "@playwright/test";
import fs from "fs";
import { apiConfig, CMS_AUTH_FILE } from "../config/api.config";
import {
  AuthService,
  PartnerService,
  ApplicationService,
  WebhookService,
} from "../services";
import { ProgramService } from "../services/ProgramService";
import type { AuthState } from "../types/api.types";

/**
 * Custom Playwright fixtures that implement "Hybrid" Authentication:
 *
 *   cmsRequest      — JWT Bearer token (CMS operator)
 *                     Token is obtained once in global.setup.ts and reused
 *                     across the test run to avoid repeated logins.
 *
 *   publicRequest   — X-API-Key header (partner / public API)
 *
 *   unauthRequest   — No auth header; used to test auth error paths.
 *
 * Services are bound to the appropriate request context and injected as
 * fixtures so tests declare their dependencies explicitly.
 */
type ApiFixtures = {
  /** No auth — for testing 401/403 paths */
  unauthRequest: APIRequestContext;
  /** CMS operator (JWT) */
  cmsRequest: APIRequestContext;
  /** Partner public API (API key) */
  publicRequest: APIRequestContext;

  authService: AuthService;
  partnerService: PartnerService;
  webhookService: WebhookService;

  /** Factory: returns a ProgramService scoped to a given partner */
  programServiceFor: (partnerId: string) => ProgramService;
  /** Factory: returns an ApplicationService scoped to a given program */
  applicationServiceFor: (programId: string) => ApplicationService;
};

export const test = base.extend<ApiFixtures>({
  unauthRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: apiConfig.baseUrl,
      extraHTTPHeaders: { "Content-Type": "application/json" },
    });
    await use(ctx);
    await ctx.dispose();
  },

  cmsRequest: async ({ playwright }, use) => {
    let token = "";
    if (fs.existsSync(CMS_AUTH_FILE)) {
      const state: AuthState = JSON.parse(fs.readFileSync(CMS_AUTH_FILE, "utf-8"));
      token = state.token;
    }
    const ctx = await playwright.request.newContext({
      baseURL: apiConfig.baseUrl,
      extraHTTPHeaders: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    await use(ctx);
    await ctx.dispose();
  },

  publicRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: apiConfig.publicApiUrl,
      extraHTTPHeaders: {
        "X-API-Key": process.env.PARTNER_API_KEY ?? "test-api-key",
        "Content-Type": "application/json",
      },
    });
    await use(ctx);
    await ctx.dispose();
  },

  authService: async ({ unauthRequest }, use) => {
    await use(new AuthService(unauthRequest, apiConfig.baseUrl));
  },

  partnerService: async ({ cmsRequest }, use) => {
    await use(new PartnerService(cmsRequest, apiConfig.baseUrl));
  },

  webhookService: async ({ unauthRequest }, use) => {
    await use(new WebhookService(unauthRequest, apiConfig.baseUrl));
  },

  programServiceFor: async ({ cmsRequest }, use) => {
    await use((partnerId: string) => new ProgramService(cmsRequest, apiConfig.baseUrl, partnerId));
  },

  applicationServiceFor: async ({ cmsRequest }, use) => {
    await use(
      (programId: string) => new ApplicationService(cmsRequest, apiConfig.baseUrl, programId)
    );
  },
});

export { expect } from "@playwright/test";

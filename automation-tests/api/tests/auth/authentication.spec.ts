import { test, expect } from "../../fixtures/api.fixture";
import { env } from "../../config/environments";

/**
 * Authentication Tests
 *
 * Coverage from test matrix §2 (Authentication Method Coverage):
 *   ✅ Email/password login — valid / wrong password / missing credentials
 *   ✅ Membership status enforcement — revoked user blocked
 *   ✅ API key auth — valid / missing / invalid
 *   🔲 Bearer session token (form link) — covered in merchant-form.spec.ts
 *   🔲 SSO login — requires Opn OIDC test environment
 */
test.describe("Authentication", () => {
  test.describe("POST /auth/login — email/password", () => {
    test("returns a JWT token for valid credentials", async ({ authService }) => {
      const response = await authService.login({
        email: env.CMS_EMAIL,
        password: env.CMS_PASSWORD,
      });

      // Schema validation happens inside authService.login() via Zod
      expect(response.token).toBeTruthy();
      expect(response.user.membership_status).toBe("active");
      expect(new Date(response.expires_at).getTime()).toBeGreaterThan(Date.now());
    });

    test("returns 401 INVALID_TOKEN for wrong password", async ({ unauthRequest }) => {
      const response = await unauthRequest.post("/auth/login", {
        data: { email: env.CMS_EMAIL, password: "definitely-wrong" },
      });

      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.code).toBe("INVALID_TOKEN");
    });

    test("returns 400 MISSING_TOKEN when body is empty", async ({ unauthRequest }) => {
      const response = await unauthRequest.post("/auth/login", { data: {} });

      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.code).toBe("MISSING_TOKEN");
    });

    test("returns 400 INVALID_REQUEST_PARAMETERS for malformed email", async ({
      unauthRequest,
    }) => {
      const response = await unauthRequest.post("/auth/login", {
        data: { email: "not-an-email", password: "password" },
      });

      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.code).toBe("INVALID_REQUEST_PARAMETERS");
    });
  });

  test.describe("Membership status enforcement", () => {
    test("blocks access for a user with revoked membership (403 FORBIDDEN)", async ({
      unauthRequest,
    }) => {
      const response = await unauthRequest.post("/auth/login", {
        data: {
          email: env.REVOKED_USER_EMAIL,
          password: env.REVOKED_USER_PASSWORD,
        },
      });

      expect(response.status()).toBe(403);
      const body = await response.json();
      expect(body.code).toBe("FORBIDDEN");
    });
  });

  test.describe("API key authentication — partner public API", () => {
    test("accepts a valid X-API-Key header", async ({ publicRequest }) => {
      // Health or list endpoint that requires API key
      const response = await publicRequest.get("/health");
      expect([200, 204]).toContain(response.status());
    });

    test("returns 401 MISSING_API_KEY when header is absent", async ({ playwright }) => {
      const ctx = await playwright.request.newContext({
        baseURL: process.env.PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
      });
      const response = await ctx.get("/programs/any-program-id/applications");

      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.code).toBe("MISSING_API_KEY");
      await ctx.dispose();
    });

    test("returns 401 INVALID_API_KEY for a bad key value", async ({ playwright }) => {
      const ctx = await playwright.request.newContext({
        baseURL: process.env.PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
        extraHTTPHeaders: { "X-API-Key": "invalid-garbage-key" },
      });
      const response = await ctx.get("/programs/any-program-id/applications");

      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.code).toBe("INVALID_API_KEY");
      await ctx.dispose();
    });
  });

  test.describe("Protected routes reject unauthenticated requests", () => {
    test("GET /partners returns 401 without auth header", async ({ unauthRequest }) => {
      const response = await unauthRequest.get("/partners");
      expect(response.status()).toBe(401);
    });
  });
});

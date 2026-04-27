import { test, expect, request } from "@playwright/test";
import { MatchersV3 } from "@pact-foundation/pact";
import { authProvider } from "./consumer";
import { AuthService } from "../../services";

/**
 * Auth API — Consumer-Driven Contract Tests
 *
 * These tests run against a Pact mock provider (not the real API).
 * They define what the consumer (this test suite / front-end) EXPECTS the
 * provider to return. The generated pact file in pacts/ is shared with the
 * provider team to verify their implementation matches.
 *
 * Key principle: if the provider changes a response shape that breaks a
 * consumer expectation captured here, the contract verification step fails —
 * catching breaking changes before they reach production.
 */
test.describe("Auth API — Consumer Contract", () => {
  test("POST /auth/login — valid credentials return a JWT token", async () => {
    await authProvider.addInteraction({
      states: [{ description: "a CMS user with active membership exists" }],
      uponReceiving: "a valid login request with email and password",
      withRequest: {
        method: "POST",
        path: "/auth/login",
        headers: { "Content-Type": "application/json" },
        body: {
          email: MatchersV3.string("admin@example.com"),
          password: MatchersV3.string("password"),
        },
      },
      willRespondWith: {
        status: 200,
        headers: {
          "Content-Type": MatchersV3.regex("application/json.*", "application/json"),
        },
        body: {
          token: MatchersV3.string("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"),
          expires_at: MatchersV3.iso8601DateTime("2024-12-31T23:59:59Z"),
          user: {
            id: MatchersV3.uuid("550e8400-e29b-41d4-a716-446655440000"),
            email: MatchersV3.email("admin@example.com"),
            first_name: MatchersV3.string("Admin"),
            last_name: MatchersV3.string("User"),
            org_id: MatchersV3.string("org-001"),
            membership_status: MatchersV3.regex(
              "^(active|pending|revoked)$",
              "active"
            ),
          },
        },
      },
    });

    await authProvider.executeTest(async (mockServer) => {
      const ctx = await request.newContext({ baseURL: mockServer.url });
      const authService = new AuthService(ctx, mockServer.url);

      const response = await authService.login({
        email: "admin@example.com",
        password: "password",
      });

      expect(response.token).toBeTruthy();
      expect(response.user.membership_status).toBe("active");
      expect(response.user.email).toBe("admin@example.com");
      expect(new Date(response.expires_at).getTime()).toBeGreaterThan(Date.now());

      await ctx.dispose();
    });
  });

  test("POST /auth/login — invalid credentials return 401 with INVALID_TOKEN", async () => {
    await authProvider.addInteraction({
      states: [{ description: "any state" }],
      uponReceiving: "a login request with wrong password",
      withRequest: {
        method: "POST",
        path: "/auth/login",
        headers: { "Content-Type": "application/json" },
        body: {
          email: MatchersV3.string("admin@example.com"),
          password: MatchersV3.string("wrong-password"),
        },
      },
      willRespondWith: {
        status: 401,
        body: {
          code: MatchersV3.string("INVALID_TOKEN"),
          message: MatchersV3.string("Invalid credentials"),
        },
      },
    });

    await authProvider.executeTest(async (mockServer) => {
      const ctx = await request.newContext({ baseURL: mockServer.url });

      const response = await ctx.post(`${mockServer.url}/auth/login`, {
        data: { email: "admin@example.com", password: "wrong-password" },
        headers: { "Content-Type": "application/json" },
      });

      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.code).toBe("INVALID_TOKEN");

      await ctx.dispose();
    });
  });

  test("POST /auth/login — revoked user returns 403 with FORBIDDEN", async () => {
    await authProvider.addInteraction({
      states: [{ description: "a user with revoked membership exists" }],
      uponReceiving: "a login request from a revoked user",
      withRequest: {
        method: "POST",
        path: "/auth/login",
        headers: { "Content-Type": "application/json" },
        body: {
          email: MatchersV3.string("revoked@example.com"),
          password: MatchersV3.string("password"),
        },
      },
      willRespondWith: {
        status: 403,
        body: {
          code: MatchersV3.string("FORBIDDEN"),
          message: MatchersV3.string("Access denied"),
        },
      },
    });

    await authProvider.executeTest(async (mockServer) => {
      const ctx = await request.newContext({ baseURL: mockServer.url });

      const response = await ctx.post(`${mockServer.url}/auth/login`, {
        data: { email: "revoked@example.com", password: "password" },
        headers: { "Content-Type": "application/json" },
      });

      expect(response.status()).toBe(403);
      expect((await response.json()).code).toBe("FORBIDDEN");

      await ctx.dispose();
    });
  });
});

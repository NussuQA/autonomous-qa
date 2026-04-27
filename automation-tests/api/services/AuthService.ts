import { APIRequestContext } from "@playwright/test";
import fs from "fs";
import { BaseService } from "./BaseService";
import { LoginResponseSchema, LoginResponse } from "../contracts/schemas/auth.schema";
import type { LoginRequest, AuthState } from "../types/api.types";

export class AuthService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  /** Email/password login — returns typed response validated against LoginResponseSchema */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.post("/auth/login", credentials, LoginResponseSchema);
  }

  /**
   * Login and persist the auth state to disk.
   * Called by global.setup.ts so downstream tests can re-use the token
   * without re-authenticating on every test file.
   */
  async loginAndSave(credentials: LoginRequest, filePath: string): Promise<AuthState> {
    const response = await this.login(credentials);
    const state: AuthState = {
      token: response.token,
      expiresAt: new Date(response.expires_at).getTime(),
    };
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
    return state;
  }

  /** External SSO login via Opn OIDC */
  async loginWithSso(externalToken: string): Promise<LoginResponse> {
    return this.post("/auth/sso", { external_token: externalToken }, LoginResponseSchema);
  }

  async logout(): Promise<void> {
    await this.rawPost("/auth/logout");
  }

  // ─── Raw variants for negative/edge-case tests ───────────────────────────

  async loginRaw(data: unknown) {
    return this.rawPost("/auth/login", data);
  }
}

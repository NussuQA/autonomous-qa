import path from "path";

export interface ApiConfig {
  baseUrl: string;
  adminApiUrl: string;
  publicApiUrl: string;
  /** External Core system — mocked via MSW in tests */
  coreApiUrl: string;
  /** AEX underwriting service — mocked via MSW in tests */
  aexApiUrl: string;
  /** Docusign — mocked via MSW in tests */
  docusignApiUrl: string;
  /** Twilio — mocked via MSW in tests */
  twilioApiUrl: string;
  timeout: number;
}

const env = process.env.TEST_ENV ?? "local";

const configs: Record<string, ApiConfig> = {
  local: {
    baseUrl: process.env.API_BASE_URL ?? "http://localhost:4000",
    adminApiUrl: process.env.ADMIN_API_URL ?? "http://localhost:4000/admin",
    publicApiUrl: process.env.PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
    coreApiUrl: process.env.CORE_API_URL ?? "http://localhost:9001",
    aexApiUrl: process.env.AEX_API_URL ?? "http://localhost:9002",
    docusignApiUrl: process.env.DOCUSIGN_API_URL ?? "http://localhost:9003",
    twilioApiUrl: process.env.TWILIO_API_URL ?? "http://localhost:9004",
    timeout: 30_000,
  },
  staging: {
    baseUrl: process.env.API_BASE_URL ?? "https://staging.onboarding.example.com",
    adminApiUrl: process.env.ADMIN_API_URL ?? "https://staging.onboarding.example.com/admin",
    publicApiUrl: process.env.PUBLIC_API_URL ?? "https://staging.onboarding.example.com/api/v1",
    coreApiUrl: process.env.CORE_API_URL ?? "https://staging.core.example.com",
    aexApiUrl: process.env.AEX_API_URL ?? "https://staging.aex.example.com",
    docusignApiUrl: process.env.DOCUSIGN_API_URL ?? "https://demo.docusign.net",
    twilioApiUrl: process.env.TWILIO_API_URL ?? "https://api.twilio.com",
    timeout: 60_000,
  },
};

export const apiConfig: ApiConfig = configs[env] ?? configs["local"];

export const AUTH_STORAGE_DIR = path.resolve(__dirname, "../fixtures/storage");
export const CMS_AUTH_FILE = path.join(AUTH_STORAGE_DIR, "cms-auth.json");
export const MERCHANT_AUTH_FILE = path.join(AUTH_STORAGE_DIR, "merchant-auth.json");

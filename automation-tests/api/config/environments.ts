/**
 * Typed environment variable helpers.
 * Use requireEnv() for variables that must be set; optionalEnv() for those with safe defaults.
 */

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Required environment variable "${name}" is not set. Check your .env file.`
    );
  }
  return value;
}

export function optionalEnv(name: string, defaultValue: string): string {
  return process.env[name] ?? defaultValue;
}

export const env = {
  CMS_EMAIL: optionalEnv("CMS_EMAIL", "admin@example.com"),
  CMS_PASSWORD: optionalEnv("CMS_PASSWORD", "password"),
  ORG_ID: optionalEnv("ORG_ID", "org-001"),
  PARTNER_API_KEY: optionalEnv("PARTNER_API_KEY", "test-api-key"),
  AEX_WEBHOOK_USERNAME: optionalEnv("AEX_WEBHOOK_USERNAME", "aex-user"),
  AEX_WEBHOOK_PASSWORD: optionalEnv("AEX_WEBHOOK_PASSWORD", "aex-pass"),
  DOCUSIGN_HMAC_KEY: optionalEnv("DOCUSIGN_HMAC_KEY", "docusign-hmac-key"),
  REVOKED_USER_EMAIL: optionalEnv("REVOKED_USER_EMAIL", "revoked@example.com"),
  REVOKED_USER_PASSWORD: optionalEnv("REVOKED_USER_PASSWORD", "password"),
  IS_CI: !!process.env.CI,
};

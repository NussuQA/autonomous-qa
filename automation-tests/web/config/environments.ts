import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

/**
 * Reads a required environment variable.
 * Throws at startup if the variable is not set, giving a clear
 * error message instead of cryptic failures deep in test code.
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Required environment variable "${name}" is not set. ` +
        `Copy automation-tests/web/.env.example to .env and fill in the values.`
    );
  }
  return value;
}

/**
 * Reads an optional environment variable, returning a default when absent.
 */
export function optionalEnv(name: string, defaultValue: string): string {
  return process.env[name] ?? defaultValue;
}

/**
 * Typed, validated access to all environment variables used by the web test suite.
 * Import `env` wherever you need a variable — never call process.env directly in tests.
 */
export const env = {
  /** Target environment: "local" | "staging" | "production" */
  TEST_ENV: optionalEnv("TEST_ENV", "local"),

  /** Application base URL */
  BASE_URL: optionalEnv("BASE_URL", "http://localhost:3000"),

  /** Admin user credentials (full access) */
  ADMIN_EMAIL: optionalEnv("ADMIN_EMAIL", "admin@example.com"),
  ADMIN_PASSWORD: optionalEnv("ADMIN_PASSWORD", "Admin@12345"),

  /** Store manager credentials */
  MANAGER_EMAIL: optionalEnv("MANAGER_EMAIL", "manager@example.com"),
  MANAGER_PASSWORD: optionalEnv("MANAGER_PASSWORD", "Manager@12345"),

  /** Link generator (linkg) credentials */
  LINK_GENERATOR_EMAIL: optionalEnv("LINK_GENERATOR_EMAIL", "linkg@example.com"),
  LINK_GENERATOR_PASSWORD: optionalEnv("LINK_GENERATOR_PASSWORD", "Linkg@12345"),

  /** Template creator (tmplc) credentials */
  TEMPLATE_CREATOR_EMAIL: optionalEnv("TEMPLATE_CREATOR_EMAIL", "tmplc@example.com"),
  TEMPLATE_CREATOR_PASSWORD: optionalEnv("TEMPLATE_CREATOR_PASSWORD", "Tmplc@12345"),

  /** Viewer (read-only) credentials */
  VIEWER_EMAIL: optionalEnv("VIEWER_EMAIL", "viewer@example.com"),
  VIEWER_PASSWORD: optionalEnv("VIEWER_PASSWORD", "Viewer@12345"),

  /** API base URL for shortcut calls (create/delete test data) */
  API_BASE_URL: optionalEnv("API_BASE_URL", "http://localhost:3000/api"),

  /** Bearer token for API helper calls (service account) */
  API_BEARER_TOKEN: optionalEnv("API_BEARER_TOKEN", ""),

  /** PSP subdomain: "kgp" | "ktc" | "icbc" | "jp" | "default" */
  PSP: optionalEnv("PSP", "default"),
} as const;

import { PactV3 } from "@pact-foundation/pact";
import path from "path";

/**
 * Pact consumer definitions.
 *
 * Each PactV3 instance represents a unique consumer→provider pair.
 * Pact generates one pact file per pair in the pacts/ directory.
 *
 * How to use the generated pact files:
 *   1. Run: npx playwright test --config=automation-tests/api/playwright.config.ts --project=contracts
 *   2. Generated files land in automation-tests/api/pacts/
 *   3. Share them with the provider team (or publish to a Pact Broker)
 *   4. Provider runs: npx pact-provider-verifier --pact-urls=./pacts/...
 */
const PACT_DIR = path.resolve(__dirname, "../../pacts");

/** Auth service contract */
export const authProvider = new PactV3({
  consumer: "dynamic-onboarding-consumer",
  provider: "dynamic-onboarding-auth-api",
  dir: PACT_DIR,
  port: 8765,
  logLevel: "warn",
});

/** Partner service contract */
export const partnerProvider = new PactV3({
  consumer: "dynamic-onboarding-consumer",
  provider: "dynamic-onboarding-partner-api",
  dir: PACT_DIR,
  port: 8766,
  logLevel: "warn",
});

/** Application service contract */
export const applicationProvider = new PactV3({
  consumer: "dynamic-onboarding-consumer",
  provider: "dynamic-onboarding-application-api",
  dir: PACT_DIR,
  port: 8767,
  logLevel: "warn",
});

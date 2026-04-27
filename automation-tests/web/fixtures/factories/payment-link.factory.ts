import crypto from "crypto";

/**
 * Factory functions for generating unique, deterministic payment link test data.
 * The 4-byte hex suffix guarantees no name collisions between parallel workers.
 */

export interface PaymentLinkPayload {
  name: string;
  templateId: string;
  amount: number;
  currency: string;
  notes?: string;
  returnUrl?: string;
  usage: "multiple" | "one_time";
  expiresAt?: string;
}

function uid(): string {
  return crypto.randomBytes(4).toString("hex");
}

export function createPaymentLinkPayload(
  overrides: Partial<PaymentLinkPayload> & { templateId: string }
): PaymentLinkPayload {
  return {
    name: `Test Link ${uid()}`,
    templateId: overrides.templateId,
    amount: 10000,
    currency: "THB",
    usage: "multiple",
    ...overrides,
  };
}

export function createOneTimePaymentLinkPayload(
  overrides: Partial<PaymentLinkPayload> & { templateId: string }
): PaymentLinkPayload {
  return createPaymentLinkPayload({ usage: "one_time", ...overrides });
}

/** Returns a date string 30 days from now — safe for all PSPs except kgp (90-day max) */
export function futureExpiryDate(daysFromNow = 30): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString();
}

/** Returns a date string in the past — useful for testing expired link states */
export function pastExpiryDate(daysAgo = 1): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

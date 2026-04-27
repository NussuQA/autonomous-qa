import crypto from "crypto";
import type { CreateApplicationRequest } from "../../types/api.types";

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString("hex")}`;
}

export function createApplicationPayload(
  overrides?: Partial<CreateApplicationRequest>
): CreateApplicationRequest {
  return {
    account_name: uid("merchant"),
    email: `${uid("merchant")}@example.com`,
    data: {},
    ...overrides,
  };
}

/** Payload without email — for testing optional email field */
export function createApplicationPayloadNoEmail(
  overrides?: Partial<CreateApplicationRequest>
): CreateApplicationRequest {
  return {
    account_name: uid("merchant"),
    data: {},
    ...overrides,
  };
}

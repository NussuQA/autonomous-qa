import crypto from "crypto";
import type { CreatePartnerRequest, CreateProgramRequest } from "../../types/api.types";

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString("hex")}`;
}

export function createPartnerPayload(
  overrides?: Partial<CreatePartnerRequest>
): CreatePartnerRequest {
  return {
    name: uid("partner"),
    external_id: uid("ext"),
    enabled_attributes: {
      bank_sponsorship_ids: [],
      association_ids: [],
      aex_model_ids: [],
      product_ids: [],
      bet_ids: [],
      fee_ids: [],
    },
    ...overrides,
  };
}

export function createProgramPayload(
  overrides?: Partial<CreateProgramRequest>
): CreateProgramRequest {
  return {
    name: uid("program"),
    description: "Test onboarding program",
    workflow_mode: "manual",
    config: {},
    ...overrides,
  };
}

import { z } from "zod";
import { PaginatedResponseSchema } from "./common.schema";

export const EnabledAttributesSchema = z.object({
  bank_sponsorship_ids: z.array(z.string()).optional(),
  association_ids: z.array(z.string()).optional(),
  aex_model_ids: z.array(z.string()).optional(),
  product_ids: z.array(z.string()).optional(),
  bet_ids: z.array(z.string()).optional(),
  fee_ids: z.array(z.string()).optional(),
  form_id: z.string().optional(),
});

export const PartnerSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  external_id: z.string().min(1),
  org_id: z.string(),
  status: z.enum(["active", "inactive"]),
  enabled_attributes: EnabledAttributesSchema,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const ProgramSchema = z.object({
  id: z.string().uuid(),
  partner_id: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  status: z.enum(["inactive", "active", "deactivated"]),
  workflow_mode: z.enum(["manual", "auto"]),
  config: z.record(z.unknown()),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const PaginatedPartnersSchema = PaginatedResponseSchema(PartnerSchema);
export const PaginatedProgramsSchema = PaginatedResponseSchema(ProgramSchema);

export type Partner = z.infer<typeof PartnerSchema>;
export type Program = z.infer<typeof ProgramSchema>;

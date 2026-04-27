import { z } from "zod";
import { PaginatedResponseSchema } from "./common.schema";

export const ApplicationStateSchema = z.enum([
  "started",
  "pendingMerchant",
  "pendingMSA",
  "msaSigned",
  "pendingUW",
  "uwApproved",
  "uwDeclined",
  "uwCancelled",
  "toBeReviewed",
  "accepted",
  "rejected",
]);

export const ApplicationSchema = z.object({
  id: z.string().uuid(),
  program_id: z.string().uuid(),
  partner_id: z.string().uuid(),
  account_name: z.string().min(1),
  email: z.string().email().optional(),
  state: ApplicationStateSchema,
  data: z.record(z.unknown()),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const PaginatedApplicationsSchema = PaginatedResponseSchema(ApplicationSchema);

export type Application = z.infer<typeof ApplicationSchema>;
export type ApplicationState = z.infer<typeof ApplicationStateSchema>;

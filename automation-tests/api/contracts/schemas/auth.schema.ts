import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  first_name: z.string(),
  last_name: z.string(),
  org_id: z.string(),
  membership_status: z.enum(["active", "pending", "revoked"]),
});

export const LoginResponseSchema = z.object({
  token: z.string().min(1),
  expires_at: z.string().datetime(),
  user: UserSchema,
});

export type User = z.infer<typeof UserSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

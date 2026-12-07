import { z } from "zod";

export const requestEmailVerificationSchema = z.object({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
}).strict();

export const verifyEmailSchema = requestEmailVerificationSchema.extend({
  code: z.string().regex(/^\d{6}$/),
}).strict();

export type RequestEmailVerificationInput = z.infer<
  typeof requestEmailVerificationSchema
>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

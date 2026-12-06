import { z } from "zod";

const strongPasswordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const requestResetSchema = z.object({
  email: z.email().max(254).transform((value) => value.toLowerCase()),
});

export const verifyResetCodeSchema = z.object({
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export const confirmResetSchema = z.object({
  resetToken: z.string().min(20).max(200),
  newPassword: strongPasswordSchema,
});

export type RequestResetInput = z.infer<typeof requestResetSchema>;
export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>;
export type ConfirmResetInput = z.infer<typeof confirmResetSchema>;
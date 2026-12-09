import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const registerSchema = z.object({
  userId: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .transform((userId) => userId.toLowerCase()),
  fullName: z.string().trim().min(2).max(100),
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: passwordSchema,
  dob: z.string().trim().min(1).max(20).optional(),
  gender: z.enum(["male", "female", "other", "non_binary", "prefer_not_to_say"]).optional(),
  fitnessGoal: z.enum(["fat_loss", "weight_loss", "muscle_gain", "posture", "general_fitness", "endurance"]).optional(),
  fitnessLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  dailyWorkoutMinutes: z.number().int().min(0).max(1440).optional(),
  preferredWorkoutSlot: z.string().trim().max(100).optional(),
  heightCm: z.number().min(30).max(300).optional(),
  weightKg: z.number().min(20).max(500).optional(),
  weeklyTargetDays: z.number().int().min(0).max(7).optional(),
  missionPledgeAccepted: z.boolean().optional(),
  avatarUrl: z.url().max(2048).optional(),
});

export const profileUpdateSchema = registerSchema
  .omit({ password: true })
  .partial()
  .strict();

export const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

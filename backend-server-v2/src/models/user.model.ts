import bcrypt from "bcryptjs";
import { Schema, model, type HydratedDocument } from "mongoose";

export interface IUser {
  userId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  passwordHash: string;
  dob?: string;
  gender?: "male" | "female" | "other" | "non_binary" | "prefer_not_to_say";
  fitnessGoal?: "fat_loss" | "weight_loss" | "muscle_gain" | "posture" | "general_fitness" | "endurance";
  fitnessLevel?: "beginner" | "intermediate" | "advanced";
  dailyWorkoutMinutes?: number;
  preferredWorkoutSlot?: string;
  heightCm?: number;
  weightKg?: number;
  weeklyTargetDays?: number;
  missionPledgeAccepted?: boolean;
  streakDays?: number;
  totalCaloriesBurned?: number;
  completedWorkouts?: number;
  avatarUrl?: string;
  role: "user" | "coach" | "admin";
}

const userSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerified: { type: Boolean, required: true, default: true },
    passwordHash: { type: String, required: true, select: false },
    dob: { type: String, trim: true },
    gender: {
      type: String,
      enum: ["male", "female", "other", "non_binary", "prefer_not_to_say"],
    },
    fitnessGoal: {
      type: String,
      enum: ["fat_loss", "weight_loss", "muscle_gain", "posture", "general_fitness", "endurance"],
      default: "general_fitness",
    },
    fitnessLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },
    dailyWorkoutMinutes: { type: Number, min: 0, max: 1440, default: 30 },
    preferredWorkoutSlot: { type: String, trim: true, maxlength: 100 },
    heightCm: { type: Number, min: 30, max: 300 },
    weightKg: { type: Number, min: 20, max: 500 },
    weeklyTargetDays: { type: Number, min: 0, max: 7, default: 3 },
    missionPledgeAccepted: { type: Boolean, default: false },
    streakDays: { type: Number, min: 0, default: 0 },
    totalCaloriesBurned: { type: Number, min: 0, default: 0 },
    completedWorkouts: { type: Number, min: 0, default: 0 },
    avatarUrl: { type: String, trim: true, maxlength: 2048 },
    role: {
      type: String,
      enum: ["user", "coach", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, returned) => {
          const publicData = returned as Record<string, unknown>;
          delete publicData.passwordHash;
          delete publicData.__v;
          return publicData;
      },
    },
  },
);

export type UserDocument = HydratedDocument<IUser>;

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, 12);

export const verifyPassword = (
  password: string,
  passwordHash: string,
): Promise<boolean> => bcrypt.compare(password, passwordHash);

export const User = model<IUser>("User", userSchema);

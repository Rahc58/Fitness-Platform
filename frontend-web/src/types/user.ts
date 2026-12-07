// src/types/user.ts
export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  emailVerified?: boolean;
  dob: string;
  gender: string;
  fitnessGoal: string;
  fitnessLevel: string;
  dailyWorkoutMinutes: number; // 90 to 150 minutes
  preferredWorkoutSlot: string; // e.g. "Morning (06:00 - 08:30)"
  heightCm: number;
  weightKg: number;
  weeklyTargetDays: number;
  missionPledgeAccepted: boolean;
  streakDays: number;
  totalCaloriesBurned: number;
  completedWorkouts: number;
  createdAt?: string;
  avatarUrl?: string;
  role?: "user" | "coach" | "admin";
}

export interface BackendUser {
  _id?: string;
  userId: string;
  fullName: string;
  email: string;
  emailVerified?: boolean;
  dob?: string;
  gender?: string;
  fitnessGoal?: string;
  fitnessLevel?: string;
  dailyWorkoutMinutes?: number;
  preferredWorkoutSlot?: string;
  heightCm?: number;
  weightKg?: number;
  weeklyTargetDays?: number;
  missionPledgeAccepted?: boolean;
  streakDays?: number;
  totalCaloriesBurned?: number;
  completedWorkouts?: number;
  createdAt?: string;
  avatarUrl?: string;
  role?: "user" | "coach" | "admin";
}

export interface WorkoutHistoryItem {
  id: string;
  date: string;
  exerciseName: string;
  durationMinutes: number;
  repsCompleted: number;
  accuracyScore: number;
  caloriesBurned: number;
}

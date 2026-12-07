// src/lib/userStore.ts
import { UserProfile, WorkoutHistoryItem } from "@/types/user";

const STORAGE_KEY = "aura_fit_user_profile";
const HISTORY_KEY = "aura_fit_workout_history";

export const defaultUserProfile: UserProfile = {
  userId: "athlete_alpha",
  fullName: "Alex Mercer",
  email: "athlete@aura.fit",
  dob: "2000-01-15",
  gender: "male",
  fitnessGoal: "muscle_gain",
  fitnessLevel: "intermediate",
  dailyWorkoutMinutes: 105, // default in range 90-150
  preferredWorkoutSlot: "Evening (18:00 - 20:00)",
  heightCm: 178,
  weightKg: 74,
  weeklyTargetDays: 5,
  missionPledgeAccepted: true,
  streakDays: 4,
  totalCaloriesBurned: 1840,
  completedWorkouts: 12,
};

export const sampleWorkoutHistory: WorkoutHistoryItem[] = [
  {
    id: "hist-1",
    date: "2026-11-29",
    exerciseName: "Squats Form Mastery",
    durationMinutes: 45,
    repsCompleted: 45,
    accuracyScore: 94.5,
    caloriesBurned: 320,
  },
  {
    id: "hist-2",
    date: "2026-11-28",
    exerciseName: "Pushup Biomechanics & Tempo",
    durationMinutes: 30,
    repsCompleted: 60,
    accuracyScore: 91.0,
    caloriesBurned: 240,
  },
  {
    id: "hist-3",
    date: "2026-11-26",
    exerciseName: "Athletic Mobility & Core",
    durationMinutes: 35,
    repsCompleted: 30,
    accuracyScore: 96.2,
    caloriesBurned: 280,
  },
];

export function getStoredUserProfile(): UserProfile {
  if (typeof window === "undefined") return defaultUserProfile;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultUserProfile;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultUserProfile;
  }
}

export function saveStoredUserProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("aura-fit-profile-change"));
}

export function clearStoredUserProfile(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("aura-fit-profile-change"));
}

export function getStoredWorkoutHistory(): WorkoutHistoryItem[] {
  if (typeof window === "undefined") return sampleWorkoutHistory;
  const raw = localStorage.getItem(HISTORY_KEY);
  if (!raw) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sampleWorkoutHistory));
    return sampleWorkoutHistory;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return sampleWorkoutHistory;
  }
}

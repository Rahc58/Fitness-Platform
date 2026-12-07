import type { BackendUser, UserProfile, WorkoutHistoryItem } from "@/types/user";
import type { MuscleGroup } from "@/data/drills";
import { apiRequest, storeAccessToken } from "./api-client";
import { saveStoredUserProfile } from "./userStore";

interface AuthResult {
  accessToken: string;
  user: BackendUser;
}

interface RegistrationResult {
  verificationRequired: true;
  email: string;
}

interface UserResult {
  user: BackendUser;
}

interface UsersListResult {
  users: BackendUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface BackendWorkout {
  _id: string;
  exerciseName: string;
  muscleGroup: string;
  durationMinutes: number;
  repsCompleted: number;
  accuracyScore: number;
  caloriesBurned: number;
  completedAt: string;
}

interface WorkoutsListResult {
  workouts: BackendWorkout[];
}

interface WorkoutCreateResult {
  workout: BackendWorkout;
}

const toLocalDateKey = (timestamp: string): string => {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export type TrainingJourneyStage = "travelling" | "gym" | "warmup" | "training";

export interface TrainingSet {
  setNumber: number;
  reps: number;
  durationSeconds: number;
  completedAt: string;
}

export interface TrainingExercise {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  sets: TrainingSet[];
}

export interface TrainingSessionRecord {
  _id: string;
  status: "in_progress" | "completed";
  currentStage: TrainingJourneyStage;
  startedAt: string;
  completedAt?: string;
  durationSeconds?: number;
  exercises: TrainingExercise[];
}

export interface DailyStepRecord {
  date: string;
  steps: number;
  syncedAt: string;
}

export interface GoogleFitStepsResult {
  connected: boolean;
  dailySteps: DailyStepRecord[];
}

interface TrainingSessionResult {
  session: TrainingSessionRecord;
}

export interface TrainingSetPayload {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  setNumber: number;
  reps: number;
  durationSeconds: number;
}

export interface RegisterPayload {
  userId: string;
  fullName: string;
  email: string;
  password: string;
  dob: string;
  gender: string;
  fitnessGoal: string;
  fitnessLevel: string;
}

export type ProfileUpdatePayload = Partial<
  Omit<UserProfile, "streakDays" | "totalCaloriesBurned" | "completedWorkouts">
>;

export const toUserProfile = (user: BackendUser): UserProfile => ({
  userId: user.userId,
  fullName: user.fullName,
  email: user.email,
  dob: user.dob ?? "",
  gender: user.gender ?? "",
  fitnessGoal: user.fitnessGoal ?? "general_fitness",
  fitnessLevel: user.fitnessLevel ?? "beginner",
  dailyWorkoutMinutes: user.dailyWorkoutMinutes ?? 30,
  preferredWorkoutSlot: user.preferredWorkoutSlot ?? "",
  heightCm: user.heightCm ?? 0,
  weightKg: user.weightKg ?? 0,
  weeklyTargetDays: user.weeklyTargetDays ?? 3,
  missionPledgeAccepted: user.missionPledgeAccepted ?? false,
  streakDays: user.streakDays ?? 0,
  totalCaloriesBurned: user.totalCaloriesBurned ?? 0,
  completedWorkouts: user.completedWorkouts ?? 0,
  ...(user.emailVerified === undefined ? {} : { emailVerified: user.emailVerified }),
  ...(user.createdAt === undefined ? {} : { createdAt: user.createdAt }),
  ...(user.avatarUrl === undefined ? {} : { avatarUrl: user.avatarUrl }),
  ...(user.role === undefined ? {} : { role: user.role }),
});

const saveSession = (accessToken: string, user: BackendUser): UserProfile => {
  storeAccessToken(accessToken);
  const profile = toUserProfile(user);
  saveStoredUserProfile(profile);
  return profile;
};

export const register = async (
  input: RegisterPayload,
): Promise<{ email: string }> => {
  const result = await apiRequest<RegistrationResult>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return { email: result.email };
};

export const requestEmailVerification = async (email: string): Promise<void> => {
  await apiRequest<{ accepted: boolean }>("/auth/email-verification/request", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

export const verifyAccountEmail = async (
  email: string,
  code: string,
): Promise<UserProfile> => {
  const result = await apiRequest<AuthResult>("/auth/email-verification/verify", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
  return saveSession(result.accessToken, result.user);
};

export const login = async (
  identifier: string,
  password: string,
): Promise<UserProfile> => {
  const result = await apiRequest<AuthResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  });
  return saveSession(result.accessToken, result.user);
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  await apiRequest<{ accepted: boolean }>("/auth/password-reset/request", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

export const verifyPasswordResetCode = async (
  email: string,
  code: string,
): Promise<string> => {
  const result = await apiRequest<{ resetToken: string }>(
    "/auth/password-reset/verify",
    {
      method: "POST",
      body: JSON.stringify({ email, code }),
    },
  );
  return result.resetToken;
};

export const confirmPasswordReset = async (
  resetToken: string,
  newPassword: string,
): Promise<void> => {
  await apiRequest<{ updated: boolean }>("/auth/password-reset/confirm", {
    method: "POST",
    body: JSON.stringify({ resetToken, newPassword }),
  });
};

export const fetchCurrentUser = async (): Promise<UserProfile> => {
  const result = await apiRequest<UserResult>("/auth/me");
  const profile = toUserProfile(result.user);
  saveStoredUserProfile(profile);
  return profile;
};

export const updateCurrentUser = async (
  input: ProfileUpdatePayload,
): Promise<UserProfile> => {
  const result = await apiRequest<UserResult>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  const profile = toUserProfile(result.user);
  saveStoredUserProfile(profile);
  return profile;
};

export const fetchAllUsers = async (search = ""): Promise<UserProfile[]> => {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : "";
  const result = await apiRequest<UsersListResult>(`/users${query}`);
  return result.users.map(toUserProfile);
};

export const fetchWorkoutHistory = async (
  limit = 30,
): Promise<WorkoutHistoryItem[]> => {
  const result = await apiRequest<WorkoutsListResult>(
    `/workouts?limit=${encodeURIComponent(String(limit))}`,
  );
  return result.workouts.map((workout) => ({
    id: workout._id,
    date: workout.completedAt ? toLocalDateKey(workout.completedAt) : "",
    exerciseName: workout.exerciseName,
    durationMinutes: workout.durationMinutes,
    repsCompleted: workout.repsCompleted,
    accuracyScore: workout.accuracyScore,
    caloriesBurned: workout.caloriesBurned,
  }));
};

export const logWorkoutSession = async (input: {
  exerciseName: string;
  muscleGroup: "Chest" | "Back" | "Shoulders" | "Biceps" | "Triceps" | "Legs";
  durationMinutes: number;
  repsCompleted: number;
  accuracyScore: number;
  caloriesBurned: number;
}): Promise<WorkoutHistoryItem> => {
  const result = await apiRequest<WorkoutCreateResult>("/workouts", {
    method: "POST",
    body: JSON.stringify(input),
  });
  const workout = result.workout;

  return {
    id: workout._id,
    date: toLocalDateKey(workout.completedAt || new Date().toISOString()),
    exerciseName: workout.exerciseName,
    durationMinutes: workout.durationMinutes,
    repsCompleted: workout.repsCompleted,
    accuracyScore: workout.accuracyScore,
    caloriesBurned: workout.caloriesBurned,
  };
};

export const startTrainingSession = async (): Promise<TrainingSessionRecord> => {
  const result = await apiRequest<TrainingSessionResult>("/training-sessions", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return result.session;
};

export const updateTrainingJourneyStage = async (
  sessionId: string,
  stage: TrainingJourneyStage,
): Promise<TrainingSessionRecord> => {
  const result = await apiRequest<TrainingSessionResult>(
    `/training-sessions/${encodeURIComponent(sessionId)}/stage`,
    {
      method: "PATCH",
      body: JSON.stringify({ stage }),
    },
  );
  return result.session;
};

export const saveTrainingSet = async (
  sessionId: string,
  input: TrainingSetPayload,
): Promise<TrainingSessionRecord> => {
  const result = await apiRequest<TrainingSessionResult>(
    `/training-sessions/${encodeURIComponent(sessionId)}/sets`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return result.session;
};

export const finishTrainingSession = async (
  sessionId: string,
): Promise<TrainingSessionRecord> => {
  const result = await apiRequest<TrainingSessionResult>(
    `/training-sessions/${encodeURIComponent(sessionId)}/complete`,
    {
      method: "POST",
      body: JSON.stringify({}),
    },
  );
  return result.session;
};
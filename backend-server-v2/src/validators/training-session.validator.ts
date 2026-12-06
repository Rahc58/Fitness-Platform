import { z } from "zod";

const muscleGroups = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Core",
] as const;

export const startTrainingSessionSchema = z.object({}).strict();

export const updateTrainingStageSchema = z
  .object({
    stage: z.enum(["travelling", "gym", "warmup", "training"]),
  })
  .strict();

export const addTrainingSetSchema = z
  .object({
    exerciseId: z.string().trim().min(1).max(80),
    exerciseName: z.string().trim().min(1).max(120),
    muscleGroup: z.enum(muscleGroups),
    setNumber: z.number().int().min(1).max(50),
    reps: z.number().int().min(0).max(500),
    durationSeconds: z.number().int().min(0).max(3600),
  })
  .strict()
  .refine((set) => set.reps > 0 || set.durationSeconds > 0, {
    message: "A set must include reps or a duration",
    path: ["reps"],
  });

export const completeTrainingSessionSchema = z.object({}).strict();

export type AddTrainingSetInput = z.infer<typeof addTrainingSetSchema>;
export type UpdateTrainingStageInput = z.infer<typeof updateTrainingStageSchema>;

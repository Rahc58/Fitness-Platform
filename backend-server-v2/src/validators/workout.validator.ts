import { z } from "zod";

export const logWorkoutSchema = z.object({
  exerciseName: z.string().trim().min(2).max(120),
  muscleGroup: z.enum(["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Legs"]),
  durationMinutes: z.number().min(1).max(600),
  repsCompleted: z.number().int().min(0).max(10000),
  accuracyScore: z.number().min(0).max(100),
  caloriesBurned: z.number().min(0).max(10000),
});

export type LogWorkoutInput = z.infer<typeof logWorkoutSchema>;

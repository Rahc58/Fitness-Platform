import { Schema, model, type HydratedDocument, Types } from "mongoose";

export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Biceps"
  | "Triceps"
  | "Legs";

export interface IWorkout {
  userId: Types.ObjectId;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  durationMinutes: number;
  repsCompleted: number;
  accuracyScore: number;
  caloriesBurned: number;
  completedAt: Date;
}

const workoutSchema = new Schema<IWorkout>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    exerciseName: { type: String, required: true, trim: true, maxlength: 120 },
    muscleGroup: {
      type: String,
      enum: ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Legs"],
      required: true,
    },
    durationMinutes: { type: Number, required: true, min: 1, max: 600 },
    repsCompleted: { type: Number, required: true, min: 0, max: 10000 },
    accuracyScore: { type: Number, required: true, min: 0, max: 100 },
    caloriesBurned: { type: Number, required: true, min: 0, max: 10000 },
    completedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, returned) => {
        const clean = returned as Record<string, unknown>;
        delete clean.__v;
        return clean;
      },
    },
  },
);

export type WorkoutDocument = HydratedDocument<IWorkout>;

export const Workout = model<IWorkout>("Workout", workoutSchema);

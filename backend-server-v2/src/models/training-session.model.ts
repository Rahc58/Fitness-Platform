import { Schema, model, type HydratedDocument, Types } from "mongoose";

export type TrainingMuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Biceps"
  | "Triceps"
  | "Legs"
  | "Core";

export type TrainingJourneyStage = "travelling" | "gym" | "warmup" | "training";

export interface TrainingSet {
  setNumber: number;
  reps: number;
  durationSeconds: number;
  completedAt: Date;
}

export interface TrainingExercise {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: TrainingMuscleGroup;
  sets: TrainingSet[];
}

export interface ITrainingSession {
  userId: Types.ObjectId;
  status: "in_progress" | "completed";
  currentStage: TrainingJourneyStage;
  startedAt: Date;
  lastActivityAt: Date;
  completedAt?: Date;
  durationSeconds?: number;
  exercises: TrainingExercise[];
}

const setSchema = new Schema<TrainingSet>(
  {
    setNumber: { type: Number, required: true, min: 1 },
    reps: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, required: true, min: 0 },
    completedAt: { type: Date, required: true },
  },
  { _id: false },
);

const exerciseSchema = new Schema<TrainingExercise>(
  {
    exerciseId: { type: String, required: true, trim: true, maxlength: 80 },
    exerciseName: { type: String, required: true, trim: true, maxlength: 120 },
    muscleGroup: {
      type: String,
      enum: ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Legs", "Core"],
      required: true,
    },
    sets: { type: [setSchema], default: [] },
  },
  { _id: false },
);

const trainingSessionSchema = new Schema<ITrainingSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress",
      required: true,
    },
    currentStage: {
      type: String,
      enum: ["travelling", "gym", "warmup", "training"],
      default: "travelling",
      required: true,
    },
    startedAt: { type: Date, required: true },
    lastActivityAt: { type: Date, required: true },
    completedAt: { type: Date },
    durationSeconds: { type: Number, min: 0 },
    exercises: { type: [exerciseSchema], default: [] },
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

trainingSessionSchema.index({ userId: 1, startedAt: -1 });

export type TrainingSessionDocument = HydratedDocument<ITrainingSession>;
export const TrainingSession = model<ITrainingSession>(
  "TrainingSession",
  trainingSessionSchema,
);

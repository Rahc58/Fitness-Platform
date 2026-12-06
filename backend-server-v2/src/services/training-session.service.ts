import { Types } from "mongoose";
import {
  TrainingSession,
  type TrainingSessionDocument,
} from "../models/training-session.model";
import type {
  AddTrainingSetInput,
  UpdateTrainingStageInput,
} from "../validators/training-session.validator";
import { AppError } from "../utils/app-error";

const findOwnedSession = async (
  sessionId: string,
  userId: Types.ObjectId,
): Promise<TrainingSessionDocument> => {
  const session = await TrainingSession.findOne({ _id: sessionId, userId });
  if (!session) {
    throw new AppError(404, "Training session not found", "TRAINING_SESSION_NOT_FOUND");
  }
  return session;
};

export const startTrainingSession = async (
  userId: Types.ObjectId,
): Promise<TrainingSessionDocument> => {
  const now = new Date();
  return TrainingSession.create({
    userId,
    status: "in_progress",
    currentStage: "travelling",
    startedAt: now,
    lastActivityAt: now,
    exercises: [],
  });
};

export const updateTrainingStage = async (
  sessionId: string,
  userId: Types.ObjectId,
  input: UpdateTrainingStageInput,
): Promise<TrainingSessionDocument> => {
  const session = await findOwnedSession(sessionId, userId);
  if (session.status !== "in_progress") {
    throw new AppError(409, "This training session is already complete", "SESSION_COMPLETED");
  }

  session.currentStage = input.stage;
  session.lastActivityAt = new Date();
  await session.save();
  return session;
};

export const addTrainingSet = async (
  sessionId: string,
  userId: Types.ObjectId,
  input: AddTrainingSetInput,
): Promise<TrainingSessionDocument> => {
  const session = await findOwnedSession(sessionId, userId);
  if (session.status !== "in_progress") {
    throw new AppError(409, "This training session is already complete", "SESSION_COMPLETED");
  }

  let exercise = session.exercises.find((item) => item.exerciseId === input.exerciseId);
  if (exercise) {
    if (
      exercise.exerciseName !== input.exerciseName ||
      exercise.muscleGroup !== input.muscleGroup
    ) {
      throw new AppError(409, "Exercise details cannot change within a session", "EXERCISE_CONFLICT");
    }

    const existing = exercise.sets.find((set) => set.setNumber === input.setNumber);
    if (existing) {
      if (existing.reps === input.reps && existing.durationSeconds === input.durationSeconds) {
        return session;
      }
      throw new AppError(409, "That set number already has different data", "SET_CONFLICT");
    }

    if (input.setNumber !== exercise.sets.length + 1) {
      throw new AppError(409, "Sets must be saved in order", "SET_ORDER_INVALID");
    }
  } else {
    if (input.setNumber !== 1) {
      throw new AppError(409, "The first set must be numbered 1", "SET_ORDER_INVALID");
    }
    session.exercises.push({
      exerciseId: input.exerciseId,
      exerciseName: input.exerciseName,
      muscleGroup: input.muscleGroup,
      sets: [],
    });
    exercise = session.exercises[session.exercises.length - 1];
  }

  if (!exercise) {
    throw new AppError(500, "Could not add training exercise", "TRAINING_EXERCISE_ERROR");
  }

  const now = new Date();
  exercise.sets.push({
    setNumber: input.setNumber,
    reps: input.reps,
    durationSeconds: input.durationSeconds,
    completedAt: now,
  });
  session.lastActivityAt = now;
  await session.save();
  return session;
};

export const completeTrainingSession = async (
  sessionId: string,
  userId: Types.ObjectId,
): Promise<TrainingSessionDocument> => {
  const session = await findOwnedSession(sessionId, userId);
  if (session.status === "completed") return session;

  if (!session.exercises.some((exercise) => exercise.sets.length > 0)) {
    throw new AppError(400, "Complete at least one set before finishing", "EMPTY_TRAINING_SESSION");
  }

  const completedAt = new Date();
  session.status = "completed";
  session.currentStage = "training";
  session.completedAt = completedAt;
  session.lastActivityAt = completedAt;
  session.durationSeconds = Math.max(
    0,
    Math.floor((completedAt.getTime() - session.startedAt.getTime()) / 1000),
  );
  await session.save();
  return session;
};


import type { RequestHandler } from "express";
import { Types } from "mongoose";
import {
  addTrainingSet,
  completeTrainingSession,
  startTrainingSession,
  updateTrainingStage,
} from "../services/training-session.service";
import type {
  AddTrainingSetInput,
  UpdateTrainingStageInput,
} from "../validators/training-session.validator";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import { ok } from "../utils/api-response";

const getSessionId = (value: string | string[] | undefined): string => {
  if (typeof value !== "string" || !Types.ObjectId.isValid(value)) {
    throw new AppError(400, "Invalid training session ID", "INVALID_SESSION_ID");
  }
  return value;
};

export const startTrainingSessionHandler: RequestHandler = asyncHandler(async (req, res) => {
  const session = await startTrainingSession(req.authenticatedUser!.id);
  res.status(201).json(ok("Training journey started", { session }));
});

export const updateTrainingStageHandler: RequestHandler = asyncHandler(async (req, res) => {
  const session = await updateTrainingStage(
    getSessionId(req.params.sessionId),
    req.authenticatedUser!.id,
    req.body as UpdateTrainingStageInput,
  );
  res.status(200).json(ok("Training stage updated", { session }));
});

export const addTrainingSetHandler: RequestHandler = asyncHandler(async (req, res) => {
  const session = await addTrainingSet(
    getSessionId(req.params.sessionId),
    req.authenticatedUser!.id,
    req.body as AddTrainingSetInput,
  );
  res.status(201).json(ok("Training set saved", { session }));
});

export const completeTrainingSessionHandler: RequestHandler = asyncHandler(async (req, res) => {
  const session = await completeTrainingSession(
    getSessionId(req.params.sessionId),
    req.authenticatedUser!.id,
  );
  res.status(200).json(ok("Training session completed", { session }));
});


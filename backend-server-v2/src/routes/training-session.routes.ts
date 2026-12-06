import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import {
  addTrainingSetHandler,
  completeTrainingSessionHandler,
  startTrainingSessionHandler,
  updateTrainingStageHandler,
} from "../controllers/training-session.controller";
import {
  addTrainingSetSchema,
  completeTrainingSessionSchema,
  startTrainingSessionSchema,
  updateTrainingStageSchema,
} from "../validators/training-session.validator";

export const trainingSessionRoutes = Router();

trainingSessionRoutes.post(
  "/",
  authenticate,
  validateBody(startTrainingSessionSchema),
  startTrainingSessionHandler,
);
trainingSessionRoutes.patch(
  "/:sessionId/stage",
  authenticate,
  validateBody(updateTrainingStageSchema),
  updateTrainingStageHandler,
);
trainingSessionRoutes.post(
  "/:sessionId/sets",
  authenticate,
  validateBody(addTrainingSetSchema),
  addTrainingSetHandler,
);
trainingSessionRoutes.post(
  "/:sessionId/complete",
  authenticate,
  validateBody(completeTrainingSessionSchema),
  completeTrainingSessionHandler,
);

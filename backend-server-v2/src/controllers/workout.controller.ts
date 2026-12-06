import type { RequestHandler } from "express";
import { getUserWorkoutHistory, logUserWorkout } from "../services/workout.service";
import type { LogWorkoutInput } from "../validators/workout.validator";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";

export const logWorkout: RequestHandler = asyncHandler(async (req, res) => {
  const workout = await logUserWorkout(
    req.authenticatedUser!.id,
    req.body as LogWorkoutInput,
  );
  res.status(201).json(ok("Workout logged", { workout }));
});

export const getWorkoutHistory: RequestHandler = asyncHandler(async (req, res) => {
  const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : 30;
  const workouts = await getUserWorkoutHistory(
    req.authenticatedUser!.id,
    Number.isFinite(limit) ? limit : 30,
  );
  res.status(200).json(ok("Workout history fetched", { workouts }));
});

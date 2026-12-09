import { Router } from "express";
import { getWorkoutHistory, logWorkout } from "../controllers/workout.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { logWorkoutSchema } from "../validators/workout.validator";

export const workoutRoutes = Router();

workoutRoutes.get("/", authenticate, getWorkoutHistory);
workoutRoutes.post("/", authenticate, validateBody(logWorkoutSchema), logWorkout);

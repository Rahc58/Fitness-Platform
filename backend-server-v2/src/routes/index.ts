import { Router } from "express";
import { healthRoutes } from "./health.routes";
import { authRoutes } from "./auth.routes";
import { userRoutes } from "./user.routes";
import { workoutRoutes } from "./workout.routes";
import { aiAssistantRoutes } from "./ai-assistant.routes";
import { trainingSessionRoutes } from "./training-session.routes";

export const routes = Router();

routes.use("/health", healthRoutes);
routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/workouts", workoutRoutes);
routes.use("/training-sessions", trainingSessionRoutes);
routes.use("/ai-assistant", aiAssistantRoutes);
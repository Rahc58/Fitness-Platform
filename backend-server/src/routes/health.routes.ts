import { Router } from "express";
import {
  disconnectGoogleFitAccount,
  getGoogleFitAuthorizationUrl,
  googleFitCallback,
  syncSteps,
} from "../controllers/health.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { syncStepsSchema } from "../validators/health.validator";
import { ok } from "../utils/api-response";

export const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  res.status(200).json(
    ok("Backend is healthy", {
      status: "ok",
      timestamp: new Date().toISOString(),
    }),
  );
});

healthRoutes.get("/google/callback", googleFitCallback);
healthRoutes.post("/google/connection-url", authenticate, getGoogleFitAuthorizationUrl);
healthRoutes.delete("/google/connection", authenticate, disconnectGoogleFitAccount);
healthRoutes.post("/steps/sync", authenticate, validateBody(syncStepsSchema), syncSteps);

import type { RequestHandler } from "express";
import { env } from "../config/env";
import {
  completeGoogleFitAuthorization,
  createGoogleFitAuthorizationUrl,
  disconnectGoogleFit,
  syncGoogleFitSteps,
} from "../services/health.service";
import type { SyncStepsInput } from "../validators/health.validator";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";
import { AppError } from "../utils/app-error";

export const getGoogleFitAuthorizationUrl: RequestHandler = asyncHandler(async (req, res) => {
  const authorizationUrl = await createGoogleFitAuthorizationUrl(
    req.authenticatedUser!.id,
  );
  res.status(200).json(ok("Google Fit authorization URL created", { authorizationUrl }));
});

export const googleFitCallback: RequestHandler = asyncHandler(async (req, res) => {
  if (typeof req.query.error === "string") {
    throw new AppError(400, "Google Fit authorization was not completed.", "GOOGLE_FIT_AUTHORIZATION_DECLINED");
  }
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  if (!code || !state) {
    throw new AppError(400, "Google Fit returned an incomplete authorization response.", "GOOGLE_FIT_INVALID_CALLBACK");
  }

  await completeGoogleFitAuthorization(code, state);
  const dashboardUrl = new URL("/dashboard", env.clientOrigins[0] ?? "http://localhost:3000");
  dashboardUrl.searchParams.set("googleFit", "connected");
  res.redirect(dashboardUrl.toString());
});

export const syncSteps: RequestHandler = asyncHandler(async (req, res) => {
  const result = await syncGoogleFitSteps(
    req.authenticatedUser!.id,
    req.body as SyncStepsInput,
  );
  res.status(200).json(ok("Step history synchronized", result));
});

export const disconnectGoogleFitAccount: RequestHandler = asyncHandler(async (req, res) => {
  await disconnectGoogleFit(req.authenticatedUser!.id);
  res.status(200).json(ok("Google Fit disconnected", { disconnected: true }));
});

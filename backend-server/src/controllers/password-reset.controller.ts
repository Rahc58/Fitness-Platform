import type { RequestHandler } from "express";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";
import {
  confirmPasswordReset,
  requestPasswordReset,
  verifyPasswordResetCode,
} from "../services/password-reset.service";
import type {
  ConfirmResetInput,
  RequestResetInput,
  VerifyResetCodeInput,
} from "../validators/password-reset.validator";

export const requestReset: RequestHandler = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body as RequestResetInput);
  res.status(200).json(
    ok("If an account exists for that email, a reset code has been sent.", {
      accepted: true,
    }),
  );
});

export const verifyResetCode: RequestHandler = asyncHandler(async (req, res) => {
  const resetToken = await verifyPasswordResetCode(
    req.body as VerifyResetCodeInput,
  );
  res.status(200).json(ok("Code verified", { resetToken }));
});

export const confirmReset: RequestHandler = asyncHandler(async (req, res) => {
  await confirmPasswordReset(req.body as ConfirmResetInput);
  res.status(200).json(ok("Password updated. You can now sign in.", {
    updated: true,
  }));
});
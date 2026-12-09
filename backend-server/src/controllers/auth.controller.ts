import type { RequestHandler } from "express";
import {
  getAuthenticatedUser,
  loginUser,
  registerUser,
  updateAuthenticatedUser,
} from "../services/auth.service";
import type {
  LoginInput,
  ProfileUpdateInput,
  RegisterInput,
} from "../validators/auth.validator";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";
import {
  requestEmailVerification,
  verifyEmailAddress,
} from "../services/email-verification.service";
import type {
  RequestEmailVerificationInput,
  VerifyEmailInput,
} from "../validators/email-verification.validator";

export const register: RequestHandler = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body as RegisterInput);
  res.status(201).json(
    ok("Verification code sent to your email address.", result),
  );
});

export const resendEmailVerification: RequestHandler = asyncHandler(async (req, res) => {
  await requestEmailVerification(req.body as RequestEmailVerificationInput);
  res.status(200).json(
    ok("If this address belongs to an unverified account, a code has been sent.", {
      accepted: true,
    }),
  );
});

export const verifyEmail: RequestHandler = asyncHandler(async (req, res) => {
  const result = await verifyEmailAddress(req.body as VerifyEmailInput);
  res.status(200).json(ok("Email verified", result));
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body as LoginInput);
  res.status(200).json(ok("Login successful", result));
});

export const me: RequestHandler = asyncHandler(async (req, res) => {
  const user = await getAuthenticatedUser(req.authenticatedUser!.id.toString());
  res.status(200).json(ok("Authenticated user", { user }));
});

export const updateMe: RequestHandler = asyncHandler(async (req, res) => {
  const user = await updateAuthenticatedUser(
    req.authenticatedUser!.id.toString(),
    req.body as ProfileUpdateInput,
  );
  res.status(200).json(ok("Profile updated", { user }));
});

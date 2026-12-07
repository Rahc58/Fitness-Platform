import { Router } from "express";
import {
  login,
  me,
  register,
  resendEmailVerification,
  updateMe,
  verifyEmail,
} from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import {
  loginSchema,
  profileUpdateSchema,
  registerSchema,
} from "../validators/auth.validator";
import rateLimit from "express-rate-limit";
import {
  confirmReset,
  requestReset,
  verifyResetCode,
} from "../controllers/password-reset.controller";
import {
  confirmResetSchema,
  requestResetSchema,
  verifyResetCodeSchema,
} from "../validators/password-reset.validator";
import {
  requestEmailVerificationSchema,
  verifyEmailSchema,
} from "../validators/email-verification.validator";

export const authRoutes = Router();

authRoutes.post("/register", validateBody(registerSchema), register);
authRoutes.post("/login", validateBody(loginSchema), login);
const emailVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const verifyEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
authRoutes.post(
  "/email-verification/request",
  emailVerificationLimiter,
  validateBody(requestEmailVerificationSchema),
  resendEmailVerification,
);
authRoutes.post(
  "/email-verification/verify",
  verifyEmailLimiter,
  validateBody(verifyEmailSchema),
  verifyEmail,
);
authRoutes.get("/me", authenticate, me);
authRoutes.patch("/me", authenticate, validateBody(profileUpdateSchema), updateMe);

const resetRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

const resetVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

authRoutes.post(
  "/password-reset/request",
  resetRequestLimiter,
  validateBody(requestResetSchema),
  requestReset,
);

authRoutes.post(
  "/password-reset/verify",
  resetVerifyLimiter,
  validateBody(verifyResetCodeSchema),
  verifyResetCode,
);

authRoutes.post(
  "/password-reset/confirm",
  resetVerifyLimiter,
  validateBody(confirmResetSchema),
  confirmReset,
);
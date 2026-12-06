import {
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { env } from "../config/env";
import { User, hashPassword } from "../models/user.model";
import { PasswordResetChallenge } from "../models/password-reset.model";
import { AppError } from "../utils/app-error";
import type {
  ConfirmResetInput,
  RequestResetInput,
  VerifyResetCodeInput,
} from "../validators/password-reset.validator";

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const RESET_TOKEN_LIFETIME_MS = 10 * 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 3;
const MAX_CODE_ATTEMPTS = 5;

const digest = (value: string): string =>
  createHmac("sha256", env.passwordResetSecret)
    .update(value)
    .digest("hex");

const matchesDigest = (provided: string, stored: string): boolean => {
  const providedBuffer = Buffer.from(digest(provided), "hex");
  const storedBuffer = Buffer.from(stored, "hex");

  return (
    providedBuffer.length === storedBuffer.length &&
    timingSafeEqual(providedBuffer, storedBuffer)
  );
};

const sendResetEmail = async (email: string, code: string): Promise<void> => {
  if (!env.resendApiKey || !env.resetEmailFrom) {
    throw new AppError(
      503,
      "Password reset email is not configured",
      "RESET_EMAIL_NOT_CONFIGURED",
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.resetEmailFrom,
      to: [email],
      subject: "Your password reset code",
      text: `Your password reset code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
      html: `<p>Your password reset code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes. If you did not request this, ignore this email.</p>`,
    }),
  });

  if (!response.ok) {
    console.error("[password-reset] Email provider returned HTTP", response.status);
    throw new AppError(
      502,
      "Unable to send the reset email right now",
      "RESET_EMAIL_FAILED",
    );
  }
};

export const requestPasswordReset = async (
  input: RequestResetInput,
): Promise<void> => {
  if (!env.resendApiKey || !env.resetEmailFrom) {
    throw new AppError(
      503,
      "Password reset email is not configured",
      "RESET_EMAIL_NOT_CONFIGURED",
    );
  }

  const user = await User.findOne({ email: input.email }).select("_id email");

  // Always return the same success response for known and unknown emails.
  if (!user) return;

  const now = new Date();
  let challenge = await PasswordResetChallenge.findOne({ userId: user._id });

  if (
    challenge &&
    now.getTime() - challenge.sendWindowStartedAt.getTime() < SEND_WINDOW_MS &&
    challenge.sendCount >= MAX_SENDS_PER_WINDOW
  ) {
    throw new AppError(
      429,
      "Too many reset-code requests. Try again later.",
      "RESET_RATE_LIMITED",
    );
  }

  const startsNewWindow =
    !challenge ||
    now.getTime() - challenge.sendWindowStartedAt.getTime() >= SEND_WINDOW_MS;

  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");

  if (!challenge) {
    challenge = new PasswordResetChallenge({
      userId: user._id,
      codeHash: digest(code),
      codeExpiresAt: new Date(now.getTime() + OTP_LIFETIME_MS),
      expiresAt: new Date(now.getTime() + OTP_LIFETIME_MS + RESET_TOKEN_LIFETIME_MS),
      attemptCount: 0,
      sendWindowStartedAt: now,
      sendCount: 1,
      verifiedAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    });
  } else {
    challenge.codeHash = digest(code);
    challenge.codeExpiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);
    challenge.expiresAt = new Date(
      now.getTime() + OTP_LIFETIME_MS + RESET_TOKEN_LIFETIME_MS,
    );
    challenge.attemptCount = 0;
    challenge.verifiedAt = null;
    challenge.resetTokenHash = null;
    challenge.resetTokenExpiresAt = null;

    if (startsNewWindow) {
      challenge.sendWindowStartedAt = now;
      challenge.sendCount = 1;
    } else {
      challenge.sendCount += 1;
    }
  }

  await challenge.save();
  await sendResetEmail(user.email, code);
};

export const verifyPasswordResetCode = async (
  input: VerifyResetCodeInput,
): Promise<string> => {
  const user = await User.findOne({ email: input.email }).select("_id");
  const challenge = user
    ? await PasswordResetChallenge.findOne({ userId: user._id })
    : null;

  if (
    !challenge ||
    challenge.codeExpiresAt.getTime() <= Date.now() ||
    challenge.attemptCount >= MAX_CODE_ATTEMPTS
  ) {
    throw new AppError(400, "The code is invalid or expired", "INVALID_RESET_CODE");
  }

  challenge.attemptCount += 1;

  if (!matchesDigest(input.code, challenge.codeHash)) {
    await challenge.save();
    throw new AppError(400, "The code is invalid or expired", "INVALID_RESET_CODE");
  }

  const resetToken = randomBytes(32).toString("base64url");
  challenge.verifiedAt = new Date();
  challenge.codeExpiresAt = new Date(0);
  challenge.resetTokenHash = digest(resetToken);
  challenge.resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_LIFETIME_MS);
  await challenge.save();

  return resetToken;
};

export const confirmPasswordReset = async (
  input: ConfirmResetInput,
): Promise<void> => {
  const tokenHash = digest(input.resetToken);
  const challenge = await PasswordResetChallenge.findOne({
    resetTokenHash: tokenHash,
    verifiedAt: { $ne: null },
    resetTokenExpiresAt: { $gt: new Date() },
  });

  if (!challenge) {
    throw new AppError(400, "The reset session is invalid or expired", "INVALID_RESET_TOKEN");
  }

  const passwordHash = await hashPassword(input.newPassword);
  const updateResult = await User.updateOne(
    { _id: challenge.userId },
    { $set: { passwordHash } },
  );

  if (updateResult.matchedCount !== 1) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  await PasswordResetChallenge.deleteOne({ _id: challenge._id });
};
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "../config/env";
import { EmailVerificationChallenge } from "../models/email-verification.model";
import { User, type UserDocument } from "../models/user.model";
import { AppError } from "../utils/app-error";
import { assertEmailDeliveryConfigured, sendEmail } from "./email.service";
import { createAccessToken } from "./access-token.service";
import type { RequestEmailVerificationInput, VerifyEmailInput } from "../validators/email-verification.validator";

const CODE_LIFETIME_MS = 10 * 60 * 1000;
const SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 3;
const MAX_CODE_ATTEMPTS = 5;

const digest = (value: string): string =>
  createHmac("sha256", env.passwordResetSecret).update(value).digest("hex");

const matchesDigest = (provided: string, stored: string): boolean => {
  const providedBuffer = Buffer.from(digest(provided), "hex");
  const storedBuffer = Buffer.from(stored, "hex");
  return providedBuffer.length === storedBuffer.length &&
    timingSafeEqual(providedBuffer, storedBuffer);
};

export const sendEmailVerificationCode = async (
  user: Pick<UserDocument, "_id" | "email" | "fullName">,
): Promise<void> => {
  assertEmailDeliveryConfigured();

  const now = new Date();
  const existing = await EmailVerificationChallenge.findOne({ userId: user._id });
  const withinWindow = existing &&
    now.getTime() - existing.sendWindowStartedAt.getTime() < SEND_WINDOW_MS;
  if (withinWindow && existing.sendCount >= MAX_SENDS_PER_WINDOW) {
    throw new AppError(
      429,
      "Too many verification emails were requested. Try again later.",
      "EMAIL_VERIFICATION_RATE_LIMITED",
    );
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  await sendEmail({
    to: user.email,
    subject: "Verify your AURA.FIT email",
    text: `Hi ${user.fullName}, your AURA.FIT verification code is ${code}. It expires in 10 minutes.`,
    html: `<p>Hi ${user.fullName},</p><p>Your AURA.FIT verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes. If you did not create an account, ignore this email.</p>`,
  });

  const startsNewWindow = !withinWindow;
  await EmailVerificationChallenge.findOneAndUpdate(
    { userId: user._id },
    {
      $set: {
        codeHash: digest(code),
        codeExpiresAt: new Date(now.getTime() + CODE_LIFETIME_MS),
        expiresAt: new Date(now.getTime() + CODE_LIFETIME_MS),
        attemptCount: 0,
        ...(startsNewWindow
          ? { sendWindowStartedAt: now, sendCount: 1 }
          : {}),
      },
      ...(startsNewWindow ? {} : { $inc: { sendCount: 1 } }),
    },
    { upsert: true, new: true, runValidators: true },
  );
};

export const requestEmailVerification = async (
  input: RequestEmailVerificationInput,
): Promise<void> => {
  assertEmailDeliveryConfigured();
  const user = await User.findOne({
    email: input.email,
    emailVerified: false,
  }).select("_id email fullName");
  if (user) await sendEmailVerificationCode(user);
};

export const verifyEmailAddress = async (
  input: VerifyEmailInput,
) => {
  const user = await User.findOne({ email: input.email });
  const challenge = user
    ? await EmailVerificationChallenge.findOne({ userId: user._id })
    : null;

  if (
    !user ||
    !challenge ||
    challenge.codeExpiresAt.getTime() <= Date.now() ||
    challenge.attemptCount >= MAX_CODE_ATTEMPTS
  ) {
    throw new AppError(400, "The verification code is invalid or expired.", "INVALID_EMAIL_VERIFICATION_CODE");
  }

  challenge.attemptCount += 1;
  if (!matchesDigest(input.code, challenge.codeHash)) {
    await challenge.save();
    throw new AppError(400, "The verification code is invalid or expired.", "INVALID_EMAIL_VERIFICATION_CODE");
  }

  user.emailVerified = true;
  await user.save();
  await EmailVerificationChallenge.deleteOne({ _id: challenge._id });
  return {
    accessToken: createAccessToken(user),
    user: user.toJSON(),
  };
};

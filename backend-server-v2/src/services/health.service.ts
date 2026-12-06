import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { env } from "../config/env";
import {
  DailyStepCount,
  GoogleFitConnection,
  GoogleFitOAuthState,
} from "../models/health.model";
import { AppError } from "../utils/app-error";
import type { SyncStepsInput } from "../validators/health.validator";

const GOOGLE_FIT_SCOPE = "https://www.googleapis.com/auth/fitness.activity.read";
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_FIT_AGGREGATE_URL =
  "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate";

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
}

interface GoogleFitAggregateResponse {
  bucket?: Array<{
    dataset?: Array<{
      point?: Array<{
        value?: Array<{ intVal?: number }>;
      }>;
    }>;
  }>;
}

const requireGoogleFitConfiguration = (): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  tokenEncryptionKey: string;
} => {
  const { clientId, clientSecret, redirectUri, tokenEncryptionKey } = env.googleFit;
  if (!clientId || !clientSecret || !tokenEncryptionKey) {
    throw new AppError(
      503,
      "Google Fit is not configured. Add its OAuth credentials to the backend environment.",
      "GOOGLE_FIT_NOT_CONFIGURED",
    );
  }
  return { clientId, clientSecret, redirectUri, tokenEncryptionKey };
};

const encryptionKey = (): Buffer => {
  const { tokenEncryptionKey } = requireGoogleFitConfiguration();
  return createHash("sha256").update(tokenEncryptionKey).digest();
};

const encryptRefreshToken = (token: string) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return {
    encryptedRefreshToken: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
  };
};

const decryptRefreshToken = (connection: {
  encryptedRefreshToken: string;
  iv: string;
  authTag: string;
}): string => {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(connection.iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(connection.authTag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(connection.encryptedRefreshToken, "base64")),
    decipher.final(),
  ]).toString("utf8");
};

export const createGoogleFitAuthorizationUrl = async (
  userId: Types.ObjectId,
): Promise<string> => {
  const config = requireGoogleFitConfiguration();
  const state = randomBytes(32).toString("hex");
  await GoogleFitOAuthState.create({
    stateHash: createHash("sha256").update(state).digest("hex"),
    userId,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const authorizationUrl = new URL(GOOGLE_AUTH_URL);
  authorizationUrl.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: GOOGLE_FIT_SCOPE,
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  return authorizationUrl.toString();
};

export const completeGoogleFitAuthorization = async (
  code: string,
  state: string,
): Promise<void> => {
  const config = requireGoogleFitConfiguration();
  const stateHash = createHash("sha256").update(state).digest("hex");
  const pendingState = await GoogleFitOAuthState.findOneAndDelete({
    stateHash,
    expiresAt: { $gt: new Date() },
  });
  if (!pendingState) {
    throw new AppError(400, "Google Fit authorization expired. Please connect again.", "GOOGLE_FIT_INVALID_STATE");
  }

  const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokenPayload = await tokenResponse.json() as GoogleTokenResponse;
  if (!tokenResponse.ok) {
    throw new AppError(502, "Google Fit token exchange failed.", "GOOGLE_FIT_TOKEN_EXCHANGE_FAILED");
  }

  const existing = await GoogleFitConnection.findOne({ userId: pendingState.userId });
  const refreshToken = tokenPayload.refresh_token
    ? encryptRefreshToken(tokenPayload.refresh_token)
    : existing
      ? {
          encryptedRefreshToken: existing.encryptedRefreshToken,
          iv: existing.iv,
          authTag: existing.authTag,
        }
      : null;
  if (!refreshToken) {
    throw new AppError(
      502,
      "Google did not provide offline access. Revoke this app in Google Account settings and try again.",
      "GOOGLE_FIT_REFRESH_TOKEN_MISSING",
    );
  }

  await GoogleFitConnection.findOneAndUpdate(
    { userId: pendingState.userId },
    {
      $set: {
        ...refreshToken,
        scopes: tokenPayload.scope?.split(" ") ?? [GOOGLE_FIT_SCOPE],
      },
    },
    { upsert: true, new: true, runValidators: true },
  );
};

const requestGoogleAccessToken = async (userId: Types.ObjectId): Promise<string | null> => {
  const connection = await GoogleFitConnection.findOne({ userId }).lean();
  if (!connection) return null;

  const config = requireGoogleFitConfiguration();
  const refreshToken = decryptRefreshToken(connection);
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const payload = await response.json() as GoogleTokenResponse;
  if (!response.ok || !payload.access_token) {
    throw new AppError(
      502,
      "Could not refresh Google Fit access. Disconnect and reconnect your account.",
      "GOOGLE_FIT_TOKEN_REFRESH_FAILED",
    );
  }
  return payload.access_token;
};

const fetchDayStepCount = async (
  accessToken: string,
  day: SyncStepsInput["days"][number],
): Promise<number> => {
  const response = await fetch(GOOGLE_FIT_AGGREGATE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      aggregateBy: [{ dataTypeName: "com.google.step_count.delta" }],
      bucketByTime: { durationMillis: day.endTimeMillis - day.startTimeMillis },
      startTimeMillis: day.startTimeMillis,
      endTimeMillis: day.endTimeMillis,
    }),
  });
  const payload = await response.json() as GoogleFitAggregateResponse;
  if (!response.ok) {
    throw new AppError(502, "Google Fit step data could not be read.", "GOOGLE_FIT_STEPS_READ_FAILED");
  }

  return (payload.bucket ?? []).reduce(
    (total, bucket) =>
      total + (bucket.dataset ?? []).reduce(
        (datasetTotal, dataset) =>
          datasetTotal + (dataset.point ?? []).reduce(
            (pointTotal, point) =>
              pointTotal + (point.value ?? []).reduce(
                (valueTotal, value) => valueTotal + (value.intVal ?? 0),
                0,
              ),
            0,
          ),
        0,
      ),
    0,
  );
};

export const syncGoogleFitSteps = async (
  userId: Types.ObjectId,
  input: SyncStepsInput,
): Promise<{
  connected: boolean;
  dailySteps: Array<{ date: string; steps: number; syncedAt: Date }>;
}> => {
  const accessToken = await requestGoogleAccessToken(userId);
  if (accessToken) {
    for (const day of input.days) {
      const steps = await fetchDayStepCount(accessToken, day);
      await DailyStepCount.findOneAndUpdate(
        { userId, date: day.date },
        { $set: { steps, syncedAt: new Date() } },
        { upsert: true, new: true, runValidators: true },
      );
    }
  }

  const records = await DailyStepCount.find({
    userId,
    date: { $in: input.days.map((day) => day.date) },
  }).select("date steps syncedAt -_id").lean();

  return {
    connected: Boolean(accessToken),
    dailySteps: records.map(({ date, steps, syncedAt }) => ({ date, steps, syncedAt })),
  };
};

export const disconnectGoogleFit = async (userId: Types.ObjectId): Promise<void> => {
  await GoogleFitConnection.deleteOne({ userId });
};

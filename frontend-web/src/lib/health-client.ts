import { apiRequest } from "@/lib/api-client";
import type { GoogleFitStepsResult } from "@/lib/auth-client";

interface GoogleFitAuthorizationResult {
  authorizationUrl: string;
}

export interface StepSyncDay {
  date: string;
  startTimeMillis: number;
  endTimeMillis: number;
}

export const createGoogleFitAuthorizationUrl = async (): Promise<string> => {
  const result = await apiRequest<GoogleFitAuthorizationResult>(
    "/health/google/connection-url",
    { method: "POST" },
  );
  return result.authorizationUrl;
};

export const syncGoogleFitStepHistory = (
  days: StepSyncDay[],
): Promise<GoogleFitStepsResult> =>
  apiRequest<GoogleFitStepsResult>("/health/steps/sync", {
    method: "POST",
    body: JSON.stringify({ days }),
  });

export const disconnectGoogleFit = (): Promise<{ disconnected: boolean }> =>
  apiRequest<{ disconnected: boolean }>("/health/google/connection", {
    method: "DELETE",
  });

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";
const ACCESS_TOKEN_KEY = "aura_fit_access_token";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T | null;
  error: {
    code: string;
    details?: unknown;
  } | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const storeAccessToken = (token: string): void => {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = (): void => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
};

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  let payload: ApiEnvelope<T> | undefined;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError(
      `The server returned an unreadable response (HTTP ${response.status})`,
      response.status,
      "INVALID_SERVER_RESPONSE",
    );
  }

  if (!response.ok || !payload.success) {
    if (response.status === 401) clearAccessToken();
    throw new ApiError(
      payload.message || `Request failed with HTTP ${response.status}`,
      response.status,
      payload.error?.code ?? "REQUEST_FAILED",
      payload.error?.details,
    );
  }

  if (payload.data === null) {
    throw new ApiError(
      "The server returned a successful response without data",
      response.status,
      "MISSING_RESPONSE_DATA",
    );
  }

  return payload.data;
}

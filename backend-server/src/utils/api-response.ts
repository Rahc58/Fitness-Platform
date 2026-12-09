export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  error: {
    code: string;
    details?: unknown;
  } | null;
}

export const ok = <T>(message: string, data: T): ApiResponse<T> => ({
  success: true,
  message,
  data,
  error: null,
});

export const fail = (
  message: string,
  code = "APP_ERROR",
  details?: unknown,
): ApiResponse<null> => ({
  success: false,
  message,
  data: null,
  error: {
    code,
    ...(details === undefined ? {} : { details }),
  },
});

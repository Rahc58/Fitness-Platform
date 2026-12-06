import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import { fail } from "../utils/api-response";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(422).json(
      fail("Validation failed", "VALIDATION_ERROR", error.flatten().fieldErrors),
    );
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json(fail(error.message, error.code));
    return;
  }

  console.error("[server] unhandled error", error);
  res.status(500).json(
    fail(
      env.nodeEnv === "production" ? "Internal server error" : "An unexpected error occurred",
      "INTERNAL_SERVER_ERROR",
      env.nodeEnv === "production" ? undefined : error,
    ),
  );
};

import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

interface AccessTokenPayload {
  sub: string;
  role: "user" | "coach" | "admin";
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const authorization = req.header("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required", "AUTH_REQUIRED"));
    return;
  }

  try {
    const payload = jwt.verify(
      authorization.slice(7),
      env.jwtSecret,
    ) as AccessTokenPayload;

    if (!Types.ObjectId.isValid(payload.sub)) {
      throw new Error("Invalid subject");
    }

    req.authenticatedUser = {
      id: new Types.ObjectId(payload.sub),
      role: payload.role,
    };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired access token", "INVALID_TOKEN"));
  }
};

export const requireRole = (...roles: Array<"user" | "coach" | "admin">): RequestHandler =>
  (req, _res, next) => {
    const role = req.authenticatedUser?.role;
    if (!role || !roles.includes(role)) {
      next(new AppError(403, "Admin access required", "FORBIDDEN"));
      return;
    }
    next();
  };

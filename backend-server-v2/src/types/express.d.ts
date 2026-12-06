import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: {
        id: Types.ObjectId;
        role: "user" | "coach" | "admin";
      };
    }
  }
}

export {};

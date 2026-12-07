import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserDocument } from "../models/user.model";

export const createAccessToken = (user: UserDocument): string =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn } as SignOptions,
  );

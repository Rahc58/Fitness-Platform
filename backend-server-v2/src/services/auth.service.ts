import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import {
  hashPassword,
  User,
  verifyPassword,
  type UserDocument,
  type IUser,
} from "../models/user.model";
import type {
  LoginInput,
  ProfileUpdateInput,
  RegisterInput,
} from "../validators/auth.validator";

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

const createAccessToken = (user: UserDocument): string =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn } as SignOptions,
  );

const publicUser = (user: UserDocument) => {
  const data = user.toJSON() as unknown as Record<string, unknown>;
  delete data.passwordHash;
  return data;
};

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await User.findOne({
    $or: [{ email: input.email }, { userId: input.userId }],
  }).lean();

  if (existingUser) {
    throw new AppError(409, "An account with that email or user ID already exists", "USER_EXISTS");
  }

  const passwordHash = await hashPassword(input.password);
  const createInput: Partial<IUser> & Pick<IUser, "userId" | "fullName" | "email" | "passwordHash" | "role"> = {
    userId: input.userId,
    fullName: input.fullName,
    email: input.email,
    passwordHash,
    role: "user",
  };

  if (input.dob !== undefined) createInput.dob = input.dob;
  if (input.gender !== undefined) createInput.gender = input.gender;
  if (input.fitnessGoal !== undefined) createInput.fitnessGoal = input.fitnessGoal;
  if (input.fitnessLevel !== undefined) createInput.fitnessLevel = input.fitnessLevel;
  if (input.dailyWorkoutMinutes !== undefined) createInput.dailyWorkoutMinutes = input.dailyWorkoutMinutes;
  if (input.preferredWorkoutSlot !== undefined) createInput.preferredWorkoutSlot = input.preferredWorkoutSlot;
  if (input.heightCm !== undefined) createInput.heightCm = input.heightCm;
  if (input.weightKg !== undefined) createInput.weightKg = input.weightKg;
  if (input.weeklyTargetDays !== undefined) createInput.weeklyTargetDays = input.weeklyTargetDays;
  if (input.missionPledgeAccepted !== undefined) createInput.missionPledgeAccepted = input.missionPledgeAccepted;
  if (input.avatarUrl !== undefined) createInput.avatarUrl = input.avatarUrl;

  let user: UserDocument;
  try {
    user = await User.create(createInput);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "An account with that email or user ID already exists", "USER_EXISTS");
    }
    throw error;
  }

  return {
    accessToken: createAccessToken(user),
    user: publicUser(user),
  };
};

export const loginUser = async (input: LoginInput) => {
  const identifier = input.identifier.trim().toLowerCase();
  const user = await User.findOne(
    identifier.includes("@")
      ? { email: identifier }
      : { userId: identifier },
  ).select("+passwordHash");

  if (!user) {
    throw new AppError(401, "Invalid email/User ID or password", "INVALID_CREDENTIALS");
  }

  const passwordMatches = await verifyPassword(input.password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError(401, "Invalid email/User ID or password", "INVALID_CREDENTIALS");
  }

  return {
    accessToken: createAccessToken(user),
    user: publicUser(user),
  };
};

export const getAuthenticatedUser = async (id: string) => {
  const user = await User.findById(id);
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }
  return publicUser(user);
};

export const updateAuthenticatedUser = async (
  id: string,
  input: ProfileUpdateInput,
) => {
  try {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: input },
      { new: true, runValidators: true },
    );

    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }
    return publicUser(user);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "That email or user ID is already in use", "PROFILE_CONFLICT");
    }
    throw error;
  }
};

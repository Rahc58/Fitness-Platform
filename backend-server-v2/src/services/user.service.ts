import { Types } from "mongoose";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";

export interface ListUsersOptions {
  search?: string;
  limit?: number;
  page?: number;
}

export const listUsers = async ({ search, limit = 50, page = 1 }: ListUsersOptions = {}) => {
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * safeLimit;

  const filter: Record<string, unknown> = {};
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ userId: regex }, { fullName: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const getUserByIdOrHandle = async (identifier: string) => {
  const query = Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { userId: identifier.toLowerCase() };

  const user = await User.findOne(query).select("-passwordHash -__v").lean();
  if (!user) {
    throw new AppError(404, "User not found", "USER_NOT_FOUND");
  }

  return user;
};

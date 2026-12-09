import type { RequestHandler } from "express";
import { getUserByIdOrHandle, listUsers } from "../services/user.service";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";

export const getAllUsers: RequestHandler = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const page = typeof req.query.page === "string" ? Number(req.query.page) : 1;
  const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : 50;

  const result = await listUsers({
    ...(search !== undefined ? { search } : {}),
    page: Number.isFinite(page) ? page : 1,
    limit: Number.isFinite(limit) ? limit : 50,
  });

  res.status(200).json(ok("Users fetched", result));
});

export const getUserDetail: RequestHandler = asyncHandler(async (req, res) => {
  const idParam = typeof req.params.id === "string" ? req.params.id : "";
  const user = await getUserByIdOrHandle(idParam);
  res.status(200).json(ok("User detail fetched", { user }));
});

import { Router } from "express";
import { getAllUsers, getUserDetail } from "../controllers/user.controller";
import { authenticate, requireRole } from "../middlewares/auth.middleware";

export const userRoutes = Router();

userRoutes.get("/", authenticate, requireRole("admin"), getAllUsers);
userRoutes.get("/:id", authenticate, requireRole("admin"), getUserDetail);

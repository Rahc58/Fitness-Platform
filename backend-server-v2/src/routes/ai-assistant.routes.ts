import rateLimit from "express-rate-limit";
import { Router } from "express";
import { chatWithAssistant } from "../controllers/ai-assistant.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { aiChatSchema } from "../validators/ai-assistant.validator";

export const aiAssistantRoutes = Router();

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

aiAssistantRoutes.post(
  "/chat",
  authenticate,
  chatLimiter,
  validateBody(aiChatSchema),
  chatWithAssistant,
);
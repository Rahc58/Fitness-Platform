import type { RequestHandler } from "express";
import { generateFitnessAnswer } from "../services/ai-assistant.service";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";
import { ok } from "../utils/api-response";
import type { AiChatInput } from "../validators/ai-assistant.validator";

export const chatWithAssistant: RequestHandler = asyncHandler(
  async (req, res) => {
    const userId = req.authenticatedUser?.id;

    if (!userId) {
      throw new AppError(401, "Authentication required.", "AUTH_REQUIRED");
    }

    const reply = await generateFitnessAnswer(userId.toString(), req.body as AiChatInput);
    res.status(200).json(ok("Assistant response generated", { reply }));
  },
);
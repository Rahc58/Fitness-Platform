import { z } from "zod";

const historyMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2000),
  })
  .strict();

export const aiChatSchema = z
  .object({
    message: z.string().trim().min(1).max(2000),
    history: z.array(historyMessageSchema).max(12).default([]),
  })
  .strict();

export type AiChatInput = z.infer<typeof aiChatSchema>;
import { apiRequest } from "./api-client";

export interface AiChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiChatResult {
  reply: string;
}

export const sendAiAssistantMessage = async (
  message: string,
  history: AiChatHistoryMessage[],
): Promise<string> => {
  const result = await apiRequest<AiChatResult>("/ai-assistant/chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
  });

  return result.reply;
};
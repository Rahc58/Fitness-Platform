import { env } from "../config/env";
import { User } from "../models/user.model";
import { AppError } from "../utils/app-error";
import type { AiChatInput } from "../validators/ai-assistant.validator";

type GeminiContentRole = "user" | "model";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const extractResponseText = (payload: unknown): string | undefined => {
  if (!isRecord(payload) || !Array.isArray(payload.candidates)) {
    return undefined;
  }

  const firstCandidate: unknown = payload.candidates[0];
  if (!isRecord(firstCandidate) || !isRecord(firstCandidate.content)) {
    return undefined;
  }

  const parts: unknown = firstCandidate.content.parts;
  if (!Array.isArray(parts)) {
    return undefined;
  }

  const text = parts
    .flatMap((part: unknown) =>
      isRecord(part) && typeof part.text === "string" ? [part.text] : [],
    )
    .join("")
    .trim();

  return text || undefined;
};

const createSystemInstruction = (profile: {
  fitnessGoal?: string;
  fitnessLevel?: string;
  dailyWorkoutMinutes?: number;
}): string => {
  const fitnessGoal = profile.fitnessGoal ?? "not specified";
  const fitnessLevel = profile.fitnessLevel ?? "not specified";
  const dailyMinutes = profile.dailyWorkoutMinutes;

  return [
    "You are GNZFit-N, a friendly and practical fitness and workout assistant.",
    "Answer the user's actual latest question. Do not turn greetings or unrelated questions into workout plans.",
    "For greetings, respond naturally and briefly, then ask what they would like help with.",
    "You can help with general exercise technique, beginner-friendly routines, training splits, recovery, and general nutrition education.",
    "When the user asks how this app works, only describe features supported by the context provided. Never invent app features, policies, prices, or account details.",
    "Use the signed-in user's fitness context only when it is relevant. Do not claim to monitor the user, their workout, their body, or live form.",
    "You cannot see or assess form unless the user has explicitly provided media to a feature that supports it. Do not pretend to have seen a video, image, or sensor reading.",
    "Keep proposed workout durations within the user's stated daily time target. Make sure the parts of any suggested schedule add up to no more than that target.",
    "Ask a brief clarifying question when important information is missing instead of making up details.",
    "Give general educational guidance, not a medical diagnosis or treatment. Do not prescribe medication, extreme diets, or unsafe training. If a user reports significant pain, chest pain, faintness, or serious symptoms, advise them to stop exercising and seek appropriate medical help.",
    "Do not claim certainty where information is incomplete. Use concise, friendly language and clear steps.",
    "",
    "Signed-in user's fitness context:",
    `Fitness goal: ${fitnessGoal}`,
    `Experience level: ${fitnessLevel}`,
    `Daily workout time target: ${typeof dailyMinutes === "number" ? `${dailyMinutes} minutes` : "not specified"}`,
  ].join("\n");
};

export const generateFitnessAnswer = async (
  userId: string,
  input: AiChatInput,
): Promise<string> => {
  const user = await User.findById(userId)
    .select("fullName fitnessGoal fitnessLevel dailyWorkoutMinutes")
    .lean();

  if (!user) {
    throw new AppError(404, "User not found.", "USER_NOT_FOUND");
  }

  const normalizedMessage = input.message
    .trim()
    .toLowerCase()
    .replace(/[!?,.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const isSimpleGreeting =
    /^(?:(?:hi|hello|hey|howdy)(?: there)?(?: good (?:morning|afternoon|evening))?|good (?:morning|afternoon|evening)(?: there)?)$/.test(
      normalizedMessage,
    );

  if (isSimpleGreeting) {
    const firstName = user.fullName.trim().split(/\s+/)[0] || "there";
    return `Hello ${firstName}, welcome back! How can I help you today?`;
  }

  if (!env.geminiApiKey) {
    throw new AppError(
      503,
      "The AI assistant needs a Gemini API key. Set GEMINI_API_KEY in the backend environment, then restart or redeploy the backend.",
      "AI_NOT_CONFIGURED",
    );
  }

  const history = input.history.slice(-12).map((message) => ({
    role: (message.role === "assistant" ? "model" : "user") as GeminiContentRole,
    parts: [{ text: message.content }],
  }));

  const url = new URL(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent`,
  );

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: createSystemInstruction(user) }],
        },
        contents: [
          ...history,
          {
            role: "user",
            parts: [{ text: input.message }],
          },
        ],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 700,
        },
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new AppError(
      timedOut ? 504 : 502,
      timedOut
        ? "The AI assistant took too long to respond. Please try again."
        : "Unable to reach the AI service. Please try again.",
      timedOut ? "AI_TIMEOUT" : "AI_PROVIDER_UNAVAILABLE",
    );
  }

  if (!response.ok) {
    if (response.status === 429 || response.status >= 500) {
      throw new AppError(
        503,
        "The AI service is busy or temporarily unavailable. Please try again shortly.",
        "AI_PROVIDER_UNAVAILABLE",
      );
    }

    console.error("[ai-assistant] Gemini returned HTTP", response.status);
    throw new AppError(
      502,
      "The AI service rejected the request. Check the server's model and API-key configuration.",
      "AI_PROVIDER_ERROR",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AppError(
      502,
      "The AI service returned an unreadable response.",
      "AI_INVALID_RESPONSE",
    );
  }

  const reply = extractResponseText(payload);
  if (!reply) {
    throw new AppError(
      502,
      "The AI service did not return a response. Please try again.",
      "AI_EMPTY_RESPONSE",
    );
  }

  return reply;
};
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CLIENT_ORIGIN: z
    .string()
    .default(
      "https://fitgenz.vercel.app,https://dsfit-plat-rahul-e569.vercel.app,http://localhost:3000,http://localhost:5173",
    )
    .transform((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean)),
  API_PREFIX: z.string().regex(/^\/[a-zA-Z0-9/_-]*$/).default("/api/v1"),
  BREVO_API_KEY: z.string().trim().default(""),
  RESET_EMAIL_FROM: z.string().trim().default(""),
  PASSWORD_RESET_SECRET: z.string().min(32),
  GEMINI_API_KEY: z.string().trim().default(""),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-2.5-flash"),
  GOOGLE_FIT_CLIENT_ID: z.string().trim().default(""),
  GOOGLE_FIT_CLIENT_SECRET: z.string().trim().default(""),
  GOOGLE_FIT_REDIRECT_URI: z
    .string()
    .url()
    .default("http://localhost:5000/api/v1/health/google/callback"),
  GOOGLE_FIT_TOKEN_ENCRYPTION_KEY: z.string().trim().default(""),
}).superRefine((config, context) => {
  const googleFitConfigured = Boolean(
    config.GOOGLE_FIT_CLIENT_ID || config.GOOGLE_FIT_CLIENT_SECRET,
  );
  if (googleFitConfigured && (!config.GOOGLE_FIT_CLIENT_ID || !config.GOOGLE_FIT_CLIENT_SECRET)) {
    context.addIssue({
      code: "custom",
      message: "Google Fit client ID and client secret must both be configured",
      path: ["GOOGLE_FIT_CLIENT_ID"],
    });
  }
  if (googleFitConfigured && config.GOOGLE_FIT_TOKEN_ENCRYPTION_KEY.length < 32) {
    context.addIssue({
      code: "custom",
      message: "Google Fit token encryption key must be at least 32 characters",
      path: ["GOOGLE_FIT_TOKEN_ENCRYPTION_KEY"],
    });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment configuration");
}

const parsedEnv = parsed.data;

export const env = {
  port: parsedEnv.PORT,
  nodeEnv: parsedEnv.NODE_ENV,
  mongoUri: parsedEnv.MONGODB_URI,
  jwtSecret: parsedEnv.JWT_SECRET,
  jwtExpiresIn: parsedEnv.JWT_EXPIRES_IN,
  clientOrigins: parsedEnv.CLIENT_ORIGIN,
  apiPrefix: parsedEnv.API_PREFIX,
  brevoApiKey: parsedEnv.BREVO_API_KEY || undefined,
  resetEmailFrom: parsedEnv.RESET_EMAIL_FROM || undefined,
  passwordResetSecret: parsedEnv.PASSWORD_RESET_SECRET,
  geminiApiKey: parsedEnv.GEMINI_API_KEY || undefined,
  geminiModel: parsedEnv.GEMINI_MODEL,
  googleFit: {
    clientId: parsedEnv.GOOGLE_FIT_CLIENT_ID || undefined,
    clientSecret: parsedEnv.GOOGLE_FIT_CLIENT_SECRET || undefined,
    redirectUri: parsedEnv.GOOGLE_FIT_REDIRECT_URI,
    tokenEncryptionKey: parsedEnv.GOOGLE_FIT_TOKEN_ENCRYPTION_KEY || undefined,
  },
};
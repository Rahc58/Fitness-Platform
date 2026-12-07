import { env } from "../config/env";
import { AppError } from "../utils/app-error";

export const assertEmailDeliveryConfigured = (): void => {
  if (!env.resendApiKey || !env.resetEmailFrom) {
    throw new AppError(
      503,
      "Email delivery is not configured. Set RESEND_API_KEY and RESET_EMAIL_FROM in backend-server-v2/.env, then restart the backend.",
      "EMAIL_NOT_CONFIGURED",
    );
  }
};

export const sendEmail = async (input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> => {
  assertEmailDeliveryConfigured();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.resetEmailFrom,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!response.ok) {
    console.error("[email] Resend returned HTTP", response.status);
    throw new AppError(
      502,
      "Unable to send email right now. Check your Resend API key and verified sender domain.",
      "EMAIL_DELIVERY_FAILED",
    );
  }
};

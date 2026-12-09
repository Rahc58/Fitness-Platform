import { env } from "../config/env";
import { AppError } from "../utils/app-error";

export const assertEmailDeliveryConfigured = (): void => {
  if (!env.brevoApiKey || !env.resetEmailFrom) {
    throw new AppError(
      503,
      "Email delivery is not configured. Set BREVO_API_KEY and RESET_EMAIL_FROM in backend-server/.env, then restart the backend.",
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
  const brevoApiKey = env.brevoApiKey;
  const senderEmail = env.resetEmailFrom;

  if (!brevoApiKey || !senderEmail) {
    throw new AppError(
      503,
      "Email delivery is not configured.",
      "EMAIL_NOT_CONFIGURED",
    );
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": brevoApiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "AURA.FIT",
        email: senderEmail,
      },
      to: [{ email: input.to }],
      subject: input.subject,
      textContent: input.text,
      htmlContent: input.html,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    console.error(
      "[email] Brevo returned HTTP",
      response.status,
      errorData?.message ?? "",
    );
    throw new AppError(
      502,
      "Unable to send email right now. Check your Brevo API key and verified sender address.",
      "EMAIL_DELIVERY_FAILED",
    );
  }
};

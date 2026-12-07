# Fitness App Backend v2

TypeScript, Express 5, MongoDB, and Mongoose backend rebuilt separately from `backend-server`.

## Requirements

- Node.js 20.19 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` and use a JWT secret containing at least 32 characters.

## Email delivery and account verification

Password reset codes and new-account verification codes are sent through Resend.
The backend API key is required; email addresses are not validated as real inboxes
by checking their syntax or by querying Gmail. A recipient must enter the code
received in their inbox to prove they can access that email account.

1. Create a Resend account and an API key.
2. For production delivery, add your sending domain in Resend and publish the DNS
   records Resend provides. Wait for the domain to show as verified.
3. Set `RESEND_API_KEY` and `RESET_EMAIL_FROM` in the backend `.env`. `RESET_EMAIL_FROM`
   must be an address on the verified domain, such as
   `AURA.FIT <noreply@example.com>`.
4. Restart the backend so it loads the new environment settings.
5. Test sign-up with an inbox you can access. The six-digit verification code
   expires after 10 minutes; sign-in is blocked until it is verified.
6. Test password reset using the same inbox. The API intentionally returns the
   same response for registered and unregistered email addresses to prevent
   account enumeration.

For a quick development test without a verified domain, Resend permits
`onboarding@resend.dev` as the sender, but delivery is restricted to the email
address associated with your Resend account. To test delivery to arbitrary Gmail
recipients, verify a sending domain first. You do not need a Gmail app password:
Gmail addresses can receive mail sent through Resend.

For the deployed web app, configure these variables in the backend hosting
provider's environment settings as well; changing your local `.env` does not
change the deployed API. Redeploy or restart that backend after updating them.

Never commit `.env` or paste API keys into source code, screenshots, or chat.
The repository's `.env.example` contains placeholders only.

## Commands

```powershell
npm run dev
npm run typecheck
npm run build
npm start
npm test
```

The API prefix defaults to `/api/v1`.

## Foundation endpoint

- `GET /api/v1/health`

## Authentication endpoints

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/email-verification/request`
- `POST /api/v1/auth/email-verification/verify`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/me`

The protected profile endpoints require:

```text
Authorization: Bearer <accessToken>
```

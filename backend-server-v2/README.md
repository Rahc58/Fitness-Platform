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
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/me`

The protected profile endpoints require:

```text
Authorization: Bearer <accessToken>
```

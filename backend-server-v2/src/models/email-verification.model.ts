import { Schema, model, Types } from "mongoose";

export interface IEmailVerificationChallenge {
  userId: Types.ObjectId;
  codeHash: string;
  codeExpiresAt: Date;
  expiresAt: Date;
  attemptCount: number;
  sendWindowStartedAt: Date;
  sendCount: number;
}

const emailVerificationSchema = new Schema<IEmailVerificationChallenge>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    codeHash: { type: String, required: true },
    codeExpiresAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
    attemptCount: { type: Number, required: true, default: 0 },
    sendWindowStartedAt: { type: Date, required: true },
    sendCount: { type: Number, required: true, default: 1 },
  },
  { timestamps: true },
);

export const EmailVerificationChallenge = model<IEmailVerificationChallenge>(
  "EmailVerificationChallenge",
  emailVerificationSchema,
);

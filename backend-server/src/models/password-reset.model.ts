import { Schema, model, Types } from "mongoose";

export interface IPasswordResetChallenge {
  userId: Types.ObjectId;
  codeHash: string;
  codeExpiresAt: Date;
  expiresAt: Date;
  attemptCount: number;
  sendWindowStartedAt: Date;
  sendCount: number;
  verifiedAt: Date | null;
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;
}

const passwordResetSchema = new Schema<IPasswordResetChallenge>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    codeHash: { type: String, required: true },
    codeExpiresAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
    attemptCount: { type: Number, required: true, default: 0 },
    sendWindowStartedAt: { type: Date, required: true },
    sendCount: { type: Number, required: true, default: 0 },
    verifiedAt: { type: Date, default: null },
    resetTokenHash: { type: String, default: null },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const PasswordResetChallenge = model<IPasswordResetChallenge>(
  "PasswordResetChallenge",
  passwordResetSchema,
);
import { Schema, model, Types } from "mongoose";

interface IGoogleFitConnection {
  userId: Types.ObjectId;
  encryptedRefreshToken: string;
  iv: string;
  authTag: string;
  scopes: string[];
}

interface IGoogleFitOAuthState {
  stateHash: string;
  userId: Types.ObjectId;
  expiresAt: Date;
}

interface IDailyStepCount {
  userId: Types.ObjectId;
  date: string;
  steps: number;
  syncedAt: Date;
}

const googleFitConnectionSchema = new Schema<IGoogleFitConnection>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    encryptedRefreshToken: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    scopes: { type: [String], required: true },
  },
  { timestamps: true },
);

const googleFitOAuthStateSchema = new Schema<IGoogleFitOAuthState>(
  {
    stateHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

const dailyStepCountSchema = new Schema<IDailyStepCount>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    steps: { type: Number, required: true, min: 0 },
    syncedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

dailyStepCountSchema.index({ userId: 1, date: 1 }, { unique: true });

export const GoogleFitConnection = model<IGoogleFitConnection>(
  "GoogleFitConnection",
  googleFitConnectionSchema,
);
export const GoogleFitOAuthState = model<IGoogleFitOAuthState>(
  "GoogleFitOAuthState",
  googleFitOAuthStateSchema,
);
export const DailyStepCount = model<IDailyStepCount>(
  "DailyStepCount",
  dailyStepCountSchema,
);

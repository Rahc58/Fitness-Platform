import { z } from "zod";

const daySyncSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTimeMillis: z.number().int().positive(),
  endTimeMillis: z.number().int().positive(),
}).strict().refine(
  (day) => {
    const duration = day.endTimeMillis - day.startTimeMillis;
    return duration >= 23 * 60 * 60 * 1000 && duration <= 25 * 60 * 60 * 1000;
  },
  { message: "Each step history range must cover one local calendar day" },
);

export const syncStepsSchema = z.object({
  days: z.array(daySyncSchema).min(1).max(7).refine(
    (days) => new Set(days.map((day) => day.date)).size === days.length,
    { message: "Step history dates must be unique" },
  ),
}).strict();

export type SyncStepsInput = z.infer<typeof syncStepsSchema>;

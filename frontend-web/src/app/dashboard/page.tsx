"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Footprints,
  Link2,
  TrendingUp,
  Unlink,
} from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import { fetchCurrentUser, fetchWorkoutHistory } from "@/lib/auth-client";
import { ApiError } from "@/lib/api-client";
import {
  createGoogleFitAuthorizationUrl,
  disconnectGoogleFit,
  syncGoogleFitStepHistory,
} from "@/lib/health-client";
import { defaultUserProfile } from "@/lib/userStore";
import type { UserProfile, WorkoutHistoryItem } from "@/types/user";

type ChartMetric = "minutes" | "calories" | "reps" | "steps";

interface DailyMetrics {
  minutes: number;
  calories: number;
  reps: number;
  sessions: number;
  accuracyTotal: number;
}

const emptyMetrics = (): DailyMetrics => ({
  minutes: 0,
  calories: 0,
  reps: 0,
  sessions: 0,
  accuracyTotal: 0,
});

const dateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const dateFromKey = (key: string): Date => new Date(`${key}T12:00:00`);

const shiftDate = (key: string, days: number): string => {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
};

const formatDate = (key: string, options: Intl.DateTimeFormatOptions): string =>
  dateFromKey(key).toLocaleDateString(undefined, options);

const metricValues: Record<ChartMetric, (metrics: DailyMetrics) => number> = {
  minutes: (metrics) => metrics.minutes,
  calories: (metrics) => metrics.calories,
  reps: (metrics) => metrics.reps,
  steps: () => 0,
};

const createDayInterval = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return {
    date: key,
    startTimeMillis: new Date(year, month - 1, day).getTime(),
    endTimeMillis: new Date(year, month - 1, day + 1).getTime(),
  };
};

export default function DashboardMetricsPage() {
  const [profile, setProfile] = useState<UserProfile>(defaultUserProfile);
  const [history, setHistory] = useState<WorkoutHistoryItem[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [today, setToday] = useState("");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("minutes");
  const [isLoading, setIsLoading] = useState(true);
  const [requestError, setRequestError] = useState("");
  const [stepSyncError, setStepSyncError] = useState("");
  const [stepsByDate, setStepsByDate] = useState<Record<string, number>>({});
  const [isFitConnected, setIsFitConnected] = useState(false);
  const [isSyncingSteps, setIsSyncingSteps] = useState(false);
  const [isConnectingFit, setIsConnectingFit] = useState(false);
  const [isDisconnectingFit, setIsDisconnectingFit] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchCurrentUser(), fetchWorkoutHistory(100)])
      .then(([user, workouts]) => {
        if (cancelled) return;
        const todayKey = dateKey(new Date());
        setProfile(user);
        setHistory(workouts);
        setToday(todayKey);
        setSelectedDate(todayKey);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setRequestError(
          error instanceof ApiError
            ? error.message
            : "Unable to load your dashboard data. Check your connection and try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const dailyMetrics = useMemo(() => {
    const metricsByDate = new Map<string, DailyMetrics>();
    for (const workout of history) {
      if (!workout.date) continue;
      const metrics = metricsByDate.get(workout.date) ?? emptyMetrics();
      metrics.minutes += workout.durationMinutes;
      metrics.calories += workout.caloriesBurned;
      metrics.reps += workout.repsCompleted;
      metrics.sessions += 1;
      metrics.accuracyTotal += workout.accuracyScore;
      metricsByDate.set(workout.date, metrics);
    }
    return metricsByDate;
  }, [history]);

  const weekDays = useMemo(() => {
    if (!selectedDate) return [];
    const selected = dateFromKey(selectedDate);
    const mondayOffset = (selected.getDay() + 6) % 7;
    const monday = shiftDate(selectedDate, -mondayOffset);
    return Array.from({ length: 7 }, (_, index) => shiftDate(monday, index));
  }, [selectedDate]);

  const selectedMetrics = selectedDate
    ? dailyMetrics.get(selectedDate) ?? emptyMetrics()
    : emptyMetrics();
  const chartValue = metricValues[chartMetric];
  const chartMaximum = Math.max(1, ...weekDays.map((day) => chartValue(dailyMetrics.get(day) ?? emptyMetrics())));
  const accountStart = profile.createdAt
    ? dateKey(new Date(profile.createdAt))
    : history.reduce<string | null>(
        (earliest, workout) => workout.date && (!earliest || workout.date < earliest) ? workout.date : earliest,
        null,
      ) ?? today;
  const weekDaysKey = weekDays.join(",");

  useEffect(() => {
    if (isLoading || !weekDaysKey) return;
    const days = weekDaysKey.split(",")
      .filter((day) => day >= accountStart && day <= today)
      .map(createDayInterval);
    if (!days.length) return;

    let cancelled = false;
    void Promise.resolve()
      .then(() => {
        if (cancelled) return null;
        setIsSyncingSteps(true);
        setStepSyncError("");
        return syncGoogleFitStepHistory(days);
      })
      .then((result) => {
        if (cancelled || !result) return;
        setIsFitConnected(result.connected);
        setStepsByDate((current) => ({
          ...current,
          ...Object.fromEntries(result.dailySteps.map(({ date, steps }) => [date, steps])),
        }));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStepSyncError(
          error instanceof ApiError
            ? error.message
            : "Unable to sync steps from Google Fit. Try again later.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsSyncingSteps(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accountStart, isLoading, today, weekDaysKey]);

  const moveSelectedDate = (offset: number): void => {
    if (!selectedDate) return;
    const nextDate = shiftDate(selectedDate, offset);
    if (nextDate <= today && (!accountStart || nextDate >= accountStart)) {
      setSelectedDate(nextDate);
    }
  };

  const averageAccuracy = selectedMetrics.sessions
    ? Math.round(selectedMetrics.accuracyTotal / selectedMetrics.sessions)
    : 0;
  const selectedSteps = selectedDate ? stepsByDate[selectedDate] : undefined;
  const getChartValue = (day: string): number =>
    chartMetric === "steps"
      ? stepsByDate[day] ?? 0
      : chartValue(dailyMetrics.get(day) ?? emptyMetrics());

  const handleConnectGoogleFit = async (): Promise<void> => {
    setIsConnectingFit(true);
    setStepSyncError("");
    try {
      const authorizationUrl = await createGoogleFitAuthorizationUrl();
      window.location.assign(authorizationUrl);
    } catch (error: unknown) {
      setStepSyncError(
        error instanceof ApiError
          ? error.message
          : "Unable to start Google Fit connection. Check your connection and try again.",
      );
      setIsConnectingFit(false);
    }
  };

  const handleDisconnectGoogleFit = async (): Promise<void> => {
    setIsDisconnectingFit(true);
    setStepSyncError("");
    try {
      await disconnectGoogleFit();
      setIsFitConnected(false);
    } catch (error: unknown) {
      setStepSyncError(
        error instanceof ApiError
          ? error.message
          : "Unable to disconnect Google Fit. Check your connection and try again.",
      );
    } finally {
      setIsDisconnectingFit(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      <AppNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-cyan-400" />
              Performance &amp; Adherence
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Your workout history, organized by day from account creation.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400">
            WEEKLY GOAL: <span className="text-cyan-300 font-bold">{profile.weeklyTargetDays} days</span>
          </div>
        </header>

        {requestError && (
          <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {requestError}
          </div>
        )}

        <section aria-label="Selected day activity metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4">
          <MetricCard
            label="DAILY TARGET"
            value={`${profile.dailyWorkoutMinutes} min`}
            detail="Your workout commitment"
            icon={<Clock className="w-4 h-4 text-cyan-400" />}
          />
          <MetricCard
            label="WORKOUT TIME"
            value={`${selectedMetrics.minutes} min`}
            detail={`${selectedMetrics.sessions} recorded sessions`}
            icon={<Flame className="w-4 h-4 text-amber-400" />}
          />
          <MetricCard
            label="DAILY STEPS"
            value={selectedSteps === undefined ? "—" : selectedSteps.toLocaleString()}
            detail={isFitConnected ? "Synced from Google Fit" : "Connect Google Fit to sync"}
            icon={<Footprints className="w-4 h-4 text-cyan-300" />}
          />
          <MetricCard
            label="AVERAGE FORM"
            value={`${averageAccuracy}%`}
            detail={selectedMetrics.sessions ? "From saved workout sessions" : "No sessions recorded"}
            icon={<Activity className="w-4 h-4 text-emerald-400" />}
          />
          <MetricCard
            label="CALORIES BURNED"
            value={`${selectedMetrics.calories} kcal`}
            detail={`${selectedMetrics.reps} reps recorded`}
            icon={<TrendingUp className="w-4 h-4 text-indigo-400" />}
          />
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {isFitConnected ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <Footprints className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
            )}
            <div>
              <p className="text-sm font-semibold text-white">
                {isFitConnected ? "Google Fit connected" : "Connect Google Fit"}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {isFitConnected
                  ? "Daily step totals sync to your account when the dashboard opens. You can disconnect at any time."
                  : "Authorize read-only activity access to sync and save your daily step totals to your account."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={isFitConnected ? handleDisconnectGoogleFit : handleConnectGoogleFit}
            disabled={isConnectingFit || isDisconnectingFit}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isFitConnected
                ? "border border-slate-700 bg-slate-950 text-slate-300 hover:border-red-400/50 hover:text-red-300"
                : "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
            }`}
          >
            {isFitConnected ? <Unlink className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {isConnectingFit
              ? "Connecting..."
              : isDisconnectingFit
                ? "Disconnecting..."
                : isFitConnected
                  ? "Disconnect"
                  : "Connect Google Fit"}
          </button>
        </section>
        {(stepSyncError || isSyncingSteps) && (
          <div
            role={stepSyncError ? "alert" : "status"}
            className={`rounded-xl border p-3 text-xs ${
              stepSyncError
                ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                : "border-cyan-500/20 bg-cyan-500/5 text-cyan-200"
            }`}
          >
            {stepSyncError || "Syncing daily steps from Google Fit…"}
          </div>
        )}

        <section className="p-5 sm:p-7 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Daily Activity</h2>
              <p className="text-xs text-slate-400 mt-1">
                Select a day to review workouts saved to your account.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-400">
              Chart metric
              <select
                aria-label="Chart metric"
                value={chartMetric}
                onChange={(event) => setChartMetric(event.target.value as ChartMetric)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              >
                <option value="minutes">Workout minutes</option>
                <option value="calories">Calories burned</option>
                <option value="reps">Reps completed</option>
                <option value="steps">Steps</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4 h-52 items-end border-b border-slate-800 pb-3">
            {weekDays.map((day) => {
              const value = getChartValue(day);
              const isSelected = selectedDate === day;
              const isWithinAccountHistory =
                (!accountStart || day >= accountStart) && (!today || day <= today);
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => setSelectedDate(day)}
                  disabled={!isWithinAccountHistory}
                  aria-label={`${formatDate(day, { weekday: "long", month: "short", day: "numeric" })}: ${value} ${chartMetric}`}
                  aria-pressed={isSelected}
                  className="group flex h-full min-w-0 flex-col items-center justify-end gap-2 rounded-lg text-[10px] font-mono text-slate-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-slate-400"
                >
                  <span className={`text-[10px] ${value ? "text-cyan-200" : "text-slate-600"}`}>
                    {value || ""}
                  </span>
                  <span
                    className={`w-full max-w-12 rounded-t-lg transition-all ${
                      value
                        ? isSelected
                          ? "bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.5)]"
                          : "bg-cyan-500/75 group-hover:bg-cyan-300"
                        : "bg-slate-800"
                    }`}
                    style={{ height: `${value ? Math.max(8, (value / chartMaximum) * 100) : 3}%` }}
                  />
                  <span className={isSelected ? "text-cyan-300" : ""}>
                    {formatDate(day, { weekday: "short" })}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => moveSelectedDate(-1)}
              disabled={!selectedDate || Boolean(accountStart && shiftDate(selectedDate, -1) < accountStart)}
              aria-label="Previous day"
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white">
                <CalendarDays className="w-4 h-4 text-cyan-400" />
                {selectedDate ? formatDate(selectedDate, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "Loading activity…"}
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {isLoading ? "Syncing your history" : selectedMetrics.sessions ? `${selectedMetrics.sessions} workout session${selectedMetrics.sessions === 1 ? "" : "s"}` : "No workouts recorded for this day"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => moveSelectedDate(1)}
              disabled={!selectedDate || selectedDate >= today}
              aria-label="Next day"
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
      <div className="flex items-center justify-between text-xs font-mono text-slate-400">
        <span>{label}</span>
        {icon}
      </div>
      <p className="text-2xl font-black text-white font-mono">{value}</p>
      <p className="text-[11px] text-slate-400">{detail}</p>
    </div>
  );
}

// src/app/workout/page.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  Flame,
  Play,
  Pause,
  RotateCcw,
  ShieldCheck,
  Video,
  CheckCircle2,
  ChevronRight,
  CalendarDays,
  Clock3,
  Save,
  CheckCircle,
  Sparkles,
  Target
} from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import ExerciseCoach3D from "@/components/3d/ExerciseCoach3D";
import PoseTracker from "@/components/vision/PoseTracker";
import {
  EXERCISES_DATABASE,
  MUSCLE_GROUPS,
  SIX_DAY_SPLIT,
  ExerciseItem,
  SplitDayPlan
} from "@/data/exercisesData";
import { getStoredUserProfile } from "@/lib/userStore";
import { logWorkoutSession } from "@/lib/auth-client";
import { ApiError } from "@/lib/api-client";

export default function WorkoutSessionsPage() {
  const [profile] = useState(() => getStoredUserProfile());
  const [selectedDay, setSelectedDay] = useState<SplitDayPlan | null>(null);
  const [selectedMuscle, setSelectedMuscle] = useState<string>("All");
  const [activeExercise, setActiveExercise] = useState<ExerciseItem>(EXERCISES_DATABASE[0]);

  const [isSessionActive, setIsSessionActive] = useState(false);
  const [reps, setReps] = useState(0);
  const [timer, setTimer] = useState(0);
  const [accuracy, setAccuracy] = useState(96.0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Live session timer
  useEffect(() => {
    if (!isSessionActive) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSessionActive]);

  const filteredExercises = selectedDay
    ? EXERCISES_DATABASE.filter((e) => selectedDay.muscles.includes(e.muscleGroup))
    : selectedMuscle === "All"
      ? EXERCISES_DATABASE
      : EXERCISES_DATABASE.filter((e) => e.muscleGroup === selectedMuscle);

  const handleSelectDay = (plan: SplitDayPlan) => {
    setSelectedDay(plan);
    setSelectedMuscle("All");
    const first = EXERCISES_DATABASE.find((e) => plan.muscles.includes(e.muscleGroup));
    if (first) setActiveExercise(first);
  };

  const handleSelectMuscle = (group: string) => {
    setSelectedDay(null);
    setSelectedMuscle(group);
    const first = EXERCISES_DATABASE.find((e) => group === "All" || e.muscleGroup === group);
    if (first) setActiveExercise(first);
  };

  const handleRepCompleted = useCallback(() => {
    setReps((prev) => prev + 1);
  }, []);

  const handleTelemetryUpdate = useCallback((_angle: number, _status: string, acc: number) => {
    setAccuracy(acc);
  }, []);

  const handleSaveWorkout = async () => {
    setSaveError(null);
    setSaveMessage(null);
    setIsSaving(true);
    try {
      const durationMinutes = Math.max(1, Math.round(timer / 60));
      const caloriesBurned = Math.max(5, Math.round(reps * 4.5 + durationMinutes * 5));
      const muscleGroup =
        activeExercise.muscleGroup === "Mix" ? "Legs" : activeExercise.muscleGroup;

      await logWorkoutSession({
        exerciseName: activeExercise.name,
        muscleGroup,
        durationMinutes,
        repsCompleted: reps,
        accuracyScore: accuracy,
        caloriesBurned,
      });
      setSaveMessage(`Workout saved • ${reps} reps • ~${caloriesBurned} kcal estimated`);
    } catch (error) {
      setSaveError(
        error instanceof ApiError
          ? error.message
          : "Sign in first to save workout sessions to MongoDB.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="workout-theme-glow absolute -top-48 left-1/3 h-[32rem] w-[32rem] rounded-full bg-cyan-500/[0.08] blur-[110px]" />
        <div className="workout-theme-glow absolute top-[38rem] -right-40 h-[28rem] w-[28rem] rounded-full bg-indigo-500/[0.07] blur-[100px]" />
      </div>
      <AppNavbar />

      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-7 lg:px-10 py-5 sm:py-7 space-y-5 sm:space-y-6">
        {/* Header */}
        <section className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[linear-gradient(120deg,rgba(15,23,42,0.96),rgba(8,47,73,0.96)_55%,rgba(15,23,42,0.96))] p-4 shadow-[0_24px_80px_rgba(2,8,23,0.28)] sm:rounded-[2rem] sm:p-6 lg:p-7">
          <div aria-hidden="true" className="workout-theme-glow pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border border-cyan-300/10 bg-cyan-300/[0.04] blur-2xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                Your training space
              </div>
              <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
                <Flame className="h-7 w-7 shrink-0 text-[var(--accent)] sm:h-8 sm:w-8" />
                Make today count.
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">
                Move at your pace with guided exercises, a 3D coach, and an optional live movement tracker.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-xs text-slate-200">
                  <Target className="h-4 w-4 text-cyan-300" />
                  Daily goal <strong className="font-bold text-white">{profile.dailyWorkoutMinutes} min</strong>
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-xs text-slate-200">
                  <Activity className="h-4 w-4 text-emerald-300" />
                  {selectedDay ? selectedDay.focusLabel : `${selectedMuscle} exercises`}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:justify-end">
            <button
              onClick={() => setIsSessionActive(!isSessionActive)}
              className={`min-h-10 whitespace-nowrap rounded-xl px-3 py-2 text-[11px] font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-950/20 sm:px-4 sm:text-xs ${
                isSessionActive
                  ? "bg-amber-300 text-slate-950 hover:bg-amber-200"
                  : "bg-[var(--accent)] text-slate-950 hover:brightness-110"
              }`}
            >
              {isSessionActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isSessionActive ? "Pause workout" : "Start workout"}</span>
            </button>

            <button
              onClick={handleSaveWorkout}
              disabled={isSaving || reps === 0}
              className="min-h-10 whitespace-nowrap rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-3 py-2 text-[11px] font-bold text-emerald-200 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-1.5 cursor-pointer sm:px-4 sm:text-xs"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Save workout"}</span>
            </button>

            <button
              onClick={() => {
                setReps(0);
                setTimer(0);
                setSaveMessage(null);
                setSaveError(null);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-slate-950/35 text-slate-300 transition hover:border-white/20 hover:text-white cursor-pointer"
              title="Reset Reps & Timer"
              aria-label="Reset reps and timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            </div>
          </div>
        </section>

        {saveMessage && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.08] p-4 text-sm text-emerald-200">
            <CheckCircle className="w-4 h-4" />
            <span>{saveMessage}</span>
          </div>
        )}
        {saveError && (
          <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.08] p-4 text-sm text-rose-200">
            {saveError}
          </div>
        )}

        <section aria-label="City to gym workout scene">
          <ExerciseCoach3D
            animationType={activeExercise.animationType}
            poseKey={activeExercise.poseKey}
            muscleTarget={activeExercise.muscleGroup}
            exerciseName={activeExercise.name}
          />
        </section>

        {/* 6-Day Rotating Split Selector */}
        <section className="space-y-4 rounded-[1.75rem] border border-white/[0.08] bg-[var(--bg-card)] p-4 shadow-[0_16px_50px_rgba(2,8,23,0.18)] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              <CalendarDays className="w-4 h-4" /> 6-Day Rotating Workout Split
            </span>
            {selectedDay && (
              <button
                onClick={() => handleSelectMuscle("All")}
                className="rounded-lg px-2 py-1 text-[11px] text-[var(--text-muted)] underline decoration-white/20 underline-offset-4 transition hover:text-[var(--text-primary)] cursor-pointer"
              >
                Clear Day Filter
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {SIX_DAY_SPLIT.map((plan) => {
              const active = selectedDay?.day === plan.day;
              return (
                <button
                  key={plan.day}
                  onClick={() => handleSelectDay(plan)}
                  className={`group relative min-h-[92px] overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                    active
                      ? "border-cyan-300/50 bg-cyan-300/[0.12] text-[var(--text-primary)] shadow-[0_8px_24px_rgba(6,182,212,0.1)]"
                      : "border-white/[0.08] bg-slate-950/25 text-[var(--text-muted)] hover:border-cyan-300/25 hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className={`mb-2 inline-flex h-6 min-w-6 items-center justify-center rounded-lg px-1.5 text-[10px] font-bold ${
                    active ? "bg-cyan-200 text-slate-950" : "bg-white/[0.07] text-slate-300"
                  }`}>
                    {String(plan.day).padStart(2, "0")}
                  </span>
                  <p className="text-xs font-bold">{plan.title}</p>
                  <p className="mt-1 text-[10px] leading-4 opacity-80">{plan.focusLabel}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Body Muscle Group Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-white/[0.07] bg-[var(--bg-card)]/70 p-2.5">
          <span className="ml-1 mr-1 hidden shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] sm:inline">
            Muscle Focus:
          </span>
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group}
              onClick={() => handleSelectMuscle(group)}
              className={`min-h-9 rounded-xl border px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                !selectedDay && selectedMuscle === group
                  ? "border-cyan-200/50 bg-[var(--accent)] text-slate-950 shadow-[0_4px_18px_rgba(6,182,212,0.18)]"
                  : "border-white/[0.08] bg-slate-950/25 text-[var(--text-muted)] hover:border-cyan-300/25 hover:text-[var(--text-primary)]"
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        {/* Main Dual Stage */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: 3D Gym Coach + Guidelines */}
          <div className="space-y-4 lg:col-span-7">
            <div className="space-y-5 rounded-[1.75rem] border border-white/[0.08] bg-[var(--bg-card)] p-5 shadow-[0_18px_50px_rgba(2,8,23,0.18)] sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                    {activeExercise.muscleGroup} • {activeExercise.difficulty}
                  </span>
                  <h2 className="text-lg font-black tracking-tight text-[var(--text-primary)] sm:text-xl">{activeExercise.name}</h2>
                </div>
                <span className="shrink-0 rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-[10px] font-semibold text-slate-300">
                  {activeExercise.recommendedSets}
                </span>
              </div>

              <div className="space-y-2 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.06] p-4">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-cyan-200">
                  <Video className="w-4 h-4" /> EXERCISE CUES:
                </span>
                <p className="text-sm leading-6 text-[var(--text-muted)]">
                  {activeExercise.videoGuideText}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] p-3 text-xs text-emerald-200">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{activeExercise.idealAngle}</span>
              </div>

              <ul className="grid gap-2 sm:grid-cols-2">
                {activeExercise.keyPostureTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-slate-950/20 p-3 text-xs leading-5 text-[var(--text-muted)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Live MediaPipe Pose Tracker + Exercise List */}
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-4 rounded-[1.75rem] border border-white/[0.08] bg-[var(--bg-card)] p-4 shadow-[0_18px_50px_rgba(2,8,23,0.18)] sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">Optional live guide</span>
                  <h3 className="mt-1 text-base font-bold text-[var(--text-primary)]">Movement tracker</h3>
                </div>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-2.5 py-1 text-[10px] text-emerald-200">Camera optional</span>
              </div>
              <PoseTracker
                exercise={activeExercise}
                isSessionActive={isSessionActive}
                onRepCompleted={handleRepCompleted}
                onTelemetryUpdate={handleTelemetryUpdate}
              />

              <div className="relative overflow-hidden rounded-2xl border border-cyan-300/20 bg-[linear-gradient(135deg,rgba(8,47,73,0.55),rgba(15,23,42,0.72))] p-5">
                <div aria-hidden="true" className="workout-theme-glow absolute -right-6 -top-10 h-28 w-28 rounded-full bg-cyan-300/[0.08] blur-2xl" />
                <div className="relative flex items-end justify-between gap-4">
                  <div>
                    <p className="text-4xl font-black tracking-tight text-white sm:text-5xl">{reps}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200">Reps completed</p>
                  </div>
                  <Activity className="mb-1 h-8 w-8 text-cyan-300/70" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.07] bg-slate-950/25 p-3">
                  <span className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"><Clock3 className="h-3.5 w-3.5" /> Session time</span>
                  <span className="font-mono text-lg font-bold text-[var(--text-primary)]">{formatTime(timer)}</span>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-slate-950/25 p-3">
                  <span className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"><Target className="h-3.5 w-3.5" /> Daily goal</span>
                  <span className="font-mono text-lg font-bold text-[var(--text-primary)]">{profile.dailyWorkoutMinutes} min</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-[1.75rem] border border-white/[0.08] bg-[var(--bg-card)] p-4 shadow-[0_18px_50px_rgba(2,8,23,0.18)] sm:p-5">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {selectedDay ? `${selectedDay.title}: ${selectedDay.focusLabel}` : `${selectedMuscle} Drills`} ({filteredExercises.length})
              </h3>

              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {filteredExercises.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => setActiveExercise(ex)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      activeExercise.id === ex.id
                        ? "border-cyan-300/35 bg-cyan-300/[0.08] text-[var(--text-primary)]"
                        : "border-white/[0.07] bg-slate-950/20 text-[var(--text-muted)] hover:border-white/15 hover:bg-white/[0.03] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{ex.name}</p>
                      <p className="mt-1 text-[10px] opacity-75">
                        {ex.muscleGroup} • {ex.recommendedSets}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-60" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

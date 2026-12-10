// src/app/onboarding/page.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Target,
  ArrowRight,
  Sparkles,
  Award,
  Zap,
  Scale,
  Ruler
} from "lucide-react";
import { getStoredUserProfile } from "@/lib/userStore";
import { UserProfile } from "@/types/user";
import { updateCurrentUser } from "@/lib/auth-client";
import { ApiError } from "@/lib/api-client";

export default function OnboardingMissionSetup() {
  const router = useRouter();
  const [profile] = useState<UserProfile>(() => getStoredUserProfile());

  // Questions State
  const [dailyMinutes, setDailyMinutes] = useState<number>(profile.dailyWorkoutMinutes || 105);
  const [workoutSlot, setWorkoutSlot] = useState<string>("Evening (18:00 - 20:00)");
  const [height, setHeight] = useState<number>(profile.heightCm || 175);
  const [weight, setWeight] = useState<number>(profile.weightKg || 70);
  const [weeklyTarget, setWeeklyTarget] = useState<number>(5);
  const [pledgeAccepted, setPledgeAccepted] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [isSaving, setIsSaving] = useState(false);
  const [requestError, setRequestError] = useState("");

  const handleFinishOnboarding = async () => {
    const updatedProfile: UserProfile = {
      ...profile,
      dailyWorkoutMinutes: dailyMinutes,
      preferredWorkoutSlot: workoutSlot,
      heightCm: height,
      weightKg: weight,
      weeklyTargetDays: weeklyTarget,
      missionPledgeAccepted: pledgeAccepted,
    };

    setRequestError("");
    setIsSaving(true);
    try {
      await updateCurrentUser({
        dailyWorkoutMinutes: updatedProfile.dailyWorkoutMinutes,
        preferredWorkoutSlot: updatedProfile.preferredWorkoutSlot,
        heightCm: updatedProfile.heightCm,
        weightKg: updatedProfile.weightKg,
        weeklyTargetDays: updatedProfile.weeklyTargetDays,
        missionPledgeAccepted: updatedProfile.missionPledgeAccepted,
      });
      router.push("/home");
    } catch (error) {
      setRequestError(
        error instanceof ApiError
          ? error.message
          : "Unable to save onboarding. Check your connection and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-8 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-[-100px] left-1/3 w-[500px] h-[500px] bg-cyan-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-1/3 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl">
        {/* Progress Tracker */}
        <div className="mb-6 flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" />
            ATHLETE MISSION CALIBRATION
          </span>
          <span>STEP {step} OF 3</span>
        </div>

        <div className="rounded-3xl p-1 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] backdrop-blur-2xl">
          <div className="bg-slate-950/85 rounded-[22px] p-6 sm:p-10 space-y-6">

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                      <Clock className="w-6 h-6 text-cyan-400" />
                      Configure Your Daily Workout Commitment
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Choose your daily workout time window. GNZFit-N binds this goal permanently to your daily missions.
                    </p>
                  </div>

                  {/* Slider: 90 to 150 minutes */}
                  <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-400">DAILY TIME TARGET (90 - 150 MIN):</span>
                      <span className="text-xl font-black font-mono text-cyan-400">{dailyMinutes} Minutes</span>
                    </div>

                    <input
                      type="range"
                      min="90"
                      max="150"
                      step="5"
                      value={dailyMinutes}
                      onChange={(e) => setDailyMinutes(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />

                    <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                      <span>90 Min (Standard Pro)</span>
                      <span>120 Min (Intense)</span>
                      <span>150 Min (Olympian Elite)</span>
                    </div>
                  </div>

                  {/* Preferred Daily Slot */}
                  <div>
                    <label className="text-xs font-mono text-slate-300 block mb-2">
                      PREFERRED DAILY WORKOUT TIME SLOT:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        "Morning (06:00 - 08:30)",
                        "Afternoon (13:00 - 15:30)",
                        "Evening (18:00 - 20:30)",
                      ].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setWorkoutSlot(slot)}
                          className={`p-3 rounded-xl border text-xs font-semibold transition-all text-left ${
                            workoutSlot === slot
                              ? "border-cyan-400 bg-cyan-500/10 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                              : "border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full py-4 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-cyan-400 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                  >
                    <span>Proceed to Biometrics</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                      <Target className="w-6 h-6 text-amber-400" />
                      Biometric Baselines & Frequency
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">
                      Our 3D computer vision and Gemini trainer calibrate leverage and caloric metrics from these numbers.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                      <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                        <Ruler className="w-3.5 h-3.5 text-cyan-400" /> HEIGHT (CM)
                      </span>
                      <input
                        type="number"
                        min="120"
                        max="240"
                        value={height}
                        onChange={(e) => setHeight(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                      <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                        <Scale className="w-3.5 h-3.5 text-amber-400" /> WEIGHT (KG)
                      </span>
                      <input
                        type="number"
                        min="35"
                        max="250"
                        value={weight}
                        onChange={(e) => setWeight(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {/* Days per week */}
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <span className="text-xs font-mono text-slate-300 block">
                      WEEKLY WORKOUT COMMITMENT (DAYS / WEEK):
                    </span>
                    <div className="flex gap-2">
                      {[5, 6, 7].map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => setWeeklyTarget(days)}
                          className={`flex-1 py-2.5 rounded-lg font-bold text-xs font-mono border transition-all ${
                            weeklyTarget === days
                              ? "bg-amber-400 text-slate-950 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                              : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                          }`}
                        >
                          {days} Days
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="w-1/3 py-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 py-3.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-cyan-400"
                    >
                      <span>Finalize Pledge</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto">
                      <Award className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      Accept The GNZFit-N Mission Pledge
                    </h2>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Review your custom athletic regimen. Once accepted, your AI Trainer assigns your daily routine and monitors adherence.
                    </p>
                  </div>

                  {/* Summary Card */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-500">Daily Window:</span>
                      <span className="text-cyan-400 font-bold">{dailyMinutes} Minutes / Day</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-500">Slot:</span>
                      <span className="text-white">{workoutSlot}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-500">Biometrics:</span>
                      <span className="text-white">{height} cm | {weight} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Weekly Frequency:</span>
                      <span className="text-emerald-400 font-bold">{weeklyTarget} Days / Week</span>
                    </div>
                  </div>

                  {/* Checkbox Pledge */}
                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pledgeAccepted}
                      onChange={(e) => setPledgeAccepted(e.target.checked)}
                      className="mt-0.5 accent-cyan-400 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs text-slate-300 leading-relaxed">
                      I pledge to dedicate <strong className="text-cyan-400">{dailyMinutes} minutes daily</strong> to complete the AI-guided workouts and follow form correction advisories.
                    </span>
                  </label>

                  {requestError && (
                    <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                      {requestError}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(2)}
                      className="w-1/3 py-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-white"
                    >
                      Back
                    </button>
                    <button
                      disabled={!pledgeAccepted}
                      onClick={handleFinishOnboarding}
                      type="button"
                      aria-busy={isSaving}
                      className={`flex-1 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        pledgeAccepted
                          ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)] cursor-pointer hover:brightness-110"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      <span>{isSaving ? "Saving..." : "Lock In Mission & Enter Home"}</span>
                      <Zap className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </div>
    </main>
  );
}

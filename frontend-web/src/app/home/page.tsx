// src/app/home/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Dumbbell,
  Bot,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Play,
  Layers,
  Sparkles
} from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import { getStoredUserProfile } from "@/lib/userStore";

export default function AppHomePage() {
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState(() => getStoredUserProfile());

  useEffect(() => {
    setMounted(true);
    setProfile(getStoredUserProfile());
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      <AppNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Top Hero Banner */}
        <section className="relative rounded-3xl p-6 sm:p-10 hero-banner border border-[var(--border-subtle)] overflow-hidden shadow-lg">
          <div className="relative z-10 max-w-3xl space-y-4">
            
            {/* Active Mission Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mission-pill border text-xs font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                ACTIVE MISSION: {mounted ? profile.dailyWorkoutMinutes : 105} MIN DAILY PLEDGE
              </span>
            </div>

            {/* Main Greeting */}
            <h1 className="text-3xl sm:text-5xl font-black text-[var(--text-primary)] tracking-tight">
              Welcome back,{" "}
              <span className="text-[var(--accent)] drop-shadow-sm">
                {mounted ? profile.fullName : "Athlete"}
              </span>
            </h1>

            {/* Description Paragraph */}
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Your real-time joint-angle tracking sensor and 3D AI virtual coach are synchronized. Complete today&apos;s workout challenge to keep your{" "}
              <strong className="text-[var(--accent)] font-bold">
                {mounted ? profile.streakDays : 1}-day streak
              </strong>{" "}
              burning.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/workout"
                className="px-6 py-3.5 rounded-xl bg-[var(--accent)] text-slate-950 font-bold text-sm flex items-center gap-2 shadow-md hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Launch Live AI Workout</span>
              </Link>

              <Link
                href="/ai-assistant"
                className="px-6 py-3.5 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-semibold text-sm flex items-center gap-2 hover:bg-[var(--border-subtle)] transition-colors cursor-pointer"
              >
                <Bot className="w-4 h-4 text-[var(--accent)]" />
                <span>Consult Gemini Coach</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 3 Steps Workout Procedure Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--accent)]" />
                How To Train With AURA.FIT
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Step-by-step procedure to get laboratory-grade workout form from your web browser.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3 relative overflow-hidden group hover:border-[var(--accent)]/40 transition-colors shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] font-mono font-bold flex items-center justify-center border border-[var(--accent)]/30">
                01
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Select Exercise & Calibrate Camera</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Choose from Chest, Back, Shoulders, Biceps, Triceps, or Legs. Position your device so your body joint angles are clearly detected.
              </p>
              <div className="pt-2 text-[11px] font-mono text-[var(--accent)] flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Client-Side Privacy Guaranteed
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3 relative overflow-hidden group hover:border-[var(--accent)]/40 transition-colors shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 font-mono font-bold flex items-center justify-center border border-amber-500/30">
                02
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Perform Reps with Live 3D Mirror</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Follow the 3D Biomechanics Virtual Coach showing correct posture and depth while MediaPipe tracks your flexion angles.
              </p>
              <div className="pt-2 text-[11px] font-mono text-amber-500 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Automated Rep Counter
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3 relative overflow-hidden group hover:border-[var(--accent)]/40 transition-colors shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 font-mono font-bold flex items-center justify-center border border-indigo-500/30">
                03
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">Instant Voice Coaching & Analytics</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Get real-time feedback on form deviations. Complete your daily {mounted ? profile.dailyWorkoutMinutes : 105}-minute mission to log calories.
              </p>
              <div className="pt-2 text-[11px] font-mono text-indigo-500 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synced to Personal Dashboard
              </div>
            </div>
          </div>
        </section>

        {/* Feature Hub Showcase Cards */}
        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            Core Training Hubs
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link
              href="/workout"
              className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)]/50 transition-all group shadow-sm"
            >
              <div className="p-3 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] w-fit mb-3 group-hover:scale-110 transition-transform">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">Workout Sessions</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
                Full body exercises (Chest, Back, Arms, Legs) with 3D rotatable posture guidelines and rep tracking.
              </p>
              <span className="text-xs text-[var(--accent)] font-semibold flex items-center gap-1">
                Enter Sessions <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/ai-assistant"
              className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-indigo-500/50 transition-all group shadow-sm"
            >
              <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-500 w-fit mb-3 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">AI Coach Consultation</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
                Ask Gemini for personalized workout splits, nutrition tips, and recovery strategies.
              </p>
              <span className="text-xs text-indigo-500 font-semibold flex items-center gap-1">
                Chat with Coach <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              href="/dashboard"
              className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-emerald-500/50 transition-all group shadow-sm"
            >
              <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-500 w-fit mb-3 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">Dashboard & Analytics</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
                Inspect accuracy charts, weekly consistency streaks, and logged workout metrics.
              </p>
              <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                View Metrics <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--text-muted)]">
        © 2026 AURA.FIT — Next-Gen AI Biometric Athletic Platform.
      </footer>
    </div>
  );
}

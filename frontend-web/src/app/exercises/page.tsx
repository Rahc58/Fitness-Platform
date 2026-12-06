// src/app/exercises/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Dumbbell, Target, Play, ChevronRight, Activity } from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";

const EXERCISES = [
  {
    id: "squats",
    name: "Bodyweight Squats",
    muscle: "Quadriceps, Glutes, Hamstrings",
    angles: "Knee flexion: 80° - 90° at bottom",
    difficulty: "Beginner",
    reps: "3 Sets x 15 Reps",
  },
  {
    id: "pushups",
    name: "Standard Push-ups",
    muscle: "Chest (Pectorals), Triceps, Core",
    angles: "Elbow flexion: 90°, Spine neutral",
    difficulty: "Intermediate",
    reps: "3 Sets x 12 Reps",
  },
  {
    id: "lunges",
    name: "Alternating Walking Lunges",
    muscle: "Quadriceps, Glutes, Hip Flexors",
    angles: "Both knees 90° at bottom point",
    difficulty: "Intermediate",
    reps: "3 Sets x 20 Reps",
  },
  {
    id: "planks",
    name: "Core Isometric Plank",
    muscle: "Transverse Abdominis, Glutes, Deltoids",
    angles: "Torso to hip: 180° straight alignment",
    difficulty: "All Levels",
    reps: "3 Sets x 60 Seconds",
  },
];

export default function ExercisesCatalogPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      <AppNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-cyan-400" />
            Exercise Biomechanics Catalog
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Laboratory-verified angle definitions calibrated for MediaPipe pose tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXERCISES.map((ex) => (
            <div
              key={ex.id}
              className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-cyan-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  {ex.difficulty}
                </span>
                <span className="text-xs font-mono text-slate-400">{ex.reps}</span>
              </div>

              <h2 className="text-lg font-bold text-white">{ex.name}</h2>

              <div className="space-y-1.5 text-xs">
                <p className="text-slate-400">
                  <strong className="text-slate-300">Target Muscles:</strong> {ex.muscle}
                </p>
                <p className="text-slate-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <strong className="text-slate-300">AI Angle Rule:</strong> {ex.angles}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/workout"
                  className="w-full py-3 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Practice with AI Mirror</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

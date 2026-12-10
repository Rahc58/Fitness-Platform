// src/app/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Clock, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Flame,
  Activity
} from "lucide-react";
import { getTimeTheme, defaultTheme, TimeTheme } from "@/lib/timeGreeting";
import AuthBackground3D from "@/components/3d/AuthBackground3D";

export default function WelcomePortal() {
  const [theme, setTheme] = useState<TimeTheme>(defaultTheme);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTheme(getTimeTheme(now));
      setCurrentTimeStr(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="relative min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between overflow-hidden selection:bg-cyan-500 selection:text-black">
      
      {/* 3D Background */}
      <AuthBackground3D accentColor={theme.accentColor} />

      {/* Dynamic Glow */}
      <div 
        className={`fixed top-0 left-1/4 w-[650px] h-[650px] rounded-full blur-[160px] pointer-events-none transition-all duration-1000 bg-gradient-to-br ${theme.glowClass}`} 
      />

      {/* Top Navbar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div 
            style={{ borderColor: theme.accentColor }} 
            className="rounded-xl border bg-white/80 p-1.5 shadow-lg backdrop-blur-md"
          >
            <Image src="/logo.png" alt="GNZFit-N" width={48} height={48} className="h-10 w-10 rounded-lg object-cover" priority />
          </div>
          <span className="font-extrabold text-lg tracking-wider text-slate-900">
            GNZ<span style={{ color: theme.accentColor }}>Fit-N</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs text-slate-600 font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>{currentTimeStr || "Syncing..."}</span>
          </div>
          <span 
            style={{ color: theme.accentColor, borderColor: `${theme.accentColor}40` }}
            className="px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/80 border backdrop-blur-md"
          >
            {theme.badgeText}
          </span>
        </div>
      </header>

      {/* Two-Phase Split Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Phase: Greeting (Athlete removed as requested) */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-slate-200 text-xs font-mono text-sky-700">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>{theme.tagline}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-tight">
              {theme.greeting}, <br />
              <span 
                style={{ color: theme.accentColor }} 
                className="drop-shadow-[0_0_25px_rgba(15,23,42,0.12)]"
              >
                Welcome to GNZFit-N
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl font-normal leading-relaxed">
              {theme.subtext}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/75 border border-slate-200 text-xs text-slate-600 backdrop-blur-md">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>3D Biomechanics Posture Coaching</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/75 border border-slate-200 text-xs text-slate-600 backdrop-blur-md">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Full Body Muscle Groups Library</span>
              </div>
            </div>
          </motion.div>

          {/* Right Phase: Overview with clean button without 'Athlete' */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-5 w-full flex justify-center"
          >
            <div className="w-full max-w-md rounded-3xl p-1 bg-gradient-to-b from-white to-slate-100 border border-slate-200 shadow-[0_8px_32px_0_rgba(15,23,42,0.12)] backdrop-blur-2xl">
              <div className="bg-white/90 rounded-[22px] p-6 sm:p-8 space-y-6">
                
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-mono uppercase text-slate-500">Portal Access</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    ONLINE
                  </span>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-900">Your Personal AI Gym Coach</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Automated rep tracking, 3D posture guidelines, and customized routines built dynamically for your lifestyle.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                    <Activity className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-900">3D Pose</p>
                    <p className="text-[10px] text-slate-500">Angle Sensor</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                    <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-900">6 Muscle Groups</p>
                    <p className="text-[10px] text-slate-500">Chest, Back, Legs</p>
                  </div>
                </div>

                {/* Updated Clean Button without Athlete */}
                <Link
                  href="/auth"
                  style={{ backgroundColor: theme.accentColor }}
                  className="w-full py-4 rounded-xl text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:brightness-110 active:scale-[0.98] transition-all duration-200 cursor-pointer group"
                >
                  <span>Get Started / Sign In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Camera operates 100% locally</span>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-slate-500 border-t border-slate-200">
        © 2026 GNZFit-N — Next-Gen AI Workout Tracker.
      </footer>
    </main>
  );
}

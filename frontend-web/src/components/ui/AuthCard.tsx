// src/components/ui/AuthCard.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  ArrowLeft,
  Activity, 
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { TimeTheme } from "@/lib/timeGreeting";

interface AuthCardProps {
  theme: TimeTheme;
  onBackToWelcome?: () => void;
}

export default function AuthCard({ theme, onBackToWelcome }: AuthCardProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("fat_loss");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`${isLogin ? "Signing in" : "Creating account"} for: ${email}`);
  };

  return (
    <div className="w-full max-w-md mx-auto relative z-10">
      <div className="rounded-3xl p-1 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] backdrop-blur-2xl">
        <div className="bg-slate-950/75 rounded-[22px] p-6 sm:p-8">
          
          {/* Back button to Welcome Overview */}
          {onBackToWelcome && (
            <button
              onClick={onBackToWelcome}
              className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overview</span>
            </button>
          )}

          {/* Top Switcher Tabs */}
          <div className="flex bg-slate-900/80 p-1 rounded-xl mb-6 border border-slate-800">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
                isLogin
                  ? "bg-slate-800 text-cyan-400 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
                !isLogin
                  ? "bg-slate-800 text-cyan-400 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              {isLogin ? "Welcome Back" : "Create Athlete Account"}
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {isLogin
                ? "Synchronize your biometrics and continue your streak."
                : "Personalized AI routines, 3D form tracking, and smart reps."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-900/70 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>

                  <div className="relative">
                    <Activity className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                    <select
                      value={fitnessGoal}
                      onChange={(e) => setFitnessGoal(e.target.value)}
                      className="w-full bg-slate-900/70 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl pl-10 pr-4 py-3 text-slate-200 outline-none transition-colors"
                    >
                      <option value="fat_loss">Focus: Fat Loss & Cardio</option>
                      <option value="muscle_gain">Focus: Muscle Hypertrophy</option>
                      <option value="form_correction">Focus: Posture & Form Correction</option>
                      <option value="athletic_performance">Focus: Athletic Endurance</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900/70 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 outline-none transition-colors"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/70 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              style={{ backgroundColor: theme.accentColor }}
              className="w-full py-3.5 rounded-xl text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-200"
            >
              <span>{isLogin ? "Authenticate & Enter" : "Complete Registration"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> End-to-End Encrypted
            </span>
            <span className="font-mono text-cyan-400">BioAI v1.0</span>
          </div>

        </div>
      </div>
    </div>
  );
}
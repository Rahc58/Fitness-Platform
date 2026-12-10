"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Globe,
  Eye,
  EyeOff,
} from "lucide-react";
import AuthTunnel3D from "@/components/3d/AuthTunnel3D";
import { translations, type Language } from "@/lib/i18n";
import { login as loginUser, register as registerUser } from "@/lib/auth-client";
import { ApiError } from "@/lib/api-client";

const THEMES = {
  cyan: {
    name: "Cyber Cyan",
    primary: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.4)",
  },
  purple: {
    name: "Neon Violet",
    primary: "#a855f7",
    glow: "rgba(168, 85, 247, 0.4)",
  },
  amber: {
    name: "Solar Amber",
    primary: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.4)",
  },
  emerald: {
    name: "Matrix Emerald",
    primary: "#10b981",
    glow: "rgba(16, 185, 129, 0.4)",
  },
};

type ThemeKey = keyof typeof THEMES;

export default function AuthPortalPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>("en");
  const [activeTheme, setActiveTheme] = useState<ThemeKey>("cyan");
  const [isLogin, setIsLogin] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"email" | "userId">("email");
  const [identifier, setIdentifier] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");

  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("male");
  const [fitnessGoal, setFitnessGoal] = useState("muscle_gain");
  const [fitnessLevel, setFitnessLevel] = useState("beginner");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const t = translations[lang];
  const currentTheme = THEMES[activeTheme];

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getPasswordStrength(password);
  const isPasswordMatch =
    password && confirmPassword ? password === confirmPassword : true;

  const handleRegisterSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setRequestError("");

    if (isLogin) {
      setIsSubmitting(true);
      try {
        const profile = await loginUser(identifier.trim(), password);
        router.push(profile.missionPledgeAccepted ? "/home" : "/onboarding");
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.code === "EMAIL_NOT_VERIFIED" &&
          loginMethod === "email"
        ) {
          router.push(`/auth/verify-email?email=${encodeURIComponent(identifier.trim())}`);
          return;
        }
        setRequestError(
          error instanceof ApiError
            ? error.message
            : "Unable to connect to the server. Check that the backend is running.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!isPasswordMatch) {
      setRequestError(t.passwordsMismatch);
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setRequestError(
        "Use at least 8 characters with uppercase, lowercase, and a number.",
      );
      return;
    }

    setShowConfirmModal(true);
  };

  const handleFinalConfirm = async () => {
    setRequestError("");
    setIsSubmitting(true);

    try {
      const registration = await registerUser({
        userId,
        fullName,
        email,
        password,
        dob,
        gender,
        fitnessGoal,
        fitnessLevel,
      });
      setShowConfirmModal(false);
      router.push(`/auth/verify-email?email=${encodeURIComponent(registration.email)}`);
    } catch (error) {
      setRequestError(
        error instanceof ApiError
          ? error.message
          : "Unable to connect to the server. Check that the backend is running.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-slate-950 p-4 text-slate-100 selection:bg-cyan-500 selection:text-black sm:p-6">
      <AuthTunnel3D themeColor={currentTheme.primary} />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between pb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition-all hover:border-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backToHome}</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <select
              aria-label="Language"
              value={lang}
              onChange={(event) => setLang(event.target.value as Language)}
              className="cursor-pointer bg-transparent text-xs text-slate-200 outline-none"
            >
              <option value="en" className="bg-slate-900">English</option>
              <option value="es" className="bg-slate-900">Español</option>
              <option value="hi" className="bg-slate-900">हिंदी</option>
              <option value="fr" className="bg-slate-900">Français</option>
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            {(Object.keys(THEMES) as ThemeKey[]).map((themeKey) => (
              <button
                key={themeKey}
                type="button"
                aria-label={THEMES[themeKey].name}
                aria-pressed={activeTheme === themeKey}
                onClick={() => setActiveTheme(themeKey)}
                title={THEMES[themeKey].name}
                style={{ backgroundColor: THEMES[themeKey].primary }}
                className={`h-5 w-5 rounded-lg transition-transform ${
                  activeTheme === themeKey
                    ? "scale-110 ring-2 ring-white"
                    : "opacity-60 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto my-auto w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-1 shadow-[0_8px_40px_0_rgba(0,0,0,0.5)] backdrop-blur-2xl"
        >
          <div className="rounded-[22px] bg-slate-950/85 p-6 sm:p-10">
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-5">
              <div>
                <h1 className="flex items-center gap-2 text-xl font-black text-white sm:text-2xl">
                  <Image
                    src="/logo.png"
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  {isLogin ? t.signIn : t.register}
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  {t.portalSubtitle}
                </p>
              </div>

              <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setRequestError("");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    !isLogin
                      ? "bg-slate-800 text-white shadow"
                      : "text-slate-400"
                  }`}
                >
                  {t.register}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setRequestError("");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isLogin
                      ? "bg-slate-800 text-white shadow"
                      : "text-slate-400"
                  }`}
                >
                  {t.signIn}
                </button>
              </div>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {requestError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{requestError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.userId}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-3.5 text-xs text-slate-500">
                            @
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="athlete_one"
                            value={userId}
                            onChange={(event) =>
                              setUserId(
                                event.target.value.toLowerCase().replace(/\s+/g, ""),
                              )
                            }
                            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-8 pr-4 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.fullName}
                        </label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                          <input
                            type="text"
                            required
                            placeholder="Alex Mercer"
                            value={fullName}
                            onChange={(event) => setFullName(event.target.value)}
                            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-9 pr-4 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.dob}
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                          <input
                            type="date"
                            required
                            value={dob}
                            onChange={(event) => setDob(event.target.value)}
                            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-9 pr-4 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.gender}
                        </label>
                        <select
                          value={gender}
                          onChange={(event) => setGender(event.target.value)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                        >
                          <option value="male">{t.genderMale}</option>
                          <option value="female">{t.genderFemale}</option>
                          <option value="other">{t.genderOther}</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.fitnessGoal}
                        </label>
                        <select
                          value={fitnessGoal}
                          onChange={(event) => setFitnessGoal(event.target.value)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                        >
                          <option value="fat_loss">{t.goalFatLoss}</option>
                          <option value="muscle_gain">{t.goalMuscle}</option>
                          <option value="posture">{t.goalPosture}</option>
                          <option value="endurance">{t.goalEndurance}</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                          {t.fitnessLevel}
                        </label>
                        <select
                          value={fitnessLevel}
                          onChange={(event) => setFitnessLevel(event.target.value)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                        >
                          <option value="beginner">{t.beginner}</option>
                          <option value="intermediate">{t.intermediate}</option>
                          <option value="advanced">{t.advanced}</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isLogin ? (
                <div>
                  <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                    {t.email}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="athlete@aura.fit"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-9 pr-4 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div
                    className="mb-2 flex gap-2"
                    role="group"
                    aria-label="Sign-in method"
                  >
                    <button
                      type="button"
                      aria-pressed={loginMethod === "email"}
                      onClick={() => setLoginMethod("email")}
                      className={`rounded-lg px-3 py-2 text-xs ${
                        loginMethod === "email"
                          ? "bg-slate-700 text-white"
                          : "bg-slate-900 text-slate-400"
                      }`}
                    >
                      {t.email}
                    </button>
                    <button
                      type="button"
                      aria-pressed={loginMethod === "userId"}
                      onClick={() => setLoginMethod("userId")}
                      className={`rounded-lg px-3 py-2 text-xs ${
                        loginMethod === "userId"
                          ? "bg-slate-700 text-white"
                          : "bg-slate-900 text-slate-400"
                      }`}
                    >
                      {t.userId}
                    </button>
                  </div>

                  <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                    {loginMethod === "email" ? t.email : t.userId}
                  </label>
                  <div className="relative">
                    {loginMethod === "email" ? (
                      <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                    ) : (
                      <User className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                    )}
                    <input
                      type={loginMethod === "email" ? "email" : "text"}
                      required
                      autoComplete="username"
                      placeholder={
                        loginMethod === "email" ? "athlete@aura.fit" : "athlete_one"
                      }
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-9 pr-4 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    {t.loginHint}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                  {t.password}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-3 pl-9 pr-10 text-xs text-white outline-none transition-colors focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {isLogin && (
                  <div className="mt-2 text-right">
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="text-xs text-cyan-400 hover:text-cyan-300"
                    >
                      {t.forgotPassword}
                    </button>
                  </div>
                )}

                {!isLogin && password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="flex h-1 gap-1">
                      <div
                        className={`flex-1 rounded-full ${
                          strength >= 1 ? "bg-red-500" : "bg-slate-800"
                        }`}
                      />
                      <div
                        className={`flex-1 rounded-full ${
                          strength >= 2 ? "bg-amber-500" : "bg-slate-800"
                        }`}
                      />
                      <div
                        className={`flex-1 rounded-full ${
                          strength >= 3 ? "bg-cyan-500" : "bg-slate-800"
                        }`}
                      />
                      <div
                        className={`flex-1 rounded-full ${
                          strength >= 4 ? "bg-emerald-500" : "bg-slate-800"
                        }`}
                      />
                    </div>
                    <span className="block text-[10px] font-mono text-slate-400">
                      {strength <= 1 && t.passwordWeak}
                      {(strength === 2 || strength === 3) && t.passwordMedium}
                      {strength === 4 && t.passwordStrong}
                    </span>
                  </div>
                )}
              </div>

              {!isLogin && (
                <div>
                  <label className="mb-1.5 block text-[11px] font-mono text-slate-400">
                    {t.confirmPassword}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      placeholder="••••••••••••"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      className={`w-full rounded-xl border bg-slate-900/80 py-3 pl-9 pr-4 text-xs text-white outline-none transition-colors ${
                        !isPasswordMatch
                          ? "border-red-500"
                          : "border-slate-800 focus:border-cyan-500"
                      }`}
                    />
                  </div>
                  {!isPasswordMatch && (
                    <span className="mt-1 flex items-center gap-1 text-[10px] text-red-400">
                      <AlertCircle className="h-3 w-3" />
                      {t.passwordsMismatch}
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  backgroundColor: currentTheme.primary,
                  boxShadow: `0 0 25px ${currentTheme.glow}`,
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? "Connecting..."
                    : isLogin
                      ? t.submitSignIn
                      : t.submitRegister}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {showResetConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <h2 id="reset-confirm-title" className="text-sm font-bold text-white">
                {t.forgotConfirmTitle}
              </h2>
              <p className="text-xs text-slate-400">
                {t.forgotConfirmMessage}
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 rounded-xl bg-slate-800 py-2.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/auth/password-reset")}
                  style={{ backgroundColor: currentTheme.primary }}
                  className="flex-1 rounded-xl py-2.5 text-xs font-bold text-slate-950 hover:brightness-110"
                >
                  {t.continueBtn}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-cyan-400">
                <CheckCircle className="h-5 w-5" />
                <h3 className="text-sm font-bold text-white">
                  {t.confirmModalTitle}
                </h3>
              </div>
              <p className="text-xs text-slate-400">{t.confirmModalDesc}</p>

              {requestError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
                >
                  {requestError}
                </div>
              )}

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Handle:</span>
                  <span className="text-white">@{userId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Name:</span>
                  <span className="text-white">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email:</span>
                  <span className="text-white">{email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">DOB:</span>
                  <span className="text-white">{dob}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Gender:</span>
                  <span className="capitalize text-white">{gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Goal:</span>
                  <span className="uppercase text-cyan-400">{fitnessGoal}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 rounded-xl bg-slate-800 py-2.5 text-xs font-medium text-slate-300 hover:text-white"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleFinalConfirm}
                  disabled={isSubmitting}
                  style={{ backgroundColor: currentTheme.primary }}
                  className="flex-1 rounded-xl py-2.5 text-xs font-bold text-slate-950 hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Creating account..."
                    : "Proceed to Daily Time Mission"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 mx-auto w-full max-w-6xl pt-6 text-center text-xs text-slate-500">
        © 2026 GNZFit-N — Biometric &amp; Form Guard Active
      </footer>
    </main>
  );
}
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  confirmPasswordReset,
  requestPasswordReset,
  verifyPasswordResetCode,
} from "@/lib/auth-client";
import { ApiError } from "@/lib/api-client";

type Stage = "email" | "code" | "password" | "done";

export default function PasswordResetPage() {
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      await requestPasswordReset(email.trim());
      setStage("code");
      setNotice(
        "If an account exists for that email, a reset code has been sent.",
      );
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const token = await verifyPasswordResetCode(email.trim(), code.trim());
      setResetToken(token);
      setStage("password");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (
      password.length < 8 ||
      password.length > 128 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        "Use 8–128 characters with uppercase, lowercase, and a number.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(resetToken, password);
      setResetToken("");
      setPassword("");
      setConfirmPassword("");
      setStage("done");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-main)] p-4 text-[var(--text-primary)]">
      <section className="w-full max-w-md space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl sm:p-8">
        <header>
          <Image
            src="/logo.png"
            alt="AURA.FIT"
            width={56}
            height={56}
            className="mb-4 h-14 w-14 rounded-xl object-cover"
          />
          <h1 className="text-2xl font-black">Reset password</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {stage === "email" &&
              "Enter the email address registered to your account."}
            {stage === "code" &&
              "Enter the 6-digit code sent to your email."}
            {stage === "password" &&
              "Choose a new password for your account."}
            {stage === "done" && "Your password has been updated."}
          </p>
        </header>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-sm text-cyan-800"
          >
            {notice}
          </p>
        )}

        {stage === "email" && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <label className="block space-y-2 text-sm text-[var(--text-muted)]">
              Registered email
              <input
                className={fieldClass}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send reset code"}
            </button>
          </form>
        )}

        {stage === "code" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <label className="block space-y-2 text-sm text-[var(--text-muted)]">
              6-digit code
              <input
                className={fieldClass}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Verifying..." : "Verify code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStage("email");
                setCode("");
                setNotice("");
                setError("");
              }}
              className="w-full text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Use a different email
            </button>
          </form>
        )}

        {stage === "password" && (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <label className="block space-y-2 text-sm text-[var(--text-muted)]">
              New password
              <input
                className={fieldClass}
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label className="block space-y-2 text-sm text-[var(--text-muted)]">
              Confirm new password
              <input
                className={fieldClass}
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
            <p className="text-xs text-[var(--text-muted)]">
              Use at least 8 characters, including uppercase, lowercase, and a
              number.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </button>
          </form>
        )}

        {stage === "done" && (
          <Link
            href="/auth"
            className="block w-full rounded-xl bg-[var(--accent)] py-3 text-center font-bold text-white"
          >
            Return to sign in
          </Link>
        )}

        {stage !== "done" && (
          <Link
            href="/auth"
            className="block text-center text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Cancel and return to sign in
          </Link>
        )}
      </section>
    </main>
  );
}
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "@/lib/api-client";
import {
  requestEmailVerification,
  verifyAccountEmail,
} from "@/lib/auth-client";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-main)]" />}>
      <VerifyEmailForm />
    </Suspense>
  );
}

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(() => searchParams.get("email") ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const profile = await verifyAccountEmail(email.trim(), code.trim());
      router.replace(profile.missionPledgeAccepted ? "/home" : "/onboarding");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to verify your email. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    setIsResending(true);
    try {
      await requestEmailVerification(email.trim());
      setNotice("If this address belongs to an unverified account, a new code has been sent.");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to send a verification code. Please try again.",
      );
    } finally {
      setIsResending(false);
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
            alt="GNZFit-N"
            width={56}
            height={56}
            className="mb-4 h-14 w-14 rounded-xl object-cover"
          />
          <h1 className="text-2xl font-black">Verify your email</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Enter the six-digit code we sent to your email address.
          </p>
        </header>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-sm text-cyan-700">
            {notice}
          </p>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <label className="block space-y-2 text-sm text-[var(--text-muted)]">
            Email address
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
          <label className="block space-y-2 text-sm text-[var(--text-muted)]">
            Verification code
            <input
              className={`${fieldClass} text-center font-mono tracking-[0.5em]`}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </label>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-60"
          >
            {isSubmitting ? "Verifying..." : "Verify email"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={isResending || !email.trim()}
          className="w-full text-sm text-[var(--accent)] hover:underline disabled:opacity-50"
        >
          {isResending ? "Sending..." : "Resend verification code"}
        </button>
        <Link
          href="/auth"
          className="block text-center text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          Return to sign in
        </Link>
      </section>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot } from "lucide-react";
import { usePathname } from "next/navigation";
import { getAccessToken } from "@/lib/api-client";

export default function FloatingAssistantButton() {
  const pathname = usePathname();
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const updateSignInState = () => {
      setIsSignedIn(Boolean(getAccessToken()));
    };

    updateSignInState();
    window.addEventListener("storage", updateSignInState);

    return () => {
      window.removeEventListener("storage", updateSignInState);
    };
  }, [pathname]);

  if (
    !isSignedIn ||
    pathname.startsWith("/auth") ||
    pathname === "/ai-assistant"
  ) {
    return null;
  }

  return (
    <Link
      href="/ai-assistant"
      aria-label="Open GNZFit-N AI Assistant"
      title="Open AI Assistant"
      className="floating-assistant-button fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-200/30 bg-cyan-500 text-slate-950 shadow-[0_8px_30px_rgba(6,182,212,0.35)] transition hover:scale-105 hover:bg-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
    >
      <Bot className="h-6 w-6" />
    </Link>
  );
}
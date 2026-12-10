"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, Bot, Send, Sparkles, User } from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import { sendAiAssistantMessage } from "@/lib/ai-client";
import { ApiError } from "@/lib/api-client";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const createMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I’m your GNZFit-N assistant. I can help with workout routines, exercise technique, recovery, and general nutrition questions. What would you like help with?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const conversationEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = input.trim();
    if (!query || isTyping) return;

    const history = messages.slice(-10).map((message) => ({
      role: message.role,
      content: message.text,
    }));

    setMessages((previous) => [
      ...previous,
      { id: createMessageId(), role: "user", text: query },
    ]);
    setInput("");
    setRequestError("");
    setRequiresSignIn(false);
    setIsTyping(true);

    try {
      const reply = await sendAiAssistantMessage(query, history);
      setMessages((previous) => [
        ...previous,
        { id: createMessageId(), role: "assistant", text: reply },
      ]);
    } catch (error) {
      setRequiresSignIn(error instanceof ApiError && error.status === 401);
      setRequestError(
        error instanceof ApiError
          ? error.message
          : "Unable to connect to the assistant. Check your connection and try again.",
      );
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="ai-assistant-page flex min-h-screen flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-black">
      <AppNavbar />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-6">
        <header className="mb-4">
          <h1 className="flex items-center gap-2 text-xl font-black text-white sm:text-2xl">
            <Bot className="h-6 w-6 text-cyan-400" />
            GNZFit-N AI Assistant
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Ask about training, exercise technique, recovery, or general nutrition.
          </p>
        </header>

        <section
          aria-label="Assistant conversation"
          className="flex min-h-[480px] flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/50 p-4 sm:p-6"
        >
          <div
            className="assistant-transcript max-h-[55vh] space-y-4 overflow-y-auto pr-2"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl p-3.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-none bg-cyan-500 font-medium text-slate-950"
                      : "rounded-bl-none border border-slate-800 bg-slate-950 text-slate-200"
                  }`}
                >
                  {message.text}
                </div>

                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-300">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles className="h-4 w-4 animate-pulse text-cyan-400" />
                <span>Assistant is preparing a response...</span>
              </div>
            )}

            <div ref={conversationEndRef} />
          </div>

          {requestError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{requestError}</span>
              {requiresSignIn && (
                <Link
                  href="/auth"
                  className="shrink-0 underline underline-offset-2"
                >
                  Sign in
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSend} className="mt-4 flex gap-2">
            <label className="sr-only" htmlFor="assistant-message">
              Ask the GNZFit-N assistant
            </label>
            <textarea
              id="assistant-message"
              rows={2}
              maxLength={2000}
              placeholder="Ask a question about your training..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={isTyping}
              className="min-w-0 flex-1 resize-y rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none transition-colors focus:border-cyan-400 disabled:opacity-60"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={isTyping || !input.trim()}
              className="flex h-12 shrink-0 items-center justify-center self-end rounded-xl bg-cyan-500 px-4 text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
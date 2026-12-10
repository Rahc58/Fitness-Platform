// src/components/layout/AppNavbar.tsx
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Flame,
  Bot,
  BarChart3,
  Palette
} from "lucide-react";
import { getStoredUserProfile } from "@/lib/userStore";
import { useTheme, ThemeMode } from "@/lib/themeContext";

const navLinks = [
  { name: "Home", href: "/home", icon: Home },
  { name: "Workout Sessions", href: "/workout", icon: Flame },
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
];

export default function AppNavbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [userProfile, setUserProfile] = useState<{ userId: string; fullName: string }>({
    userId: "profile",
    fullName: "User",
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  useEffect(() => {
    const updateUserProfile = () => {
      const p = getStoredUserProfile();
      setUserProfile({
        userId: p.userId || "profile",
        fullName: p.fullName || "User",
      });
    };
    const mountTimeout = window.setTimeout(() => setMounted(true), 0);
    updateUserProfile();
    window.addEventListener("aura-fit-profile-change", updateUserProfile);
    return () => {
      window.clearTimeout(mountTimeout);
      window.removeEventListener("aura-fit-profile-change", updateUserProfile);
    };
  }, []);

  const themesList: { key: ThemeMode; label: string; dotColor: string }[] = [
    { key: "dark", label: "Dark Cyber", dotColor: "#06b6d4" },
    { key: "light", label: "Clean Light", dotColor: "#0284c7" },
    { key: "solarized", label: "Solarized Dark", dotColor: "#2aa198" },
    { key: "red", label: "Crimson Red", dotColor: "#f43f5e" },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full bg-[var(--bg-card)] backdrop-blur-xl border-b border-[var(--border-subtle)] px-3 sm:px-6 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Brand Logo */}
        <Link href="/home" className="flex items-center space-x-2 shrink-0">
          <Image
            src="/logo.png"
            alt="GNZFit-N"
            width={40}
            height={40}
            className="h-9 w-9 rounded-lg object-cover sm:h-10 sm:w-10"
            priority
          />
          <span className="font-extrabold text-base sm:text-lg tracking-wider text-[var(--text-primary)]">
            GNZ<span className="text-[var(--accent)]">Fit-N</span>
          </span>
        </Link>

        {/* Central Navigation Tabs (Desktop & Tablets) */}
        <div className="hidden md:flex items-center space-x-1 bg-[var(--bg-card-subtle)] p-1 rounded-2xl border border-[var(--border-subtle)]">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center space-x-1.5 px-3 lg:px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--accent)] text-slate-950 font-bold shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Section: Theme Selector + User Profile Icon */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          
          {/* Theme Dropdown Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-1.5 sm:p-2 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)]/40 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all flex items-center cursor-pointer shadow-sm"
              title="Change Appearance"
            >
              <Palette className="w-4 h-4 text-[var(--accent)]" />
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] shadow-2xl p-1.5 z-50 space-y-1">
                <div className="px-3 py-1 text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider border-b border-[var(--border-subtle)]">
                  Select Theme
                </div>
                {themesList.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => {
                      setTheme(t.key);
                      setShowThemeMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                      theme === t.key
                        ? "bg-[var(--accent)]/20 text-[var(--accent)] font-bold"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
                    }`}
                  >
                    <span>{t.label}</span>
                    <span
                      style={{ backgroundColor: t.dotColor }}
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile Icon on top-right */}
          <Link
            href="/profile"
            className="flex items-center space-x-1.5 sm:space-x-2 p-1 sm:p-1.5 sm:pr-3 rounded-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)]/50 transition-colors shadow-sm"
            title="Profile & Workout History"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-[var(--accent)] to-indigo-500 flex items-center justify-center text-xs font-bold text-slate-950 shadow-sm shrink-0">
              {mounted ? (userProfile.fullName ? userProfile.fullName.charAt(0).toUpperCase() : "U") : "U"}
            </div>
            <span className="text-xs text-[var(--text-muted)] font-medium hidden sm:inline max-w-[90px] truncate">
              @{mounted ? userProfile.userId : "profile"}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Bottom-Like Responsive Bar (Visible only on small phones) */}
      <div className="md:hidden flex items-center justify-around overflow-x-auto pt-2 border-t border-[var(--border-subtle)] mt-2">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] whitespace-nowrap transition-colors ${
                isActive ? "text-[var(--accent)] font-bold" : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

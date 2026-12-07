// src/lib/themeContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";

export type ThemeMode = "dark" | "light" | "solarized" | "red";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  setTheme: () => {},
});

const THEME_STORAGE_KEY = "aura_fit_app_theme";
const themeModes: ThemeMode[] = ["dark", "light", "solarized", "red"];

const getStoredTheme = (): ThemeMode => {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
  return saved && themeModes.includes(saved) ? saved : "light";
};

const getServerTheme = (): ThemeMode => "light";

const subscribeToTheme = (onStoreChange: () => void): (() => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("aura-fit-theme-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("aura-fit-theme-change", onStoreChange);
  };
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getStoredTheme,
    getServerTheme,
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.className = `theme-${theme}`;
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    window.dispatchEvent(new Event("aura-fit-theme-change"));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div className={`theme-${theme} min-h-screen text-[var(--text-primary)] bg-[var(--bg-main)] transition-colors duration-200`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

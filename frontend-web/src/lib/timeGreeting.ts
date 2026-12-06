
export interface TimeTheme {
  greeting: string;
  subtext: string;
  tagline: string;
  accentColor: string;
  glowClass: string;
  badgeText: string;
}

// Fallback theme for server pre-render to avoid hydration mismatch
export const defaultTheme: TimeTheme = {
  greeting: "Welcome",
  subtext: "Step into the next evolution of AI-guided fitness and form intelligence.",
  tagline: "SYSTEM INITIALIZING",
  accentColor: "#06b6d4",
  glowClass: "from-cyan-500/20 via-blue-500/10 to-transparent",
  badgeText: "AI Engine Ready",
};

export function getTimeTheme(date?: Date): TimeTheme {
  if (!date) return defaultTheme;

  const hours = date.getHours();

  if (hours >= 5 && hours < 12) {
    return {
      greeting: "Good Morning!",
      subtext: "Rise and ignite your energy. Time for your morning activation routine.",
      tagline: "DAWN PROTOCOL INITIATED",
      accentColor: "#f59e0b", // Warm Amber
      glowClass: "from-amber-500/20 via-orange-500/10 to-transparent",
      badgeText: "Morning Focus",
    };
  } else if (hours >= 12 && hours < 17) {
    return {
      greeting: "Good Afternoon!",
      subtext: "Power through your midday peak. Keep the stamina and momentum high.",
      tagline: "MIDDAY POWER SURGE",
      accentColor: "#06b6d4", // Bright Cyan
      glowClass: "from-cyan-500/20 via-blue-500/10 to-transparent",
      badgeText: "High Peak Energy",
    };
  } else if (hours >= 17 && hours < 22) {
    return {
      greeting: "Good Evening",
      subtext: "Finish strong. Let your virtual AI trainer guide your evening burn.",
      tagline: "EVENING BURN CYCLE",
      accentColor: "#6366f1", // Neon Indigo
      glowClass: "from-indigo-500/20 via-purple-500/10 to-transparent",
      badgeText: "Evening Session",
    };
  } else {
    return {
      greeting: "Late Night Hustle",
      subtext: "Dedicated to the craft. Recovery or midnight session ready to record.",
      tagline: "NIGHT RECOVERY MODE",
      accentColor: "#a855f7", // Deep Violet
      glowClass: "from-purple-500/20 via-pink-500/10 to-transparent",
      badgeText: "Night Routine",
    };
  }
}
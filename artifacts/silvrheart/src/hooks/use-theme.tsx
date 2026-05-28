import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "sunset" | "midnight" | "neon" | "ocean" | "forest";

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  emoji: string;
  desc: string;
  primary: string;
  secondary: string;
  bg: string;
  dark: boolean;
  gradient: string;
}

export const THEMES: ThemeConfig[] = [
  {
    id: "sunset",
    name: "Sunset",
    emoji: "🌅",
    desc: "Warm orange day",
    primary: "#EA580C",
    secondary: "#F59E0B",
    bg: "#fff7f0",
    dark: false,
    gradient: "linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)",
  },
  {
    id: "midnight",
    name: "Midnight",
    emoji: "🌑",
    desc: "AMOLED pure black",
    primary: "#EA580C",
    secondary: "#F59E0B",
    bg: "#000000",
    dark: true,
    gradient: "linear-gradient(135deg, #111 0%, #1a0a00 100%)",
  },
  {
    id: "neon",
    name: "Neon",
    emoji: "💜",
    desc: "Electric neon energy",
    primary: "#a855f7",
    secondary: "#ec4899",
    bg: "#0d0515",
    dark: true,
    gradient: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
  },
  {
    id: "ocean",
    name: "Ocean",
    emoji: "🌊",
    desc: "Deep blue calm",
    primary: "#0ea5e9",
    secondary: "#14b8a6",
    bg: "#05101a",
    dark: true,
    gradient: "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
  },
  {
    id: "forest",
    name: "Forest",
    emoji: "🌿",
    desc: "Earthy green focus",
    primary: "#22c55e",
    secondary: "#84cc16",
    bg: "#04100a",
    dark: true,
    gradient: "linear-gradient(135deg, #22c55e 0%, #84cc16 100%)",
  },
];

export const MOODS = [
  { emoji: "😊", mood: "Happy", theme: "sunset" as ThemeMode },
  { emoji: "😌", mood: "Chill", theme: "ocean" as ThemeMode },
  { emoji: "⚡", mood: "Hype", theme: "neon" as ThemeMode },
  { emoji: "🌿", mood: "Focus", theme: "forest" as ThemeMode },
  { emoji: "🌙", mood: "Night", theme: "midnight" as ThemeMode },
];

function getAutoTheme(): ThemeMode {
  const h = new Date().getHours();
  if (h >= 6 && h < 17) return "sunset";
  if (h >= 17 && h < 20) return "forest";
  return "midnight";
}

function nextAutoChange(): string {
  const h = new Date().getHours();
  if (h < 6) return "6:00 AM → Sunset";
  if (h < 17) return "5:00 PM → Forest";
  if (h < 20) return "8:00 PM → Midnight";
  return "6:00 AM → Sunset";
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  autoTime: boolean;
  setAutoTime: (v: boolean) => void;
  currentMood: string | null;
  setMood: (mood: string, theme: ThemeMode) => void;
  config: ThemeConfig;
  nextChange: string;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "sunset",
  setTheme: () => {},
  autoTime: false,
  setAutoTime: () => {},
  currentMood: null,
  setMood: () => {},
  config: THEMES[0],
  nextChange: "",
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [autoTime, setAutoTimeState] = useState<boolean>(() => {
    return localStorage.getItem("silvrheart-auto-time") === "true";
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (localStorage.getItem("silvrheart-auto-time") === "true") return getAutoTheme();
    const stored = localStorage.getItem("silvrheart-theme") as ThemeMode;
    return THEMES.find(t => t.id === stored) ? stored : "sunset";
  });

  const [currentMood, setCurrentMood] = useState<string | null>(
    () => localStorage.getItem("silvrheart-mood")
  );

  const applyTheme = (t: ThemeMode) => {
    const root = document.documentElement;
    root.classList.remove("dark", "theme-midnight", "theme-neon", "theme-ocean", "theme-forest");
    const config = THEMES.find(c => c.id === t)!;
    if (config.dark) root.classList.add("dark");
    if (t !== "sunset") root.classList.add(`theme-${t}`);
  };

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("silvrheart-theme", theme);
  }, [theme]);

  // Auto-time interval refresh
  useEffect(() => {
    if (!autoTime) return;
    const tick = () => {
      const auto = getAutoTheme();
      setThemeState(auto);
      applyTheme(auto);
    };
    tick();
    const interval = setInterval(tick, 60 * 1000);
    return () => clearInterval(interval);
  }, [autoTime]);

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
    setCurrentMood(null);
    localStorage.removeItem("silvrheart-mood");
  };

  const setAutoTime = (v: boolean) => {
    setAutoTimeState(v);
    localStorage.setItem("silvrheart-auto-time", String(v));
    if (v) {
      const auto = getAutoTheme();
      setThemeState(auto);
      applyTheme(auto);
    }
  };

  const setMood = (mood: string, t: ThemeMode) => {
    setCurrentMood(mood);
    setThemeState(t);
    localStorage.setItem("silvrheart-mood", mood);
    setAutoTimeState(false);
    localStorage.setItem("silvrheart-auto-time", "false");
  };

  const config = THEMES.find(c => c.id === theme) ?? THEMES[0];

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme,
      autoTime,
      setAutoTime,
      currentMood,
      setMood,
      config,
      nextChange: nextAutoChange(),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

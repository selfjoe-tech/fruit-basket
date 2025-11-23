"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const STORAGE_KEY = "theme-preference"; // "dark" | "light" | "system"

export default function ThemeSwitch() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    // initial client-side safe fallback; we'll correct in useEffect
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    // if "system" or missing -> use system preference
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Apply current mode to <html> (class-based Tailwind)
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    // persist simple preference (we store explicit dark/light)
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
  }, [isDark]);

  // Listen to system changes when user hasn't explicitly chosen? (optional)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return; // user chosen; don't auto-sync

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", handler);
    else mq.addListener(handler);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", handler);
      else mq.removeListener(handler);
    };
  }, []);

  return (
    <button
      aria-label={isDark ? "Enable light mode" : "Enable dark mode"}
      title={isDark ? "Switch to light" : "Switch to dark"}
      role="switch"
      aria-checked={isDark}
      onClick={() => setIsDark((s) => !s)}
      className="inline-flex items-center gap-2 px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition"
    >
      {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-700" />}
      <span className="hidden sm:inline text-sm">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}

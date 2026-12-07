"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem("mtw_theme");
  if (stored === "light" || stored === "dark") return stored;
  return "dark";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("mtw_theme", theme);
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = (document.documentElement.dataset.theme as Theme) || getInitialTheme();
    // The theme is applied by the inline head script before hydration; sync
    // the control after mount so server and client markup stay identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(current);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <button
      onClick={toggle}
      aria-label="Toggle day/night theme"
      title={theme === "dark" ? "Switch to day mode" : "Switch to night mode"}
      className={`editorial-button inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium ${className}`}
      style={{ background: "var(--card)", color: "var(--ink)" }}
    >
      <span className="technical text-sm" aria-hidden="true">
        {theme === "dark" ? "☀" : "☾"}
      </span>
      <span className="hidden sm:inline">{theme === "dark" ? "Day mode" : "Night mode"}</span>
    </button>
  );
}

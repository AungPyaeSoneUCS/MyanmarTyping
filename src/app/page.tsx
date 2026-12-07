"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProgress, loadSettings, saveSettings, resetProgress, resetStats, type AppSettings } from "@/lib/storage";
import type { LessonProgress } from "@/lib/types";
import ThemeToggle from "@/components/ThemeToggle";
import InstallPwaButton from "@/components/InstallPwaButton";

export default function Home() {
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => ({
    preventTypingPassError: false,
    popupHelperDisabled: false,
    highlightCurrentCharDisabled: false,
  }));

  useEffect(() => {
    setProgress(loadProgress());
    setSettings(loadSettings());
  }, []);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSettings(next);
  };

  const handleResetProgress = () => {
    if (confirm("Reset lesson progress?")) {
      resetProgress();
      setProgress(loadProgress());
    }
  };

  const handleResetStats = () => {
    if (confirm("Reset all saved statistics?")) {
      resetStats();
    }
  };

  return (
    <main className="min-h-screen px-4 py-6 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
        <div className="mb-6 flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/favicon.png" alt="Logo" className="h-9 w-9 rounded-lg" />
            <span className="hidden text-sm font-medium text-emerald-100/70 sm:inline">Myanmar Typing Wizard</span>
          </div>
          <div className="flex items-center gap-2">
            <InstallPwaButton />
            <ThemeToggle />
          </div>
        </div>

        <div className="mb-10 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-emerald-200/60">
            Browser Typing Trainer
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-emerald-50 md:text-6xl">
            Ultimate Myanmar
            <span className="block" style={{ color: "var(--accent)" }}>Typing Wizard</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-emerald-100/70">
            Practice Myanmar typing with guided lessons, real-time keyboard hints, and progress tracking.
            Recreated with Next.js from the original Godot app.
          </p>
        </div>

        <div className="grid w-full max-w-4xl gap-4 md:grid-cols-2">
          <Link
            href="/lesson"
            className="group rounded-3xl p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "rgba(91,209,140,0.12)" }}>📚</div>
            <h2 className="text-xl font-semibold group-hover:opacity-90" style={{ color: "var(--text)" }}>
              Take Lesson
            </h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "var(--muted)" }}>
              Continue structured lessons from Basic to Intermediate with guided practice.
            </p>
            {progress && (
              <p className="mt-4 inline-flex rounded-full px-3 py-1 text-xs" style={{ background: "var(--input-bg)", color: "var(--muted)", border: "1px solid var(--border)" }}>
                Current: {progress.difficulty} · lesson {progress.lessonNumber} {progress.isFinished ? "(completed)" : "(in progress)"}
              </p>
            )}
          </Link>

          <Link
            href="/practice"
            className="group rounded-3xl p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "rgba(216,196,95,0.12)" }}>⌨️</div>
            <h2 className="text-xl font-semibold group-hover:opacity-90" style={{ color: "var(--text)" }}>
              Practice
            </h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "var(--muted)" }}>
              Random extra exercises to build speed and accuracy.
            </p>
          </Link>

          <Link
            href="/stats"
            className="group rounded-3xl p-6 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "rgba(120,180,255,0.12)" }}>📊</div>
            <h2 className="text-xl font-semibold group-hover:opacity-90" style={{ color: "var(--text)" }}>
              Statistics
            </h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "var(--muted)" }}>
              Review your accuracy and characters-per-minute history.
            </p>
          </Link>

          <button
            onClick={() => setShowSettings(true)}
            className="group rounded-3xl p-6 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ background: "var(--surface-strong)", border: "1px solid var(--border)" }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "rgba(180,140,255,0.12)" }}>⚙️</div>
            <h2 className="text-xl font-semibold group-hover:opacity-90" style={{ color: "var(--text)" }}>
              Settings
            </h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "var(--muted)" }}>
              Adjust typing behavior, theme, and keyboard hints.
            </p>
          </button>
        </div>

        <div className="mt-10 w-full max-w-4xl rounded-2xl px-5 py-4 text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--muted)" }}>
          <span style={{ color: "var(--text)", fontWeight: 600 }}>How it works: </span>
          The app maps your physical English-layout keyboard to Myanmar characters (same mapping as the original Ultimate Myanmar Typing Wizard). No Myanmar keyboard installation required.
        </div>

        <footer className="mt-8 pb-4 text-center text-xs" style={{ color: "var(--muted)" }}>
          Ultimate Myanmar Typing Wizard · Next.js web app · Works offline after install (PWA)
        </footer>
      </div>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-700/50 bg-[#102b1b] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-emerald-50">Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-md px-2 py-1 text-emerald-100/60 hover:bg-emerald-800/40 hover:text-emerald-50"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.preventTypingPassError}
                  onChange={(e) => updateSetting("preventTypingPassError", e.target.checked)}
                  className="mt-1 h-4 w-4 accent-emerald-500"
                />
                <span>
                  <span className="block text-sm text-emerald-50">Prevent typing past errors</span>
                  <span className="block text-xs text-emerald-100/55">
                    Block the cursor from moving forward until the correct key is pressed.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.highlightCurrentCharDisabled}
                  onChange={(e) => updateSetting("highlightCurrentCharDisabled", e.target.checked)}
                  className="mt-1 h-4 w-4 accent-emerald-500"
                />
                <span>
                  <span className="block text-sm text-emerald-50">Disable current character highlight</span>
                  <span className="block text-xs text-emerald-100/55">
                    Turn off the cursor highlight on the target text.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.popupHelperDisabled}
                  onChange={(e) => updateSetting("popupHelperDisabled", e.target.checked)}
                  className="mt-1 h-4 w-4 accent-emerald-500"
                />
                <span>
                  <span className="block text-sm text-emerald-50">Hide on-screen keyboard</span>
                  <span className="block text-xs text-emerald-100/55">
                    Hide the on-screen keyboard helper.
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-emerald-800/40 pt-4">
              <button
                onClick={handleResetProgress}
                className="rounded-lg border border-emerald-700/50 px-3 py-2 text-sm text-emerald-100/80 hover:bg-emerald-800/30"
              >
                Reset lesson progress
              </button>
              <button
                onClick={handleResetStats}
                className="rounded-lg border border-emerald-700/50 px-3 py-2 text-sm text-emerald-100/80 hover:bg-emerald-800/30"
              >
                Reset statistics
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

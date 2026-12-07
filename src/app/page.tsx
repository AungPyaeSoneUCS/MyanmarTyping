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
    <main className="min-h-screen px-4 py-5 md:py-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col justify-center">
        <div className="mb-6 flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/favicon.png" alt="Logo" className="h-9 w-9 rounded-lg" />
            <span className="hidden text-sm font-medium sm:inline" style={{ color: "var(--muted)" }}>Myanmar Typing Wizard</span>
          </div>
          <div className="flex items-center gap-2">
            <InstallPwaButton />
            <ThemeToggle />
          </div>
        </div>

        <div className="mb-8 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.35em]" style={{ color: "var(--muted)" }}>
            Browser Typing Trainer
          </p>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl" style={{ color: "var(--text)" }}>
            Ultimate Myanmar
            <span className="block" style={{ color: "var(--accent)" }}>Typing Wizard</span>
          </h1>
        </div>

        <div className="mx-auto grid w-full max-w-4xl gap-4 md:grid-cols-2">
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

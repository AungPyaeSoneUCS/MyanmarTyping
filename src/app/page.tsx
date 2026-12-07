"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProgress, loadSettings, saveSettings, resetProgress, resetStats, type AppSettings } from "@/lib/storage";
import type { LessonProgress } from "@/lib/types";
import Navbar from "@/components/Navbar";

const cardDotColor = (accent: boolean) => (accent ? "var(--accent)" : "var(--soft)");
type ConfirmState = { title: string; message: string; onConfirm: () => void } | null;

export default function Home() {
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => ({
    preventTypingPassError: false,
    popupHelperDisabled: false,
    highlightCurrentCharDisabled: false,
  }));

  useEffect(() => {
    // Read localStorage after mount to keep server and client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(loadProgress());
    setSettings(loadSettings());
  }, []);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSettings(next);
  };

  const handleResetProgress = () => {
    setConfirmState({
      title: "Reset Progress",
      message: "Reset lesson progress? This will clear your saved lesson position.",
      onConfirm: () => {
        resetProgress();
        setProgress(loadProgress());
        setConfirmState(null);
        setNotice("Lesson progress has been reset.");
      },
    });
  };

  const handleResetStats = () => {
    setConfirmState({
      title: "Reset Statistics",
      message: "Reset all saved statistics? This cannot be undone.",
      onConfirm: () => {
        resetStats();
        setConfirmState(null);
        setNotice("Statistics have been reset.");
      },
    });
  };

  return (
    <main className="min-h-screen">
      <Navbar showInstall />
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-8 md:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>TYPING TUTOR / HOME</p>
            <h1 className="display-title mt-2 text-[28px] leading-tight" style={{ color: "var(--ink)" }}>
              Welcome
            </h1>
            <p className="mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              Choose a mode to start typing practice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="editorial-button px-3 py-2 text-[12px]"
              style={{ background: "var(--paper-2)", color: "var(--ink)" }}
            >
              Settings
            </button>
            <button
              onClick={() => setShowAbout(true)}
              className="editorial-button px-3 py-2 text-[12px]"
              style={{ background: "var(--paper-2)", color: "var(--ink)" }}
            >
              About
            </button>
          </div>
        </header>

        <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Link
            href="/lesson"
            className="editorial-card group flex min-h-[196px] flex-col p-5"
            style={{ background: "var(--accent-tint)", borderColor: "var(--accent)" }}
          >
            <div className="flex items-center justify-between">
              <span className="technical text-[11px]" style={{ color: "var(--muted)" }}>01</span>
              <span className="card-dot" style={{ background: cardDotColor(true) }} />
            </div>
            <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
              Take Lesson
            </h2>
            <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
              Structured lessons across Basic, Intermediate, Advanced, and Professional.
            </p>
            {progress && (
              <p
                className="technical mt-4 inline-flex self-start rounded-[4px] border px-2 py-1 text-[11px]"
                style={{ background: "var(--paper-2)", borderColor: "var(--rule)", color: "var(--muted)" }}
              >
                {progress.difficulty} / L{progress.lessonNumber} {progress.isFinished ? "done" : "active"}
              </p>
            )}
          </Link>

          <Link href="/practice" className="editorial-card group flex min-h-[196px] flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="technical text-[11px]" style={{ color: "var(--soft)" }}>02</span>
              <span className="card-dot" style={{ background: cardDotColor(false) }} />
            </div>
            <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
              Practice I
            </h2>
            <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
              Random extra exercises to build speed and accuracy.
            </p>
          </Link>

          <Link href="/practice-2" className="editorial-card group flex min-h-[196px] flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="technical text-[11px]" style={{ color: "var(--soft)" }}>03</span>
              <span className="card-dot" style={{ background: cardDotColor(false) }} />
            </div>
            <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
              Practice II
            </h2>
            <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
              Pick a category and lesson to practice (Basic, Intermediate, Advanced, Professional).
            </p>
          </Link>

          <Link href="/game" className="editorial-card group flex min-h-[196px] flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="technical text-[11px]" style={{ color: "var(--soft)" }}>04</span>
              <span className="card-dot" style={{ background: cardDotColor(false) }} />
            </div>
            <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
              Game
            </h2>
            <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
              Word Rain typing game. 3 levels, type falling Myanmar words before they drop.
            </p>
          </Link>

          <Link href="/stats" className="editorial-card group flex min-h-[196px] flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="technical text-[11px]" style={{ color: "var(--soft)" }}>05</span>
              <span className="card-dot" style={{ background: cardDotColor(false) }} />
            </div>
            <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
              Statistics
            </h2>
            <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
              Review your accuracy and characters-per-minute history.
            </p>
          </Link>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[12px]" style={{ borderColor: "var(--rule)", color: "var(--muted)" }}>
          <p>
            5 categories: Basic, Intermediate, Advanced, Professional, Extra Practice.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a href="https://myanmartypings.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: "var(--link)" }}>
              myanmartypings.vercel.app
            </a>
            <span style={{ color: "var(--soft)" }}>?</span>
            <a href="https://github.com/AungPyaeSoneUCS" target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: "var(--link)" }}>
              github.com/AungPyaeSoneUCS
            </a>
          </div>
        </footer>
      </div>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-lg p-6" style={{ borderColor: "var(--rule-solid)" }}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="display-title text-2xl" style={{ color: "var(--ink)" }}>Settings</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="editorial-button px-2 py-1 text-sm"
                style={{ background: "var(--paper-2)", color: "var(--muted)" }}
                aria-label="Close settings"
              >
                ?
              </button>
            </div>

            <div className="space-y-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.preventTypingPassError}
                  onChange={(e) => updateSetting("preventTypingPassError", e.target.checked)}
                  className="mt-1 h-4 w-4"
                  style={{ accentColor: "var(--accent)" }}
                />
                <span>
                  <span className="block text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                    Prevent typing past errors
                  </span>
                  <span className="block text-xs" style={{ color: "var(--muted)" }}>
                    Block the cursor from moving forward until the correct key is pressed.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.highlightCurrentCharDisabled}
                  onChange={(e) => updateSetting("highlightCurrentCharDisabled", e.target.checked)}
                  className="mt-1 h-4 w-4"
                  style={{ accentColor: "var(--accent)" }}
                />
                <span>
                  <span className="block text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                    Disable current character highlight
                  </span>
                  <span className="block text-xs" style={{ color: "var(--muted)" }}>
                    Turn off the cursor highlight on the target text.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.popupHelperDisabled}
                  onChange={(e) => updateSetting("popupHelperDisabled", e.target.checked)}
                  className="mt-1 h-4 w-4"
                  style={{ accentColor: "var(--accent)" }}
                />
                <span>
                  <span className="block text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                    Hide on-screen keyboard
                  </span>
                  <span className="block text-xs" style={{ color: "var(--muted)" }}>
                    Hide the on-screen keyboard helper.
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t pt-4" style={{ borderColor: "var(--rule)" }}>
              <button
                onClick={handleResetProgress}
                className="editorial-button px-3 py-2 text-[13px]"
                style={{ background: "var(--paper-2)", color: "var(--ink)" }}
              >
                Reset lesson progress
              </button>
              <button
                onClick={handleResetStats}
                className="editorial-button px-3 py-2 text-[13px]"
                style={{ background: "var(--paper-2)", color: "var(--ink)" }}
              >
                Reset statistics
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-md p-6" style={{ borderColor: "var(--rule-solid)", background: "var(--paper)" }}>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>CONFIRM</p>
            <h2 className="display-title mt-2 text-2xl" style={{ color: "var(--ink)" }}>{confirmState.title}</h2>
            <p className="mt-3 text-[13px] leading-6" style={{ color: "var(--muted)" }}>{confirmState.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={confirmState.onConfirm}
                className="editorial-button px-4 py-2 text-[13px] font-medium"
                style={{ background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }}
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmState(null)}
                className="editorial-button px-4 py-2 text-[13px]"
                style={{ background: "var(--paper-2)", color: "var(--ink)" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-md p-6" style={{ borderColor: "var(--rule-solid)", background: "var(--paper)" }}>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>NOTICE</p>
            <h2 className="display-title mt-2 text-2xl" style={{ color: "var(--ink)" }}>Done</h2>
            <p className="mt-3 text-[13px] leading-6" style={{ color: "var(--muted)" }}>{notice}</p>
            <div className="mt-6">
              <button
                onClick={() => setNotice(null)}
                className="editorial-button px-4 py-2 text-[13px] font-medium"
                style={{ background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-lg p-6" style={{ borderColor: "var(--rule-solid)" }}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="display-title text-2xl" style={{ color: "var(--ink)" }}>About</h2>
              <button
                onClick={() => setShowAbout(false)}
                className="editorial-button px-2 py-1 text-sm"
                style={{ background: "var(--paper-2)", color: "var(--muted)" }}
                aria-label="Close about"
              >
                ?
              </button>
            </div>
            <div className="space-y-3 text-[13px]" style={{ color: "var(--muted)" }}>
              <p style={{ color: "var(--ink)" }} className="font-medium">Myanmar Unicode Typing</p>
              <p>Practice Myanmar Unicode typing with guided lessons, practice modes, and a typing game.</p>
              <div className="border-t pt-3 space-y-2" style={{ borderColor: "var(--rule)" }}>
                <p>
                  <span style={{ color: "var(--soft)" }}>GitHub: </span>
                  <a href="https://github.com/AungPyaeSoneUCS" target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: "var(--link)" }}>
                    https://github.com/AungPyaeSoneUCS
                  </a>
                </p>
                <p>
                  <span style={{ color: "var(--soft)" }}>Live: </span>
                  <a href="https://myanmartypings.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: "var(--link)" }}>
                    https://myanmartypings.vercel.app/
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

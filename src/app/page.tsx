"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadProgress, loadSettings, saveSettings, resetProgress, resetStats, type AppSettings } from "@/lib/storage";
import type { LessonProgress } from "@/lib/types";
import Navbar from "@/components/Navbar";

const cardDotColor = (accent: boolean) => (accent ? "var(--accent)" : "var(--soft)");
type ConfirmState = { title: string; message: string; onConfirm: () => void } | null;
type NavDialog = { title: string; message: string; href: string } | null;

const MENU_ITEMS = [
  {
    no: "01",
    title: "Take Lesson",
    desc: "Structured lessons across Basic, Intermediate, Advanced, and Professional.",
    href: "/lesson",
    accent: true,
    message: "Learn step by step with guided lessons. Follow the keyboard hints, type the target text, and build correct Myanmar Unicode typing habits.",
  },
  {
    no: "02",
    title: "Practice I",
    desc: "Random extra exercises to build speed and accuracy.",
    href: "/practice",
    accent: false,
    message: "Practice with random extra exercises. This mode helps improve your speed and accuracy after learning the basics.",
  },
  {
    no: "03",
    title: "Practice II",
    desc: "Pick a category and lesson to practice (Basic, Intermediate, Advanced, Professional).",
    href: "/practice-2",
    accent: false,
    message: "Choose a category and lesson you want to practice. This mode is useful when you want to focus on a specific lesson.",
  },
  {
    no: "04",
    title: "Practice III",
    desc: "Practice by Myanmar consonant groups (က, ခ, ဂ ...).",
    href: "/practice-3",
    accent: false,
    message: "Practice III groups words and phrases by Myanmar consonants (က, ခ, ဂ ...). Pick a group and lesson to improve recognition and typing.",
  },
  {
    no: "05",
    title: "Myanmar Words",
    desc: "Practice real dictionary words grouped by part of speech (nouns, verbs, adjectives ...).",
    href: "/words",
    accent: false,
    message: "Practice real Myanmar words from the word collection. Choose a part of speech (nouns, verbs, adjectives, adverbs, pronouns, conjunctions, particles, or postpositions) and type each lesson.",
  },
  {
    no: "06",
    title: "Game I",
    desc: "Word Rain typing game. 3 levels, type falling lesson words before they drop.",
    href: "/game",
    accent: false,
    message: "Learn by playing. Type the falling lesson words before they reach the bottom. Choose Level 1, 2, or 3 and try to beat your best score.",
  },
  {
    no: "07",
    title: "Game II",
    desc: "Myanmar word game. 4 levels built by part of speech and word difficulty.",
    href: "/game-2",
    accent: false,
    message: "A second word game uses the Myanmar word collection. Each level draws from a different part of speech, from short connectors to long nouns, with its own speed and best score.",
  },
  {
    no: "08",
    title: "Statistics",
    desc: "Review your accuracy and characters-per-minute history.",
    href: "/stats",
    accent: false,
    message: "Check your learning progress. Review your saved accuracy and characters-per-minute results to see improvement.",
  },
] as const;

export default function Home() {
  const router = useRouter();
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [navDialog, setNavDialog] = useState<NavDialog>(null);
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

        <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.href}
              onClick={() => setNavDialog({ title: item.title, message: item.message, href: item.href })}
              className="editorial-card group flex min-h-[196px] flex-col p-5 text-left"
              style={item.accent ? { background: "var(--accent-tint)", borderColor: "var(--accent)" } : undefined}
            >
              <div className="flex items-center justify-between">
                <span className="technical text-[11px]" style={{ color: item.accent ? "var(--muted)" : "var(--soft)" }}>{item.no}</span>
                <span className="card-dot" style={{ background: cardDotColor(item.accent) }} />
              </div>
              <h2 className="mt-auto text-lg font-semibold" style={{ color: "var(--ink)" }}>
                {item.title}
              </h2>
              <p className="mt-2 text-[13px] leading-5" style={{ color: "var(--muted)" }}>
                {item.desc}
              </p>
              {item.href === "/lesson" && progress && (
                <p
                  className="technical mt-4 inline-flex self-start rounded-[4px] border px-2 py-1 text-[11px]"
                  style={{ background: "var(--paper-2)", borderColor: "var(--rule)", color: "var(--muted)" }}
                >
                  {progress.difficulty} / L{progress.lessonNumber} {progress.isFinished ? "done" : "active"}
                </p>
              )}
            </button>
          ))}
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-[12px]" style={{ borderColor: "var(--rule)", color: "var(--muted)" }}>
          <p>
            Lessons in Basic, Intermediate, Advanced, Professional, and Extra Practice.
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

      {navDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "var(--overlay)" }}>
          <div className="editorial-card w-full max-w-md p-6" style={{ borderColor: "var(--rule-solid)", background: "var(--paper)" }}>
            <p className="eyebrow" style={{ color: "var(--soft)" }}>LEARNING MODE</p>
            <h2 className="display-title mt-2 text-2xl" style={{ color: "var(--ink)" }}>{navDialog.title}</h2>
            <p className="mt-3 text-[13px] leading-6" style={{ color: "var(--muted)" }}>{navDialog.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => { const href = navDialog.href; setNavDialog(null); router.push(href); }}
                className="editorial-button px-4 py-2 text-[13px] font-medium"
                style={{ background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }}
              >
                Continue
              </button>
              <button
                onClick={() => setNavDialog(null)}
                className="editorial-button px-4 py-2 text-[13px]"
                style={{ background: "var(--paper-2)", color: "var(--ink)" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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
              <p>Practice Myanmar Unicode typing with guided lessons, practice modes, word practice, and two typing games.</p>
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

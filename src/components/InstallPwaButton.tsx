"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const quietStyle = {
  background: "var(--card)",
  color: "var(--ink)",
} as const;

export default function InstallPwaButton({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      // Detected after mount; the initial render must match the server.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <span
        className={`editorial-button inline-flex items-center gap-2 px-3 py-2 text-[13px] ${className}`}
        style={quietStyle}
        aria-label="App installed"
      >
        <span className="technical" aria-hidden="true">✓</span>
        <span className="hidden sm:inline">Installed</span>
      </span>
    );
  }

  if (!deferred) {
    return (
      <span
        className={`editorial-button hidden items-center gap-2 px-3 py-2 text-[13px] sm:inline-flex ${className}`}
        style={quietStyle}
      >
        <span className="technical" aria-hidden="true">↗</span> Install via browser menu
      </span>
    );
  }

  const install = async () => {
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferred(null);
  };

  return (
    <button
      onClick={install}
      className={`inline-flex items-center gap-2 rounded-[6px] px-3 py-2 text-[13px] font-semibold ${className}`}
      style={{ background: "var(--accent)", color: "var(--on-accent)", border: "1px solid var(--accent)" }}
    >
      <span className="technical" aria-hidden="true">↓</span> Install
    </button>
  );
}

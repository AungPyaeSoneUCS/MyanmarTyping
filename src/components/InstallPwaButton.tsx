"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const buttonStyle = {
  background: "var(--surface)",
  color: "var(--text)",
  border: "1px solid var(--border)",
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
      setInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${className}`} style={buttonStyle}>
        <span aria-hidden="true">✅</span> App installed
      </span>
    );
  }

  if (!deferred) {
    return (
      <span className={`hidden items-center gap-2 rounded-xl px-3 py-2 text-sm sm:inline-flex ${className}`} style={buttonStyle}>
        <span aria-hidden="true">📲</span> Install from browser menu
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
      className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition hover:brightness-105 ${className}`}
      style={{ background: "var(--accent)", color: "#ffffff", border: "1px solid var(--border)" }}
    >
      <span aria-hidden="true">⬇️</span> Install App
    </button>
  );
}

"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  document.addEventListener("fullscreenchange", callback);
  return () => document.removeEventListener("fullscreenchange", callback);
}

const subscribeSupported = () => () => {};
const getSnapshot = () => Boolean(document.fullscreenElement);
const getServerSnapshot = () => false;
const getSupportedSnapshot = () =>
  typeof document !== "undefined" && typeof document.documentElement.requestFullscreen === "function";

export default function FullscreenButton({ className = "" }: { className?: string }) {
  const isFullscreen = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const supported = useSyncExternalStore(subscribeSupported, getSupportedSnapshot, getServerSnapshot);

  const toggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Browsers can reject fullscreen (unsupported, permissions, iframe).
    }
  }, []);

  if (!supported) return null;

  return (
    <button
      onClick={toggle}
      aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
      aria-pressed={isFullscreen}
      title={isFullscreen ? "Exit full screen" : "Enter full screen"}
      className={`editorial-button inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium ${className}`}
      style={{ background: "var(--card)", color: "var(--ink)" }}
    >
      {isFullscreen ? (
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 4v4a1 1 0 0 1-1 1H4" />
          <path d="M15 4v4a1 1 0 0 0 1 1h4" />
          <path d="M9 20v-4a1 1 0 0 0-1-1H4" />
          <path d="M15 20v-4a1 1 0 0 1 1-1h4" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 9V5a1 1 0 0 1 1-1h4" />
          <path d="M20 9V5a1 1 0 0 0-1-1h-4" />
          <path d="M4 15v4a1 1 0 0 0 1 1h4" />
          <path d="M20 15v4a1 1 0 0 1-1 1h-4" />
        </svg>
      )}
      <span className="hidden sm:inline">{isFullscreen ? "Exit full screen" : "Full screen"}</span>
    </button>
  );
}

"use client";

import Link from "next/link";
import TypingPlayground from "@/components/TypingPlayground";
import ThemeToggle from "@/components/ThemeToggle";

export default function PracticePage() {
  return (
    <main className="min-h-screen">
      <div className="border-b border-emerald-900/40 bg-black/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="text-sm text-emerald-100/70 hover:text-emerald-50">
            ← Back to menu
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs uppercase tracking-[0.2em] text-emerald-200/50 sm:inline">
              Ultimate Myanmar Typing Wizard
            </span>
            <ThemeToggle />
          </div>
        </div>
      </div>
      <TypingPlayground mode="extra" />
    </main>
  );
}

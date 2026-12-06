"use client";

import Link from "next/link";
import TypingPlayground from "@/components/TypingPlayground";

export default function PracticePage() {
  return (
    <main className="min-h-screen">
      <div className="border-b border-emerald-900/40 bg-black/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-sm text-emerald-100/70 hover:text-emerald-50">
            ← Back to menu
          </Link>
          <span className="text-xs uppercase tracking-[0.2em] text-emerald-200/50">
            Ultimate Myanmar Typing Wizard
          </span>
        </div>
      </div>
      <TypingPlayground mode="extra" />
    </main>
  );
}

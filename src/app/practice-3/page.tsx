"use client";

import Link from "next/link";
import TypingPlayground from "@/components/TypingPlayground";
import Navbar from "@/components/Navbar";

export default function Practice3Page() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 pt-3">
        <Link href="/" className="technical text-[11px] hover:underline" style={{ color: "var(--link)" }}>
          ← Back to menu
        </Link>
      </div>
      <TypingPlayground mode="practice3" />
    </main>
  );
}

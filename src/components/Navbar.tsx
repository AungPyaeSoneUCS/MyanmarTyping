"use client";

import Link from "next/link";
import { APP_NAME } from "@/lib/brand";
import ThemeToggle from "@/components/ThemeToggle";
import InstallPwaButton from "@/components/InstallPwaButton";

export default function Navbar({ showInstall = false }: { showInstall?: boolean }) {
  return (
    <header className="border-b" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2">
          <img src="/favicon.png" alt="Logo" className="h-7 w-7 rounded-md" />
          <span className="text-sm font-semibold sm:text-base" style={{ color: "var(--text)" }}>
            {APP_NAME}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {showInstall && <InstallPwaButton />}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

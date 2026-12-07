"use client";

import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import FullscreenButton from "@/components/FullscreenButton";
import ThemeToggle from "@/components/ThemeToggle";
import InstallPwaButton from "@/components/InstallPwaButton";

export default function Navbar({ showInstall = false }: { showInstall?: boolean }) {
  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{ borderColor: "var(--rule)", background: "var(--paper)" }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image
            src="/favicon.png"
            alt="Logo"
            width={28}
            height={28}
            className="h-7 w-7 flex-none rounded-[4px]"
          />
          <span className="truncate text-sm font-semibold sm:text-base" style={{ color: "var(--ink)" }}>
            {APP_NAME}
          </span>
        </Link>
        <div className="flex flex-none items-center gap-2">
          {showInstall && <InstallPwaButton />}
          <FullscreenButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

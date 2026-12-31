"use client";

import Link from "next/link";
import { StatusBar } from "./StatusBar";

export function AppHeader({ title }: { title?: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          PocketLesson
          {title ? <span className="ml-2 text-sm font-normal text-[var(--muted)]">{title}</span> : null}
        </Link>
        <StatusBar />
      </div>
    </header>
  );
}

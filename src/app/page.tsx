"use client";

import Link from "next/link";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";

export default function HomePage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"teacher" | "student" | null>(null);

  async function tryDemo(role: "teacher" | "student") {
    setBusy(role);
    setError("");
    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Demo mode failed.");
      const { backend } = await import("@/lib/backend");
      const signed = await backend().auth.signIn.email({
        email: data.email,
        password: data.password,
      });
      if (signed.error) throw new Error(signed.error.message);
      window.location.href = data.next;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo mode failed.");
      setBusy(null);
    }
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
        <section className="card p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--clay)]">
            Social good · offline first
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Lessons that survive load-shedding.
          </h1>
          <p className="mt-3 text-[var(--muted)]">
            A teacher photographs handwritten notes. PocketLesson turns them into a short
            English + Urdu pack. Students download once and finish the quiz when the power
            or internet is out.
          </p>
          <p className="urdu mt-3 text-lg">
            استاد کے ہاتھ سے لکھے نوٹس سے انگریزی اور اردو کا مختصر سبق، جو بجلی جانے پر بھی چلتا ہے۔
          </p>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <button className="btn btn-primary" disabled={!!busy} onClick={() => tryDemo("teacher")}>
            {busy === "teacher" ? "Opening demo…" : "Try as teacher"}
          </button>
          <button className="btn btn-secondary" disabled={!!busy} onClick={() => tryDemo("student")}>
            {busy === "student" ? "Opening demo…" : "Try as student"}
          </button>
        </section>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <section className="grid gap-3 sm:grid-cols-2">
          <Link href="/login" className="card p-5">
            <h2 className="text-lg font-semibold">Teacher sign in</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Create a class, generate a pack, publish.</p>
          </Link>
          <Link href="/student" className="card p-5">
            <h2 className="text-lg font-semibold">Student join</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Class code and a display name. No personal data.</p>
          </Link>
        </section>
      </main>
    </>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";

export default function LoginPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const client = backend();
      const result =
        mode === "up"
          ? await client.auth.signUp.email({ email, password, name })
          : await client.auth.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message);
      if (mode === "up") {
        await client.from("profiles").upsert({
          id: result.data.user?.id,
          role: "teacher",
          display_name: name || "Teacher",
        });
      }
      window.location.href = "/teacher";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppHeader title="Teacher" />
      <main className="mx-auto w-full max-w-md px-4 py-8">
        <form className="card space-y-3 p-5" onSubmit={onSubmit}>
          <h1 className="text-2xl font-semibold">{mode === "in" ? "Teacher sign in" : "Create teacher account"}</h1>
          {mode === "up" ? (
            <input className="field" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
          ) : null}
          <input className="field" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="field" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Sign up"}
          </button>
          <button type="button" className="text-sm text-[var(--leaf)]" onClick={() => setMode(mode === "in" ? "up" : "in")}>
            {mode === "in" ? "Need an account? Sign up" : "Already have an account? Sign in"}
          </button>
          <Link href="/" className="block text-sm text-[var(--muted)]">Back home</Link>
        </form>
      </main>
    </>
  );
}

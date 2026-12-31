"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { listOfflineLessons } from "@/lib/offline-store";
import { requireUser, syncQueuedAttempts } from "@/lib/session";
import type { LessonRecord } from "@/lib/types";

function randomSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function StudentHome() {
  const [code, setCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [offlineIds, setOfflineIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);

  async function loadLessons() {
    const user = await requireUser();
    if (!user) return;
    const result = await backend().from("lessons").select("*").eq("status", "published");
    setLessons((result.data as LessonRecord[]) || []);
    const offline = await listOfflineLessons();
    setOfflineIds(offline.map((item) => item.lesson.id));
    setJoined(true);
    await syncQueuedAttempts();
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLessons();
    }, 0);
    const onOnline = () => {
      void syncQueuedAttempts();
    };
    window.addEventListener("online", onOnline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  async function join(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const client = backend();
      let user = await requireUser();
      if (!user) {
        const email = `s.${crypto.randomUUID()}@pocketlesson.app`;
        const password = randomSecret();
        const signed = await client.auth.signUp.email({
          email,
          password,
          name: displayName,
        });
        if (signed.error) throw new Error(signed.error.message);
        localStorage.setItem("pocketlesson.student", JSON.stringify({ email, password, displayName }));
        user = signed.data.user ?? null;
      }
      const joinedClass = await client.rpc("join_class", {
        p_code: code,
        p_display_name: displayName,
      });
      if (joinedClass.error) throw new Error(joinedClass.error.message);
      await loadLessons();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join that class.");
    }
  }

  return (
    <>
      <AppHeader title="Student" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <form className="card space-y-3 p-4" onSubmit={join}>
          <h1 className="text-2xl font-semibold">Join a class</h1>
          <input className="field" placeholder="Class code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
          <input className="field" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
          <button className="btn btn-primary">Join</button>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </form>
        {joined ? (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Published lessons</h2>
            {lessons.length === 0 ? <p className="text-sm text-[var(--muted)]">No published lessons yet.</p> : null}
            {lessons.map((lesson) => (
              <Link key={lesson.id} href={`/student/lesson/${lesson.id}`} className="card block p-4">
                <h3 className="font-semibold">{lesson.title_en}</h3>
                <p className="urdu">{lesson.title_ur}</p>
                <p className="text-xs text-[var(--muted)]">{offlineIds.includes(lesson.id) ? "Saved offline" : "Online only until downloaded"}</p>
              </Link>
            ))}
          </section>
        ) : null}
      </main>
    </>
  );
}

"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { makeJoinCode } from "@/lib/hash";
import { requireUser } from "@/lib/session";
import type { ClassRecord, LessonRecord } from "@/lib/types";

export default function TeacherHome() {
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  async function load() {
    const user = await requireUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const classRes = await backend().from("classes").select("*").order("created_at", { ascending: false });
    const lessonRes = await backend().from("lessons").select("*").order("created_at", { ascending: false });
    if (classRes.error) setError(classRes.error.message);
    setClasses((classRes.data as ClassRecord[]) || []);
    setLessons((lessonRes.data as LessonRecord[]) || []);
    setReady(true);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function createClass(event: FormEvent) {
    event.preventDefault();
    setError("");
    const inserted = await backend()
      .from("classes")
      .insert({ name, join_code: makeJoinCode() })
      .select("*")
      .single();
    if (inserted.error) {
      setError(inserted.error.message);
      return;
    }
    setName("");
    await load();
  }

  if (!ready) {
    return (
      <>
        <AppHeader title="Teacher" />
        <p className="p-6">Checking sign-in…</p>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Teacher" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Your classes</h1>
          <Link href="/teacher/dashboard" className="btn btn-secondary">Dashboard</Link>
        </div>
        <form className="card flex flex-col gap-3 p-4 sm:flex-row" onSubmit={createClass}>
          <input className="field" placeholder="Class name, e.g. Grade 8 Science" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="btn btn-primary">Create class</button>
        </form>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {classes.map((klass) => (
          <section key={klass.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{klass.name}</h2>
                <p className="text-sm text-[var(--muted)]">Join code <strong>{klass.join_code}</strong></p>
              </div>
              <Link href={`/teacher/class/${klass.id}`} className="btn btn-primary">Open</Link>
            </div>
            <ul className="mt-3 space-y-2">
              {lessons.filter((lesson) => lesson.class_id === klass.id).map((lesson) => (
                <li key={lesson.id}>
                  <Link href={`/teacher/lesson/${lesson.id}`} className="text-[var(--leaf)]">
                    {lesson.title_en} · {lesson.status}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}

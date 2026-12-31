"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { authToken, requireUser } from "@/lib/session";
import type { LessonRecord } from "@/lib/types";

type Attempt = {
  id: string;
  lesson_id: string;
  display_name: string;
  score: number;
  max_score: number;
};

type Answer = {
  lesson_id?: string;
  concept: string;
  is_correct: boolean;
  attempt_id: string;
};

export default function DashboardPage() {
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [misses, setMisses] = useState<{ concept: string; count: number }[]>([]);
  const [plan, setPlan] = useState<{ plan_en: string; plan_ur: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      if (!(await requireUser())) {
        window.location.href = "/login";
        return;
      }
      const lessonRes = await backend().from("lessons").select("*").eq("status", "published");
      const attemptRes = await backend().from("quiz_attempts").select("id, lesson_id, display_name, score, max_score");
      const answerRes = await backend().from("quiz_answers").select("concept, is_correct, attempt_id");
      setLessons((lessonRes.data as LessonRecord[]) || []);
      setAttempts((attemptRes.data as Attempt[]) || []);
      const counts = new Map<string, number>();
      for (const answer of (answerRes.data as Answer[]) || []) {
        if (!answer.is_correct && answer.concept) {
          counts.set(answer.concept, (counts.get(answer.concept) || 0) + 1);
        }
      }
      setMisses(
        [...counts.entries()]
          .map(([concept, count]) => ({ concept, count }))
          .sort((a, b) => b.count - a.count),
      );
    })();
  }, []);

  async function reteach() {
    const weakest = misses[0]?.concept;
    if (!weakest) return;
    setError("");
    const token = await authToken();
    const response = await fetch("/api/reteach", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ concept: weakest, misses: misses.map((item) => item.concept) }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not build a reteach plan.");
      return;
    }
    setPlan(data);
  }

  return (
    <>
      <AppHeader title="Dashboard" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <h1 className="text-2xl font-semibold">Class dashboard</h1>
        {lessons.map((lesson) => {
          const rows = attempts.filter((attempt) => attempt.lesson_id === lesson.id);
          const avg =
            rows.length === 0
              ? 0
              : Math.round(
                  (rows.reduce((sum, row) => sum + row.score / Math.max(row.max_score, 1), 0) / rows.length) * 100,
                );
          return (
            <section key={lesson.id} className="card p-4">
              <h2 className="font-semibold">{lesson.title_en}</h2>
              <p className="text-sm text-[var(--muted)]">
                {rows.length} completion{rows.length === 1 ? "" : "s"} · average {avg}%
              </p>
              <ul className="mt-2 text-sm">
                {rows.map((row) => (
                  <li key={row.id}>
                    {row.display_name}: {row.score}/{row.max_score}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <section className="card p-4">
          <h2 className="font-semibold">Most-missed concepts</h2>
          {misses.length === 0 ? <p className="text-sm text-[var(--muted)]">No misses yet.</p> : null}
          <ul className="mt-2 space-y-1">
            {misses.map((item) => (
              <li key={item.concept}>
                {item.concept} · {item.count} miss{item.count === 1 ? "" : "es"}
              </li>
            ))}
          </ul>
          <button className="btn btn-primary mt-3" onClick={reteach} disabled={!misses.length}>
            Make a 5-minute reteach plan
          </button>
          {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
          {plan ? (
            <div className="mt-3 space-y-2">
              <p>{plan.plan_en}</p>
              <p className="urdu">{plan.plan_ur}</p>
            </div>
          ) : null}
        </section>
      </main>
    </>
  );
}

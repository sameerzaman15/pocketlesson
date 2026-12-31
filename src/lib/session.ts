"use client";

import { backend } from "./backend";

export async function requireUser() {
  const { data } = await backend().auth.getSession();
  return data.session?.user ?? null;
}

export async function authToken() {
  const { data } = await backend().auth.getSession();
  return data.session?.access_token ?? null;
}

export async function syncQueuedAttempts() {
  if (!navigator.onLine) return { synced: 0, pending: 0 };
  const { getQueue, markAttemptSynced } = await import("./offline-store");
  const queue = await getQueue();
  let synced = 0;
  for (const attempt of queue.pending) {
    const inserted = await backend()
      .from("quiz_attempts")
      .insert({
        lesson_id: attempt.lesson_id,
        class_id: attempt.class_id,
        display_name: attempt.display_name,
        client_attempt_id: attempt.client_attempt_id,
        score: attempt.score,
        max_score: attempt.max_score,
        completed_at: attempt.completed_at,
      })
      .select("id")
      .single();
    if (inserted.error || !inserted.data) continue;
    if (attempt.answers.length) {
      await backend().from("quiz_answers").insert(
        attempt.answers.map((answer) => ({
          attempt_id: inserted.data.id,
          question_id: answer.question_id,
          response: answer.response,
          is_correct: answer.is_correct,
          concept: answer.concept,
        })),
      );
    }
    await markAttemptSynced(attempt.client_attempt_id);
    synced += 1;
  }
  const left = await getQueue();
  return { synced, pending: left.pending.length };
}

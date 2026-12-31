import { describe, expect, it } from "vitest";
import {
  emptyQueue,
  enqueueAttempt,
  gradeAnswer,
  markSynced,
  nextBatch,
  pendingCount,
} from "../src/lib/sync-queue";
import type { QueuedAttempt } from "../src/lib/types";

const attempt = (id: string): QueuedAttempt => ({
  client_attempt_id: id,
  lesson_id: "lesson-1",
  class_id: "class-1",
  display_name: "Ayesha",
  score: 4,
  max_score: 6,
  completed_at: "2026-12-31T00:00:00.000Z",
  answers: [],
});

describe("sync queue", () => {
  it("queues an attempt once and keeps it pending until sync", () => {
    let state = emptyQueue();
    state = enqueueAttempt(state, attempt("a1"));
    state = enqueueAttempt(state, attempt("a1"));
    expect(pendingCount(state)).toBe(1);
    expect(nextBatch(state)[0].client_attempt_id).toBe("a1");
  });

  it("marks a synced attempt and does not requeue it", () => {
    let state = enqueueAttempt(emptyQueue(), attempt("a1"));
    state = markSynced(state, "a1");
    expect(pendingCount(state)).toBe(0);
    state = enqueueAttempt(state, attempt("a1"));
    expect(pendingCount(state)).toBe(0);
  });

  it("grades mcq and short answers", () => {
    expect(gradeAnswer("mcq", "Sunlight", "Sunlight", "سورج کی روشنی")).toBe(true);
    expect(gradeAnswer("short", "Carbon dioxide", "carbon dioxide", "کاربن ڈائی آکسائیڈ")).toBe(true);
    expect(gradeAnswer("mcq", "Wind", "Sunlight", "سورج کی روشنی")).toBe(false);
  });
});

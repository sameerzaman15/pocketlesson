import type { QueuedAttempt } from "./types";

export type SyncQueueState = {
  pending: QueuedAttempt[];
  syncedIds: string[];
};

export function emptyQueue(): SyncQueueState {
  return { pending: [], syncedIds: [] };
}

export function enqueueAttempt(
  state: SyncQueueState,
  attempt: QueuedAttempt,
): SyncQueueState {
  if (state.syncedIds.includes(attempt.client_attempt_id)) {
    return state;
  }
  const without = state.pending.filter(
    (item) => item.client_attempt_id !== attempt.client_attempt_id,
  );
  return { ...state, pending: [...without, attempt] };
}

export function markSynced(
  state: SyncQueueState,
  clientAttemptId: string,
): SyncQueueState {
  return {
    pending: state.pending.filter(
      (item) => item.client_attempt_id !== clientAttemptId,
    ),
    syncedIds: state.syncedIds.includes(clientAttemptId)
      ? state.syncedIds
      : [...state.syncedIds, clientAttemptId],
  };
}

export function pendingCount(state: SyncQueueState): number {
  return state.pending.length;
}

export function nextBatch(state: SyncQueueState, limit = 10): QueuedAttempt[] {
  return state.pending.slice(0, limit);
}

export function gradeAnswer(
  kind: "mcq" | "short",
  response: string,
  answerEn: string,
  answerUr: string,
): boolean {
  const normalize = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ");
  const given = normalize(response);
  if (!given) return false;
  if (kind === "mcq") {
    return given === normalize(answerEn) || given === normalize(answerUr);
  }
  const targets = [normalize(answerEn), normalize(answerUr)].filter(Boolean);
  return targets.some(
    (target) => given === target || given.includes(target) || target.includes(given),
  );
}

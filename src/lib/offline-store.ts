"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { LessonCard, LessonRecord, QueuedAttempt, QuizQuestion } from "./types";
import {
  emptyQueue,
  enqueueAttempt,
  markSynced,
  type SyncQueueState,
} from "./sync-queue";

type StoredLesson = {
  lesson: LessonRecord;
  cards: LessonCard[];
  questions: QuizQuestion[];
  downloaded_at: string;
};

interface PocketDB extends DBSchema {
  lessons: {
    key: string;
    value: StoredLesson;
  };
  queue: {
    key: string;
    value: SyncQueueState;
  };
  meta: {
    key: string;
    value: string;
  };
}

let dbPromise: Promise<IDBPDatabase<PocketDB>> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB<PocketDB>("pocketlesson", 1, {
      upgrade(database) {
        database.createObjectStore("lessons");
        database.createObjectStore("queue");
        database.createObjectStore("meta");
      },
    });
  }
  return dbPromise;
}

export async function saveLessonOffline(pack: StoredLesson) {
  const database = await db();
  await database.put("lessons", pack, pack.lesson.id);
}

export async function getOfflineLesson(lessonId: string) {
  const database = await db();
  return database.get("lessons", lessonId);
}

export async function listOfflineLessons() {
  const database = await db();
  return database.getAll("lessons");
}

async function readQueue(): Promise<SyncQueueState> {
  const database = await db();
  return (await database.get("queue", "attempts")) ?? emptyQueue();
}

async function writeQueue(state: SyncQueueState) {
  const database = await db();
  await database.put("queue", state, "attempts");
}

export async function queueAttempt(attempt: QueuedAttempt) {
  const next = enqueueAttempt(await readQueue(), attempt);
  await writeQueue(next);
  return next;
}

export async function getQueue() {
  return readQueue();
}

export async function markAttemptSynced(clientAttemptId: string) {
  const next = markSynced(await readQueue(), clientAttemptId);
  await writeQueue(next);
  return next;
}

export async function setMeta(key: string, value: string) {
  const database = await db();
  await database.put("meta", value, key);
}

export async function getMeta(key: string) {
  const database = await db();
  return database.get("meta", key);
}

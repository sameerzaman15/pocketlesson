export type Role = "teacher" | "student";

export type LessonCard = {
  id?: string;
  position: number;
  title_en: string;
  title_ur: string;
  body_en: string;
  body_ur: string;
  source_excerpt: string;
  concept: string;
};

export type QuizQuestion = {
  id?: string;
  position: number;
  kind: "mcq" | "short";
  prompt_en: string;
  prompt_ur: string;
  choices_en: string[];
  choices_ur: string[];
  answer_en: string;
  answer_ur: string;
  concept: string;
  source_excerpt: string;
};

export type LessonPack = {
  title_en: string;
  title_ur: string;
  source_text: string;
  cards: LessonCard[];
  questions: QuizQuestion[];
};

export type LessonRecord = {
  id: string;
  class_id: string;
  teacher_id: string;
  title_en: string;
  title_ur: string;
  status: "draft" | "published";
  source_text: string;
  source_kind: "text" | "photo";
  content_hash: string | null;
  created_at: string;
  published_at: string | null;
};

export type ClassRecord = {
  id: string;
  teacher_id: string;
  name: string;
  join_code: string;
  is_demo: boolean;
  created_at: string;
};

export type QueuedAttempt = {
  client_attempt_id: string;
  lesson_id: string;
  class_id: string;
  display_name: string;
  score: number;
  max_score: number;
  completed_at: string;
  answers: {
    question_id: string;
    response: string;
    is_correct: boolean;
    concept: string;
  }[];
};

export type SyncStatus = "idle" | "queued" | "syncing" | "synced" | "error";

"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { getOfflineLesson, queueAttempt, saveLessonOffline } from "@/lib/offline-store";
import { requireUser, syncQueuedAttempts } from "@/lib/session";
import { gradeAnswer } from "@/lib/sync-queue";
import { sanitizeQuizQuestion } from "@/lib/urdu-glossary";
import type { LessonCard, LessonRecord, QuizQuestion } from "@/lib/types";

export default function StudentLesson() {
  const params = useParams<{ id: string }>();
  const [lesson, setLesson] = useState<LessonRecord | null>(null);
  const [cards, setCards] = useState<LessonCard[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  const displayName = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("pocketlesson.student") || "{}").displayName || "Student";
    } catch {
      return "Student";
    }
  }, []);

  useEffect(() => {
    (async () => {
      const cached = await getOfflineLesson(params.id);
      if (!navigator.onLine && cached) {
        setLesson(cached.lesson);
        setCards(cached.cards);
        setQuestions(cached.questions.map(sanitizeQuizQuestion));
        setOffline(true);
        return;
      }
      if (!(await requireUser()) && cached) {
        setLesson(cached.lesson);
        setCards(cached.cards);
        setQuestions(cached.questions.map(sanitizeQuizQuestion));
        setOffline(true);
        return;
      }
      const lessonRes = await backend().from("lessons").select("*").eq("id", params.id).maybeSingle();
      const cardsRes = await backend().from("lesson_cards").select("*").eq("lesson_id", params.id).order("position");
      const questionsRes = await backend().from("quiz_questions").select("*").eq("lesson_id", params.id).order("position");
      if (!lessonRes.data && cached) {
        setLesson(cached.lesson);
        setCards(cached.cards);
        setQuestions(cached.questions.map(sanitizeQuizQuestion));
        setOffline(true);
        return;
      }
      if (!lessonRes.data) {
        setError("This lesson is not available.");
        return;
      }
      setLesson(lessonRes.data as LessonRecord);
      setCards((cardsRes.data as LessonCard[]) || []);
      setQuestions(((questionsRes.data as QuizQuestion[]) || []).map(sanitizeQuizQuestion));
    })();
  }, [params.id]);

  async function download() {
    if (!lesson) return;
    await saveLessonOffline({
      lesson,
      cards,
      questions,
      downloaded_at: new Date().toISOString(),
    });
    if ("caches" in window) {
      const cache = await caches.open("pocketlesson-v1");
      await cache.add(window.location.href).catch(() => undefined);
    }
    setOffline(true);
    setMessage("Downloaded. This lesson and quiz now work offline.");
  }

  async function submit() {
    if (!lesson) return;
    const graded = questions.map((question) => {
      const response = answers[question.id || ""] || "";
      return {
        question_id: question.id || "",
        response,
        is_correct: gradeAnswer(question.kind, response, question.answer_en, question.answer_ur),
        concept: question.concept,
      };
    });
    const score = graded.filter((item) => item.is_correct).length;
    await queueAttempt({
      client_attempt_id: crypto.randomUUID(),
      lesson_id: lesson.id,
      class_id: lesson.class_id,
      display_name: displayName,
      score,
      max_score: questions.length,
      completed_at: new Date().toISOString(),
      answers: graded,
    });
    if (navigator.onLine) {
      const result = await syncQueuedAttempts();
      setMessage(`Score ${score}/${questions.length}. Synced ${result.synced} attempt(s).`);
    } else {
      setMessage(`Score ${score}/${questions.length}. Saved on this device and will sync when you are back online.`);
    }
  }

  if (!lesson) {
    return (
      <>
        <AppHeader title="Lesson" />
        <p className="p-6">{error || "Loading lesson…"}</p>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Lesson" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <h1 className="text-2xl font-semibold">{lesson.title_en}</h1>
        <p className="urdu text-xl">{lesson.title_ur}</p>
        <button className="btn btn-secondary" onClick={download}>
          {offline ? "Saved for offline" : "Download for offline"}
        </button>
        {cards.map((card) => (
          <article key={card.id || card.position} className="card p-4">
            <h2 className="font-semibold">{card.title_en}</h2>
            <p className="urdu">{card.title_ur}</p>
            <p className="mt-2">{card.body_en}</p>
            <p className="urdu mt-2">{card.body_ur}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">From the note: {card.source_excerpt}</p>
          </article>
        ))}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Quiz</h2>
          {questions.map((question) => (
            <article key={question.id || question.position} className="card space-y-2 p-4">
              <p className="font-medium">{question.prompt_en}</p>
              <p className="urdu">{question.prompt_ur}</p>
              {question.kind === "mcq" ? (
                <div className="grid gap-2">
                  {(question.choices_en || []).map((choice) => (
                    <label key={choice} className="flex items-center gap-2 rounded-lg border border-[var(--line)] p-2">
                      <input
                        type="radio"
                        name={question.id}
                        checked={answers[question.id || ""] === choice}
                        onChange={() => setAnswers({ ...answers, [question.id || ""]: choice })}
                      />
                      {choice}
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  className="field"
                  value={answers[question.id || ""] || ""}
                  onChange={(e) => setAnswers({ ...answers, [question.id || ""]: e.target.value })}
                />
              )}
            </article>
          ))}
          <button className="btn btn-primary" onClick={submit}>Submit quiz</button>
          {message ? <p className="text-sm text-[var(--leaf)]">{message}</p> : null}
        </section>
      </main>
    </>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { requireUser } from "@/lib/session";
import { sanitizeQuizQuestion } from "@/lib/urdu-glossary";
import type { LessonCard, LessonRecord, QuizQuestion } from "@/lib/types";

export default function LessonEditor() {
  const params = useParams<{ id: string }>();
  const [lesson, setLesson] = useState<LessonRecord | null>(null);
  const [cards, setCards] = useState<LessonCard[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function load() {
    if (!(await requireUser())) {
      window.location.href = "/login";
      return;
    }
    const lessonRes = await backend().from("lessons").select("*").eq("id", params.id).maybeSingle();
    const cardsRes = await backend().from("lesson_cards").select("*").eq("lesson_id", params.id).order("position");
    const questionsRes = await backend().from("quiz_questions").select("*").eq("lesson_id", params.id).order("position");
    if (!lessonRes.data) {
      setError("Lesson not found.");
      return;
    }
    setLesson(lessonRes.data as LessonRecord);
    setCards((cardsRes.data as LessonCard[]) || []);
    setQuestions(
      ((questionsRes.data as QuizQuestion[]) || []).map((question) =>
        sanitizeQuizQuestion({
          ...question,
          choices_en: Array.isArray(question.choices_en) ? question.choices_en : [],
          choices_ur: Array.isArray(question.choices_ur) ? question.choices_ur : [],
        }),
      ),
    );
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [params.id]);

  async function save() {
    setError("");
    if (!lesson) return;
    const lessonUpdate = await backend()
      .from("lessons")
      .update({ title_en: lesson.title_en, title_ur: lesson.title_ur, updated_at: new Date().toISOString() })
      .eq("id", lesson.id);
    if (lessonUpdate.error) {
      setError(lessonUpdate.error.message);
      return;
    }
    for (const card of cards) {
      await backend().from("lesson_cards").update(card).eq("id", card.id);
    }
    for (const question of questions) {
      await backend().from("quiz_questions").update(question).eq("id", question.id);
    }
    setSaved("Saved");
  }

  async function publish() {
    await save();
    const result = await backend()
      .from("lessons")
      .update({ status: "published", published_at: new Date().toISOString() })
      .eq("id", params.id);
    if (result.error) setError(result.error.message);
    else {
      setSaved("Published");
      await load();
    }
  }

  if (!lesson) {
    return (
      <>
        <AppHeader title="Review" />
        <p className="p-6">{error || "Loading lesson…"}</p>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Review" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <Link href={`/teacher/class/${lesson.class_id}`} className="text-sm text-[var(--muted)]">Back to class</Link>
        <input className="field text-xl font-semibold" value={lesson.title_en} onChange={(e) => setLesson({ ...lesson, title_en: e.target.value })} />
        <input className="field urdu" value={lesson.title_ur} onChange={(e) => setLesson({ ...lesson, title_ur: e.target.value })} />
        <p className="text-sm text-[var(--muted)]">Status: {lesson.status}. Each card links back to the original note.</p>
        {cards.map((card, index) => (
          <article key={card.id || index} className="card space-y-2 p-4">
            <p className="text-xs uppercase tracking-wide text-[var(--clay)]">Card {card.position}</p>
            <input className="field" value={card.title_en} onChange={(e) => setCards(cards.map((item, i) => i === index ? { ...item, title_en: e.target.value } : item))} />
            <input className="field urdu" value={card.title_ur} onChange={(e) => setCards(cards.map((item, i) => i === index ? { ...item, title_ur: e.target.value } : item))} />
            <textarea className="field min-h-24" value={card.body_en} onChange={(e) => setCards(cards.map((item, i) => i === index ? { ...item, body_en: e.target.value } : item))} />
            <textarea className="field urdu min-h-24" value={card.body_ur} onChange={(e) => setCards(cards.map((item, i) => i === index ? { ...item, body_ur: e.target.value } : item))} />
            <p className="rounded-lg bg-[var(--paper)] p-2 text-sm">From the note: {card.source_excerpt}</p>
          </article>
        ))}
        {questions.map((question, index) => (
          <article key={question.id || index} className="card space-y-2 p-4">
            <p className="text-xs uppercase tracking-wide text-[var(--clay)]">Question {question.position} · {question.kind}</p>
            <textarea className="field" value={question.prompt_en} onChange={(e) => setQuestions(questions.map((item, i) => i === index ? { ...item, prompt_en: e.target.value } : item))} />
            <textarea className="field urdu" value={question.prompt_ur} onChange={(e) => setQuestions(questions.map((item, i) => i === index ? { ...item, prompt_ur: e.target.value } : item))} />
            <input className="field" value={question.answer_en} onChange={(e) => setQuestions(questions.map((item, i) => i === index ? { ...item, answer_en: e.target.value } : item))} />
            <p className="rounded-lg bg-[var(--paper)] p-2 text-sm">From the note: {question.source_excerpt}</p>
          </article>
        ))}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {saved ? <p className="text-sm text-[var(--leaf)]">{saved}</p> : null}
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={save}>Save edits</button>
          <button className="btn btn-primary" onClick={publish}>Publish to class</button>
        </div>
      </main>
    </>
  );
}

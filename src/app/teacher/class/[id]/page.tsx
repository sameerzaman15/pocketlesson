"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { backend } from "@/lib/backend";
import { authToken, requireUser } from "@/lib/session";
import type { ClassRecord, LessonPack } from "@/lib/types";

export default function ClassPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [klass, setKlass] = useState<ClassRecord | null>(null);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (!(await requireUser())) {
        window.location.href = "/login";
        return;
      }
      const result = await backend().from("classes").select("*").eq("id", params.id).maybeSingle();
      if (result.error || !result.data) {
        setError("Class not found, or you do not have access.");
        return;
      }
      setKlass(result.data as ClassRecord);
    })();
  }, [params.id]);

  async function fileToDataUrl(image: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read that image."));
      reader.readAsDataURL(image);
    });
  }

  async function generate(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!navigator.onLine) {
        throw new Error("You are offline. Reconnect to upload notes and generate a lesson.");
      }
      const token = await authToken();
      const payload: { text?: string; imageDataUrl?: string } = {};
      if (file) payload.imageDataUrl = await fileToDataUrl(file);
      else payload.text = text;
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation failed.");
      const pack = data.pack as LessonPack;
      const lesson = await backend()
        .from("lessons")
        .insert({
          class_id: params.id,
          title_en: pack.title_en,
          title_ur: pack.title_ur,
          status: "draft",
          source_text: data.source_text,
          source_kind: data.source_kind,
        })
        .select("id")
        .single();
      if (lesson.error || !lesson.data) throw new Error(lesson.error?.message || "Could not save the lesson.");
      await backend().from("lesson_cards").insert(pack.cards.map((card) => ({ ...card, lesson_id: lesson.data.id })));
      await backend().from("quiz_questions").insert(
        pack.questions.map((question) => ({ ...question, lesson_id: lesson.data.id })),
      );
      router.push(`/teacher/lesson/${lesson.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppHeader title="Upload notes" />
      <main className="mx-auto w-full max-w-3xl px-4 py-6">
        <Link href="/teacher" className="text-sm text-[var(--muted)]">Back to classes</Link>
        <h1 className="mt-2 text-2xl font-semibold">{klass?.name || "Class"}</h1>
        {klass ? <p className="text-sm">Join code <strong>{klass.join_code}</strong></p> : null}
        <form className="card mt-4 space-y-3 p-4" onSubmit={generate}>
          <label className="block text-sm font-medium">Photo of handwritten notes</label>
          <input
            className="field"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <p className="text-sm text-[var(--muted)]">Or paste the notes. Photos are read in memory and not stored.</p>
          <textarea
            className="field min-h-40"
            placeholder="Paste lesson notes here"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <button className="btn btn-primary" disabled={busy || (!file && text.trim().length < 20)}>
            {busy ? "Generating bilingual pack…" : "Generate lesson pack"}
          </button>
        </form>
      </main>
    </>
  );
}

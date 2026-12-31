import { NextResponse } from "next/server";
import { extractNotesFromImage, generateLessonPack } from "@/lib/groq";
import { sha256Hex } from "@/lib/hash";
import { userClient } from "@/lib/server-backend";
import { cacheKeyMaterial, polishLessonPack } from "@/lib/urdu-glossary";
import type { LessonPack } from "@/lib/types";

export const runtime = "nodejs";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_CALLS = 20;
const MAX_IMAGE_BYTES = 4_000_000;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const client = await userClient(token);
    if (!client) {
      return NextResponse.json({ error: "Sign in as a teacher first." }, { status: 401 });
    }

    const windowStart = new Date(Math.floor(Date.now() / WINDOW_MS) * WINDOW_MS).toISOString();
    const existing = await client
      .from("ai_rate_limits")
      .select("call_count, teacher_id")
      .eq("window_start", windowStart)
      .maybeSingle();
    const used = existing.data?.call_count ?? 0;
    if (used >= MAX_CALLS) {
      return NextResponse.json(
        { error: "AI limit reached for this hour. Try again later." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      text?: string;
      imageDataUrl?: string;
    };

    let sourceText = (body.text || "").trim();
    let sourceKind: "text" | "photo" = "text";

    if (body.imageDataUrl) {
      if (!body.imageDataUrl.startsWith("data:image/")) {
        return NextResponse.json({ error: "Upload a photo of the notes." }, { status: 400 });
      }
      const base64 = body.imageDataUrl.split(",")[1] || "";
      const bytes = Math.floor((base64.length * 3) / 4);
      if (bytes > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "That photo is too large. Use an image under 4 MB." },
          { status: 400 },
        );
      }
      sourceKind = "photo";
      sourceText = await extractNotesFromImage(body.imageDataUrl);
    }

    if (sourceText.length < 20) {
      return NextResponse.json(
        { error: "Add a clearer photo or at least a short paragraph of notes." },
        { status: 400 },
      );
    }

    const contentHash = await sha256Hex(cacheKeyMaterial(sourceText));
    const cached = await client
      .from("generation_cache")
      .select("pack")
      .eq("content_hash", contentHash)
      .maybeSingle();
    if (cached.data?.pack) {
      return NextResponse.json({
        pack: polishLessonPack(cached.data.pack as LessonPack, sourceText),
        source_text: sourceText,
        source_kind: sourceKind,
        cached: true,
      });
    }

    const pack = await generateLessonPack(sourceText);

    await client.from("generation_cache").upsert(
      { content_hash: contentHash, pack },
      { onConflict: "teacher_id,content_hash" },
    );

    if (existing.data) {
      await client
        .from("ai_rate_limits")
        .update({ call_count: used + 1 })
        .eq("window_start", windowStart);
    } else {
      await client.from("ai_rate_limits").insert({
        window_start: windowStart,
        call_count: 1,
      });
    }

    return NextResponse.json({
      pack,
      source_text: sourceText,
      source_kind: sourceKind,
      cached: false,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lesson generation failed.";
    const offline = /fetch|network|offline/i.test(message);
    return NextResponse.json(
      {
        error: offline
          ? "You appear to be offline. Reconnect to generate a lesson."
          : message,
      },
      { status: 500 },
    );
  }
}

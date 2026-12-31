import type { LessonPack } from "./types";
import { fallbackPack } from "./fallback-pack";
import {
  buildLessonPrompt,
  buildReviewPrompt,
  polishLessonPack,
} from "./urdu-glossary";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const VISION_MODEL = "qwen/qwen3.8-27b";
export const TEXT_MODEL = "openai/gpt-oss-20b";

type ChatMessage = {
  role: "system" | "user";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
};

async function groqChat(model: string, messages: ChatMessage[]) {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error("GROQ_API_KEY is not set on the server.");
  }
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.2,
      response_format: { type: "json_object" },
      ...(model.startsWith("openai/") ? { reasoning_effort: "low" } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Groq request failed (${response.status}): ${detail.slice(0, 280)}`);
  }
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq returned an empty response.");
  return content;
}

function parsePack(raw: string, sourceText: string): LessonPack {
  const parsed = JSON.parse(raw) as LessonPack;
  if (!parsed.cards?.length || !parsed.questions?.length) {
    throw new Error("The model did not return lesson cards and quiz questions.");
  }
  return {
    title_en: parsed.title_en || "Pocket lesson",
    title_ur: parsed.title_ur || "جیبی سبق",
    source_text: sourceText,
    cards: parsed.cards.slice(0, 6).map((card, index) => ({
      position: index + 1,
      title_en: card.title_en,
      title_ur: card.title_ur,
      body_en: card.body_en,
      body_ur: card.body_ur,
      source_excerpt: card.source_excerpt || card.body_en.slice(0, 180),
      concept: card.concept || card.title_en,
    })),
    questions: parsed.questions.slice(0, 8).map((question, index) => ({
      position: index + 1,
      kind: question.kind === "short" ? "short" : "mcq",
      prompt_en: question.prompt_en,
      prompt_ur: question.prompt_ur,
      choices_en: question.choices_en || [],
      choices_ur: question.choices_ur || [],
      answer_en: question.answer_en,
      answer_ur: question.answer_ur,
      concept: question.concept || "",
      source_excerpt: question.source_excerpt || "",
    })),
  };
}

export async function extractNotesFromImage(dataUrl: string): Promise<string> {
  if (!process.env.GROQ_API_KEY) {
    if (process.env.ALLOW_AI_FALLBACK === "1") {
      return "Photosynthesis\nPlants make their own food using sunlight.\nLeaves contain chlorophyll, the green pigment that catches light.\nThe plant takes in carbon dioxide from the air and water from the soil.\nLight energy turns carbon dioxide and water into glucose.\nOxygen is released as a waste gas.";
    }
    throw new Error("GROQ_API_KEY is not set, so note photos cannot be read.");
  }
  const content = await groqChat(VISION_MODEL, [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: "Read this photo of handwritten or printed lesson notes. Return JSON {\"text\": \"...\"} with the full transcription. If the image is blank, blurry, or not notes, return {\"error\": \"bad_image\"}.",
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ],
    },
  ]);
  const parsed = JSON.parse(content) as { text?: string; error?: string };
  if (parsed.error === "bad_image" || !parsed.text?.trim()) {
    throw new Error("Could not read that photo. Try a clearer picture of the notes, or paste the text.");
  }
  return parsed.text.trim();
}

export async function generateLessonPack(sourceText: string): Promise<LessonPack> {
  if (!process.env.GROQ_API_KEY) {
    if (process.env.ALLOW_AI_FALLBACK === "1") {
      return fallbackPack(sourceText);
    }
    throw new Error("GROQ_API_KEY is not set on the server.");
  }
  const prompt = buildLessonPrompt(sourceText);
  const content = await groqChat(TEXT_MODEL, [
    { role: "system", content: prompt.system },
    { role: "user", content: prompt.user },
  ]);
  let pack = parsePack(content, sourceText);

  try {
    const review = buildReviewPrompt(pack, sourceText);
    const reviewed = await groqChat(TEXT_MODEL, [
      { role: "system", content: review.system },
      { role: "user", content: review.user },
    ]);
    pack = parsePack(reviewed, sourceText);
  } catch {
    // Keep the first pack if the review pass fails; glossary polish still runs.
  }

  return polishLessonPack(pack, sourceText);
}

export async function generateReteachPlan(concept: string, misses: string[]) {
  if (!process.env.GROQ_API_KEY) {
    return {
      concept,
      minutes: 5,
      plan_en: `Spend 5 minutes reteaching "${concept}". Ask one recall question, show the original note excerpt, then give a fresh example and one exit question.`,
      plan_ur: `"${concept}" کو پانچ منٹ میں دوبارہ پڑھائیں۔ ایک یاد دہانی کا سوال پوچھیں، اصل نوٹ دکھائیں، پھر ایک نئی مثال اور ایک آخری سوال دیں۔`,
    };
  }
  const content = await groqChat(TEXT_MODEL, [
    {
      role: "system",
      content:
        'Write a 5-minute reteach plan. Return JSON {"concept","minutes":5,"plan_en","plan_ur"}. Urdu in Urdu script, using Punjab/Federal textbook science terms. Photosynthesis is ضیائی تالیف, evaporation تبخیر, condensation تکثیف. On first use, write UrduTerm (EnglishTerm).',
    },
    {
      role: "user",
      content: JSON.stringify({ concept, misses }),
    },
  ]);
  return JSON.parse(content) as {
    concept: string;
    minutes: number;
    plan_en: string;
    plan_ur: string;
  };
}

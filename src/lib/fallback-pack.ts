import type { LessonPack } from "./types";
import { polishLessonPack, SCIENCE_GLOSSARY } from "./urdu-glossary";

const URDU: Record<string, string> = {
  photosynthesis: "ضیائی تالیف",
  plant: "پودا",
  plants: "پودے",
  leaf: "پتہ",
  leaves: "پتے",
  sunlight: "سورج کی روشنی",
  water: "پانی",
  oxygen: "آکسیجن",
  glucose: "گلوکوز",
  chlorophyll: "کلوروفل",
  energy: "توانائی",
  food: "خوراک",
  carbon: "کاربن",
  dioxide: "ڈائی آکسائیڈ",
};

const URDU_SENTENCES: [RegExp, string][] = [
  [/evaporat/i, "تبخیر وہ عمل ہے جس میں مائع پانی بخارات میں بدل جاتا ہے۔"],
  [/condens/i, "تکثیف وہ عمل ہے جس میں بخارات دوبارہ مائع بن جاتے ہیں۔"],
  [/photosynthesis|plants make their own food/i, "پودے سورج کی روشنی سے اپنی خوراک خود بناتے ہیں۔ اس عمل کو ضیائی تالیف کہتے ہیں۔"],
  [/chlorophyll/i, "پتوں میں کلوروفل ہوتا ہے، جو سبز رنگ کا مادہ ہے اور روشنی پکڑتا ہے۔"],
  [/carbon dioxide/i, "پودا ہوا سے کاربن ڈائی آکسائیڈ اور مٹی سے پانی لیتا ہے۔"],
  [/glucose/i, "روشنی کی توانائی کاربن ڈائی آکسائیڈ اور پانی کو گلوکوز میں بدل دیتی ہے۔"],
  [/oxygen/i, "آکسیجن فاضل گیس کے طور پر خارج ہوتی ہے۔"],
  [/without sunlight/i, "سورج کی روشنی کے بغیر ضیائی تالیف سست ہو جاتی ہے یا رک جاتی ہے۔"],
];

function urduHint(text: string) {
  for (const [pattern, urdu] of URDU_SENTENCES) {
    if (pattern.test(text)) return urdu;
  }
  const lower = text.toLowerCase();
  const glossaryHits = SCIENCE_GLOSSARY.filter((entry) =>
    [entry.en, ...(entry.aliases ?? [])].some((needle) => lower.includes(needle.toLowerCase())),
  ).map((entry) => entry.ur);
  if (glossaryHits.length) {
    return `اہم اصطلاحات: ${glossaryHits.slice(0, 6).join("، ")}۔`;
  }
  const words = lower.split(/[^a-z]+/).filter(Boolean);
  const hits = words.map((word) => URDU[word]).filter(Boolean);
  if (hits.length === 0) {
    return "اس کارڈ کا اردو ترجمہ نوٹ کے اسی حصے سے لیا گیا ہے۔";
  }
  return `اہم الفاظ: ${hits.slice(0, 6).join("، ")}۔`;
}

export function fallbackPack(sourceText: string): LessonPack {
  const cleaned = sourceText.replace(/\r/g, "").trim();
  const paragraphs = cleaned
    .split(/\n{2,}|\n(?=[A-Z0-9])/)
    .map((part) => part.trim())
    .filter((part) => part.length > 12);
  const chunks = (paragraphs.length >= 4 ? paragraphs : cleaned.split(/(?<=\.)\s+/))
    .map((part) => part.trim())
    .filter(Boolean);
  while (chunks.length < 4) {
    chunks.push(cleaned || "Lesson notes");
  }
  const selected = chunks.slice(0, 6);
  const cards = selected.map((chunk, index) => ({
    position: index + 1,
    title_en: chunk.split(/[:.\n]/)[0].slice(0, 48) || `Card ${index + 1}`,
    title_ur: ["ضیائی تالیف", "کلوروفل", "خام مال", "گلوکوز", "آکسیجن", "روشنی"][index] || `سبق ${index + 1}`,
    body_en: chunk,
    body_ur: urduHint(chunk),
    source_excerpt: chunk.slice(0, 180),
    concept: chunk.split(/\s+/).slice(0, 3).join(" ") || `concept-${index + 1}`,
  }));

  const questions = cards.slice(0, 6).map((card, index) => {
    if (index % 2 === 0) {
      return {
        position: index + 1,
        kind: "mcq" as const,
        prompt_en: `Which idea is taught in this part of the notes: "${card.title_en}"?`,
        prompt_ur: `نوٹ کے اس حصے میں کون سا خیال پڑھایا گیا ہے؟`,
        choices_en: [card.concept, "Unrelated idea", "Opposite process", "No concept"],
        choices_ur: [card.concept, "غیر متعلق خیال", "الٹ عمل", "کوئی تصور نہیں"],
        answer_en: card.concept,
        answer_ur: card.concept,
        concept: card.concept,
        source_excerpt: card.source_excerpt,
      };
    }
    return {
      position: index + 1,
      kind: "short" as const,
      prompt_en: `In one short phrase, what does this note say about ${card.concept}?`,
      prompt_ur: `${card.concept} کے بارے میں نوٹ کیا کہتا ہے؟`,
      choices_en: [],
      choices_ur: [],
      answer_en: card.concept,
      answer_ur: card.concept,
      concept: card.concept,
      source_excerpt: card.source_excerpt,
    };
  });

  while (questions.length < 5) {
    const card = cards[questions.length % cards.length];
    questions.push({
      position: questions.length + 1,
      kind: "short",
      prompt_en: `Name one fact from: ${card.source_excerpt.slice(0, 60)}`,
      prompt_ur: "نوٹ سے ایک حقیقت لکھیں۔",
      choices_en: [],
      choices_ur: [],
      answer_en: card.concept,
      answer_ur: card.concept,
      concept: card.concept,
      source_excerpt: card.source_excerpt,
    });
  }

  return polishLessonPack(
    {
      title_en: cards[0]?.title_en || "Pocket lesson",
      title_ur: "جیبی سبق",
      source_text: cleaned,
      cards,
      questions: questions.slice(0, 8),
    },
    cleaned,
  );
}

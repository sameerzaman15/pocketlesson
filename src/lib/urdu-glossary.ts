import type { LessonPack } from "./types";

export const URDU_PROMPT_VERSION = "urdu-glossary-v1";

export type GlossaryEntry = {
  en: string;
  ur: string;
  aliases?: string[];
};

/** Punjab / Federal board secondary-science terms used in Pakistani textbooks. */
export const SCIENCE_GLOSSARY: GlossaryEntry[] = [
  { en: "Photosynthesis", ur: "ضیائی تالیف", aliases: ["photosynthesize", "photosynthetic"] },
  { en: "Evaporation", ur: "تبخیر", aliases: ["evaporate", "evaporating"] },
  { en: "Condensation", ur: "تکثیف", aliases: ["condense", "condensing"] },
  { en: "Transpiration", ur: "تعرق" },
  { en: "Precipitation", ur: "بارش" },
  { en: "Water cycle", ur: "آبی دور" },
  { en: "Chlorophyll", ur: "کلوروفل" },
  { en: "Glucose", ur: "گلوکوز" },
  { en: "Carbon dioxide", ur: "کاربن ڈائی آکسائیڈ" },
  { en: "Oxygen", ur: "آکسیجن" },
  { en: "Respiration", ur: "تنفس" },
  { en: "Stomata", ur: "مسام", aliases: ["stoma"] },
  { en: "Xylem", ur: "زائلم" },
  { en: "Phloem", ur: "فلوئم" },
  { en: "Osmosis", ur: "نفوذ" },
  { en: "Diffusion", ur: "انتشار" },
  { en: "Cell", ur: "خلیہ", aliases: ["cells"] },
  { en: "Nucleus", ur: "مرکزہ" },
  { en: "Mitochondria", ur: "مائٹوکونڈریا" },
  { en: "Enzyme", ur: "خامرہ", aliases: ["enzymes"] },
  { en: "Digestion", ur: "ہاضمہ" },
  { en: "Ecosystem", ur: "ماحولیاتی نظام" },
  { en: "Producer", ur: "پیداکار", aliases: ["producers"] },
  { en: "Consumer", ur: "صارف", aliases: ["consumers"] },
  { en: "Decomposer", ur: "تحلیل کار", aliases: ["decomposers"] },
  { en: "Pollination", ur: "زیرگی" },
  { en: "Germination", ur: "اگاؤ" },
  { en: "Force", ur: "قوت" },
  { en: "Gravity", ur: "کشش ثقل" },
  { en: "Friction", ur: "رگڑ" },
  { en: "Energy", ur: "توانائی" },
  { en: "Kinetic energy", ur: "حرکی توانائی" },
  { en: "Potential energy", ur: "مخفی توانائی" },
  { en: "Heat", ur: "حرارت" },
  { en: "Temperature", ur: "درجہ حرارت" },
  { en: "Pressure", ur: "دباؤ" },
  { en: "Density", ur: "کثافت" },
  { en: "Melting", ur: "پگھلنا", aliases: ["melt", "melts"] },
  { en: "Boiling", ur: "ابلنا", aliases: ["boil", "boils"] },
  { en: "Freezing", ur: "انجماد", aliases: ["freeze", "freezes"] },
  { en: "Sublimation", ur: "تصعید" },
  { en: "Reflection", ur: "انعکاس" },
  { en: "Refraction", ur: "انعطاف" },
  { en: "Current", ur: "برقی رو" },
  { en: "Voltage", ur: "برقی دباؤ" },
  { en: "Resistance", ur: "مزاحمت" },
  { en: "Circuit", ur: "برقی دور", aliases: ["circuits"] },
  { en: "Atom", ur: "ایٹم", aliases: ["atoms"] },
  { en: "Molecule", ur: "سالمہ", aliases: ["molecules"] },
  { en: "Element", ur: "عنصر", aliases: ["elements"] },
  { en: "Compound", ur: "مرکب", aliases: ["compounds"] },
  { en: "Mixture", ur: "آمیزہ", aliases: ["mixtures"] },
  { en: "Acid", ur: "تیزاب", aliases: ["acids"] },
  { en: "Base", ur: "اساس", aliases: ["bases"] },
  { en: "Alkali", ur: "القلی", aliases: ["alkalis", "alkalies"] },
  { en: "Neutralization", ur: "تعدیل" },
  { en: "Oxidation", ur: "تکسید" },
  { en: "Reduction", ur: "تحویل" },
  { en: "Sunlight", ur: "سورج کی روشنی" },
];

/** Wrong or phonetic Urdu that models often invent for textbook terms. */
export const KNOWN_MISTRANSLATIONS: Record<string, string> = {
  باشتگی: "تبخیر",
  باسپیکرن: "تبخیر",
  ایواپوریشن: "تبخیر",
  کنڈیشننگ: "تکثیف",
  کنڈینسیشن: "تکثیف",
  "نباتی روشنی": "ضیائی تالیف",
  "فوٹو سنتھیسس": "ضیائی تالیف",
  فوٹوسنتھیسس: "ضیائی تالیف",
  "عمل روشنی": "ضیائی تالیف",
};

const CORE_TERMS = [
  "Photosynthesis",
  "Evaporation",
  "Condensation",
  "Chlorophyll",
  "Respiration",
  "Carbon dioxide",
  "Oxygen",
  "Glucose",
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function termNeedles(entry: GlossaryEntry) {
  return [entry.en, ...(entry.aliases ?? [])];
}

export function glossaryForNotes(sourceText: string): GlossaryEntry[] {
  const haystack = sourceText.toLowerCase();
  const matched = SCIENCE_GLOSSARY.filter((entry) =>
    termNeedles(entry).some((needle) => haystack.includes(needle.toLowerCase())),
  );
  const core = SCIENCE_GLOSSARY.filter((entry) => CORE_TERMS.includes(entry.en));
  const seen = new Set<string>();
  return [...matched, ...core].filter((entry) => {
    if (seen.has(entry.en)) return false;
    seen.add(entry.en);
    return true;
  });
}

export function formatGlossary(entries: GlossaryEntry[]): string {
  return entries.map((entry) => `${entry.en} = ${entry.ur}`).join("\n");
}

export function buildLessonPrompt(sourceText: string): { system: string; user: string } {
  const glossary = glossaryForNotes(sourceText);
  const system = `You turn teacher notes into a bilingual micro-lesson for secondary students in Pakistan.
Return JSON only with keys: title_en, title_ur, cards, questions.
cards: 4 to 6 items with title_en, title_ur, body_en, body_ur, source_excerpt, concept.
questions: 5 to 8 items with kind ("mcq" or "short"), prompt_en, prompt_ur, choices_en, choices_ur, answer_en, answer_ur, concept, source_excerpt.
Every card and question must quote the source note in source_excerpt.

Urdu rules:
- Use proper Urdu script, never Roman Urdu.
- Use standard Punjab Board and Federal Board textbook scientific terms, not phonetic spellings or invented calques.
- Do not translate science terms by sound. Evaporation is تبخیر, not باشتگی. Condensation is تکثیف, not کنڈیشننگ. Photosynthesis is ضیائی تالیف, not نباتی روشنی.
- The first time a key science term appears in an Urdu field, write the textbook Urdu term followed by the English term in brackets, for example: تبخیر (Evaporation).
- Keep later mentions of the same term in Urdu only.

Required glossary for this lesson:
${formatGlossary(glossary)}`;

  return { system, user: sourceText };
}

export function buildReviewPrompt(pack: LessonPack, sourceText: string): { system: string; user: string } {
  const glossary = glossaryForNotes(sourceText);
  return {
    system: `You review Urdu in a bilingual lesson pack for Pakistani secondary schools.
Keep every English field unchanged.
Correct only Urdu fields so they use Punjab/Federal textbook scientific terms.
Replace phonetic or invented Urdu. Evaporation must be تبخیر, condensation تکثیف, photosynthesis ضیائی تالیف.
On the first use of a key term in each Urdu field, keep the form: UrduTerm (EnglishTerm).
Return the same JSON shape: title_en, title_ur, cards, questions.
Glossary:
${formatGlossary(glossary)}`,
    user: JSON.stringify(pack),
  };
}

export function replaceKnownMistranslations(text: string): string {
  let next = text;
  const wrong = Object.keys(KNOWN_MISTRANSLATIONS).sort((a, b) => b.length - a.length);
  for (const bad of wrong) {
    next = next.split(bad).join(KNOWN_MISTRANSLATIONS[bad]);
  }
  return next;
}

export function annotateKeyTerms(urdu: string, englishContext: string, entries = SCIENCE_GLOSSARY): string {
  let next = urdu;
  const ordered = [...entries].sort((a, b) => b.en.length - a.en.length);
  for (const entry of ordered) {
    const mentioned = termNeedles(entry).some((needle) =>
      new RegExp(`\\b${escapeRegExp(needle)}\\b`, "i").test(englishContext),
    );
    if (!mentioned) continue;
    const tagged = `${entry.ur} (${entry.en})`;
    if (next.includes(tagged) || !next.includes(entry.ur)) continue;
    next = next.replace(entry.ur, tagged);
  }
  return next;
}

function polishUrdu(urdu: string, englishContext: string, entries: GlossaryEntry[]) {
  return annotateKeyTerms(replaceKnownMistranslations(urdu || ""), englishContext, entries);
}

export function polishLessonPack(pack: LessonPack, sourceText = pack.source_text): LessonPack {
  const entries = glossaryForNotes(`${sourceText}\n${pack.title_en}\n${pack.cards.map((card) => card.body_en).join("\n")}`);
  return {
    ...pack,
    title_ur: polishUrdu(pack.title_ur, pack.title_en, entries),
    cards: pack.cards.map((card) => ({
      ...card,
      title_ur: polishUrdu(card.title_ur, `${card.title_en} ${card.body_en} ${card.concept}`, entries),
      body_ur: polishUrdu(card.body_ur, `${card.title_en} ${card.body_en} ${card.concept}`, entries),
    })),
    questions: pack.questions.map((question) => ({
      ...question,
      prompt_ur: polishUrdu(question.prompt_ur, `${question.prompt_en} ${question.concept}`, entries),
      choices_ur: (question.choices_ur || []).map((choice, index) =>
        polishUrdu(choice, `${question.choices_en?.[index] || ""} ${question.prompt_en}`, entries),
      ),
      answer_ur: polishUrdu(question.answer_ur, `${question.answer_en} ${question.concept}`, entries),
    })),
  };
}

export function cacheKeyMaterial(sourceText: string) {
  return `${URDU_PROMPT_VERSION}:${sourceText}`;
}

import type { LessonPack, QuizQuestion } from "./types";

export const URDU_PROMPT_VERSION = "urdu-glossary-v2";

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
  { en: "Precipitation", ur: "نزولِ آب", aliases: ["precipitate"] },
  { en: "Rain", ur: "بارش" },
  { en: "Drizzle", ur: "پھوار", aliases: ["drizzling"] },
  { en: "Hail", ur: "اولے", aliases: ["hailstone", "hailstones"] },
  { en: "Sleet", ur: "ژالہ" },
  { en: "Snow", ur: "برف" },
  { en: "Dew", ur: "شبنم" },
  { en: "Fog", ur: "دھند" },
  { en: "Humidity", ur: "نمی" },
  { en: "Cloud", ur: "بادل", aliases: ["clouds"] },
  { en: "Water cycle", ur: "آبی دور" },
  { en: "Chlorophyll", ur: "کلوروفل" },
  { en: "Chloroplast", ur: "کلوروپلاسٹ", aliases: ["chloroplasts"] },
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
  { en: "Cell wall", ur: "خلوی دیوار" },
  { en: "Cell membrane", ur: "خلوی جھلی" },
  { en: "Cytoplasm", ur: "سائٹوپلازم" },
  { en: "Vacuole", ur: "خالیہ", aliases: ["vacuoles"] },
  { en: "Nucleus", ur: "مرکزہ" },
  { en: "Mitochondria", ur: "مائٹوکونڈریا" },
  { en: "Tissue", ur: "بافت", aliases: ["tissues"] },
  { en: "Organ", ur: "عضو", aliases: ["organs"] },
  { en: "Enzyme", ur: "خامرہ", aliases: ["enzymes"] },
  { en: "Digestion", ur: "ہاضمہ" },
  { en: "Bacteria", ur: "جراثیم" },
  { en: "Virus", ur: "وائرس", aliases: ["viruses"] },
  { en: "Ecosystem", ur: "ماحولیاتی نظام" },
  { en: "Habitat", ur: "مسکن" },
  { en: "Food chain", ur: "غذائی زنجیر" },
  { en: "Producer", ur: "پیداکار", aliases: ["producers"] },
  { en: "Consumer", ur: "صارف", aliases: ["consumers"] },
  { en: "Decomposer", ur: "تحلیل کار", aliases: ["decomposers"] },
  { en: "Pollination", ur: "زیرگی" },
  { en: "Germination", ur: "اگاؤ" },
  { en: "Force", ur: "قوت" },
  { en: "Gravity", ur: "کشش ثقل" },
  { en: "Friction", ur: "رگڑ" },
  { en: "Speed", ur: "رفتار" },
  { en: "Velocity", ur: "سمتی رفتار" },
  { en: "Acceleration", ur: "اسراع" },
  { en: "Momentum", ur: "معیار حرکت" },
  { en: "Work", ur: "کام" },
  { en: "Power", ur: "طاقت" },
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
  { en: "Lens", ur: "عدسہ", aliases: ["lenses"] },
  { en: "Mirror", ur: "آئینہ", aliases: ["mirrors"] },
  { en: "Convex", ur: "محدب" },
  { en: "Concave", ur: "مقعر" },
  { en: "Wave", ur: "موج", aliases: ["waves"] },
  { en: "Frequency", ur: "تعدد" },
  { en: "Wavelength", ur: "طول موج" },
  { en: "Amplitude", ur: "حیطہ" },
  { en: "Current", ur: "برقی رو" },
  { en: "Voltage", ur: "برقی دباؤ" },
  { en: "Resistance", ur: "مزاحمت" },
  { en: "Circuit", ur: "برقی دور", aliases: ["circuits"] },
  { en: "Magnet", ur: "مقناطیس", aliases: ["magnets"] },
  { en: "Conductor", ur: "موصل", aliases: ["conductors"] },
  { en: "Insulator", ur: "حاجز", aliases: ["insulators"] },
  { en: "Atom", ur: "ایٹم", aliases: ["atoms"] },
  { en: "Molecule", ur: "سالمہ", aliases: ["molecules"] },
  { en: "Proton", ur: "پروٹون", aliases: ["protons"] },
  { en: "Neutron", ur: "نیوٹرون", aliases: ["neutrons"] },
  { en: "Electron", ur: "الیکٹران", aliases: ["electrons"] },
  { en: "Ion", ur: "آئن", aliases: ["ions"] },
  { en: "Element", ur: "عنصر", aliases: ["elements"] },
  { en: "Compound", ur: "مرکب", aliases: ["compounds"] },
  { en: "Mixture", ur: "آمیزہ", aliases: ["mixtures"] },
  { en: "Acid", ur: "تیزاب", aliases: ["acids"] },
  { en: "Base", ur: "اساس", aliases: ["bases"] },
  { en: "Alkali", ur: "القلی", aliases: ["alkalis", "alkalies"] },
  { en: "Salt", ur: "نمک", aliases: ["salts"] },
  { en: "Neutralization", ur: "تعدیل" },
  { en: "Oxidation", ur: "تکسید" },
  { en: "Reduction", ur: "تحویل" },
  { en: "Catalyst", ur: "عمل انگیز", aliases: ["catalysts"] },
  { en: "Solution", ur: "محلول", aliases: ["solutions"] },
  { en: "Solvent", ur: "محلل", aliases: ["solvents"] },
  { en: "Solute", ur: "منحل", aliases: ["solutes"] },
  { en: "Filtration", ur: "عمل تنقیح" },
  { en: "Distillation", ur: "عمل کشید" },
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
  ہیل: "اولے",
  ڈرزل: "پھوار",
  پریسیپیٹیشن: "نزولِ آب",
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
  "Precipitation",
  "Hail",
  "Drizzle",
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

const QUIZ_RULES = `Quiz rules:
- prompt_en and prompt_ur must ask the question only. Never append, reveal, or hint at the correct answer in a question.
- Put answers only in answer_en and answer_ur.
- MCQ options must be plain choices. Do not mark the correct option with words such as correct, answer, درست, or جواب.
- Translate prompt_en into natural Urdu for prompt_ur. Do not add extra facts after the question mark.`;

export function buildLessonPrompt(sourceText: string): { system: string; user: string } {
  const glossary = glossaryForNotes(sourceText);
  const system = `You turn teacher notes into a bilingual micro-lesson for secondary students in Pakistan.
Return JSON only with keys: title_en, title_ur, cards, questions.
cards: 4 to 6 items with title_en, title_ur, body_en, body_ur, source_excerpt, concept.
questions: 5 to 8 items with kind ("mcq" or "short"), prompt_en, prompt_ur, choices_en, choices_ur, answer_en, answer_ur, concept, source_excerpt.
Every card and question must quote the source note in source_excerpt.

${QUIZ_RULES}

Urdu rules:
- Use proper Urdu script, never Roman Urdu.
- Use standard Punjab Board and Federal Board textbook scientific terms, not phonetic spellings or invented calques.
- Do not translate science terms by sound. Evaporation is تبخیر, not باشتگی. Condensation is تکثیف, not کنڈیشننگ. Photosynthesis is ضیائی تالیف, not نباتی روشنی. Hail is اولے, not ہیل. Drizzle is پھوار, not بارش.
- Precipitation may be written نزولِ آب or بارش, but do not write redundant phrases such as بارش کا بارش.
- The first time a key science term appears in an Urdu card or title, write the textbook Urdu term followed by the English term in brackets, for example: تبخیر (Evaporation).
- In quiz questions, do not add the English term in brackets if that term is the answer.
- Keep later mentions of the same term in Urdu only.

Required glossary for this lesson:
${formatGlossary(glossary)}`;

  return { system, user: sourceText };
}

export function buildReviewPrompt(pack: LessonPack, sourceText: string): { system: string; user: string } {
  const glossary = glossaryForNotes(sourceText);
  return {
    system: `You review a bilingual lesson pack for Pakistani secondary schools.
Keep every English field unchanged unless an English question or option reveals the answer.
Correct Urdu fields so they use Punjab/Federal textbook scientific terms.
${QUIZ_RULES}
Replace phonetic or invented Urdu. Evaporation must be تبخیر, condensation تکثیف, photosynthesis ضیائی تالیف, hail اولے, drizzle پھوار.
On the first use of a key term in a card or title, keep the form: UrduTerm (EnglishTerm).
Do not add the answer, or the answer's English term in brackets, to any quiz question.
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
  const ordered = [...entries].sort((a, b) => b.ur.length - a.ur.length || b.en.length - a.en.length);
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

function normalizeAnswer(text: string): string {
  return (text || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[؟?]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function answerCandidates(question: QuizQuestion): string[] {
  const values = [question.answer_en, question.answer_ur].filter(Boolean);
  for (const value of [...values]) {
    const entry = SCIENCE_GLOSSARY.find((item) =>
      termNeedles(item).some((needle) => needle.toLowerCase() === value.trim().toLowerCase())
      || item.ur === value.trim(),
    );
    if (entry) values.push(entry.en, entry.ur, `${entry.ur} (${entry.en})`);
  }
  return [...new Set(values)];
}

function looksLikeLeakedAnswer(trailing: string, question: QuizQuestion): boolean {
  const tail = normalizeAnswer(trailing);
  if (!tail) return false;
  return answerCandidates(question).some((candidate) => {
    const answer = normalizeAnswer(candidate);
    if (!answer) return false;
    return tail === answer || tail.endsWith(` ${answer}`) || answer.endsWith(` ${tail}`) && tail.length >= 3;
  });
}

/** Remove an answer appended after a question, in English or Urdu. */
export function stripLeakedAnswer(text: string, question: QuizQuestion): string {
  let next = (text || "").trim();
  next = next
    .replace(
      /\s*[\(\[]?\s*(?:correct answer|answer|درست جواب|جواب)\s*[:：\-]\s*[^)\]\n]+[\)\]]?/gi,
      "",
    )
    .trim();

  const marks = [...next.matchAll(/[؟?]/g)];
  if (!marks.length) return next;
  const last = marks[marks.length - 1];
  const end = (last.index ?? 0) + 1;
  const trailing = next.slice(end);
  if (!normalizeAnswer(trailing)) return next.slice(0, end);
  return looksLikeLeakedAnswer(trailing, question) ? next.slice(0, end) : next;
}

function stripChoiceMarker(choice: string): string {
  return (choice || "")
    .replace(/\s*[\(\[]?\s*(?:correct|answer|درست|جواب)\s*[\)\]]?\s*$/i, "")
    .replace(/\s*[✓✔]\s*$/g, "")
    .trim();
}

export function sanitizeQuizQuestion(question: QuizQuestion): QuizQuestion {
  return {
    ...question,
    prompt_en: stripLeakedAnswer(question.prompt_en, question),
    prompt_ur: stripLeakedAnswer(question.prompt_ur, question),
    choices_en: (question.choices_en || []).map((choice) =>
      stripLeakedAnswer(stripChoiceMarker(choice), question),
    ),
    choices_ur: (question.choices_ur || []).map((choice) =>
      stripLeakedAnswer(stripChoiceMarker(choice), question),
    ),
  };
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
    questions: pack.questions.map((question) => {
      const polished: QuizQuestion = {
        ...question,
        prompt_ur: polishUrdu(question.prompt_ur, question.prompt_en, entries),
        choices_ur: (question.choices_ur || []).map((choice, index) =>
          polishUrdu(choice, question.choices_en?.[index] || "", entries),
        ),
        answer_ur: polishUrdu(question.answer_ur, `${question.answer_en} ${question.concept}`, entries),
      };
      return sanitizeQuizQuestion(polished);
    }),
  };
}

export function cacheKeyMaterial(sourceText: string) {
  return `${URDU_PROMPT_VERSION}:${sourceText}`;
}

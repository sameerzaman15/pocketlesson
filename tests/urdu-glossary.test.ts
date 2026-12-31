import { describe, expect, it } from "vitest";
import {
  annotateKeyTerms,
  buildLessonPrompt,
  buildReviewPrompt,
  cacheKeyMaterial,
  glossaryForNotes,
  polishLessonPack,
  replaceKnownMistranslations,
  SCIENCE_GLOSSARY,
  sanitizeQuizQuestion,
  stripLeakedAnswer,
} from "../src/lib/urdu-glossary";
import type { LessonPack } from "../src/lib/types";

const notes = `Water cycle
Evaporation changes liquid water into vapour.
Condensation turns vapour back into liquid.
Photosynthesis uses sunlight to make food.`;

describe("Urdu glossary and prompt builder", () => {
  it("selects textbook terms that appear in the notes", () => {
    const glossary = glossaryForNotes(notes);
    expect(glossary.map((entry) => entry.en)).toEqual(
      expect.arrayContaining(["Evaporation", "Condensation", "Photosynthesis"]),
    );
    expect(glossary.find((entry) => entry.en === "Evaporation")?.ur).toBe("تبخیر");
    expect(glossary.find((entry) => entry.en === "Condensation")?.ur).toBe("تکثیف");
    expect(glossary.find((entry) => entry.en === "Photosynthesis")?.ur).toBe("ضیائی تالیف");
  });

  it("injects the glossary and textbook rules into the generation prompt", () => {
    const prompt = buildLessonPrompt(notes);
    expect(prompt.system).toContain("Punjab Board and Federal Board");
    expect(prompt.system).toContain("Evaporation = تبخیر");
    expect(prompt.system).toContain("Condensation = تکثیف");
    expect(prompt.system).toContain("Photosynthesis = ضیائی تالیف");
    expect(prompt.system).toContain("تبخیر (Evaporation)");
    expect(prompt.system).toContain("Never append, reveal, or hint at the correct answer");
    expect(prompt.system).not.toContain("باشتگی =");
    expect(prompt.user).toBe(notes);
  });

  it("builds a review prompt that keeps English and corrects Urdu terms", () => {
    const pack = {
      title_en: "Water cycle",
      title_ur: "آبی دور",
      source_text: notes,
      cards: [],
      questions: [],
    } as LessonPack;
    const prompt = buildReviewPrompt(pack, notes);
    expect(prompt.system).toContain("Keep every English field unchanged");
    expect(prompt.system).toContain("Evaporation = تبخیر");
    expect(prompt.user).toContain("Water cycle");
  });

  it("replaces the live mistranslations with textbook Urdu", () => {
    expect(replaceKnownMistranslations("باشتگی")).toBe("تبخیر");
    expect(replaceKnownMistranslations("کنڈیشننگ")).toBe("تکثیف");
    expect(replaceKnownMistranslations("نباتی روشنی")).toBe("ضیائی تالیف");
  });

  it("adds the English term in brackets after the Urdu term", () => {
    expect(annotateKeyTerms("پانی کی تبخیر ہوتی ہے", "Evaporation of water")).toBe(
      "پانی کی تبخیر (Evaporation) ہوتی ہے",
    );
  });

  it("polishes a weak generated pack and versions the cache key", () => {
    const weak: LessonPack = {
      title_en: "Evaporation and condensation",
      title_ur: "باشتگی اور کنڈیشننگ",
      source_text: notes,
      cards: [
        {
          position: 1,
          title_en: "Photosynthesis",
          title_ur: "نباتی روشنی",
          body_en: "Photosynthesis makes food.",
          body_ur: "نباتی روشنی خوراک بناتی ہے۔",
          source_excerpt: "Photosynthesis",
          concept: "photosynthesis",
        },
      ],
      questions: [],
    };
    const polished = polishLessonPack(weak, notes);
    expect(polished.title_ur).toContain("تبخیر (Evaporation)");
    expect(polished.title_ur).toContain("تکثیف (Condensation)");
    expect(polished.cards[0].title_ur).toContain("ضیائی تالیف (Photosynthesis)");
    expect(cacheKeyMaterial(notes)).toContain("urdu-glossary-v2:");
  });

  it("uses textbook weather terms and keeps drizzle distinct from rain", () => {
    const weather = glossaryForNotes("Hail and drizzle are forms of precipitation.");
    expect(weather.find((entry) => entry.en === "Hail")?.ur).toBe("اولے");
    expect(weather.find((entry) => entry.en === "Drizzle")?.ur).toBe("پھوار");
    expect(weather.find((entry) => entry.en === "Precipitation")?.ur).toBe("نزولِ آب");
    expect(replaceKnownMistranslations("ہیل")).toBe("اولے");
    expect(SCIENCE_GLOSSARY.length).toBeGreaterThan(90);
  });
});

describe("quiz answer leaks", () => {
  const question = {
    position: 1,
    kind: "mcq" as const,
    prompt_en: "Which pigment captures sunlight energy?",
    prompt_ur: "کون سا رنگدانہ سورج کی روشنی کی توانائی کو پکڑتا ہے؟ کلوروفل (Chlorophyll)",
    choices_en: ["Chlorophyll (correct)", "Carotenoids"],
    choices_ur: ["کلوروفل ✓", "کیروٹینوئڈز"],
    answer_en: "Chlorophyll",
    answer_ur: "کلوروفل",
    concept: "Light capture",
    source_excerpt: "Chlorophyll in leaves traps sunlight energy.",
  };

  it("strips a leaked answer from Urdu and English questions", () => {
    expect(stripLeakedAnswer(question.prompt_ur, question)).toBe(
      "کون سا رنگدانہ سورج کی روشنی کی توانائی کو پکڑتا ہے؟",
    );
    expect(
      stripLeakedAnswer("Which pigment captures sunlight energy? Chlorophyll", question),
    ).toBe("Which pigment captures sunlight energy?");
  });

  it("removes leaked answers and correctness markers during polishing", () => {
    const pack: LessonPack = {
      title_en: "Photosynthesis",
      title_ur: "ضیائی تالیف",
      source_text: notes,
      cards: [],
      questions: [question],
    };
    const cleaned = polishLessonPack(pack, notes).questions[0];
    expect(cleaned.prompt_ur).toBe("کون سا رنگدانہ سورج کی روشنی (Sunlight) کی توانائی کو پکڑتا ہے؟");
    expect(cleaned.choices_en[0]).toBe("Chlorophyll");
    expect(cleaned.choices_ur[0]).toContain("کلوروفل");
    expect(cleaned.answer_ur).toContain("کلوروفل");
  });

  it("keeps a clean question and a legitimate second sentence", () => {
    const clean = "کون سا رنگدانہ سورج کی روشنی جذب کرتا ہے؟";
    expect(stripLeakedAnswer(clean, { ...question, prompt_ur: clean })).toBe(clean);
    const followUp = {
      ...question,
      prompt_en: "What is chlorophyll? Explain its role.",
      prompt_ur: "کلوروفل کیا ہے؟ اس کا کردار بیان کریں۔",
    };
    expect(sanitizeQuizQuestion(followUp).prompt_ur).toBe(followUp.prompt_ur);
  });
});

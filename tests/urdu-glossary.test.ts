import { describe, expect, it } from "vitest";
import {
  annotateKeyTerms,
  buildLessonPrompt,
  buildReviewPrompt,
  cacheKeyMaterial,
  glossaryForNotes,
  polishLessonPack,
  replaceKnownMistranslations,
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
    expect(cacheKeyMaterial(notes)).toContain("urdu-glossary-v1:");
  });
});

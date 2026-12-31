import type { LessonPack } from "./types";

export const DEMO_JOIN_CODE = "LIGHT1";

export const DEMO_SOURCE = `Photosynthesis
Plants make their own food using sunlight.
Leaves contain chlorophyll, the green pigment that catches light.
The plant takes in carbon dioxide from the air and water from the soil.
In the leaf, light energy turns carbon dioxide and water into glucose.
Oxygen is released as a waste gas.
Glucose stores energy the plant uses to grow.
Without sunlight, photosynthesis slows down or stops.`;

export const DEMO_PACK: LessonPack = {
  title_en: "Photosynthesis in 5 minutes",
  title_ur: "پانچ منٹ میں ضیائی تالیف",
  source_text: DEMO_SOURCE,
  cards: [
    {
      position: 1,
      title_en: "Plants make food",
      title_ur: "پودے خوراک بناتے ہیں",
      body_en: "Plants make their own food using sunlight. This process is called photosynthesis.",
      body_ur: "پودے سورج کی روشنی سے اپنی خوراک خود بناتے ہیں۔ اس عمل کو ضیائی تالیف کہتے ہیں۔",
      source_excerpt: "Plants make their own food using sunlight.",
      concept: "photosynthesis",
    },
    {
      position: 2,
      title_en: "Chlorophyll catches light",
      title_ur: "کلوروفل روشنی پکڑتا ہے",
      body_en: "Leaves contain chlorophyll, the green pigment that catches sunlight.",
      body_ur: "پتوں میں کلوروفل ہوتا ہے، جو سبز رنگ کا مادہ ہے اور سورج کی روشنی پکڑتا ہے۔",
      source_excerpt: "Leaves contain chlorophyll, the green pigment that catches light.",
      concept: "chlorophyll",
    },
    {
      position: 3,
      title_en: "Inputs: carbon dioxide and water",
      title_ur: "خام مال: کاربن ڈائی آکسائیڈ اور پانی",
      body_en: "The plant takes carbon dioxide from the air and water from the soil.",
      body_ur: "پودا ہوا سے کاربن ڈائی آکسائیڈ اور مٹی سے پانی لیتا ہے۔",
      source_excerpt: "The plant takes in carbon dioxide from the air and water from the soil.",
      concept: "raw materials",
    },
    {
      position: 4,
      title_en: "Glucose stores energy",
      title_ur: "گلوکوز توانائی جمع رکھتا ہے",
      body_en: "Light energy turns carbon dioxide and water into glucose, which stores energy for growth.",
      body_ur: "روشنی کی توانائی کاربن ڈائی آکسائیڈ اور پانی کو گلوکوز میں بدل دیتی ہے، جو نشوونما کے لیے توانائی جمع رکھتا ہے۔",
      source_excerpt: "light energy turns carbon dioxide and water into glucose. Glucose stores energy the plant uses to grow.",
      concept: "glucose",
    },
    {
      position: 5,
      title_en: "Oxygen is released",
      title_ur: "آکسیجن خارج ہوتی ہے",
      body_en: "Oxygen is released as a waste gas. Without sunlight, photosynthesis slows down or stops.",
      body_ur: "آکسیجن فاضل گیس کے طور پر خارج ہوتی ہے۔ سورج کی روشنی کے بغیر ضیائی تالیف سست ہو جاتی ہے یا رک جاتی ہے۔",
      source_excerpt: "Oxygen is released as a waste gas. Without sunlight, photosynthesis slows down or stops.",
      concept: "oxygen and light",
    },
  ],
  questions: [
    {
      position: 1,
      kind: "mcq",
      prompt_en: "What do plants use to make their own food?",
      prompt_ur: "پودے اپنی خوراک بنانے کے لیے کیا استعمال کرتے ہیں؟",
      choices_en: ["Sunlight", "Moonlight", "Soil only", "Wind"],
      choices_ur: ["سورج کی روشنی", "چاند کی روشنی", "صرف مٹی", "ہوا"],
      answer_en: "Sunlight",
      answer_ur: "سورج کی روشنی",
      concept: "photosynthesis",
      source_excerpt: "Plants make their own food using sunlight.",
    },
    {
      position: 2,
      kind: "mcq",
      prompt_en: "Which pigment in leaves catches light?",
      prompt_ur: "پتوں میں کون سا مادہ روشنی پکڑتا ہے؟",
      choices_en: ["Chlorophyll", "Glucose", "Oxygen", "Water"],
      choices_ur: ["کلوروفل", "گلوکوز", "آکسیجن", "پانی"],
      answer_en: "Chlorophyll",
      answer_ur: "کلوروفل",
      concept: "chlorophyll",
      source_excerpt: "Leaves contain chlorophyll, the green pigment that catches light.",
    },
    {
      position: 3,
      kind: "short",
      prompt_en: "Name the gas plants take in from the air.",
      prompt_ur: "وہ گیس لکھیں جو پودے ہوا سے لیتے ہیں۔",
      choices_en: [],
      choices_ur: [],
      answer_en: "carbon dioxide",
      answer_ur: "کاربن ڈائی آکسائیڈ",
      concept: "raw materials",
      source_excerpt: "The plant takes in carbon dioxide from the air and water from the soil.",
    },
    {
      position: 4,
      kind: "mcq",
      prompt_en: "What food does the leaf make?",
      prompt_ur: "پتہ کون سی خوراک بناتا ہے؟",
      choices_en: ["Glucose", "Salt", "Protein powder", "Sand"],
      choices_ur: ["گلوکوز", "نمک", "پروٹین پاؤڈر", "ریت"],
      answer_en: "Glucose",
      answer_ur: "گلوکوز",
      concept: "glucose",
      source_excerpt: "light energy turns carbon dioxide and water into glucose.",
    },
    {
      position: 5,
      kind: "short",
      prompt_en: "Which gas is released as waste?",
      prompt_ur: "کون سی گیس فاضل کے طور پر خارج ہوتی ہے؟",
      choices_en: [],
      choices_ur: [],
      answer_en: "oxygen",
      answer_ur: "آکسیجن",
      concept: "oxygen and light",
      source_excerpt: "Oxygen is released as a waste gas.",
    },
    {
      position: 6,
      kind: "mcq",
      prompt_en: "What happens to photosynthesis without sunlight?",
      prompt_ur: "سورج کی روشنی کے بغیر ضیائی تالیف کا کیا ہوتا ہے؟",
      choices_en: ["It slows or stops", "It speeds up", "It makes salt", "Nothing changes"],
      choices_ur: ["سست یا بند ہو جاتی ہے", "تیز ہو جاتی ہے", "نمک بناتی ہے", "کچھ نہیں بدلتا"],
      answer_en: "It slows or stops",
      answer_ur: "سست یا بند ہو جاتی ہے",
      concept: "oxygen and light",
      source_excerpt: "Without sunlight, photosynthesis slows down or stops.",
    },
  ],
};

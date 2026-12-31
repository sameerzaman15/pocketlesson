import { describe, expect, it } from "vitest";
import { DEMO_SEEDED_TITLE, staleDemoLessonIds } from "../src/lib/demo-hygiene";

describe("demo hygiene", () => {
  it("keeps only the curated seeded lesson for a fresh demo visitor", () => {
    const stale = staleDemoLessonIds([
      { id: "seed", title_en: DEMO_SEEDED_TITLE },
      { id: "old", title_en: "Photosynthesis" },
      { id: "generated", title_en: "Water cycle notes" },
    ]);
    expect(stale).toEqual(["old", "generated"]);
  });
});

import { DEMO_PACK } from "./demo-pack";

export const DEMO_SEEDED_TITLE = DEMO_PACK.title_en;
export const DEMO_SEED_ATTEMPT_ID = "demo-seed-attempt";

export function staleDemoLessonIds(
  lessons: { id: string; title_en: string }[],
  seededTitle = DEMO_SEEDED_TITLE,
) {
  return lessons.filter((lesson) => lesson.title_en !== seededTitle).map((lesson) => lesson.id);
}

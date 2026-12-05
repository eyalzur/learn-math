// Re-freezes tests/e2e/fixtures/all-grades-written-levels.txt — run only when a change to a
// written question of docs/features/all-grades-topics is deliberate.
import { writeFileSync } from "node:fs";
import { grades } from "../../src/data/curriculum";
const lines = grades
  .flatMap((g) => g.topicSets)
  .filter((t) => /^g\d-/.test(t.id))
  .flatMap((t) => t.levels.flatMap((l) => l.questions.map((q) => `${q.id} | ${q.prompt} | ${q.answerFraction ? q.answerFraction.join("/") : q.answer}`)));
writeFileSync(new URL("../../tests/e2e/fixtures/all-grades-written-levels.txt", import.meta.url), lines.join("\n") + "\n");
console.log(lines.length, "questions");

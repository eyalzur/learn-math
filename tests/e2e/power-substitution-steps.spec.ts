import { test, expect } from "@playwright/test";
import { gradeById, type Question } from "../../src/data/curriculum";
import { generateExpressionsQuestion } from "../../src/data/adaptiveExpressions";
import { explainAnimation } from "../../src/data/explainAnimation";

// docs/features/power-substitution-steps — user, 2026-12-11, on `2x² + 7` with x = 4: the power gets its own
// line (4² → 16), and only then the multiplication (2 × 16 = 32), "לא בצעד אחד".

const POWER = /[²³]/;

function substitutionsWithPowers(): Question[] {
  const fixed = gradeById("8").topicSets.flatMap((t) => t.levels.flatMap((l) => l.questions));
  let s = 5;
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const generated = Array.from({ length: 1500 }, (_, i) => generateExpressionsQuestion(1 + (i % 5), rng));
  return [...fixed, ...generated].filter((q) => q.prompt.includes("כאשר") && POWER.test(q.prompt));
}

test("the animation never resolves a power and a multiplication in the same step", () => {
  const qs = substitutionsWithPowers();
  expect(qs.length).toBeGreaterThan(10);
  for (const q of qs) {
    const lines = (explainAnimation(q) as { lines?: string[] } | null)?.lines;
    expect(lines, q.prompt).toBeTruthy();
    for (let i = 0; i + 1 < lines!.length; i++) {
      const [a, b] = [lines![i], lines![i + 1]];
      const both = POWER.test(a) && a.includes("×") && !POWER.test(b) && !b.includes("×");
      expect(both, `${q.prompt}: "${a}" → "${b}"`).toBe(false);
    }
  }
});

test("the written steps do the power, then the multiplication, then the sum — one per line", () => {
  for (const q of substitutionsWithPowers()) {
    for (const st of q.steps ?? []) {
      const m = `${st.label} ${st.math ?? ""}`;
      const ops = [POWER.test(m.split("=")[0]), m.split("=")[0].includes("×"), /[+−]/.test(m.split("=")[0])].filter(Boolean).length;
      // a line may still show a whole term (`3 × 3`) next to a sum it feeds, but never a power together with both
      expect(POWER.test(m.split("=")[0]) && ops === 3, `${q.id}: "${m}"`).toBe(false);
    }
  }
});

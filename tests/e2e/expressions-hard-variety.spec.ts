import { test, expect } from "@playwright/test";
import { generateExpressionsQuestion } from "../../src/data/adaptiveExpressions";
import { explainAnimation } from "../../src/data/explainAnimation";

// docs/features/expressions-hard-variety — user, 2026-12-11: "כשדברים הופכים להיות קשים, צריכים להיות קצת
// מסוגים שונים, לא לחזור תמיד על אותו דבר" — e.g. `2x` inside the brackets, and fractions.

function hardest(n: number) {
  let s = 17;
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => generateExpressionsQuestion(5, rng));
}
const shape = (prompt: string) => prompt.replace(/\d+/g, "#");

test("1: the hardest level asks at least five different kinds of question", () => {
  const qs = hardest(400);
  const kinds = {
    coefficientInside: qs.some((q) => /#\(#[xy] \+ #\)/.test(shape(q.prompt))),
    subtractionAfter: qs.some((q) => /\) − #?[xy]/.test(shape(q.prompt))),
    twoBrackets: qs.some((q) => /\(.*\).*\(.*\)/.test(q.prompt)),
    half: qs.some((q) => q.prompt.includes("½(")),
    freeNumber: qs.some((q) => q.prompt.includes("מה המספר החופשי")),
    classic: qs.some((q) => /#\([xy] \+ #\) \+ #?[xy]`/.test(shape(q.prompt))),
  };
  expect(kinds).toEqual({ coefficientInside: true, subtractionAfter: true, twoBrackets: true, half: true, freeNumber: true, classic: true });
  expect(new Set(qs.map((q) => shape(q.prompt))).size).toBeGreaterThanOrEqual(6);
});

test("2: every answer is a positive whole number, and every question has a solution animation", () => {
  for (const q of hardest(1000)) {
    expect(Number.isInteger(q.answer) && (q.answer as number) > 0, q.prompt).toBe(true);
    expect(explainAnimation(q), q.prompt).not.toBeNull();
  }
});

test("3: the lower levels are unchanged in kind", () => {
  let s = 3;
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) {
    expect(generateExpressionsQuestion(1, rng).prompt).toMatch(/^כמה זה/);
    expect(generateExpressionsQuestion(2, rng).prompt).toMatch(/^כנסו איברים/);
    expect(generateExpressionsQuestion(3, rng).prompt).toMatch(/^פתחו סוגריים/);
  }
});

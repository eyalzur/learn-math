import { test, expect } from "@playwright/test";
import { grades, type Question } from "../../src/data/curriculum";
import { generateEquationsQuestion } from "../../src/data/adaptiveEquations";
import { generateLinearFunctionQuestion } from "../../src/data/adaptiveLinearFunction";
import { equations7 } from "../../src/data/more/grade7";
import { generatorOf } from "../../src/data/more/kit";
import { explainQuestion } from "../../src/data/explain";
import { explainAnimation } from "../../src/data/explainAnimation";

// docs/features/equations-both-sides — user, 2026-12-11: "אנחנו לא מעבירים את ה-14 צד. אנחנו מורידים 14 בשני
// הצדדים, וזה נראה כמו שמעבירים צד. אז ככה צריך להגיד."
const WRONG = /מעבירים|משנים סימן|לצד השני/;

function everything(): Question[] {
  let s = 7;
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const written = grades.flatMap((g) => g.topicSets.flatMap((t) => t.levels.flatMap((l) => l.questions)));
  const g7 = generatorOf(equations7);
  const generated = Array.from({ length: 600 }, (_, i) => [generateEquationsQuestion(1 + (i % 5), rng), generateLinearFunctionQuestion(1 + (i % 5), rng), g7(1 + (i % 3), rng)]).flat();
  return [...written, ...generated].filter((q) => q.prompt.includes("=") || /משוו|פונקציה|ישר/.test(q.topic ?? ""));
}

test("no equation says a number moves to the other side — only that both sides change", () => {
  const qs = everything();
  expect(qs.length).toBeGreaterThan(50);
  for (const q of qs) {
    const e = explainQuestion(q);
    const a = explainAnimation(q) as { notes?: string[]; title?: string } | null;
    const text = [...q.hints, ...(e?.steps ?? []).map((st) => `${st.label} ${st.math ?? ""}`), ...(a?.notes ?? []), a?.title ?? ""].join(" | ");
    expect(text, `${q.id ?? q.prompt}`).not.toMatch(WRONG);
  }
});

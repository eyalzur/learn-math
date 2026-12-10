import { test, expect, type Page } from "@playwright/test";
import { answerQuestion } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";
import { generateExpressionsQuestion } from "../../src/data/adaptiveExpressions";
import { explainQuestion } from "../../src/data/explain";
import { grades } from "../../src/data/curriculum";

// docs/features/g8-collect-terms-no-analogy — user, 2026-12-10:
// "בשאלות של הכינוס איברים אני לא צריך את הדוגמה, זה כבר כיתה ח', אז בלי דוגמה."

const isCollect = (prompt: string) => prompt.startsWith("כנסו איברים");

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}

test("1: every grade-8 'כנסו איברים' question, fixed or generated, has no analogy", () => {
  const grade8 = grades.find((g) => g.id === "8")!;
  const fixed = grade8.topicSets.flatMap((t) => t.levels.flatMap((l) => l.questions)).filter((q) => isCollect(q.prompt));
  expect(fixed.length, "no fixed collect-like-terms questions found").toBeGreaterThan(0);

  const rng = seeded(7);
  const generated = Array.from({ length: 300 }, (_, i) => generateExpressionsQuestion(1 + (i % 5), rng)).filter((q) =>
    isCollect(q.prompt),
  );
  expect(generated.length, "the generator produced no collect-like-terms questions").toBeGreaterThan(0);

  for (const q of [...fixed, ...generated]) {
    expect(explainQuestion(q)?.analogy, `${q.id} (${q.prompt}) still has an analogy`).toBeFalsy();
    // Nor a story slipped into the steps instead ("3 שקיות ועוד 5 שקיות" was one).
    const steps = explainQuestion(q)!.steps.map((st) => `${st.label} ${st.math ?? ""}`).join(" | ");
    expect(steps, `${q.id}'s steps tell a story`).not.toMatch(/שקיות|חבילות|קופסאות|ארגזים|הזמנות|תפוחים/);
  }
});

test("2: they keep their steps and both hints", () => {
  const rng = seeded(11);
  const qs = Array.from({ length: 300 }, (_, i) => generateExpressionsQuestion(1 + (i % 5), rng)).filter((q) =>
    isCollect(q.prompt),
  );
  for (const q of qs) {
    expect(explainQuestion(q)!.steps.length).toBeGreaterThan(0);
    expect(q.hints).toHaveLength(2);
  }
});

test("3: the other generated grade-8 expression questions still carry an analogy", () => {
  const rng = seeded(13);
  const others = Array.from({ length: 300 }, (_, i) => generateExpressionsQuestion(1 + (i % 5), rng)).filter(
    (q) => !isCollect(q.prompt),
  );
  expect(others.length).toBeGreaterThan(0);
  for (const q of others) expect(explainQuestion(q)!.analogy?.trim(), q.prompt).toBeTruthy();
});

async function enterExpressions(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card-8").click();
  await page.locator(".topic-card", { hasText: "ביטויים אלגבריים" }).first().click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
}

test("4: after a wrong answer, the panel shows the steps and no 💡 line", async ({ page }) => {
  // The adaptive topic opens with substitution only, and climbs to collecting like terms
  // after correct answers — so answer substitutions right until one arrives.
  test.setTimeout(120_000);
  await enterExpressions(page);
  for (let i = 0; i < 40; i++) {
    const prompt = (await page.locator(".problem-text").innerText()).trim();
    if (isCollect(prompt)) {
      await answerQuestion(page, 999);
      await expect(page.locator(".explanation-step").first()).toBeVisible();
      await expect(page.locator(".explanation-analogy")).toHaveCount(0);
      return;
    }
    const sub = prompt.match(/^כמה זה (\d+)[a-z] \+ (\d+) כאשר [a-z] שווה (\d+)\?$/);
    await answerQuestion(page, sub ? Number(sub[1]) * Number(sub[3]) + Number(sub[2]) : 999);
    if (!sub) await expect(page.locator(".explanation-analogy"), prompt).toBeVisible();
    const next = page.getByRole("button", { name: /^(הבא|סיום)$/ });
    if (await next.isVisible()) await next.click();
    await expect(page.locator(".problem-text")).not.toHaveText(prompt);
  }
  throw new Error("never saw a 'כנסו איברים' question in 40 tries");
});

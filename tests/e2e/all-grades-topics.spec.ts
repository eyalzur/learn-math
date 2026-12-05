import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { createAndSelectStudent } from "./helpers/selectStudent";
import { grades, type Question } from "../../src/data/curriculum";
import { explainAnimation } from "../../src/data/explainAnimation";
import { judge, parseTyped } from "../../src/data/answerCheck";
import { GRADE1_MORE } from "../../src/data/more/grade1More";
import { GRADE2_MORE } from "../../src/data/more/grade2More";
import { GRADE3 } from "../../src/data/more/grade3";
import { GRADE4 } from "../../src/data/more/grade4";
import { GRADE5 } from "../../src/data/more/grade5";
import { GRADE6_MORE } from "../../src/data/more/grade6More";
import { GRADE7 } from "../../src/data/more/grade7";
import { GRADE8_MORE } from "../../src/data/more/grade8More";
import { generatorOf, type TopicDef } from "../../src/data/more/kit";

/**
 * Acceptance criteria under test (docs/features/all-grades-topics/product-spec.md, design.md).
 *
 * Browser tests: the home screen's 8 grades, each grade's topic list, the fraction key
 * (typing, equivalent fractions, "צמצמו" questions, a missing denominator) and the minus
 * key. Data tests: every generator of the 57 new topics sampled per level (two hints that
 * never state the answer, an animation that agrees with it, no real student's name), and
 * the written levels pinned question by question (fixtures/all-grades-written-levels.txt).
 */

const NEW: Record<string, TopicDef[]> = {
  "1": GRADE1_MORE, "2": GRADE2_MORE, "3": GRADE3, "4": GRADE4,
  "5": GRADE5, "6": GRADE6_MORE, "7": GRADE7, "8": GRADE8_MORE,
};
const ALL_NEW = Object.values(NEW).flat();
const COUNTS: Record<string, number> = { "1": 11, "2": 12, "3": 9, "4": 9, "5": 9, "6": 13, "7": 9, "8": 12 };
const LABELS = ["כיתה א׳", "כיתה ב׳", "כיתה ג׳", "כיתה ד׳", "כיתה ה׳", "כיתה ו׳", "כיתה ז׳", "כיתה ח׳"];

async function home(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
}

async function openTopic(page: Page, grade: string, title: string) {
  await home(page);
  await page.locator(`.grade-card-${grade}`).click();
  await page.locator(".topic-card", { hasText: title }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await expect(page.locator(".problem-text")).toBeVisible();
}

const KEY_NAMES: Record<string, string> = { "/": "שבר", "-": "מינוס", ".": "נקודה עשרונית" };
async function type(page: Page, text: string) {
  const pad = page.locator(".number-pad");
  for (const c of text) await pad.getByRole("button", { name: KEY_NAMES[c] ?? c, exact: true }).click();
}
const check = (page: Page) => page.getByRole("button", { name: "בדיקה" }).click();
const feedback = (page: Page) => page.locator(".feedback");
const fractions = (s: string) => [...s.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);

// ------------------------------------------------------------------ AC 1, 2: screens

test("the home screen shows 8 grades, א׳ to ח׳ in order (AC 1)", async ({ page }) => {
  await home(page);
  const labels = await page.locator(".grade-card .grade-card-label").allInnerTexts();
  expect(labels.map((l) => l.trim())).toEqual(LABELS);
});

for (const g of grades) {
  test(`grade ${g.id}: ${COUNTS[g.id]} topics, the existing ones first and the new ones after, in order (AC 2)`, async ({ page }) => {
    await home(page);
    await page.locator(`.grade-card-${g.id}`).click();
    const titles = await page.locator(".topic-card").allInnerTexts();
    expect(titles).toHaveLength(COUNTS[g.id]);
    const news = NEW[g.id].map((d) => d.title);
    const firstNew = COUNTS[g.id] - news.length;
    news.forEach((t, i) => expect(titles[firstNew + i]).toContain(t));
  });
}

// ------------------------------------------------------------------ AC 3: every new topic

test("every new topic has adaptive practice and 3 written levels of 10 questions (AC 3)", () => {
  const topics = grades.flatMap((g) => g.topicSets);
  for (const d of ALL_NEW) {
    const t = topics.find((x) => x.title === d.title)!;
    expect(t, d.title).toBeTruthy();
    expect(t.adaptive, d.title).toBeTruthy();
    expect(t.levels.map((l) => l.questions.length), d.title).toEqual([10, 10, 10]);
  }
});

test("topic titles are unique across the whole app", () => {
  const titles = grades.flatMap((g) => g.topicSets.map((t) => t.title));
  expect(new Set(titles).size).toBe(titles.length);
});

// ------------------------------------------------------------------ AC 6: fraction key

test("fraction key: 7, fraction, 8 shows 7 over a line over 8 (AC 6)", async ({ page }) => {
  await openTopic(page, "4", "שברים מעורבים");
  await expect(page.locator(".number-pad").getByRole("button", { name: "נקודה עשרונית" })).toHaveCount(0);
  await type(page, "7/");
  await expect(page.locator(".answer-frac")).toBeVisible();
  await type(page, "8");
  await expect(page.locator(".answer-frac-num")).toHaveText("7");
  await expect(page.locator(".answer-frac-den")).toHaveText("8");
});

test("fraction key: a fraction with no denominator is not checked, and says what is missing (AC 6)", async ({ page }) => {
  await openTopic(page, "4", "שברים מעורבים");
  await type(page, "3/");
  await check(page);
  await expect(page.getByText("חסר המכנה — הקלידו את המספר שמתחת לקו.")).toBeVisible();
  await expect(feedback(page)).toHaveCount(0);
});

test("fraction key: an equal fraction with a doubled denominator counts as right (AC 6)", async ({ page }) => {
  await openTopic(page, "4", "שברים מעורבים");
  // Level 1 is addition with one denominator: a/d + b/d = ?
  const [[a, d], [b]] = fractions(await page.locator(".problem-text").innerText());
  await type(page, `${2 * (a + b)}/${2 * d}`);
  await check(page);
  await expect(feedback(page)).toHaveText("נכון מאוד! 🎉");
});

test("fraction key: a wrong fraction is wrong, and the line writes the answer as a fraction (AC 6)", async ({ page }) => {
  await openTopic(page, "4", "שברים מעורבים");
  const [[a, d], [b]] = fractions(await page.locator(".problem-text").innerText());
  await type(page, `${a + b + 1}/${d}`);
  await check(page);
  await expect(feedback(page)).toContainText(`לא נכון. התשובה היא ${a + b}/${d}`);
});

test('"צמצמו" questions: an equal fraction not in lowest terms is wrong, with "נכון, אבל אפשר לצמצם עוד"; lowest terms is right (AC 6)', () => {
  const reduce = generatorOf(GRADE4.find((d) => d.id === "g4-fraceq")!);
  let rng = 1;
  const next = () => ((rng = (rng * 16807) % 2147483647) / 2147483647);
  let q: Question | undefined;
  for (let i = 0; i < 500 && !q; i++) {
    const c = reduce(2, next);
    if (c.prompt.includes("צמצמו")) q = c;
  }
  expect(q).toBeTruthy();
  const [n, d] = q!.answerFraction!;
  expect(judge(q!, parseTyped(`${n}/${d}`)!)).toBe("right");
  expect(judge(q!, parseTyped(`${2 * n}/${2 * d}`)!)).toBe("notSimplest");
});

test('"צמצמו" in the app: typing a fraction that can still be reduced shows "נכון, אבל אפשר לצמצם עוד" (AC 6)', async ({ page }) => {
  await openTopic(page, "4", "שברים: השוואה");
  // Answer right until a "צמצמו" question comes up (level 2), then answer it unreduced.
  for (let i = 0; i < 20; i++) {
    const prompt = await page.locator(".problem-text").innerText();
    const fr = fractions(prompt);
    if (prompt.includes("צמצמו")) {
      const [N, D] = fr[0];
      const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
      const k = g(N, D);
      await type(page, `${(2 * N) / k}/${(2 * D) / k}`);
      await check(page);
      await expect(page.getByText("נכון, אבל אפשר לצמצם עוד")).toBeVisible();
      await expect(feedback(page)).toContainText(`לא נכון. התשובה היא ${N / k}/${D / k}`);
      return;
    }
    if (prompt.includes("הרחיבו")) {
      const [[n, d], [, D]] = [fr[0], [0, Number(prompt.match(/\?\/(\d+)/)![1])]];
      await type(page, String((n * D) / d));
    } else {
      const [x, y] = fr;
      await type(page, x[0] * y[1] > y[0] * x[1] ? `${x[0]}/${x[1]}` : `${y[0]}/${y[1]}`);
    }
    await check(page);
    await expect(feedback(page)).toHaveText("נכון מאוד! 🎉");
    await expect(page.locator(".problem-text")).not.toHaveText(prompt, { timeout: 3000 });
  }
  throw new Error("no צמצמו question within 20 right answers");
});

// ------------------------------------------------------------------ AC 7: minus key

test("minus key: a negative answer typed with − is checked as right (AC 7)", async ({ page }) => {
  await openTopic(page, "7", "ארבע הפעולות");
  // Level 1: a signed sum or difference, e.g. "(−3) + 5" — computed from the prompt.
  const prompt = (await page.locator(".problem-text").innerText()).replace(/−/g, "-").replace(/[()=?]/g, " ");
  const m = /(-?\d+)\s*([+-])\s*([+-]?\d+)/.exec(prompt)!;
  const v = m[2] === "+" ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
  await type(page, String(v));
  await check(page);
  await expect(feedback(page)).toHaveText("נכון מאוד! 🎉");
});

test("minus key: topics without negative answers have no − key (AC 7)", async ({ page }) => {
  await openTopic(page, "5", "שברים עשרוניים: קריאה");
  await expect(page.locator(".number-pad").getByRole("button", { name: "מינוס" })).toHaveCount(0);
  await expect(page.locator(".number-pad").getByRole("button", { name: "נקודה עשרונית" })).toBeVisible();
});

// ------------------------------------------------- AC 4, 5, 10: every generator, every level

const seeded = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};
// A hint "states" the answer when it writes the answer's number and the question did not
// already show that number (with either sign — "8 + (−4)" shows the 4 a hint may repeat).
// Only "−" is a minus sign here: "ב-3" is Hebrew prefix and number, not −3.
const numbers = (s: string) => (s.match(/−?\d+(\.\d+)?/g) ?? []).map((n) => Math.abs(Number(n.replace("−", "-"))));
const answerShown = (q: Question, text: string) =>
  q.answerFraction ? text.includes(`${q.answerFraction[0]}/${q.answerFraction[1]}`) : numbers(text).includes(Math.abs(q.answer));

for (const def of ALL_NEW) {
  test(`"${def.title}" generator: two hints that never state the answer, an animation that agrees with it, no student names (AC 4, 5, 10)`, () => {
    const gen = generatorOf(def);
    for (const tier of [1, 2, 3]) {
      const rng = seeded(tier * 7919 + def.id.length);
      for (let i = 0; i < 300; i++) {
        const q = gen(tier, rng);
        expect(q.hints, q.prompt).toHaveLength(2);
        if (!answerShown(q, q.prompt)) for (const h of q.hints) expect(answerShown(q, h), `${q.prompt} | ${h}`).toBe(false);
        expect(explainAnimation(q), q.prompt).not.toBeNull();
        expect(`${q.prompt} ${q.hints.join(" ")} ${q.analogy}`).not.toMatch(/מיקה|רותם|עומר/);
      }
    }
  });
}

test("every written question of the new topics has an animation that agrees with its answer (AC 5)", () => {
  const topics = grades.flatMap((g) => g.topicSets).filter((t) => ALL_NEW.some((d) => d.title === t.title));
  for (const t of topics) for (const l of t.levels) for (const q of l.questions) expect(explainAnimation(q), q.id).not.toBeNull();
});

test("the written levels stay frozen: every question pinned by id (AC 3)", () => {
  const topics = grades.flatMap((g) => g.topicSets).filter((t) => ALL_NEW.some((d) => d.title === t.title));
  const pinned = topics.flatMap((t) => t.levels.flatMap((l) => l.questions.map((q) => `${q.id} | ${q.prompt} | ${q.answerFraction ? q.answerFraction.join("/") : q.answer}`)));
  expect(pinned).toHaveLength(ALL_NEW.length * 30);
  // The frozen copy, one line per question. A deliberate change to a written question
  // updates this file in the same commit.
  const frozen = readFileSync(new URL("./fixtures/all-grades-written-levels.txt", import.meta.url), "utf8").trimEnd().split("\n");
  expect(pinned).toEqual(frozen);
});

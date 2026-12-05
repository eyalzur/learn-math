import { test, expect, type Page } from "@playwright/test";
import { answerQuestion } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";
import type { Question } from "../../src/data/curriculum";
import { explainAnimation } from "../../src/data/explainAnimation";
import { generateMeasureQuestion } from "../../src/data/adaptiveMeasure";
import { generateHalvesQuestion } from "../../src/data/adaptiveHalves";
import { generateWord100Question } from "../../src/data/adaptiveWord100";
import { generateParityQuestion } from "../../src/data/adaptiveParity";

/**
 * Acceptance criteria under test (docs/features/grade2-new-topics/product-spec.md, design.md).
 *
 * Four new adaptive grade-2 topics. The browser tests open each topic and check the
 * explanation animation ends on the answer; the generator tests sample thousands of
 * questions per level for the ranges the user decided ("רמות עד 20 ועד 100 בכל נושא").
 */

const NEW_TOPICS = ["מדידות וכסף", "חצי ורבע", "בעיות מילוליות עד 100", "זוגי, אי-זוגי וסדרות"];
const ALL_GRADE_2 = ["חיבור עד 100", "חיסור עד 100", "כפל וחילוק", "צורות וגופים", "שעון וזמן", ...NEW_TOPICS];

const block = (page: Page) => page.locator(".na-block");
const playButton = (page: Page) => block(page).locator("button.na-play");
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

async function openGrade2(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card-2").click();
}

async function openTopic(page: Page, topic: string) {
  await openGrade2(page);
  await page.locator(".topic-card", { hasText: topic }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await expect(page.locator(".problem-text")).toBeVisible();
}

// ------------------------------------------------------------------ AC 1: the grade screen

test("grade 2 shows the 5 existing topics, then the 4 new ones in order", async ({ page }) => {
  await openGrade2(page);
  const titles = await page.locator(".topic-card").allInnerTexts();
  expect(titles).toHaveLength(12); // 9, + 3 after them from docs/features/all-grades-topics
  ALL_GRADE_2.forEach((t, i) => expect(titles[i]).toContain(t));
});

// ------------------------------------------- AC 2, 3, 5: practice, level 1 ≤ 20, animation

for (const topic of NEW_TOPICS) {
  test(`"${topic}": practice starts at level 1 with numbers up to 20, and the animation ends on the answer`, async ({ page }) => {
    await openTopic(page, topic);
    const prompt = await page.locator(".problem-text").innerText();
    for (const n of numbers(prompt)) expect(n, prompt).toBeLessThanOrEqual(20);

    await answerQuestion(page, "999999");
    await expect(block(page)).toBeVisible();
    const answer = Number((await page.locator(".feedback").innerText()).match(/\d+/)![0]);
    expect(answer).toBeLessThanOrEqual(20);

    await expect(playButton(page)).toHaveText("הראו לי");
    await playButton(page).click();
    await expect(playButton(page)).toHaveText("שוב", { timeout: 30_000 });
    // The last caption (its words or its math) states the answer.
    const caption = await block(page).locator(".na-caption").innerText();
    expect(numbers(caption), caption).toContain(answer);
  });
}

// -------------------------------------------------------------- AC 6: sequences read LTR

test("a sequence in the question is isolated left to right inside the Hebrew sentence", async ({ page }) => {
  await openTopic(page, "זוגי, אי-זוגי וסדרות");
  // Level 1 asks about even/odd; the sequence wording is checked on the generator below.
  const q = generateParityQuestion(2, seeded(7));
  expect(q.prompt).toMatch(/⁦[\d, _]+⁩/);
});

// ------------------------------------------------------------- generators, sampled

type Gen = (d: number, rng?: () => number) => Question;
const GENS: [string, Gen][] = [
  ["מדידות וכסף", generateMeasureQuestion],
  ["חצי ורבע", generateHalvesQuestion],
  ["בעיות מילוליות עד 100", generateWord100Question],
  ["זוגי, אי-זוגי וסדרות", generateParityQuestion],
];
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}
const sample = (g: Gen, d: number, n = 2000) => {
  const rng = seeded(d * 97 + 1);
  return Array.from({ length: n }, () => g(d, rng));
};
const allNumbers = (q: Question) => [...numbers(q.prompt), q.answer];

for (const [topic, g] of GENS) {
  test(`"${topic}" generator: level 1 up to 20, the top level up to 100 and reaching past 20`, () => {
    for (const q of sample(g, 1)) for (const n of allNumbers(q)) expect(n, q.prompt).toBeLessThanOrEqual(20);
    const top = sample(g, 3).concat(sample(g, 2));
    const max = Math.max(...top.flatMap(allNumbers));
    expect(max).toBeLessThanOrEqual(100);
    expect(max).toBeGreaterThan(20);
  });

  test(`"${topic}" generator: two hints, neither states the answer, and an animation that fits it`, () => {
    for (const d of [1, 2, 3]) {
      for (const q of sample(g, d, 1000)) {
        expect(q.hints).toHaveLength(2);
        // A leak is the answer written in a hint when the question itself doesn't show
        // that number (6 − 3 = 3: the hint "מחסרים 3 מ-6" repeats the question, no leak).
        const given = numbers(q.prompt);
        for (const h of q.hints) {
          if (!given.includes(q.answer)) expect(numbers(h), `${q.prompt} | ${h}`).not.toContain(q.answer);
        }
        expect(explainAnimation(q), q.prompt).not.toBeNull();
      }
    }
  });

  test(`"${topic}" generator: no real student's name in a story (AC 7)`, () => {
    for (const d of [1, 2, 3]) for (const q of sample(g, d, 1000)) expect(q.prompt).not.toMatch(/מיקה|רותם|עומר/);
  });
}

import { test, expect, type Page } from "@playwright/test";
import { answerQuestion, waitForNextQuestionOrEnd } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";

/**
 * Acceptance criteria under test
 * (docs/features/grade2-explain-animations/product-spec.md and design.md).
 *
 * Grade 2 questions get a tap-to-play explanation animation in "איך פותרים?" that replaces
 * the static vertical column. Every grade-2 topic is adaptive, so the numbers are read off
 * the prompt and the drawing is counted against them — the user has caught a picture whose
 * cubes disagreed with its numbers before. Harder tiers (carry, division, elapsed time) are
 * reached by answering correctly, the way grade2-clock.spec.ts climbs its tiers.
 */

const PURPLE = ["#b7a4f5", "#8b6fe8"];
const block = (page: Page) => page.locator(".na-block");
const cubes = (page: Page) => block(page).locator("rect.na-cube");
const playButton = (page: Page) => block(page).locator("button.na-play");
const prompt = (page: Page) => page.locator(".problem-text").innerText();

async function openTopic(page: Page, topic: string) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card-2").click();
  await page.locator(".topic-card", { hasText: topic }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await expect(page.locator(".problem-text")).toBeVisible();
}

async function playToEnd(page: Page) {
  await playButton(page).click();
  await expect(playButton(page)).toHaveText("שוב", { timeout: 30_000 });
}

const fills = (page: Page) => cubes(page).evaluateAll((els) => els.map((el) => el.getAttribute("fill")));
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

/** The correct answer to an arithmetic prompt, from the prompt alone. */
function solve(p: string): number {
  const [a, b] = numbers(p);
  if (p.includes("+")) return a + b;
  if (/[−-]/.test(p)) return a - b;
  if (p.includes("×")) return a * b;
  return a / b;
}

/** Answers correctly until `done(prompt)` holds, so the harder tiers come up. */
async function climbUntil(page: Page, done: (p: string) => boolean) {
  for (let i = 0; i < 20; i++) {
    const p = await prompt(page);
    if (done(p)) return;
    await answerQuestion(page, solve(p));
    const next = page.getByRole("button", { name: /^(הבא|סיום)$/ });
    if (await next.count()) await next.click();
    else await waitForNextQuestionOrEnd(page);
  }
  expect(done(await prompt(page)), "never reached the wanted kind of question").toBe(true);
}

async function failCurrent(page: Page) {
  await answerQuestion(page, "999999");
  await expect(block(page)).toBeVisible();
}

// --------------------------------------------------------------- where and when it shows

test("a wrong answer shows the animation, still, and no vertical column in the panel", async ({ page }) => {
  await openTopic(page, "חיבור עד 100");
  await expect(block(page)).toHaveCount(0);
  await failCurrent(page);
  await expect(playButton(page)).toHaveText("הראו לי");
  await expect(page.locator(".explanation .vertical-figure")).toHaveCount(0);
  const before = await block(page).locator("svg").innerHTML();
  await page.waitForTimeout(1500);
  expect(await block(page).locator("svg").innerHTML()).toBe(before);
});

test("the lesson screen shows the animation too", async ({ page }) => {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card-2").click();
  await page.locator(".topic-card", { hasText: "חיסור עד 100" }).click();
  await expect(block(page)).toBeVisible();
  await expect(page.locator(".vertical-figure")).toHaveCount(0);
});

// --------------------------------------------------------- the mat agrees with the math

test("addition up to 100 ends with exactly a + b cubes, b of them purple — also when carrying", async ({ page }) => {
  await openTopic(page, "חיבור עד 100");
  // The carrying tier: units add up past 10.
  await climbUntil(page, (p) => {
    const [a, b] = numbers(p);
    return (a % 10) + (b % 10) >= 10;
  });
  const [a, b] = numbers(await prompt(page));
  await failCurrent(page);
  await playToEnd(page);
  await expect(cubes(page)).toHaveCount(a + b);
  expect((await fills(page)).filter((f) => PURPLE.includes(f ?? ""))).toHaveLength(b);
  // The answer's digits are written in at the end.
  const digits = await block(page).locator("text.na-col-digit.r").allTextContents();
  expect(Number(digits.join(""))).toBe(a + b);
});

test("subtraction up to 100 leaves a − b solid cubes and b dashed — also when borrowing", async ({ page }) => {
  await openTopic(page, "חיסור עד 100");
  await climbUntil(page, (p) => {
    const [a, b] = numbers(p);
    return a % 10 < b % 10;
  });
  const [a, b] = numbers(await prompt(page));
  await failCurrent(page);
  await playToEnd(page);
  await expect(block(page).locator("rect.na-cube:not(.gone)")).toHaveCount(a - b);
  await expect(block(page).locator("rect.na-cube.gone")).toHaveCount(b);
  // Borrowing crosses out the tens digit.
  await expect(block(page).locator(".na-strike")).toHaveCount(1);
});

test("multiplication a × b ends with a rows of b, the last total a × b", async ({ page }) => {
  await openTopic(page, "כפל וחילוק");
  const p = await prompt(page);
  expect(p).toContain("×");
  const [a, b] = numbers(p);
  await failCurrent(page);
  await playToEnd(page);
  await expect(cubes(page)).toHaveCount(a * b);
  await expect(block(page).locator(".na-total.last")).toHaveText(String(a * b));
});

test("division n ÷ k ends with k groups of the answer and an empty pile", async ({ page }) => {
  await openTopic(page, "כפל וחילוק");
  await climbUntil(page, (p) => p.includes("÷"));
  const [n, k] = numbers(await prompt(page));
  await failCurrent(page);
  await playToEnd(page);
  // Pile: n outlines. Groups: n solid cubes.
  await expect(block(page).locator("rect.na-cube.gone")).toHaveCount(n);
  await expect(block(page).locator("rect.na-cube:not(.gone)")).toHaveCount(n);
  await expect(block(page).locator(".na-total.last")).toHaveText(Array(k).fill(String(n / k)));
});

test("a shape question numbers exactly as many parts as the answer", async ({ page }) => {
  await openTopic(page, "צורות וגופים");
  const answerFrom = async () => {
    await failCurrent(page);
    return Number(await page.locator(".feedback").innerText().then((t) => t.match(/\d+/)?.[0] ?? "NaN"));
  };
  const answer = await answerFrom();
  await playToEnd(page);
  await expect(block(page).locator("text.na-partnum")).toHaveCount(answer);
});

test("elapsed time: one '30' chip per half hour, as many as the answer ÷ 30", async ({ page }) => {
  await openTopic(page, "שעון וזמן");
  // Climb by reading the hour off the clock's label, the way grade2-clock.spec.ts does.
  const WORDS: Record<string, number> = { "אחת עשרה": 11, "שתים עשרה": 12, אחת: 1, שתיים: 2, שלוש: 3, ארבע: 4, חמש: 5, שש: 6, שבע: 7, שמונה: 8, תשע: 9, עשר: 10 };
  for (let i = 0; i < 14 && !(await page.locator(".clock-pair").count()); i++) {
    const label = (await page.locator(".clock-face").getAttribute("aria-label")) ?? "";
    const m = label.match(/(אחת עשרה|שתים עשרה|אחת|שתיים|שלוש|ארבע|חמש|שש|שבע|שמונה|תשע|עשר)$/);
    await answerQuestion(page, WORDS[m![1]]);
    const next = page.getByRole("button", { name: /^(הבא|סיום)$/ });
    if (await next.count()) await next.click();
    else await waitForNextQuestionOrEnd(page);
  }
  await expect(page.locator(".clock-pair")).toHaveCount(1);
  await failCurrent(page);
  const minutes = Number((await page.locator(".feedback").innerText()).match(/\d+/)![0]);
  await playToEnd(page);
  await expect(block(page).locator(".na-chiptext")).toHaveCount(minutes / 30);
  // The question's own clocks are still beside the question.
  await expect(page.locator(".clock-pair")).toHaveCount(1);
});

// ---------------------------------------------------------------- controls and motion

test("'שוב' replays, and reduced motion jumps to the end", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openTopic(page, "כפל וחילוק");
  await failCurrent(page);
  await playButton(page).click();
  await expect(playButton(page)).toHaveText("שוב", { timeout: 500 });
});

test("the drawing is left to right with no letter-spacing on its Hebrew; caption math left to right", async ({ page }) => {
  await openTopic(page, "חיבור עד 100");
  await failCurrent(page);
  await playToEnd(page);
  const svg = block(page).locator("svg");
  expect(await svg.evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
  const tag = block(page).locator(".na-card-tag").first();
  await expect(tag).toHaveText("עשרות");
  expect(await tag.evaluate((el) => parseFloat(getComputedStyle(el).letterSpacing) || 0)).toBe(0);
  // The tens column is on the left of the units column, as the number is written.
  const [tx, ux] = await block(page).locator(".na-card-tag").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x));
  expect(tx).toBeLessThan(ux);
});

// ------------------------------------------------------------------- grade 1 fixes

async function openGrade1Place(page: Page, style: string) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card").first().click();
  await page.locator(".topic-card", { hasText: "עשרות ויחידות" }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await page.locator(".style-card").filter({ hasText: style }).first().click();
}

test("grade 1 'כמה עשרות' asks about numbers past 20, and the animation shows that many rods", async ({ page }) => {
  await openGrade1Place(page, "כמה עשרות");
  const seen: number[] = [];
  for (let i = 0; i < 5; i++) {
    const n = numbers(await prompt(page))[0];
    seen.push(n);
    if (n === 35) break;
    await answerQuestion(page, "999999");
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }
  expect(seen.some((n) => n > 20), `asked about ${seen.join(", ")}`).toBe(true);
  expect(seen).toContain(35);
  await failCurrent(page);
  await playToEnd(page);
  // 35: three rods of ten (each labelled 10) and five loose units.
  await expect(block(page).locator(".na-tenlabel")).toHaveCount(3);
  await expect(cubes(page)).toHaveCount(35);
});

test("grade 1 '8 + 5' steps complete to ten, like its hint and animation", async ({ page }) => {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  await page.locator(".grade-card").first().click();
  await page.locator(".topic-card", { hasText: "חיבור וחיסור עד 20" }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await page.locator(".style-card").filter({ hasText: "חיבור" }).first().click();
  for (let i = 0; i < 20 && !(await prompt(page)).includes("8 + 5"); i++) {
    await answerQuestion(page, "999999");
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }
  await failCurrent(page);
  const panel = page.locator(".explanation");
  await expect(panel).toContainText("משלימים לעשר");
  await expect(panel).toContainText("ומוסיפים את מה שנשאר");
  await expect(panel).not.toContainText("וספור 5 קדימה");
});

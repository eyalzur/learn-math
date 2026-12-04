import { test, expect, type Page } from "@playwright/test";
import { answerQuestion } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";

/**
 * Acceptance criteria under test
 * (docs/features/more-diagrams/product-spec.md, first wave).
 *
 * The number line, ten-frame and strip of twenty this file used to check are no longer
 * drawn for grade 1: the explanation animations replaced them (user decision 2026-12-04,
 * docs/features/grade1-explain-animations; tested in grade1-explain-animations.spec.ts).
 * What is left here is the part of this feature that is about the explanation's words.
 *
 * Mika's two shapes: the number line for "מספרים עד 20" and the ten-frame for
 * "עשרות ויחידות". She is seven and still learning to read, so for her these are not
 * illustrations of the explanation — they are the explanation, which is why her topics
 * went first of the seven.
 *
 * `innerText` returns undefined on SVG elements, so tick values are read with
 * `textContent` through `evaluateAll`.
 */

const NUMBERS = 0;
const PLACE = 4;

/**
 * Both of Mika's topics here are entered by picking a style rather than a level, so a
 * test names the kind of exercise it is about instead of a difficulty it never cared
 * about. That is also more honest: every one of these tests then walks to a particular
 * question, and the style is where that question lives.
 */
async function open(page: Page, topicIdx: number, style: string) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
  // Two grades available; every topic this file tests is grade 1 (א׳).
  await page.locator(".grade-card").first().click();
  await page.locator(".topic-card").nth(topicIdx).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await page.locator(".style-card").filter({ hasText: style }).first().click();
}

const answer = async (page: Page, value: string) => {
  await answerQuestion(page, value);
};

/** Walks the level until the prompt contains `wanted`, then answers it wrong. */
async function failAt(page: Page, wanted: string) {
  for (let i = 0; i < 12; i++) {
    const prompt = await page.locator(".problem-text").innerText();
    if (prompt.includes(wanted)) break;
    await answer(page, "999999");
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }
  await expect(page.locator(".problem-text")).toContainText(wanted);
  await answer(page, "999999");
}

test("no picture or step tells a child something is far without saying from what", async ({
  page,
}) => {
  // "רחוק יותר לא אומר כלום." The whole screen, not just the caption — the phrase lived
  // in the steps too, and fixing only the picture would have left two languages on one
  // screen for the same idea.
  await open(page, NUMBERS, "מה גדול יותר");
  await failAt(page, "גדול יותר, 13 או 18");

  const explanation = await page.locator(".explanation").innerText();
  expect(explanation, "an unanchored distance survived").not.toMatch(/רחוק(?!\S*\s+\S*\s*מ)/);
  expect(explanation).toContain("ימינה");
});

test("the place-value explanation calls the digits by their names", async ({ page }) => {
  // "מידי פעם צריך להזכיר שהיחידות היא הימנית והעשרות היא השמאלית" — the questions ask in
  // that vocabulary, so the explanation has to answer in it.
  await open(page, PLACE, "איזו ספרה גדולה יותר");
  await failAt(page, "במספר 16, בכמה");

  const method = await page.locator(".explanation-method").innerText();
  expect(method).toContain("השמאלית");
  expect(method).toContain("העשרות");
  expect(method).toContain("הימנית");
  expect(method).toContain("היחידות");
});

test("the hard place-value questions get no frame, and still explain themselves", async ({
  page,
}) => {
  // These five are about the gap between two digits. One box of ten describes a number,
  // not a comparison between its digits, and the absence is deliberate.
  //
  // The five "completing to twenty" questions used to sit in the same hard level and had
  // no picture either; they now have their own — a strip of twenty — so naming the style
  // instead of the level is what keeps this test about the questions it was written for.
  await open(page, PLACE, "איזו ספרה גדולה יותר");

  for (let i = 0; i < 3; i++) {
    await answer(page, "999999");
    await expect(page.locator(".ten-frame")).toHaveCount(0);
    // Absence must not look like breakage.
    await expect(page.locator(".explanation")).toBeVisible();
    await expect(page.locator(".explanation-step").first()).toBeVisible();
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }
});

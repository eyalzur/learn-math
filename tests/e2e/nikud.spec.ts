import { test, expect, type Page } from "@playwright/test";
import { createAndSelectStudent } from "./helpers/selectStudent";
import { learningTexts } from "../../scripts/nikud/build";
import { withNikud } from "../../src/data/nikud";
import { HEBREW_WORD, stripNikud } from "../../src/data/nikudText";

/**
 * Acceptance criteria under test (docs/features/nikud/product-spec.md, design.md).
 * Nikud on learning text: "אוטומטי" (default) = grades א׳–ב׳, "תמיד", "אף פעם".
 */

const MARK = /[ְ-ׇּׁׂ]/;
const learning = (page: Page) => page.locator(".problem-text, .explanation");

async function openLesson(page: Page, grade: "1" | "2" | "6" | "8", topic: string) {
  await page.goto("/learn-math/");
  // The test server defaults nikud off (playwright.config.ts); restore the real default.
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("learn-math:nikud-default-override", "auto");
  });
  await page.goto("/learn-math/");
  await createAndSelectStudent(page, grade);
  await page.locator(`.grade-card-${grade}`).click();
  await page.locator(".topic-card", { hasText: topic }).click();
  await expect(page.locator(".problem-text")).toBeVisible();
}

async function chooseNikud(page: Page, mode: "אוטומטי" | "תמיד" | "אף פעם") {
  await page.getByRole("button", { name: "← חזרה" }).first().click().catch(() => {});
  await page.locator(".settings-button").click();
  await page.getByRole("group", { name: "ניקוד" }).getByRole("button", { name: mode }).click();
  await expect(page.getByRole("group", { name: "ניקוד" }).getByRole("button", { name: mode })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "סגירה" }).click();
}

// ------------------------------------------------------------------ AC 1, 2: the default

test("grade א׳ by default: the question and its explanation are vowelled", async ({ page }) => {
  await openLesson(page, "1", "מספרים עד 20");
  expect(await page.locator(".problem-text").innerText()).toMatch(MARK);
  expect(await page.locator(".explanation").innerText()).toMatch(MARK);
});

test("grade ב׳ by default: a word problem is vowelled", async ({ page }) => {
  await openLesson(page, "2", "בעיות מילוליות עד 100");
  expect(await page.locator(".problem-text").innerText()).toMatch(MARK);
});

test("grade ו׳ by default: no nikud", async ({ page }) => {
  await openLesson(page, "6", "אחוזים");
  expect(await learning(page).allInnerTexts().then((t) => t.join(" "))).not.toMatch(MARK);
});

// --------------------------------------------------------- AC 3, 4: the setting, per student

test("'אף פעם' turns nikud off in grade א׳, and it stays off after a reload", async ({ page }) => {
  await openLesson(page, "1", "מספרים עד 20");
  await chooseNikud(page, "אף פעם");
  await page.locator(".topic-card", { hasText: "מספרים עד 20" }).click();
  expect(await learning(page).allInnerTexts().then((t) => t.join(" "))).not.toMatch(MARK);
  await page.reload();
  await page.locator(".topic-card", { hasText: "מספרים עד 20" }).click().catch(() => {});
  await expect(page.locator(".problem-text")).toBeVisible();
  expect(await learning(page).allInnerTexts().then((t) => t.join(" "))).not.toMatch(MARK);
});

test("'תמיד' turns nikud on in grade ח׳ too", async ({ page }) => {
  await openLesson(page, "8", "בעיות מילוליות");
  await chooseNikud(page, "תמיד");
  await page.locator(".topic-card", { hasText: "בעיות מילוליות" }).click();
  expect(await learning(page).allInnerTexts().then((t) => t.join(" "))).toMatch(MARK);
});

// ------------------------------------------------------------- AC 8: buttons stay plain

test("buttons and the settings dialog have no nikud", async ({ page }) => {
  await openLesson(page, "1", "מספרים עד 20");
  for (const b of await page.getByRole("button").allInnerTexts()) expect(b, b).not.toMatch(MARK);
});

// ---------------------------------------------- AC 5, 7: every learning text, vowelled

test("every Hebrew word of grade א׳–ב׳ learning text gets nikud, and nothing else changes", () => {
  const bare: string[] = [];
  const changed: string[] = [];
  for (const text of learningTexts()) {
    const out = withNikud(text);
    for (const w of out.match(HEBREW_WORD) ?? []) {
      // A one-letter prefix before a hyphen ("ב-7") may stay bare; everything else is vowelled.
      if (!MARK.test(w) && w.length > 1) bare.push(`${w} — ${text}`);
    }
    // Numbers, punctuation, backticks and direction marks are untouched.
    const skeleton = (s: string) => s.replace(HEBREW_WORD, "W");
    if (skeleton(out) !== skeleton(text)) changed.push(text);
    // And it is the same text, only vowelled (ktiv chaser may drop a ו/י).
    if (stripNikud(out).replace(/[וי]/g, "").length > text.replace(/[וי]/g, "").length) changed.push(text);
  }
  expect([...new Set(bare)].slice(0, 30), `\n${[...new Set(bare)].slice(0, 30).join("\n")}\n`).toEqual([]);
  expect(changed.slice(0, 20)).toEqual([]);
});

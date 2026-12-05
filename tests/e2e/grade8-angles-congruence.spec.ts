import { test, expect, type Page } from "@playwright/test";
import { answerQuestion, waitForNextQuestionOrEnd } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";

/**
 * Acceptance criteria under test
 * (docs/features/grade8-angles-congruence/product-spec.md, revised 2026-09-05 — סבב ג׳):
 *  1. A new topic "זוויות וחפיפת משולשים" exists for Omer (grade ח׳), alongside the six
 *     existing ones.
 *  2. The topic is adaptive, like every other grade-8 topic (docs/features/
 *     levels-as-practice/, docs/features/difficulty-number-scaling/): entering it skips
 *     the level picker entirely and lands straight on practice, 20 questions long.
 *  3. Difficulty responds to real-time success, the same principle as every other adaptive
 *     topic in the app.
 *  4. Sub-domain: angles (straight-angle completion, right-angle completion, exterior
 *     angle, triangle angle sum, parallel-line angles) — questions of this shape appear.
 *  5. Sub-domain: triangle congruence (missing side/angle from two congruent triangles) —
 *     questions of this shape appear.
 *  6. Sub-domain: isosceles triangle (equal base angles, median = height) — questions of
 *     this shape appear.
 *  7. Every question carries a prompt, two hints, and — after a wrong answer — an
 *     explanation with steps and an analogy, same as every other topic.
 *  8. The topic is reachable from ordinary practice like any grade-8 topic, and a finished
 *     practice records date/topic/score in history.
 *  9. (סבב ג׳) The diagram appears next to the question itself — for every pattern in this
 *     topic, not only after a wrong answer, extending the `clockFace` precedent
 *     (docs/features/grade2-clock/).
 *  10. (סבב ג׳) The topic-lesson screen's exterior-angle and corresponding-angles pages
 *      each show a short "why is this true" paragraph.
 *  11. (סבב ג׳) The congruent-triangles diagram marks all six correspondences (three sides,
 *      three angles), not only the one the question asks about.
 *
 * `design.md` fixes the exact wording of each sub-domain's sentence templates (`על קו ישר,
 * שתי זוויות סמוכות...`, `בין שני ישרים נצבים...`, `במשולש \`ABC\`, ...`, `שני ישרים
 * מקבילים...`, `...חופף למשולש...`, `...שווה-השוקיים...`) and `product-spec.md` fixes the
 * underlying rule for each (a straight line is `180°`, a right angle is `90°`, a triangle's
 * angles sum to `180°`, congruent triangles' corresponding parts are equal, an isosceles
 * triangle's base angles are equal and its apex median is also its height) —
 * `computeAnswer` below re-derives the expected answer from those stated rules, not from
 * reading the generator's source.
 */

// Every student picks a grade first (docs/features/any-grade-any-student) — ח׳ is the
// fourth grade card (same index used throughout the suite, e.g. topics-all-grades.spec.ts,
// more-diagrams-wave2.spec.ts).
const OMER_GRADE_CARD_INDEX = 7; // grade ח׳ — the 8th card of א׳–ח׳
const TOPIC_TITLE = "זוויות וחפיפת משולשים";

async function open(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
}

async function openOmerTopics(page: Page) {
  await open(page);
  await createAndSelectStudent(page);
  await page.locator(".grade-card").nth(OMER_GRADE_CARD_INDEX).click();
}

async function openTopic(page: Page) {
  await openOmerTopics(page);
  await page.locator(".topic-card", { hasText: TOPIC_TITLE }).click();
  // A topic card opens its lesson first now (docs/features/lesson-always-first) — skip
  // straight through to practice, same screen this used to land on directly.
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  // Installed here, after every `page.goto()` this file does (none follow), so it's live
  // for every answer below. A correct answer auto-advances after a real 2s wait
  // (src/components/Practice.tsx) — fine for most tests, but this file's heaviest ones
  // answer correctly 60-120 times in a row to climb/linger at a difficulty tier, which
  // turned a 700ms wait into 2s each (fix/feedback-celebration-and-hints, 2026-11-24) and
  // made them the slowest tests in the suite by a wide margin. `answerAndNext` below
  // fast-forwards this fake clock instead of actually waiting, for every test in this
  // file — wrong answers never arm that timer, so this is a no-op for the tests that
  // never answer correctly.
  await page.clock.install();
}

/** Pulls the number right after a fixed anchor phrase — targeted, so a prompt with more
 *  than one degree value in it (e.g. the fixed "90°" total alongside the actual known
 *  angle) never picks up the wrong one by relying on reading order. `null` if the anchor
 *  isn't in this prompt at all.
 *
 *  Reads from `.problem-text`'s rendered `innerText()`, not the raw `prompt` data string
 *  — the backticks that mark an expression for RTL isolation (`segmented()`) are display
 *  markup, stripped from what actually reaches the DOM. Anchors here are written without
 *  them for exactly that reason. */
function after(prompt: string, anchor: string): number | null {
  const m = prompt.match(new RegExp(anchor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\d+)"));
  return m ? Number(m[1]) : null;
}

/**
 * The answer product-spec.md's own rules say this prompt must have — independent of
 * however the generator actually computes it. Returns `null` for a prompt shape this
 * helper doesn't recognize (there should be none, given design.md's fixed templates).
 */
function computeAnswer(prompt: string): number | null {
  // Both straight-angle sub-patterns state the known angle the same way; only the total
  // (180° for a plain straight line, 90° for two named-complementary angles) differs.
  const known = after(prompt, "אחת מהן ");
  if (prompt.includes("קו ישר") && known !== null) return 180 - known; // a straight line is 180°
  if (prompt.includes("נצבים") && known !== null) return 90 - known; // a right angle (נצבים) is 90°

  const angleA = after(prompt, "∡A = ");
  const angleB = after(prompt, "∡B = ");
  if (prompt.includes("הזווית החיצונית") && angleA !== null && angleB !== null) {
    return angleA + angleB; // exterior = sum of remote interior angles
  }
  if (prompt.includes("∡C") && angleA !== null && angleB !== null) {
    return 180 - angleA - angleB; // triangle angles sum to 180°
  }

  if (prompt.includes("מקבילים")) {
    const parallelKnown = after(prompt, "היא ");
    if (parallelKnown === null) return null;
    return prompt.includes("החד-צדדית") ? 180 - parallelKnown : parallelKnown; // co-interior supplementary, else equal
  }

  if (prompt.includes("חופף למשולש")) {
    const m = prompt.match(/(?:AB|∡A) = (\d+)/);
    return m ? Number(m[1]) : null; // congruent triangles' corresponding parts are equal
  }

  if (prompt.includes("שווה-השוקיים")) {
    const baseGiven = after(prompt, "זווית הבסיס ∡B = ");
    const apexGiven = after(prompt, "זווית הראש ∡A = ");
    if (prompt.includes("∡BAD") && baseGiven !== null) return 90 - baseGiven; // the median-as-height right angle
    if (prompt.includes("זווית הראש ∡A?") && baseGiven !== null) return 180 - 2 * baseGiven; // apex from base
    if (prompt.includes("זווית הבסיס ∡B?") && apexGiven !== null) return (180 - apexGiven) / 2; // base from apex
  }

  return null;
}

async function currentPrompt(page: Page): Promise<string> {
  return (await page.locator(".problem-text").innerText()).trim();
}

async function answerAndNext(page: Page, value: number) {
  await answerQuestion(page, value);
  // A correct answer advances on its own — no "הבא" button for that path.
  const nextButton = page.getByRole("button", { name: /^(הבא|סיום)$/ });
  if (await nextButton.count()) {
    await nextButton.click();
  } else {
    // The real 2s auto-advance delay (see openTopic()'s clock.install() above) — fast-
    // forwarded instead of actually waited out.
    await page.clock.runFor(2000);
    await waitForNextQuestionOrEnd(page);
  }
}

/** Plays through one full 20-question session, answering correctly whenever
 *  `computeAnswer` recognizes the prompt (climbing difficulty as design.md/product-spec.md
 *  say it should) and with a guaranteed-wrong number otherwise, collecting every prompt
 *  seen. Assumes the topic screen is already open with no level picker in the way. */
async function playSession(page: Page): Promise<string[]> {
  const prompts: string[] = [];
  const total = Number((await page.locator(".progress").innerText()).match(/מתוך (\d+)/)![1]);
  for (let i = 0; i < total; i++) {
    const prompt = await currentPrompt(page);
    prompts.push(prompt);
    const answer = computeAnswer(prompt);
    await answerAndNext(page, answer ?? 9999999);
  }
  return prompts;
}

/** Plays `count` full sessions back to back, re-entering the topic each time, and returns
 *  every prompt seen across all of them. A single 20-question run climbs difficulty but
 *  still picks randomly *within* each tier (`pick()` in `adaptiveAngles.ts`) — with two or
 *  three patterns sharing a tier, one run can easily spend its few questions at that tier
 *  on the other pattern by chance. Several runs make that coincidence not decide the test.
 *
 *  **Must clear the saved adaptive tier between sessions, or this guarantee is false.**
 *  Every correct answer climbs by one tier once `streak >= 2` (medium pace) and never
 *  resets — confirmed in `adaptivePace.ts`/`App.tsx`'s own comments and by direct
 *  simulation against the real generator — so an all-correct 20-question run visits each
 *  tier above the first for **exactly one question** (2 draws at tier 1, 1 draw at tier 2,
 *  then tier 3.. climbed through at one draw each before capping at the max tier for the
 *  rest of the session). `docs/features/adaptive-lesson-start/` then has every *re-entry*
 *  of the same topic resume from the student's last-reached tier instead of restarting at
 *  tier 1 — which that feature is supposed to do for a real student, but it means sessions
 *  2..count here don't restart the climb at all: they resume already at the tier session 1
 *  ended on (the max tier, after an all-correct run) and never touch tier 1/2 again. That
 *  collapses "several independent draws" into exactly one, with no error or indication —
 *  measured (simulating the real `generateAnglesQuestion`/`nextAnglesDifficulty` directly,
 *  3000 runs) at a **~50% chance of missing a tier-2 pattern per whole test run**, not the
 *  "~1 in 4000" this file's "covers angle questions" test used to assume. Clearing the
 *  saved tier here restores a genuinely fresh tier-1 climb every session. */
async function playSessions(page: Page, count: number): Promise<string[]> {
  const prompts: string[] = [];
  for (let s = 0; s < count; s++) {
    if (s > 0) {
      await page.getByRole("button", { name: "חזרה לתפריט" }).click();
      await page.evaluate(() => localStorage.removeItem("learn-math:adaptive-tier"));
      await page.locator(".topic-card", { hasText: TOPIC_TITLE }).click();
      await page.getByRole("button", { name: "דלג לתרגול →" }).click();
    }
    prompts.push(...(await playSession(page)));
  }
  return prompts;
}

test.beforeEach(async ({ page }) => {
  await open(page);
});

test("appears in Omer's grade-8 topic list alongside the six existing topics", async ({ page }) => {
  await openOmerTopics(page);
  await expect(page.locator(".topic-card")).toHaveCount(12); // 7, + 5 from docs/features/all-grades-topics
  await expect(page.locator(".topic-card", { hasText: TOPIC_TITLE })).toHaveCount(1);
});

test("skips the level picker and lands straight on a 20-question practice", async ({ page }) => {
  await openTopic(page);
  await expect(page.locator(".level-card")).toHaveCount(0);
  await expect(page.locator(".problem-text")).toBeVisible();
  await expect(page.locator(".progress")).toContainText("מתוך 20");
});

test("every question has a prompt, two hints, and — after a wrong answer — steps and an analogy", async ({
  page,
}) => {
  await openTopic(page);

  await expect(page.locator(".problem-text")).not.toBeEmpty();
  await page.locator(".hint-button").click();
  await expect(page.locator(".hint")).toHaveCount(1);
  await page.locator(".hint-button").click();
  await expect(page.locator(".hint")).toHaveCount(2);

  await answerQuestion(page, 9999999);
  await expect(page.locator(".explanation-step").first()).toBeVisible();
  await expect(page.locator(".explanation-analogy")).not.toBeEmpty();
});

test("a streak of correct answers reaches triangle-congruence questions, a streak of wrong answers never does", async ({
  page,
}) => {
  // A congruence prompt ("חופף למשולש") only shows up once difficulty has climbed a few
  // tiers — never at the opening difficulty every session starts at. `openTopic()`
  // installs a fake clock and `answerAndNext()` fast-forwards it past the real 2s
  // post-answer celebration delay (src/components/Practice.tsx), so this no longer
  // actually waits that out — kept above the default 30s only for safety margin.
  test.setTimeout(60000);
  await openTopic(page);
  const wrongRunPrompts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const prompt = await currentPrompt(page);
    wrongRunPrompts.push(prompt);
    await answerAndNext(page, 9999999);
  }
  expect(wrongRunPrompts.some((p) => p.includes("חופף למשולש")), "a streak of wrong answers still reached congruence").toBe(
    false,
  );
  await expect(page.locator(".result")).toBeVisible();

  await page.getByRole("button", { name: "חזרה לתפריט" }).click();
  await page.locator(".topic-card", { hasText: TOPIC_TITLE }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  const correctRunPrompts = await playSession(page);
  expect(correctRunPrompts.some((p) => p.includes("חופף למשולש")), "a streak of correct answers never reached congruence").toBe(
    true,
  );
});

test("covers angle questions — straight-angle completion, triangle angle sum, exterior angle, and parallel lines", async ({
  page,
}) => {
  // Bumped from 4 (tests.md, סבב ב׳) to 6 after a genuine statistical miss in a clean
  // full-suite run: every answer here is correct, so a session only ever *visits* tier 2
  // for its two climbing questions before permanently outgrowing it — two random draws
  // between "sum" and "exterior" per session, eight total at four sessions, which misses
  // "exterior" entirely about 1 in 250 runs. Six sessions cuts that to roughly 1 in 4000.
  // 6 sessions × 20 questions, mostly correct — used to also pay the real 2s post-answer
  // delay (src/components/Practice.tsx) up to 120 times (~240s on its own), but
  // `openTopic()`'s fake clock + `answerAndNext()`'s fast-forward (fix/feedback-
  // celebration-and-hints, 2026-11-24) skip that wait entirely — measured at ~20s.
  test.setTimeout(60000);
  await openTopic(page);
  const prompts = await playSessions(page, 6);

  expect(prompts.some((p) => p.includes("קו ישר"))).toBeTruthy();
  expect(prompts.some((p) => p.includes("נצבים"))).toBeTruthy();
  expect(prompts.some((p) => p.includes("∡A") && p.includes("∡B") && p.includes("∡C"))).toBeTruthy();
  expect(prompts.some((p) => p.includes("הזווית החיצונית"))).toBeTruthy();
  expect(prompts.some((p) => p.includes("מקבילים"))).toBeTruthy();
});

test("covers congruent-triangle questions — a missing side or angle from a stated congruence", async ({
  page,
}) => {
  // 3 sessions × 20 questions, mostly correct — same fast-clock fast-forward as the
  // 6-session test above (openTopic()/answerAndNext()), scaled down for 3 sessions.
  test.setTimeout(60000);
  await openTopic(page);
  const prompts = await playSessions(page, 3);

  expect(prompts.some((p) => p.includes("חופף למשולש") && p.includes("≅"))).toBeTruthy();
});

test("covers isosceles-triangle questions — equal base angles, and the median that is also a height", async ({
  page,
}) => {
  // Same timing reason as the congruent-triangle test above.
  test.setTimeout(60000);
  await openTopic(page);
  const prompts = await playSessions(page, 3);

  expect(prompts.some((p) => p.includes("שווה-השוקיים"))).toBeTruthy();
  expect(prompts.some((p) => p.includes("התיכון") && p.includes("גם גובה"))).toBeTruthy();
});

test("the diagram appears next to the question itself, before any answer", async ({ page }) => {
  await openTopic(page);
  // Present as soon as the question is, not only after a wrong answer — the same
  // `clockFace` precedent design.md extends to this topic (see docs/features/grade2-clock/).
  await expect(page.locator(".angle-figure-inline")).toBeVisible();
  await expect(page.locator(".angle-figure-inline")).toHaveAttribute("role", "img");
  // Still there after a wrong answer too — the picture doesn't disappear or duplicate.
  await answerQuestion(page, 9999999);
  await expect(page.locator(".angle-figure-inline")).toHaveCount(1);
});

test("the topic-lesson screen explains why the exterior-angle and corresponding-angles rules are true", async ({
  page,
}) => {
  await openOmerTopics(page);
  // The topic card now opens its lesson directly (docs/features/lesson-always-first) —
  // no separate lesson button any more.
  await page.locator(".topic-card", { hasText: TOPIC_TITLE }).click();
  await expect(page.locator(".problem-text")).toBeVisible();

  // Tier 1 (straight/right angle) carries no proof — the lesson doesn't show one it has
  // nothing to say about.
  await expect(page.locator(".lesson-proof")).toHaveCount(0);

  // Tier 2 — exterior angle.
  await page.getByRole("button", { name: "הבא →" }).click();
  await expect(page.locator(".lesson-proof")).toHaveCount(1);
  await expect(page.locator(".lesson-proof")).toContainText("למה זה נכון");

  // Tier 3 — corresponding angles between parallel lines.
  await page.getByRole("button", { name: "הבא →" }).click();
  await expect(page.locator(".lesson-proof")).toHaveCount(1);
  await expect(page.locator(".lesson-proof")).toContainText("למה זה נכון");
});

test("the congruent-triangles diagram marks all six correspondences, not just the one asked about", async ({
  page,
}) => {
  // Same margin as the bracket test below, for the same reason: several notebook round
  // trips under the full suite's load can occasionally cross the default 30s timeout.
  test.setTimeout(60000);
  await openTopic(page);
  let prompt = await currentPrompt(page);
  // Climb difficulty with correct answers until a congruence question shows up (same
  // technique as the streak test above), rather than playing a whole session and losing
  // track of which page is currently showing the diagram under test.
  for (let i = 0; i < 20 && !prompt.includes("חופף למשולש"); i++) {
    await answerAndNext(page, computeAnswer(prompt) ?? 9999999);
    prompt = await currentPrompt(page);
  }
  expect(prompt, "never reached a congruent-triangles question to check").toContain("חופף למשולש");

  // Three side-pairs and three angle-pairs, each with a distinct tick/arc count
  // (design.md, "סימון חפיפת משולשים — כל ההתאמות, לא רק זו שנשאלת") — one path per pair
  // per triangle, so six of each across both triangles.
  await expect(page.locator(".angle-figure-inline .as-tick")).toHaveCount(6);
  await expect(page.locator(".angle-figure-inline .as-arc")).toHaveCount(6);
});

/** Like `currentPrompt`, but for a loop that keeps answering until a specific question
 *  shows up: the practice session can end (`.result`) before that ever happens, and
 *  `.problem-text` then never reappears — so this races the two instead of only ever
 *  waiting on the one that might be gone for good, which used to hang for the rest of the
 *  test's own timeout. `null` means the session ended. */
async function currentPromptOrSessionEnd(page: Page): Promise<string | null> {
  const problemText = page.locator(".problem-text");
  const result = page.locator(".result");
  await Promise.race([problemText.waitFor({ state: "visible" }), result.waitFor({ state: "visible" })]);
  if (await result.isVisible()) return null;
  return (await problemText.innerText()).trim();
}

test("the triangle-angle-sum step shows the calculation with explicit brackets", async ({ page }) => {
  test.setTimeout(60000);
  // Find a sum-of-angles question specifically (not exterior-angle, which shares its
  // tier) — recognizable as the one asking for `∡C` without mentioning the exterior angle.
  //
  // Not just a slow search: adaptiveAngles.ts's tier 2 has exactly these two siblings, the
  // bot below always answers correctly whenever it recognizes a pattern (every tier does),
  // and streak (App.tsx) only ever grows on a correct run, never resets on a tier change —
  // so once 2 correct answers happen anywhere, EVERY later correct answer keeps climbing a
  // tier, forever. That means tier 2 used to be visited exactly once per session with no
  // retry: get the exterior sibling there and answering it "correctly" (as the loop used to,
  // unconditionally) climbs straight past tier 2 for good — no tier above it ever shows `∡C`
  // again. That's an up-to-50%-of-runs dead end, not a load-dependent flake — no amount of
  // extra timeout fixed it (raising 60s → 90s here on 2026-09-13 didn't either).
  //
  // Two independent fixes, because either alone still left a real (measured ~5%) residual
  // failure rate:
  // 1. Answer the unwanted exterior sibling WRONG on purpose. A wrong answer drops the
  //    difficulty back by one tier (nextAnglesDifficulty), so missing tier 2 costs a couple
  //    of questions instead of the rest of the session, and the loop gets another random
  //    shot at it — several shots per session instead of one.
  // 2. Even so, a session can still run out of its fixed 20 questions on a long streak of
  //    bad luck. Detect that (currentPromptOrSessionEnd, above) instead of hanging on
  //    `.problem-text`, and start a fresh session for another full run at it — bounded to a
  //    handful of sessions, which drives the compound failure probability essentially to
  //    zero without ever blocking on a selector that session has already made moot.
  let found = false;
  for (let session = 0; session < 5 && !found; session++) {
    await openTopic(page);
    let prompt: string | null = await currentPrompt(page);
    for (let i = 0; i < 20 && !found && prompt !== null; i++) {
      if (prompt.includes("∡C") && !prompt.includes("הזווית החיצונית")) {
        found = true;
        break;
      }
      const isUnwantedExteriorSibling = prompt.includes("הזווית החיצונית") && prompt.includes("∡A") && prompt.includes("∡B");
      const answer = isUnwantedExteriorSibling ? 9999999 : computeAnswer(prompt) ?? 9999999;
      await answerAndNext(page, answer);
      prompt = await currentPromptOrSessionEnd(page);
    }
  }
  expect(found, "never encountered a triangle-angle-sum question across 5 sessions").toBe(true);

  await answerQuestion(page, 9999999);
  const mathSteps = await page.locator(".explanation-math").allInnerTexts();
  expect(mathSteps.some((s) => s.includes("(") && s.includes(")"))).toBeTruthy();
});

test("a finished practice records the topic and score in history", async ({ page }) => {
  await openTopic(page);
  for (let i = 0; i < 20; i++) {
    await answerAndNext(page, 9999999);
  }
  await expect(page.locator(".result")).toBeVisible();

  await page.getByRole("button", { name: "חזרה לתפריט" }).click();
  await page.getByRole("button", { name: "← חזרה" }).click();
  await page.getByRole("button", { name: "ההתקדמות שלי →" }).click();

  const row = page.locator(".history-row").first();
  await expect(row).toBeVisible();
  await expect(row.locator(".history-what")).toContainText(TOPIC_TITLE);
  await expect(row.locator(".history-score")).toHaveText("0/20");
});

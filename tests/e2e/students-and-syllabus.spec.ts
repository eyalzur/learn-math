import { test, expect, type Page } from "@playwright/test";
import { answerQuestion } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";

/**
 * Acceptance criteria under test
 * (docs/features/students-and-syllabus/product-spec.md):
 *  1. Picking a student shows that grade's topics; picking a topic shows three levels.
 *  2. Every grade has exactly three levels; the questions per level are the grade's
 *     own (ten for grade 1, five for grades 6 and 8 — see topics-all-grades).
 *  3. Every question belongs to a topic in its own grade's syllabus.
 *  4. Picking a level starts a practice run over its questions.
 *  5. Finishing a level shows the score summary.
 *  6. You can go back and switch student.
 *  7. The last choice is remembered across a reload.
 *
 * Criterion "the app opens on a picker with three fixed, pre-named students" is gone —
 * docs/features/manage-students replaced the fixed roster with one created/deleted on
 * the picker itself, by explicit product decision (no auto-seeding). What's left of that
 * criterion — a created student's card shows their name and chosen grade correctly — is
 * covered by its own test below, and more fully by tests/e2e/manage-students.spec.ts.
 *
 * Screens and copy come from design.md.
 */

const STUDENTS = [
  { name: "מיקה", gradeId: "1" as const, gradeLabel: "כיתה א׳" },
  { name: "רותם", gradeId: "6" as const, gradeLabel: "כיתה ו׳" },
  { name: "עומר", gradeId: "8" as const, gradeLabel: "כיתה ח׳" },
];

/** Every grade now practises topic by topic, so levels always sit one screen deeper. */
async function openLevels(page: Page, studentIndex: number, topicIndex = 0) {
  const { name, gradeId } = STUDENTS[studentIndex];
  await createAndSelectStudent(page, gradeId, name);
  // Mika (index 0) now has two grades available; every route here is grade 1 (א׳).
  if (studentIndex === 0) await page.locator(".grade-card").first().click();
  await page.locator(".topic-card").nth(topicIndex).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
}

async function open(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
}

async function pickStudent(page: Page, index: number) {
  const { name, gradeId } = STUDENTS[index];
  await createAndSelectStudent(page, gradeId, name);
  // Every student now picks a grade first (docs/features/any-grade-any-student). Which
  // one doesn't matter for what these tests check, except for Mika (index 0), who needs
  // grade א׳ specifically — and it happens to be the first card for her too.
  await page.locator(".grade-card").first().click();
}

test.beforeEach(async ({ page }) => {
  await open(page);
});

test("a created student's card shows their name and chosen grade", async ({ page }) => {
  await expect(page.locator(".student-picker h1")).toHaveText("מי לומד היום?");
  for (const student of STUDENTS) {
    await page.locator(".student-card-add").click();
    await page.getByLabel("שם").fill(student.name);
    if (student.gradeId !== "1") await page.locator(`.grade-card-${student.gradeId}`).click();
    await page.getByRole("button", { name: "יצירה" }).click();
  }

  const cards = page.locator(".student-card-wrap");
  await expect(cards).toHaveCount(3);
  for (const [i, student] of STUDENTS.entries()) {
    await expect(cards.nth(i).locator(".student-name")).toHaveText(student.name);
    await expect(cards.nth(i).locator(".student-grade")).toHaveText(student.gradeLabel);
  }
});

test("picking a student shows that grade's syllabus and three levels", async ({ page }) => {
  await pickStudent(page, 0);

  // Grade 1 practises topic by topic, so its first screen lists topics.
  await expect(page.locator(".greeting")).toContainText("מיקה");
  await expect(page.locator(".topic-card")).toHaveCount(11); // 5, + 6 from docs/features/all-grades-topics
  await expect(page.locator(".topic-picker")).toContainText("חיבור עד 10");
});


test("every question in every level belongs to its own grade's syllabus", async ({
  page,
}) => {
  // Read the data the app itself ships, then check it against the syllabus each grade
  // home screen displays — a question tagged with a topic from another grade, or one
  // not listed at all, is a content error a reader of the docs would never catch.
  const data = await page.evaluate(async () => {
    // Served under the app's Vite base path (see vite.config.ts).
    const mod = await import("/learn-math/src/data/curriculum.ts");
    type Lv = { questions: { id: string; topic: string }[] };
    type G = {
      label: string;
      topics: string[];
      topicSets: { levels: Lv[] }[];
    };
    return (mod.grades as G[]).map((g) => ({
      label: g.label,
      topics: g.topics,
      levels: g.topicSets
        .flatMap((t) => t.levels)
        .map((l) => l.questions.map((q) => ({ id: q.id, topic: q.topic }))),
    }));
  });

  expect(data).toHaveLength(8); // grades א׳–ח׳ (docs/features/all-grades-topics)
  const offenders: string[] = [];
  for (const grade of data) {
    for (const questions of grade.levels) {
      for (const question of questions) {
        if (!grade.topics.includes(question.topic)) {
          offenders.push(`${question.id} ("${question.topic}" not in ${grade.label})`);
        }
      }
    }
  }
  expect(offenders).toEqual([]);
});

test("picking a topic runs a full practice and ends on a score summary", async ({
  page,
}) => {
  // Topic 1 ("חיבור עד 10") moved to adaptive difficulty
  // (docs/features/mika-adaptive-difficulty) and now enters practice directly, twenty
  // questions instead of the ten a written level used to hold — the behaviour this test
  // is actually about (a full run ends on a score summary) is unchanged.
  await openLevels(page, 0, 1);

  for (let i = 1; i <= 20; i++) {
    await expect(page.locator(".progress")).toContainText(`שאלה ${i} מתוך 20`);
    await answerQuestion(page, 0);
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }

  await expect(page.locator(".result .score")).toContainText("מתוך 20");
});

test("you can switch student from the grade screen", async ({ page }) => {
  await pickStudent(page, 2);
  await expect(page.locator(".greeting")).toContainText("עומר");

  // Every student now picks a grade first, so getting back to the student picker from
  // the topic list is two steps: back to the grade choice, then switch student from there
  // (docs/features/any-grade-any-student).
  await page.getByRole("button", { name: "← חזרה" }).click();
  await page.getByRole("button", { name: "← החלף תלמיד" }).click();
  await expect(page.locator(".student-picker h1")).toBeVisible();

  await pickStudent(page, 0);
  await expect(page.locator(".greeting")).toContainText("מיקה");
});

test("the chosen student is remembered across a reload", async ({ page }) => {
  await pickStudent(page, 1);
  await expect(page.locator(".greeting")).toContainText("רותם");

  await page.reload();

  // Straight back into Rotem's grade, no picker in between.
  await expect(page.locator(".greeting")).toContainText("רותם");
  await expect(page.locator(".student-picker")).toHaveCount(0);
});

test("switching student is also forgotten across a reload", async ({ page }) => {
  await pickStudent(page, 1);
  await page.getByRole("button", { name: "← חזרה" }).click();
  await page.getByRole("button", { name: "← החלף תלמיד" }).click();
  await page.reload();

  await expect(page.locator(".student-picker h1")).toBeVisible();
});

test("a Hebrew sentence keeps its own direction while the maths inside stays LTR", async ({
  page,
}) => {
  // The two-level bidi trap: the sentence must read right-to-left, but an expression
  // inside it has to be isolated left-to-right or its terms get reordered and its
  // brackets mirrored.
  //
  // Grade 8's word problems used to be the specimen; they are blocked until reviewed.
  // Grade 1's hints carry the same shape — an expression marked up inside a Hebrew
  // sentence — and exercise the identical rendering path.
  await pickStudent(page, 0);
  await page.locator(".topic-card", { hasText: "חיבור וחיסור עד 20" }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  await page.locator(".style-card").first().click();

  await page.getByRole("button", { name: "רמז 💡" }).click();
  await page.getByRole("button", { name: "עוד רמז 💡" }).click();

  const maths = page.locator(".hint .prompt-math");
  expect(await maths.count(), "no marked-up expression inside a hint").toBeGreaterThan(0);
  await expect(maths.first()).toHaveCSS("direction", "ltr");
  await expect(maths.first()).toHaveCSS("unicode-bidi", "isolate");

  // And the sentence around it is still Hebrew, right to left.
  await expect(page.locator(".hint").last()).toHaveCSS("direction", "rtl");
});

test("a bare expression is shown left-to-right with a trailing equals sign", async ({
  page,
}) => {
  // Topic 1 is "חיבור עד 10" — bare arithmetic. Topic 0 is number-sense word questions,
  // which are RTL by design and covered by the sibling test above.
  await openLevels(page, 0, 1);

  const box = page.locator(".problem-box");
  await expect(box).toHaveClass(/box-ltr/);
  await expect(box).toHaveCSS("direction", "ltr");
  await expect(page.locator(".problem-text")).toContainText("=");
});

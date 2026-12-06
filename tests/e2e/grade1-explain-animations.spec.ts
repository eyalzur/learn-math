import { test, expect, type Page } from "@playwright/test";
import { answerQuestion } from "./helpers/answerQuestion";
import { createAndSelectStudent } from "./helpers/selectStudent";

/**
 * Acceptance criteria under test
 * (docs/features/grade1-explain-animations/product-spec.md and design.md).
 *
 * Grade-1 questions get an explanation animation in "איך פותרים?" that only starts on a
 * tap and replaces the static pictures. The checks read the drawing's own elements: a
 * cube is a `rect.na-cube`, an added cube is purple, a removed one has `.gone`, the
 * difference in a comparison is yellow. Counting them against the arithmetic is the
 * point — the user caught a picture whose cubes disagreed with its numbers once already.
 */

const TOPIC = { numbers: "מספרים עד 20", add10: "חיבור עד 10", sub10: "חיסור עד 10", addsub20: "חיבור וחיסור עד 20", place: "עשרות ויחידות" };
const YELLOW = "#ffc93c";
const PURPLE = ["#b7a4f5", "#8b6fe8"];
const OLD_PICTURES = [".number-line", ".ten-frame", ".twenty-strip", ".ball-diagram-figure"];

const block = (page: Page) => page.locator(".na-block");
const cubes = (page: Page) => block(page).locator("rect.na-cube");
const playButton = (page: Page) => block(page).locator("button.na-play");

async function start(page: Page) {
  await page.goto("/learn-math/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/learn-math/");
  await createAndSelectStudent(page);
}

/** Grade 1 → topic → skip the lesson → (style, when the topic has a style picker). */
async function open(page: Page, topic: string, style?: string) {
  await start(page);
  await page.locator(".grade-card").first().click();
  await page.locator(".topic-card", { hasText: topic }).click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  if (style) await page.locator(".style-card").filter({ hasText: style }).first().click();
}

/** Walks the lesson until the prompt contains `wanted`, then answers it wrong. */
async function failAt(page: Page, wanted: string) {
  for (let i = 0; i < 20; i++) {
    if ((await page.locator(".problem-text").innerText()).includes(wanted)) break;
    await answerQuestion(page, "999999");
    await page.getByRole("button", { name: /^(הבא|סיום)$/ }).click();
  }
  await expect(page.locator(".problem-text")).toContainText(wanted);
  await answerQuestion(page, "999999");
}

async function playToEnd(page: Page) {
  await playButton(page).click();
  await expect(playButton(page)).toHaveText("שוב", { timeout: 20_000 });
}

const fills = (page: Page) => cubes(page).evaluateAll((els) => els.map((el) => el.getAttribute("fill")));

async function operands(page: Page): Promise<[number, number]> {
  const m = (await page.locator(".problem-text").innerText()).match(/(\d+)\s*[+−-]\s*(\d+)/);
  if (!m) throw new Error("no operands in the prompt");
  return [Number(m[1]), Number(m[2])];
}

// ------------------------------------------------------------------ where and when it shows

test("nothing before answering; a wrong answer shows the animation, still, and none of the old pictures", async ({
  page,
}) => {
  await open(page, TOPIC.numbers, "מה בא אחרי");
  await expect(page.locator(".problem-text")).toBeVisible();
  await expect(block(page)).toHaveCount(0);

  await answerQuestion(page, "999999");
  await expect(block(page)).toBeVisible();
  await expect(playButton(page)).toHaveText("הראו לי");
  await expect(block(page).locator(".na-caption")).toHaveText("לחצו על ״הראו לי״ ונראה איך פותרים.");
  for (const sel of OLD_PICTURES) await expect(page.locator(sel), sel).toHaveCount(0);

  // Nothing moves on its own: a second later it is still the first frame.
  const before = await block(page).locator("svg").innerHTML();
  await page.waitForTimeout(1500);
  expect(await block(page).locator("svg").innerHTML()).toBe(before);
  await expect(playButton(page)).toHaveText("הראו לי");
});

test("the lesson screen shows the same animation, before any answer", async ({ page }) => {
  await start(page);
  await page.locator(".grade-card").first().click();
  await page.locator(".topic-card", { hasText: TOPIC.numbers }).click();
  await expect(block(page)).toBeVisible();
  for (const sel of OLD_PICTURES) await expect(page.locator(sel), sel).toHaveCount(0);
});

test("a grade-6 topic keeps its own drawing next to the animation", async ({ page }) => {
  // Since legacy-explain-anims every grade has animations; in grade ו׳ they are added, replacing nothing.
  await start(page);
  await page.locator(".grade-card").nth(5).click();
  await page.locator(".topic-card").first().click();
  await page.getByRole("button", { name: "דלג לתרגול →" }).click();
  const styles = page.locator(".style-card");
  if (await styles.count()) await styles.first().click();
  await answerQuestion(page, "999999");
  await expect(page.locator(".explanation")).toBeVisible();
  await expect(block(page)).toHaveCount(1);
});

// ------------------------------------------------------------- the cubes agree with the math

test("addition up to 10 ends with exactly a + b cubes, the counted-on ones purple", async ({ page }) => {
  await open(page, TOPIC.add10);
  const [a, b] = await operands(page);
  await answerQuestion(page, "999999");
  await playToEnd(page);
  await expect(cubes(page)).toHaveCount(a + b);
  const purple = (await fills(page)).filter((f) => PURPLE.includes(f ?? "")).length;
  expect(purple).toBe(Math.min(a, b));
});

test("subtraction up to 10 leaves a − b solid cubes and b dashed ones", async ({ page }) => {
  await open(page, TOPIC.sub10);
  const [a, b] = await operands(page);
  await answerQuestion(page, "999999");
  await playToEnd(page);
  await expect(cubes(page)).toHaveCount(a);
  await expect(block(page).locator("rect.na-cube.gone")).toHaveCount(b);
});

test("9 vs 12: the difference is exactly 3 yellow cubes", async ({ page }) => {
  await open(page, TOPIC.numbers, "מה קטן יותר");
  await failAt(page, "9 או 12");
  await playToEnd(page);
  await expect(cubes(page)).toHaveCount(21);
  expect((await fills(page)).filter((f) => f === YELLOW)).toHaveLength(3);
  await expect(block(page).locator(".na-caption")).toContainText("9 קטן יותר");
});

test("8 + 5 crosses ten in two hops, +2 then +3, and the ten joins", async ({ page }) => {
  await open(page, TOPIC.addsub20, "חיבור");
  await failAt(page, "8 + 5");
  await playToEnd(page);
  const labels = await block(page).locator(".na-hoplabel").allTextContents();
  expect(labels).toEqual(["+2", "+3"]);
  await expect(cubes(page)).toHaveCount(13);
  await expect(block(page).locator(".na-tenlabel")).toHaveText(["10"]);
  // Added cubes keep their colour inside the joined ten: 5 purple in all.
  expect((await fills(page)).filter((f) => PURPLE.includes(f ?? ""))).toHaveLength(5);
});

test("15 − 8 goes down to ten first, −5 then −3, leaving 7", async ({ page }) => {
  await open(page, TOPIC.addsub20, "חיסור");
  await failAt(page, "15 − 8");
  await playToEnd(page);
  expect(await block(page).locator(".na-hoplabel").allTextContents()).toEqual(["−5", "−3"]);
  await expect(block(page).locator("rect.na-cube.gone")).toHaveCount(8);
  await expect(block(page).locator("rect.na-cube:not(.gone)")).toHaveCount(7);
});

test("how much to 20: the answer is the number of hops, and the added cubes stay purple", async ({ page }) => {
  await open(page, TOPIC.place, "כמה חסר עד עשרים");
  await failAt(page, "להוסיף ל-13");
  await playToEnd(page);
  await expect(block(page).locator(".na-hoplabel")).toHaveCount(7);
  await expect(cubes(page)).toHaveCount(20);
  expect((await fills(page)).filter((f) => PURPLE.includes(f ?? ""))).toHaveLength(7);
});

// ------------------------------------------------------------------ controls and motion

test("'שוב' plays it again from the start", async ({ page }) => {
  await open(page, TOPIC.numbers, "מה בא אחרי");
  await answerQuestion(page, "999999");
  await playToEnd(page);
  await playButton(page).click();
  await expect(playButton(page)).toHaveText("מההתחלה");
  await expect(playButton(page)).toHaveText("שוב", { timeout: 20_000 });
});

test("with reduced motion, a tap goes straight to the last frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, TOPIC.numbers, "מה בא אחרי");
  await answerQuestion(page, "999999");
  await playButton(page).click();
  await expect(playButton(page)).toHaveText("שוב", { timeout: 500 });
  await expect(block(page).locator(".na-land")).toBeVisible();
});

// ------------------------------------------------------------------------ RTL and Hebrew

test("the drawing is left to right, its Hebrew has no letter-spacing, and caption math stays left to right", async ({
  page,
}) => {
  await open(page, TOPIC.place, "כמה יחידות");
  await failAt(page, "במספר 13");
  await playToEnd(page);
  const svg = block(page).locator("svg");
  expect(await svg.evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
  // WebKit reverses Hebrew in SVG text whenever letter-spacing isn't 0 (kb/traps/rtl-math-direction.md).
  const label = block(page).locator(".na-bracelabel");
  await expect(label).toHaveText("3 יחידות");
  expect(await label.evaluate((el) => parseFloat(getComputedStyle(el).letterSpacing) || 0)).toBe(0);
  expect(await block(page).locator(".na-card-tag").allTextContents()).toEqual(["עשרות", "יחידות"]);

  // Math in a caption: "13 + 7 = 20" must read left to right — 13 sits left of 20.
  await open(page, TOPIC.place, "כמה חסר עד עשרים");
  await failAt(page, "להוסיף ל-13");
  await playToEnd(page);
  const xs = await block(page).locator(".na-caption").evaluate((el) => {
    const t = el.firstChild as Text;
    const at = (s: string) => {
      const i = t.textContent!.lastIndexOf(s);
      const r = document.createRange();
      r.setStart(t, i);
      r.setEnd(t, i + s.length);
      return r.getBoundingClientRect().left;
    };
    return { thirteen: at("13"), twenty: at("20") };
  });
  expect(xs.thirteen).toBeLessThan(xs.twenty);
});

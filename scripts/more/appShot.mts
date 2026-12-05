import { chromium, webkit } from "@playwright/test";

// Walks the real app (dev server) through the new grades, the fraction key and the minus
// key, screenshotting each step at phone width. Usage:
//   npx tsx scripts/more/appShot.mts <base url, e.g. http://localhost:5173/learn-math/> <out dir> [webkit]
const [base, out, engine] = process.argv.slice(2);
const b = await (engine === "webkit" ? webkit : chromium).launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const shot = async (name: string) => { await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${name}.png` }); };

await p.goto(base);
await p.evaluate(() => localStorage.clear());
await p.goto(base);
await p.locator(".student-card-add").click();
await shot("0-create");
await p.getByLabel("שם").fill("בדיקה");
await p.getByRole("button", { name: "יצירה" }).click();
await p.waitForTimeout(800);
await p.locator(".student-card", { hasText: "בדיקה" }).click();
await shot("1-grades");

async function openTopic(grade: string, title: string) {
  await p.goto(base);
  await p.evaluate(() => localStorage.clear());
  await p.goto(base);
  await p.locator(".student-card-add").click();
  await p.getByLabel("שם").fill("בדיקה");
  await p.getByRole("button", { name: "יצירה" }).click();
  await p.waitForTimeout(800);
  await p.locator(".student-card", { hasText: "בדיקה" }).click();
  await p.locator(`.grade-card-${grade}`).click();
  await p.locator(".topic-card", { hasText: title }).first().click();
  await p.getByRole("button", { name: "דלג לתרגול →" }).click();
  await p.locator(".problem-text").waitFor();
}
const key = (label: string) => p.locator(".number-pad-button", { hasText: new RegExp(`^${label}$`) }).first();

await openTopic("4", "שברים מעורבים");
await shot("2-fraction-pad");
await key("3").click();
await p.locator(".number-pad-fraction").click();
await shot("3-fraction-typing");
await key("8").click();
await shot("4-fraction-typed");
await p.getByRole("button", { name: "בדיקה" }).click();
await shot("5-fraction-checked");

await openTopic("7", "מספרים שליליים");
await p.locator(".number-pad-minus").click();
await key("4").click();
await shot("6-minus-typed");
await p.getByRole("button", { name: "בדיקה" }).click();
await shot("7-minus-checked");
await b.close();

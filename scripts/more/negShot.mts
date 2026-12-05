// Screenshots a grade-7 negative-number question whose prompt holds a negative number (WebKit, phone width).
import { webkit } from "@playwright/test";
const [base, out] = process.argv.slice(2);
const b = await webkit.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await p.goto(base); await p.evaluate(() => localStorage.clear()); await p.goto(base);
await p.locator(".student-card-add").click(); await p.waitForTimeout(800);
await p.getByLabel("שם").fill("דנה"); await p.getByRole("button", { name: "יצירה" }).click(); await p.waitForTimeout(800);
await p.locator(".student-card", { hasText: "דנה" }).click(); await p.waitForTimeout(800);
await p.locator(".grade-card-7").click(); await p.waitForTimeout(600);
await p.locator(".topic-card", { hasText: "מספרים שליליים" }).click();
await p.getByRole("button", { name: "דלג לתרגול →" }).click();
for (let i = 0; i < 15; i++) {
  await p.locator(".problem-text").waitFor(); await p.waitForTimeout(400);
  const t = await p.locator(".problem-text").innerText();
  if (t.includes("−") && !(await p.locator(".two-choice button").count())) break;
  if (await p.locator(".two-choice button").count()) await p.locator(".two-choice button").first().click();
  else { for (const k of "99") await p.locator(".number-pad").getByRole("button", { name: k, exact: true }).click(); await p.getByRole("button", { name: "בדיקה" }).click(); }
  await p.waitForTimeout(500);
  const next = p.getByRole("button", { name: "הבא" }); if (await next.count()) await next.first().click();
  await p.waitForTimeout(900);
}
await p.screenshot({ path: `${out}/neg-q.png` });
for (const k of "99") await p.locator(".number-pad").getByRole("button", { name: k, exact: true }).click();
await p.getByRole("button", { name: "בדיקה" }).click(); await p.waitForTimeout(800);
await p.screenshot({ path: `${out}/neg-wrong.png`, fullPage: true });
await b.close();

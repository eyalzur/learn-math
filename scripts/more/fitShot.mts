// Grade picker and the grade-6 topic list at 390x664 (iPhone 13 usable viewport), full page.
import { chromium } from "@playwright/test";
const [base, out] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2 });
await p.goto(base); await p.evaluate(() => localStorage.clear()); await p.goto(base);
await p.locator(".student-card-add").click(); await p.waitForTimeout(800);
await p.getByLabel("שם").fill("דנה"); await p.getByRole("button", { name: "יצירה" }).click(); await p.waitForTimeout(800);
await p.locator(".student-card", { hasText: "דנה" }).click(); await p.waitForTimeout(1200);
console.log("grades", await p.evaluate(() => document.documentElement.scrollHeight));
await p.screenshot({ path: `${out}/fit-grades.png`, fullPage: true });
await p.locator(".grade-card-6").click(); await p.waitForTimeout(1200);
console.log("topics6", await p.evaluate(() => document.documentElement.scrollHeight));
await p.screenshot({ path: `${out}/fit-topics6.png`, fullPage: true });
await b.close();

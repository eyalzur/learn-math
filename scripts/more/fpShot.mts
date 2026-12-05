import { webkit } from "@playwright/test";

// Drives the fraction-pad preview in WebKit (iPhone engine) and screenshots it.
// Usage: npx tsx scripts/more/fpShot.mts <preview-url> <out.png>
const [url, out] = process.argv.slice(2);
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(url);
const cards = p.locator(".fp-card");
const press = async (c: number, keys: string[]) => {
  for (const k of keys) {
    const pad = cards.nth(c).locator(".number-pad-button");
    await (k === "frac" ? pad.filter({ has: p.locator("svg") }) : pad.filter({ hasText: new RegExp(`^${k}$`) })).first().click();
  }
};
await press(0, ["7", "frac", "8"]);
await cards.nth(0).locator(".fp-check").click();
await press(1, ["6", "frac", "8"]);
await cards.nth(1).locator(".fp-check").click();
await press(2, ["3", "frac"]);
await press(3, ["6"]);
await cards.nth(3).locator(".fp-check").click();
await p.screenshot({ path: out, fullPage: true });
await b.close();

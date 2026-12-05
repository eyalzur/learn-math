// Plays every "מה גדול / קטן יותר" card of a preview topic to its end and screenshots it (WebKit, phone width).
// Usage: npx tsx scripts/more/cmpShot.mts <preview-url> <topic hash e.g. #1/g1-n100> <out.png>
import { webkit } from "@playwright/test";
const [base, hash, out] = process.argv.slice(2);
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await p.goto(base + hash); await p.waitForTimeout(300);
const cards = p.locator(".na-card, article, section").filter({ hasText: /יותר[,:]/ });
const n = await cards.count(); console.log("cards", n);
for (let i = 0; i < Math.min(n, 2); i++) { const c = cards.nth(i); await c.locator(".na-play").first().click(); await p.waitForTimeout(300); await c.screenshot({ path: out.replace(".png", `-${i}.png`) }); }
await b.close();

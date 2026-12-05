import { chromium, webkit } from "@playwright/test";

// Contact sheets of the all-topics preview: every card played to its last frame (reduced motion).
// Usage: npx tsx scripts/more/shots.mts <preview-url> <out-dir> [grade ids, comma separated] [width]
const [base, out, only, width] = process.argv.slice(2);
const b = await (process.env.WEBKIT ? webkit : chromium).launch();
const p = await b.newPage({ viewport: { width: Number(width ?? 1400), height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
await p.goto(base);
const grades = await p.$$eval(".na-tabs.grades a", (as) => as.map((a) => a.getAttribute("href")!));
for (const g of grades) {
  const gid = g.slice(1).split("/")[0];
  if (only && !only.split(",").includes(gid)) continue;
  await p.goto(base + g);
  await p.waitForTimeout(100);
  const topics = await p.$$eval(".na-tabs.topics a", (as) => as.map((a) => a.getAttribute("href")!));
  for (const t of topics) {
    await p.goto(base + t);
    await p.waitForTimeout(150);
    for (const btn of await p.$$(".na-play")) await btn.click();
    await p.waitForTimeout(150);
    const el = await p.$("main");
    await el!.screenshot({ path: `${out}/${t.slice(1).replace("/", "_")}.png` });
  }
}
await b.close();

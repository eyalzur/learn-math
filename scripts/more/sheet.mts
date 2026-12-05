import { chromium } from "@playwright/test";

// One compact contact sheet per topic: every card's prompt, end-frame animation and caption.
// Usage: npx tsx scripts/more/sheet.mts <preview-url> <out-dir> [grade ids, comma separated]
const [base, out, only] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
await p.goto(base);
const grades = await p.$$eval(".na-tabs.grades a", (as) => as.map((a) => a.getAttribute("href")!));
const COMPACT =
  ".na-hints,.na-answer,.na-play,.na-intro,.na-foot,.na-tabs,.na-count,.na-tier-note,h1{display:none!important}" +
  ".na-grid{grid-template-columns:repeat(9,1fr)!important;gap:4px!important}.na-card{padding:4px!important;gap:2px!important;border-radius:8px!important}" +
  ".na-section{padding-top:0!important;display:contents}.na-section h2{display:none}.na-page{padding:4px!important}" +
  ".na-prompt{font-size:11px!important;line-height:1.2!important}.na-caption{font-size:10px!important;min-height:0!important;margin:0!important}";
for (const g of grades) {
  const gid = g.slice(1).split("/")[0];
  if (only && !only.split(",").includes(gid)) continue;
  await p.goto(base + g);
  await p.waitForTimeout(100);
  const topics = await p.$$eval(".na-tabs.topics a", (as) => as.map((a) => a.getAttribute("href")!));
  for (const t of topics) {
    await p.goto(base + t);
    await p.reload();
    await p.waitForTimeout(150);
    for (const btn of await p.$$(".na-play")) await btn.click();
    await p.waitForTimeout(120);
    await p.addStyleTag({ content: COMPACT });
    // All tiers into one grid row run.
    await p.evaluate(() => {
      const main = document.querySelector("main")!;
      const grid = document.createElement("div");
      grid.className = "na-grid";
      document.querySelectorAll(".na-card").forEach((c) => grid.appendChild(c));
      main.prepend(grid);
    });
    await (await p.$("main .na-grid"))!.screenshot({ path: `${out}/${t.slice(1).replace("/", "_")}.png` });
  }
}
await b.close();

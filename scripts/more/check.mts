import * as React from "react";
(globalThis as unknown as { React: unknown }).React = React;
import { explainAnimation } from "/Users/yaelzur/Documents/workspace/learning-math/src/data/explainAnimation";
import { generatorOf, type TopicDef } from "/Users/yaelzur/Documents/workspace/learning-math/src/data/more/kit";
import { sceneFor } from "/Users/yaelzur/Documents/workspace/learning-math/src/components/explain-anim/scenes";
import { renderToStaticMarkup } from "react-dom/server";
const mods = process.argv.slice(2).map((p) => new URL(p, "file://" + process.cwd() + "/").href);
let bad = 0;
const seeded = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
for (const mod of mods) {
  const m = await import(mod);
  const list: TopicDef[] = Object.values(m).find((v) => Array.isArray(v)) as TopicDef[];
  for (const def of list) {
    const gen = generatorOf(def);
    for (let tier = 1; tier <= 3; tier++) {
      const rng = seeded(tier * 7919 + def.id.length);
      const errs = new Map<string, string>();
      for (let i = 0; i < 300; i++) {
        let q;
        try { q = gen(tier, rng); } catch (e) { errs.set("throw " + String(e), ""); continue; }
        const a = explainAnimation(q);
        if (!a) { errs.set(`no anim (${q.anim?.kind})`, `${q.prompt} = ${q.answer} ${JSON.stringify(q.anim)}`); continue; }
        if (!Number.isFinite(q.answer)) errs.set("answer NaN", q.prompt);
        if (q.choices && !q.choices.includes(q.answer)) errs.set("choices", q.prompt);
        try {
          const sc = sceneFor(a);
          for (const p of [0, sc.beats / 2, sc.beats]) {
            const html = renderToStaticMarkup(sc.draw(p) as any);
            if (/NaN|undefined|Infinity/.test(html)) { errs.set("draw NaN", `${q.prompt} p=${p} ${JSON.stringify(q.anim)}`); break; }
          }
          if (sc.captions.some((c) => /NaN|undefined|Infinity/.test(c))) errs.set("caption NaN", q.prompt + " | " + sc.captions.join(" | "));
          // Maths outside an LTR isolate is reordered by the bidi algorithm inside Hebrew text.
          for (const c of q.anim?.kind === "groups" ? [] : sc.captions) {
            const bare = c.replace(/⁦[^⁩]*⁩/g, "");
            if (/[\d)]\s*[=×÷+−<>≤≥]\s*[\d(?]|[=×÷]\s*\d/.test(bare)) { errs.set("caption math not isolated", c); break; }
          }
        } catch (e) { errs.set("scene throw " + String(e).slice(0, 80), `${q.prompt} ${JSON.stringify(q.anim)}`); }
        for (const t of [q.prompt, ...q.hints, q.analogy, ...q.steps.map((s) => s.label + (s.math ?? ""))]) if (/NaN|undefined|Infinity/.test(t)) errs.set("text NaN", t);
      }
      for (const [k, v] of errs) { bad++; console.log(`✗ ${def.id} T${tier}: ${k}\n    ${v.slice(0, 300)}`); }
    }
  }
}
console.log(bad ? `${bad} problems` : "all ok");

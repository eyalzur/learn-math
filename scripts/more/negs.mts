// Lists Hebrew text in the new topics where a negative number sits outside `backticks`.
import { GRADE7 } from "../../src/data/more/grade7";
import { GRADE8_MORE } from "../../src/data/more/grade8More";
import { GRADE6_MORE } from "../../src/data/more/grade6More";
import { generatorOf } from "../../src/data/more/kit";
const bare = (t: string) => /[֐-׿]/.test(t) && t.split(/`[^`]*`/).some((p) => /−\d/.test(p));
let s = 7; const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const found = new Set<string>();
for (const d of [...GRADE6_MORE, ...GRADE7, ...GRADE8_MORE]) for (const tier of [1, 2, 3]) for (let i = 0; i < 200; i++) {
  const q = generatorOf(d)(tier, rng);
  for (const t of [q.prompt, ...q.hints, q.analogy, ...q.steps.map((x) => x.label)]) if (bare(t)) found.add(`${d.id}: ${t}`);
}
console.log(found.size ? [...found].slice(0, 20).join("\n") : "none");
const q = generatorOf(GRADE7[0])(1, rng); console.log(q.prompt, "|", q.hints.join(" | "));
for (let i = 0; i < 40; i++) { const x = generatorOf(GRADE7[0])(2, rng); if (x.prompt.includes("−")) { console.log(x.prompt); break; } }

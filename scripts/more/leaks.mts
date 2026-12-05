import { grades } from "../../src/data/curriculum";
import { generatorOf } from "../../src/data/more/kit";
import { GRADE1_MORE } from "../../src/data/more/grade1More";
import { GRADE2_MORE } from "../../src/data/more/grade2More";
import { GRADE3 } from "../../src/data/more/grade3";
import { GRADE4 } from "../../src/data/more/grade4";
import { GRADE5 } from "../../src/data/more/grade5";
import { GRADE6_MORE } from "../../src/data/more/grade6More";
import { GRADE7 } from "../../src/data/more/grade7";
import { GRADE8_MORE } from "../../src/data/more/grade8More";
const ALL = [GRADE1_MORE, GRADE2_MORE, GRADE3, GRADE4, GRADE5, GRADE6_MORE, GRADE7, GRADE8_MORE].flat();
for (const t of grades.flatMap((g) => g.topicSets)) for (const l of t.levels) if (l.questions.length !== 10 && ALL.some((d) => d.title === t.title)) console.log("SHORT", t.id, l.id, l.questions.length);
const numbers = (s: string) => (s.replace(/−/g, "-").match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const shown = (q: any, t: string) => q.answerFraction ? t.includes(`${q.answerFraction[0]}/${q.answerFraction[1]}`) : numbers(t).includes(q.answer);
const seeded = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
for (const def of ALL) {
  const gen = generatorOf(def); const seen = new Set<string>();
  for (const tier of [1, 2, 3]) { const rng = seeded(tier * 7919 + def.id.length);
    for (let i = 0; i < 300; i++) { const q = gen(tier, rng); if (shown(q, q.prompt)) continue;
      for (const h of q.hints) if (shown(q, h)) { const k = def.id + h.replace(/\d+/g, "#"); if (!seen.has(k)) { seen.add(k); console.log("LEAK", def.id, tier, q.prompt, "|", h, "|", q.answer); } } } }
}

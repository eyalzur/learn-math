import { grades } from "../../src/data/curriculum";
import { explainQuestion } from "../../src/data/explain";
const seen = new Map<string, string>();
for (const g of grades) for (const t of g.topicSets) for (const l of t.levels) for (const q of l.questions) {
  const a = explainQuestion(q)!.analogy;
  const prev = seen.get(a);
  if (prev && prev !== t.title) console.log(`${q.id} [${t.title}] reuses [${prev}]: ${a}`);
  if (!prev) seen.set(a, t.title);
  if (a.length <= 10) console.log("SHORT", q.id, a);
}

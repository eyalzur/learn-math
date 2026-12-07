import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "./extra.css";
import { grades } from "../../src/data/curriculum";
import { explainAnimation } from "../../src/data/explainAnimation";
import { ExplainAnimation } from "../../src/components/explain-anim/ExplainAnimation";
import type { Question } from "../../src/data/curriculum";

// docs/features/legacy-explain-anims: one example of every pattern in the grade-6 and grade-8 topics
// that had no solution animation, drawn by the real component.
let seed = 5;
const rng = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
const cards: { topic: string; q: Question }[] = [];
for (const g of grades) {
  if (g.id !== "6" && g.id !== "8") continue;
  for (const t of g.topicSets) {
    if (!t.adaptive || !["fractions", "decimals", "percent", "ratio", "geometry", "average", "expressions", "equations", "powers", "pythagoras", "angles", "linear", "word"].includes(t.id)) continue;
    const seen = new Set<string>();
    for (let d = 1; d <= 6; d++) for (let i = 0; i < 80; i++) {
      let q: Question;
      try { q = t.adaptive.generate(d, rng); } catch { continue; }
      const a = explainAnimation(q) as { kind: string; title?: string } | null;
      if (!a) continue;
      const key = a.kind + (a.title ?? "").replace(/⁦[^⁩]*⁩/g, "");
      if (seen.has(key)) continue;
      seen.add(key);
      cards.push({ topic: `${g.label} · ${t.title}`, q });
    }
  }
}

function Page() {
  return (
    <div className="la" dir="rtl">
      <h1>אנימציות פתרון חדשות — {cards.length} דוגמאות</h1>
      {cards.map(({ topic, q }, i) => (
        <div className="la-card" key={i}>
          <p className="la-t">{topic}</p>
          <p className="la-q">{q.prompt.replace(/`/g, "")} <bdi dir="ltr">= {q.answer}</bdi></p>
          <ExplainAnimation anim={explainAnimation(q)!} />
        </div>
      ))}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Page />);

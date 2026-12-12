import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { ExplainAnimation } from "../../src/components/explain-anim/ExplainAnimation";
import type { ExplainAnimation as Anim } from "../../src/data/explainAnimation";

// Review harness for docs/features/stairs-pie-animations: the real animation block, one card per pattern.
const cards: { title: string; q: string; anim: Anim }[] = [
  { title: "כיתה א׳ · חיבור", q: "5 + 3 = ?", anim: { kind: "add", a: 5, b: 3 } },
  { title: "כיתה א׳ · חיבור דרך 10", q: "8 + 5 = ?", anim: { kind: "add", a: 8, b: 5 } },
  { title: "כיתה א׳ · חיסור", q: "9 − 4 = ?", anim: { kind: "sub", a: 9, b: 4 } },
  { title: "כיתה א׳ · חיסור דרך 10", q: "15 − 8 = ?", anim: { kind: "sub", a: 15, b: 8 } },
  { title: "כיתה ב׳ · סדרה עולה", q: "4, 6, ?, 10, 12", anim: { kind: "sequence", terms: [4, 6, 8, 10, 12], gap: 2 } },
  { title: "כיתה ב׳ · סדרה יורדת", q: "30, 25, 20, ?, 10", anim: { kind: "sequence", terms: [30, 25, 20, 15, 10], gap: 3 } },
  { title: "כיתה ד׳ · חיבור שברים", q: "3/8 + 2/8 = ?", anim: { kind: "fracAdd", a: [3, 8], b: [2, 8], op: "+", den: 8 } as Anim },
  { title: "כיתה ד׳ · חיסור שברים", q: "7/10 − 3/10 = ?", anim: { kind: "fracAdd", a: [7, 10], b: [3, 10], op: "-", den: 10 } as Anim },
  { title: "כיתה ד׳ · יותר משלם", q: "5/6 + 4/6 = ?", anim: { kind: "fracAdd", a: [5, 6], b: [4, 6], op: "+", den: 6 } as Anim },
  { title: "כיתה ד׳ · הרחבה", q: "3/4 = ?/8", anim: { kind: "fracEquiv", f: [3, 4], toDen: 8 } as Anim },
  { title: "כיתה ד׳ · צמצום", q: "6/8 = ?/4", anim: { kind: "fracEquiv", f: [6, 8], toDen: 4 } as Anim },
  { title: "32 חלקים", q: "12/32 + 9/32 = ?", anim: { kind: "fracAdd", a: [12, 32], b: [9, 32], op: "+", den: 32 } as Anim },
];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main className="cloud-kids-scope" style={{ maxWidth: 440, margin: "0 auto", padding: "16px 12px 40px", display: "flex", flexDirection: "column", gap: 18 }}>
      <h1 style={{ fontSize: 22, margin: 0 }}>כדור על מדרגות ופאי שנחתך</h1>
      <p style={{ margin: 0 }}>לוחצים "הראו לי" בכל כרטיס.</p>
      {cards.map((c) => (
        <section key={c.title} style={{ background: "#fff", borderRadius: 18, padding: 14, boxShadow: "0 2px 10px rgba(92,42,82,.1)" }}>
          <h2 style={{ fontSize: 17, margin: "0 0 4px" }}>{c.title}</h2>
          <div style={{ direction: "ltr", textAlign: "center", fontSize: 22, fontWeight: 700, fontFamily: "Rubik", margin: "4px 0 10px" }}>{c.q}</div>
          <ExplainAnimation anim={c.anim} />
        </section>
      ))}
    </main>
  </StrictMode>,
);

import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "./style.css";
import { grades, type Question } from "../../src/data/curriculum";
import { buildExplanation } from "../../src/data/questionExplanation";
import { sceneFor } from "../../src/components/explain-anim/scenes";
import { withNikud } from "../../src/data/nikud";
import { NIKUD_FIXES } from "../../src/data/nikudFixes";

/**
 * Preview of nikud on grades א׳ and ב׳: real questions from every topic (the first written
 * question of each level), with their hints, explanation steps, analogy and animation
 * captions — the same text the app shows, vowelled by src/data/nikud.ts.
 */

const clean = (s: string) => s.replace(/`/g, "");
type Block = { label: string; lines: string[] };

function blocksOf(q: Question): Block[] {
  const b = buildExplanation(q);
  const captions = b.anim ? sceneFor(b.anim).captions.map((c) => c.split("\n")[0]) : [];
  return [
    { label: "השאלה", lines: [q.prompt] },
    { label: "רמזים", lines: [...q.hints] },
    { label: "איך פותרים?", lines: [b.method ?? "", ...(b.explanation?.steps.map((s) => s.label) ?? [])].filter(Boolean) },
    { label: "כמו ב…", lines: [b.explanation?.analogy ?? ""].filter(Boolean) },
    { label: "כיתובי האנימציה", lines: captions },
  ].filter((x) => x.lines.length);
}

function Card({ q, on }: { q: Question; on: boolean }) {
  return (
    <article className="nk-card">
      {blocksOf(q).map((b) => (
        <section key={b.label}>
          <h4>{b.label}</h4>
          {b.lines.map((l, i) => (
            <p key={i} className={b.label === "השאלה" ? "nk-prompt" : ""}>{clean(on ? withNikud(l) : l)}</p>
          ))}
        </section>
      ))}
    </article>
  );
}

function App() {
  const [on, setOn] = useState(true);
  const [gradeId, setGrade] = useState("1");
  const grade = grades.find((g) => g.id === gradeId)!;
  return (
    <main className="nk">
      <header>
        <h1>ניקוד בכיתות א׳ ו-ב׳</h1>
        <p>שאלות אמיתיות מכל נושא, עם הרמזים, ההסבר וכיתובי האנימציה. הכפתור מחליף בין עם ניקוד לבלי.</p>
        <div className="nk-bar">
          {["1", "2"].map((id) => (
            <button key={id} className={id === gradeId ? "on" : ""} onClick={() => setGrade(id)}>{id === "1" ? "כיתה א׳" : "כיתה ב׳"}</button>
          ))}
          <button className="nk-toggle" onClick={() => setOn(!on)}>{on ? "עם ניקוד ✓" : "בלי ניקוד"}</button>
        </div>
      </header>
      {grade.topicSets.map((t) => (
        <section key={t.title} id={`topic-${t.id}`}>
          <h2>{t.title}</h2>
          {(t.levels ?? []).map((l) => l.questions[0]).filter(Boolean).map((q) => <Card key={q.id} q={q} on={on} />)}
        </section>
      ))}
      <section>
        <h2>מילים שתוקנו ביד</h2>
        <p>הניקוד האוטומטי טעה במילים האלה בהקשר של חשבון, ולכן הן מנוקדות תמיד כך:</p>
        <p className="nk-fixes">{Object.values(NIKUD_FIXES).join(" · ")}</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);

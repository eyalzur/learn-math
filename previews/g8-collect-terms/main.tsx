import { createRoot } from "react-dom/client";
import { useRef, useState } from "react";
import "../../src/index.css";
import "../../src/App.css";
import "./extra.css";
import { grades, type Question } from "../../src/data/curriculum";
import { generateExpressionsQuestion } from "../../src/data/adaptiveExpressions";
import { buildExplanation } from "../../src/data/questionExplanation";
import { QuestionExplanation } from "../../src/components/QuestionExplanation";

// docs/features/g8-collect-terms-no-analogy: one card per pattern, drawn by the real panel.
let seed = 9;
const rng = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
const gen = (want: (p: string) => boolean): Question => {
  for (let i = 0; i < 2000; i++) { const q = generateExpressionsQuestion(1 + (i % 5), rng); if (want(q.prompt)) return q; }
  throw new Error("no such question");
};
const g8 = grades.find((g) => g.id === "8")!;
const fixed = g8.topicSets.flatMap((t) => t.levels.flatMap((l) => l.questions)).find((q) => q.prompt.startsWith("כנסו איברים"))!;
const cards: { id: string; label: string; q: Question; analogy: boolean }[] = [
  { id: "gen-sub", label: "כנסו איברים — חיסור (השאלה מהצילום שלך)", q: gen((p) => p.startsWith("כנסו איברים") && p.includes("−")), analogy: false },
  { id: "gen-add", label: "כנסו איברים — חיבור", q: gen((p) => p.startsWith("כנסו איברים") && p.includes("+")), analogy: false },
  { id: fixed.id, label: "כנסו איברים — שאלה קבועה", q: fixed, analogy: false },
  { id: "gen-subst", label: "לשם השוואה: הצבה — נשארה הדוגמה", q: gen((p) => p.startsWith("כמה זה")), analogy: true },
];

function Page() {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const ref = useRef<HTMLTextAreaElement>(null);
  const all = cards.filter((c) => notes[c.id]?.trim()).map((c) => `[g8-collect-terms] ${c.id} — ${c.label}: ${notes[c.id].trim()}`).join("\n");
  const copy = () => {
    navigator.clipboard?.writeText(all).catch(() => {});
    ref.current?.select(); ref.current?.setSelectionRange(0, all.length); document.execCommand("copy");
  };
  return (
    <div className="ct" dir="rtl">
      <h1>כיתה ח׳ · ביטויים אלגבריים · ההסבר אחרי טעות</h1>
      <p className="ct-sub">בשאלות "כנסו איברים" ההסבר נגמר בשלבים, בלי שורת 💡. בשאר השאלות היא נשארת.</p>
      {cards.map((c) => (
        <div className="ct-card" key={c.id}>
          <p className="ct-t">{c.label}</p>
          <span className={`ct-tag ${c.analogy ? "yes" : "no"}`}>{c.analogy ? "עם 💡" : "בלי 💡"}</span>
          <p className="ct-q">{c.q.prompt.replace(/`/g, "")} <bdi dir="ltr">({c.q.answer})</bdi></p>
          <QuestionExplanation bundle={buildExplanation(c.q)} />
          <textarea placeholder="הערות" value={notes[c.id] ?? ""} onChange={(e) => setNotes({ ...notes, [c.id]: e.target.value })} />
        </div>
      ))}
      <div className="ct-sum"><textarea ref={ref} readOnly value={all} placeholder="ההערות שלך יופיעו כאן" /><button onClick={copy}>העתק הכל</button></div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Page />);

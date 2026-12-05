import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "./style.css";
import { segmented } from "../../src/components/segmented";

/**
 * Mock of a fraction key on the number pad (docs/features/all-grades-topics): the "." key
 * becomes a fraction key in fraction topics. Tapping it turns the answer into a numerator
 * over a denominator; the next digits go below the line. Equivalent fractions count as
 * right, except where the question asks to simplify.
 */

type Frac = { n: number; d: number };
type Demo = { prompt: string; answer: Frac; simplest?: boolean; note: string };

const DEMOS: Demo[] = [
  { prompt: "`1/4 + 5/8 = ?`", answer: { n: 7, d: 8 }, note: "מכנים שונים — הילד צריך למצוא בעצמו את המכנה המשותף. גם `14/16` נכון." },
  { prompt: "צמצמו עד הסוף: `6/8`", answer: { n: 3, d: 4 }, simplest: true, note: "כאן מבקשים לצמצם: `3/4` נכון, ועל `6/8` הוא שומע שאפשר לצמצם עוד." },
  { prompt: "מה גדול יותר: `3/4` או `5/8`? כתבו את הגדול.", answer: { n: 3, d: 4 }, note: "השוואה: כותבים את השבר עצמו, בלי \"כתבו את המונה\"." },
  { prompt: "כמה חצאים יש ב-3 שלמים?", answer: { n: 6, d: 1 }, note: "תשובה שלמה — מקלידים מספר רגיל, כמו היום. כפתור השבר פשוט לא נלחץ." },
];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** The typed answer: "7" or "7/8" or "7/" (denominator still empty). */
function parse(s: string): Frac | null {
  if (!s) return null;
  const [a, b] = s.split("/");
  if (b === undefined) return /^\d+$/.test(a) ? { n: Number(a), d: 1 } : null;
  if (!/^\d+$/.test(a) || !/^\d+$/.test(b) || Number(b) === 0) return null;
  return { n: Number(a), d: Number(b) };
}

function judge(typed: string, demo: Demo): { ok: boolean; text: string } {
  const f = parse(typed);
  if (!f) return { ok: false, text: typed.endsWith("/") ? "חסר המכנה — הקלידו את המספר שמתחת לקו." : "הקלידו תשובה." };
  const same = f.n * demo.answer.d === demo.answer.n * f.d;
  if (!same) return { ok: false, text: "לא בדיוק. נסו שוב." };
  if (demo.simplest && gcd(f.n, f.d) !== 1) return { ok: false, text: "נכון, אבל אפשר לצמצם עוד." };
  return { ok: true, text: "נכון!" };
}

/** The answer field: a plain number, or a stacked fraction with the active box outlined. */
function AnswerBox({ value }: { value: string }) {
  if (!value.includes("/")) return <div className="fp-box">{value || <span className="fp-ghost">?</span>}</div>;
  const [n, d] = value.split("/");
  return (
    <div className="fp-box fp-frac" aria-label={`שבר: ${n} חלקי ${d || "?"}`}>
      <span className="fp-num">{n || <span className="fp-ghost">?</span>}</span>
      <span className="fp-bar" />
      <span className="fp-den fp-active">{d || <span className="fp-ghost">?</span>}</span>
    </div>
  );
}

/** The real pad's look (.number-pad), with the "." key swapped for a fraction key. */
function FractionPad({ onKey }: { onKey: (k: string) => void }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "frac", "0", "⌫"];
  return (
    <div className="number-pad">
      {keys.map((k) => (
        <button key={k} type="button" className={`number-pad-button${k === "frac" ? " fp-frac-key" : ""}`} aria-label={k === "frac" ? "שבר" : k === "⌫" ? "מחיקת ספרה" : undefined} onClick={() => onKey(k)}>
          {k === "frac" ? (
            <svg viewBox="0 0 24 28" width="20" height="24" aria-hidden="true">
              <rect x="5" y="2" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M 2 14 H 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <rect x="5" y="17" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          ) : (
            k
          )}
        </button>
      ))}
    </div>
  );
}

function Card({ demo }: { demo: Demo }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const onKey = (k: string) => {
    setResult(null);
    setValue((v) => {
      if (k === "⌫") return v.slice(0, -1);
      if (k === "frac") return v && !v.includes("/") ? v + "/" : v; // needs a numerator first, and only one line
      return v + k;
    });
  };
  return (
    <article className="fp-card">
      <p className="fp-prompt">{segmented(demo.prompt)}</p>
      <div className="fp-row">
        <AnswerBox value={value} />
        <button type="button" className="fp-check" onClick={() => setResult(judge(value, demo))}>בדיקה</button>
      </div>
      {result && <p className={`fp-result${result.ok ? " ok" : ""}`}>{result.text}</p>}
      <FractionPad onKey={onKey} />
      <p className="fp-note">{segmented(demo.note)}</p>
    </article>
  );
}

function Page() {
  return (
    <main className="fp-page">
      <h1>כפתור שבר במקלדת — הדגמה</h1>
      <p className="fp-intro">
        בנושאי שברים, כפתור הנקודה מתחלף בכפתור שבר. מקלידים את המונה, לוחצים על כפתור השבר, ומקלידים את המכנה. נסו בעצמכם בכל אחת מהשאלות.
      </p>
      <div className="fp-grid">
        {DEMOS.map((d) => <Card key={d.prompt} demo={d} />)}
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);

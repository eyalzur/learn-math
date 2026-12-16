import { StrictMode, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../numbers-anim/style.css";
import "./extra.css";
import type { Question } from "../../src/data/curriculum";
import { explainAnimation } from "../../src/data/explainAnimation";
import { sceneFor } from "../../src/components/explain-anim/scenes";
import { useScenePlayer, SceneSvg } from "../../src/components/explain-anim/ExplainPlayer";
import "../../src/components/explain-anim/explainAnim.css";
import { segmented } from "../../src/components/segmented";
import { generatorOf, type TopicDef } from "../../src/data/more/kit";
import { GRADE1_EXTRA } from "../../src/data/more/grade1Extra";
import { GRADE2_EXTRA } from "../../src/data/more/grade2Extra";
import { GRADE3_EXTRA } from "../../src/data/more/grade3Extra";
import { GRADE4_EXTRA } from "../../src/data/more/grade4Extra";
import { GRADE5_EXTRA } from "../../src/data/more/grade5Extra";
import { GRADE6_EXTRA } from "../../src/data/more/grade6Extra";
import { GRADE7_EXTRA } from "../../src/data/more/grade7Extra";
import { GRADE8_EXTRA } from "../../src/data/more/grade8Extra";
import { ChoiceButtons } from "../../src/components/ChoiceButtons";
import "../../src/App.css";

/**
 * Review page for docs/features/curriculum-topics-2 (77 more topics): per topic,
 * questions from each of its three levels (fixed seed, so the page is the same every
 * visit), with hints, steps and the explanation animation, drawn by the app's real components.
 */

const GRADES: { id: string; label: string; note: string; topics: TopicDef[] }[] = [
  { id: "1", label: "א׳", note: "", topics: GRADE1_EXTRA },
  { id: "2", label: "ב׳", note: "", topics: GRADE2_EXTRA },
  { id: "3", label: "ג׳", note: "", topics: GRADE3_EXTRA },
  { id: "4", label: "ד׳", note: "", topics: GRADE4_EXTRA },
  { id: "5", label: "ה׳", note: "", topics: GRADE5_EXTRA },
  { id: "6", label: "ו׳", note: "", topics: GRADE6_EXTRA },
  { id: "7", label: "ז׳", note: "", topics: GRADE7_EXTRA },
  { id: "8", label: "ח׳", note: "", topics: GRADE8_EXTRA },
].map((g) => ({ ...g, note: `${g.topics.length} נושאים חדשים, אחרי הקיימים` }));
const PER_TIER = 3;

type Q = Question & { steps?: { label: string; math?: string }[] };

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const cache = new Map<string, Q[]>();
function samples(def: TopicDef, tier: number): Q[] {
  const k = `${def.id}/${tier}`;
  if (!cache.has(k)) cache.set(k, makeSamples(def, tier));
  return cache.get(k)!;
}
function makeSamples(def: TopicDef, tier: number): Q[] {
  const gen = generatorOf(def), rng = seeded(tier * 1009 + def.id.length * 31 + 7), out: Q[] = [], seen = new Set<string>(), kinds = new Map<string, number>();
  for (let i = 0; out.length < PER_TIER && i < 400; i++) {
    const q = gen(tier, rng) as Q;
    const k = q.anim?.kind ?? "";
    // Prefer variety: a second question of the same picture only after other pictures had a turn.
    if (seen.has(q.prompt) || ((kinds.get(k) ?? 0) >= 2 && i < 200)) continue;
    seen.add(q.prompt);
    kinds.set(k, (kinds.get(k) ?? 0) + 1);
    out.push(q);
  }
  return out;
}

function Card({ q, note, onNote }: { q: Q; note: string; onNote: (v: string) => void }) {
  const scene = useMemo(() => {
    const a = explainAnimation(q);
    return a ? sceneFor(a) : null;
  }, [q]);
  return (
    <article className="na-card">
      <header className="na-card-head">
        <h3 className="na-prompt">{/^[\d\s+−×÷.,()-]+$/.test(q.prompt) ? <span dir="ltr">{q.prompt}</span> : segmented(q.prompt)}</h3>
      </header>
      {q.options && (
        <ChoiceButtons
          items={q.options.map((label, value) => ({ label, value }))}
          answer={q.answer}
          chosen={q.answer}
          feedback="correct"
          onChoose={() => {}}
        />
      )}
      {scene ? <Player q={q} scene={scene} /> : <p className="na-caption">⚠️ אין אנימציה</p>}
      <label className="ct-note">
        הערה על השאלה הזו
        <textarea value={note} onChange={(e) => onNote(e.target.value)} rows={2} placeholder="מה לא טוב כאן? (נשמר לבד)" />
      </label>
    </article>
  );
}

function ansText(q: Q): string {
  if (q.options) return q.options[q.answer];
  if (q.answerFraction) return `${q.answerFraction[0]}/${q.answerFraction[1]}`;
  return String(q.answer).replace("-", "−");
}

const NOTES_KEY = "ct2-notes";
function loadNotes(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(NOTES_KEY) ?? "{}"); } catch { return {}; }
}

function Player({ q, scene }: { q: Q; scene: NonNullable<ReturnType<typeof sceneFor>> }) {
  const { p, started, done, caption, play } = useScenePlayer(scene);
  return (
    <>
      <SceneSvg scene={scene} p={p} />
      <p className="na-caption" aria-live="polite">{caption ?? "לחצו על ״הראו לי״ ונראה איך פותרים."}</p>
      <p className="na-hints">רמזים: {q.hints.map((h, i) => <span key={i}>{i > 0 && " · "}{segmented(h)}</span>)}</p>
      <div className={`na-answer${done ? " on" : ""}`}>
        <span className={`na-answer-num${ansText(q).length > 4 ? " longer" : ansText(q).length > 3 ? " long" : ""}`} dir="ltr">{ansText(q)}</span>
        <span className="na-steps">
          {(q.steps ?? []).map((s, i) => (
            <span key={i}>
              {s.label}
              {s.math && <> <span className="na-math" dir="ltr">{s.math}</span></>}
            </span>
          ))}
        </span>
      </div>
      <button className="na-play" type="button" onClick={play}>
        {!started ? "הראו לי" : done ? "שוב" : "מההתחלה"}
      </button>
    </>
  );
}

const fromHash = () => {
  const [g, t] = location.hash.slice(1).split("/");
  const grade = GRADES.find((x) => x.id === g) ?? GRADES[0];
  const topic = grade.topics.find((x) => x.id === t) ?? grade.topics[0];
  return { grade, topic };
};

function Demo() {
  const [{ grade, topic }, set] = useState(fromHash);
  const [notes, setNotes] = useState<Record<string, string>>(loadNotes);
  const allRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState("");
  const setNote = (id: string, v: string) => {
    const next = { ...notes, [id]: v };
    setNotes(next);
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(next)); } catch { /* sandboxed */ }
  };
  // Notes are keyed "<topic id>/<tier>/<n>"; a key without "/" is a topic note from the earlier page.
  const compiled = GRADES.flatMap((g) => g.topics.flatMap((t) => {
    const lines: string[] = [];
    if (notes[t.id]?.trim()) lines.push(`[כיתה ${g.label}] ${t.id} — ${t.title} (כל הנושא): ${notes[t.id].trim()}`);
    [1, 2, 3].forEach((tier) => samples(t, tier).forEach((q, n) => {
      const v = notes[`${t.id}/${tier}/${n + 1}`]?.trim();
      if (v) lines.push(`[כיתה ${g.label}] ${t.id} — ${t.title} · רמה ${tier} · שאלה ${n + 1} ("${q.prompt.replace(/[\u2066-\u2069]/g, "")}", תשובה ${ansText(q)}): ${v}`);
    }));
    return lines;
  })).join("\n");
  const copyAll = () => {
    const el = allRef.current;
    let ok = false;
    if (el) { el.select(); el.setSelectionRange(0, el.value.length); try { ok = document.execCommand("copy"); } catch { ok = false; } }
    navigator.clipboard?.writeText(compiled).then(() => setCopied("הועתק"), () => setCopied(ok ? "הועתק" : "סומן — Ctrl/Cmd+C"));
    setCopied(ok ? "הועתק" : "סומן — Ctrl/Cmd+C");
  };
  useEffect(() => {
    const on = () => { set(fromHash()); scrollTo({ top: 0 }); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const tiers = useMemo(() => [1, 2, 3].map((t) => samples(topic, t)), [topic]);
  const total = GRADES.reduce((s, g) => s + g.topics.length, 0);
  return (
    <main className="na-page">
      <h1>עוד {total} נושאים — כיתות א׳ עד ח׳</h1>
      <p className="na-intro">
        לפי תוכנית הלימודים של משרד החינוך. בכל נושא שלוש רמות, ובכל רמה שאלות לדוגמה מהמחולל: הרמזים, השלבים והאנימציה של "איך פותרים?". שאלות עם כפתורים מראות את הכפתורים, והתשובה הנכונה מסומנת. מתחת לכל שאלה יש מקום להערה; בסוף לוחצים "העתיקו את כל ההערות" ומדביקים לי.
      </p>
      <nav className="na-tabs grades" aria-label="כיתה">
        {GRADES.map((g) => (
          <a key={g.id} href={`#${g.id}/${g.topics[0].id}`} aria-current={g.id === grade.id ? "page" : undefined}>{g.label}</a>
        ))}
      </nav>
      <p className="na-count">כיתה {grade.label}: {grade.note}</p>
      <nav className="na-tabs topics" aria-label="נושא">
        {grade.topics.map((t) => (
          <a key={t.id} href={`#${grade.id}/${t.id}`} aria-current={t.id === topic.id ? "page" : undefined}>{t.title}</a>
        ))}
      </nav>
      {tiers.map((qs, i) => (
        <section key={`${topic.id}-${i}`} className="na-section">
          <h2>רמה {i + 1}</h2>
          <p className="na-tier-note">{topic.tierNotes[i]}</p>
          <div className="na-grid">
            {qs.map((q, n) => {
              const key = `${topic.id}/${i + 1}/${n + 1}`;
              return <Card key={q.id} q={q} note={notes[key] ?? ""} onNote={(v) => setNote(key, v)} />;
            })}
          </div>
        </section>
      ))}
      <aside className="ct-summary">
        <strong>ההערות שלכם ({compiled ? compiled.split("\n").length : 0}) — מכל הנושאים</strong>
        <textarea ref={allRef} readOnly value={compiled} rows={2} aria-label="כל ההערות" />
        <button type="button" onClick={copyAll}>העתיקו את כל ההערות</button> <span>{copied}</span>
      </aside>
      <p className="na-foot">דף תצוגה בלבד. השאלות נוצרות מהמחוללים החדשים, והכפתורים והאנימציות מצוירים ברכיבים של האפליקציה (ענף feature/curriculum-topics-2).</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

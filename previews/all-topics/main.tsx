import { StrictMode, useEffect, useMemo, useState } from "react";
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
import { GRADE1_MORE } from "../../src/data/more/grade1More";
import { GRADE2_MORE } from "../../src/data/more/grade2More";
import { GRADE3 } from "../../src/data/more/grade3";
import { GRADE4 } from "../../src/data/more/grade4";
import { GRADE5 } from "../../src/data/more/grade5";
import { GRADE6_MORE } from "../../src/data/more/grade6More";
import { GRADE7 } from "../../src/data/more/grade7";
import { GRADE8_MORE } from "../../src/data/more/grade8More";

/**
 * Preview of every new topic, grades א׳–ח׳ (docs/features/all-grades-topics): per topic,
 * questions from each of its three levels (fixed seed, so the page is the same every
 * visit), with hints, steps and the explanation animation, drawn by the app's real components.
 */

const GRADES: { id: string; label: string; note: string; topics: TopicDef[] }[] = [
  { id: "1", label: "א׳", note: "6 נושאים חדשים, אחרי 5 הקיימים", topics: GRADE1_MORE },
  { id: "2", label: "ב׳", note: "3 נושאים חדשים, אחרי 9 הקיימים", topics: GRADE2_MORE },
  { id: "3", label: "ג׳", note: "כיתה חדשה — 9 נושאים", topics: GRADE3 },
  { id: "4", label: "ד׳", note: "כיתה חדשה — 9 נושאים", topics: GRADE4 },
  { id: "5", label: "ה׳", note: "כיתה חדשה — 9 נושאים", topics: GRADE5 },
  { id: "6", label: "ו׳", note: "7 נושאים חדשים, אחרי 6 הקיימים", topics: GRADE6_MORE },
  { id: "7", label: "ז׳", note: "כיתה חדשה — 9 נושאים", topics: GRADE7 },
  { id: "8", label: "ח׳", note: "5 נושאים חדשים, אחרי 7 הקיימים", topics: GRADE8_MORE },
];
const PER_TIER = 3;

type Q = Question & { steps?: { label: string; math?: string }[] };

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function samples(def: TopicDef, tier: number): Q[] {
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

function Card({ q }: { q: Q }) {
  const scene = useMemo(() => {
    const a = explainAnimation(q);
    return a ? sceneFor(a) : null;
  }, [q]);
  return (
    <article className="na-card">
      <header className="na-card-head">
        <h3 className="na-prompt">{/^[\d\s+−×÷.,()-]+$/.test(q.prompt) ? <span dir="ltr">{q.prompt}</span> : segmented(q.prompt)}</h3>
      </header>
      {q.choices && (
        <div className="na-choices">{q.choices.map((c) => <span key={c}>{String(c).replace("-", "−")}</span>)}</div>
      )}
      {scene ? <Player q={q} scene={scene} /> : <p className="na-caption">⚠️ אין אנימציה</p>}
    </article>
  );
}

function Player({ q, scene }: { q: Q; scene: NonNullable<ReturnType<typeof sceneFor>> }) {
  const { p, started, done, caption, play } = useScenePlayer(scene);
  return (
    <>
      <SceneSvg scene={scene} p={p} />
      <p className="na-caption" aria-live="polite">{caption ?? "לחצו על ״הראו לי״ ונראה איך פותרים."}</p>
      <p className="na-hints">רמזים: {q.hints.map((h, i) => <span key={i}>{i > 0 && " · "}{segmented(h)}</span>)}</p>
      <div className={`na-answer${done ? " on" : ""}`}>
        <span className={`na-answer-num${String(q.answer).length > 4 ? " longer" : String(q.answer).length > 3 ? " long" : ""}`} dir="ltr">{String(q.answer).replace("-", "−")}</span>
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
  useEffect(() => {
    const on = () => { set(fromHash()); scrollTo({ top: 0 }); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const tiers = useMemo(() => [1, 2, 3].map((t) => samples(topic, t)), [topic]);
  const total = GRADES.reduce((s, g) => s + g.topics.length, 0);
  return (
    <main className="na-page">
      <h1>כל הנושאים החדשים — כיתות א׳ עד ח׳</h1>
      <p className="na-intro">
        {total} נושאים חדשים. בכל נושא שלוש רמות, ובכל רמה שאלות לדוגמה מהמחולל, עם הרמזים, השלבים והאנימציה של "איך פותרים?". האנימציה מתחילה רק בלחיצה.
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
            {qs.map((q) => <Card key={q.id} q={q} />)}
          </div>
        </section>
      ))}
      <p className="na-foot">דף תצוגה בלבד. השאלות נוצרות כאן מהמחוללים החדשים, והאנימציות מצוירות ברכיבים של האפליקציה. עוד לא באפליקציה.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

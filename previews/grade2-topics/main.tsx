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
import { generateMeasureQuestion } from "../../src/data/adaptiveMeasure";
import { generateHalvesQuestion } from "../../src/data/adaptiveHalves";
import { generateWord100Question } from "../../src/data/adaptiveWord100";
import { generateParityQuestion } from "../../src/data/adaptiveParity";

/**
 * Preview of four new grade-2 topics: questions from the new generators (fixed seed, so
 * the page is the same every visit), each with its hints, steps and explanation animation,
 * drawn by the app's real components.
 */

type Q = Question & { steps?: { label: string; math?: string }[] };
type Section = { id: string; title: string; idea: string; questions: Q[] };
type Gen = (d: number, rng?: () => number) => Question;

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function generated(g: Gen, difficulty: number, count: number, seed: number, keep: (q: Q) => boolean = () => true): Q[] {
  const rng = seeded(seed), out: Q[] = [], seen = new Set<string>();
  for (let i = 0; out.length < count && i < 600; i++) {
    const q = g(difficulty, rng) as Q;
    if (keep(q) && !seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); }
  }
  return out;
}
const kind = (k: string) => (q: Q) => q.anim?.kind === k;

const TOPICS: { id: string; title: string; sections: Section[] }[] = [
  {
    id: "measure", title: "מדידות וכסף",
    sections: [
      { id: "m-coins1", title: "רמה 1: מטבעות מסוג אחד (עד 20)", idea: "סופרים בקפיצות של ערך המטבע. כל מטבע נדלק, ומתחתיו כמה יש עד עכשיו.", questions: generated(generateMeasureQuestion, 1, 3, 101, kind("coins")) },
      { id: "m-ruler1", title: "רמה 1: סרגל קצר", idea: "הדבר לא מתחיל ב-0, אז המספר בסוף הוא לא האורך. סופרים את הסנטימטרים אחד-אחד.", questions: generated(generateMeasureQuestion, 1, 2, 102, kind("ruler")) },
      { id: "m-coins2", title: "רמה 2: ארנק עם מטבעות שונים (עד 50)", idea: "מסדרים מהגדול לקטן וסופרים.", questions: generated(generateMeasureQuestion, 2, 3, 103, kind("coins")) },
      { id: "m-ruler2", title: "רמה 2: סרגל עד 20", idea: "אותו דבר, מספרים גדולים יותר.", questions: generated(generateMeasureQuestion, 2, 2, 104, kind("ruler")) },
      { id: "m-count", title: "רמה 3: עודף, עד מטר, כמה כבד יותר (עד 100)", idea: "סופרים מהמספר הקטן לגדול: קודם עד העשרת, אחר כך עשרות שלמות, ואז מה שנשאר. הקפיצות מתחברות לתשובה.", questions: [...generated(generateMeasureQuestion, 3, 6, 105, kind("countUp"))] },
    ],
  },
  {
    id: "halves", title: "חצי ורבע",
    sections: [
      { id: "h-half", title: "רמה 1: חצי (עד 20)", idea: "מחלקים לשתי קבוצות שוות, סיבוב אחרי סיבוב (כמו בחילוק).", questions: generated(generateHalvesQuestion, 1, 3, 201) },
      { id: "h-quarter", title: "רמה 2: רבע", idea: "מחלקים לארבע קבוצות שוות.", questions: generated(generateHalvesQuestion, 2, 3, 202, kind("share")) },
      { id: "h-tens", title: "רמה 3: חצי של עשרות שלמות (עד 100)", idea: "המוטות מתחלקים לשני צדדים, אחד לכל צד. אם נשאר מוט אחד באמצע, הוא נשבר לשתי חמישיות.", questions: generated(generateHalvesQuestion, 3, 4, 205, kind("halfTens")) },
      { id: "h-three", title: "רמה 3: שלושה רבעים", idea: "קודם רבע (ארבע קבוצות), ואז מסמנים שלוש קבוצות ומחברים.", questions: generated(generateHalvesQuestion, 3, 2, 203, kind("fractionOf")) },
      { id: "h-pie", title: "רמה 3: כמה חלקים בשלם", idea: "עיגול נחתך לחלקים שווים, והחלקים נספרים.", questions: generated(generateHalvesQuestion, 3, 4, 204, kind("pie")) },
    ],
  },
  {
    id: "word", title: "בעיות מילוליות עד 100",
    sections: [
      { id: "w1", title: "רמה 1: חיבור וחיסור עד 20", idea: "אותה אנימציה כמו בכיתה א׳: קוביות על ישר המספרים.", questions: generated(generateWord100Question, 1, 4, 301) },
      { id: "w2", title: "רמה 2: חיבור, חיסור וכמה יותר — עד 100", idea: "טבלת עשרות ויחידות, כמו בחיבור וחיסור עד 100.", questions: generated(generateWord100Question, 2, 4, 302) },
      { id: "w3", title: "רמה 3: כפל וחילוק", idea: "קבוצות שוות לכפל, חלוקה בסיבובים לחילוק — כמו בנושא כפל וחילוק.", questions: generated(generateWord100Question, 3, 4, 303) },
    ],
  },
  {
    id: "parity", title: "זוגי, אי-זוגי וסדרות",
    sections: [
      { id: "p-pairs", title: "רמה 1: הזוגי / האי-זוגי הבא (עד 20)", idea: "מסדרים את הקוביות בזוגות. אם נשארה אחת לבד (צהובה) — אי-זוגי. מוסיפים קוביות עד המספר המבוקש.", questions: generated(generateParityQuestion, 1, 4, 401) },
      { id: "p-next", title: "רמה 2: המספר הבא בסדרה (עד 100)", idea: "המספרים על הקו, קפיצות שוות ביניהם, והקפיצה האחרונה נוחתת על התשובה.", questions: generated(generateParityQuestion, 2, 4, 402) },
      { id: "p-gap", title: "רמה 3: מספר חסר, וסדרות יורדות", idea: "אותו דבר, והחסר יכול להיות באמצע. בסדרה יורדת הקפיצות הן מינוס.", questions: generated(generateParityQuestion, 3, 4, 403) },
    ],
  },
];

function Card({ q }: { q: Q }) {
  const scene = useMemo(() => {
    const a = explainAnimation(q);
    if (!a) throw new Error(`no animation for ${q.id}`);
    return sceneFor(a);
  }, [q]);
  const { p, started, done, caption, play } = useScenePlayer(scene);
  const bare = /^[\d\s+−×÷-]+$/.test(q.prompt);
  return (
    <article className="na-card">
      <header className="na-card-head">
        <h3 className="na-prompt">{bare ? <span dir="ltr">{q.prompt}</span> : q.prompt}</h3>
      </header>
      <SceneSvg scene={scene} p={p} />
      <p className="na-caption" aria-live="polite">{caption ?? "לחצו על ״הראו לי״ ונראה איך פותרים."}</p>
      <p className="na-hints">רמזים: {q.hints.map((h) => h.replaceAll("`", "")).join(" · ")}</p>
      <div className={`na-answer${done ? " on" : ""}`}>
        <span className="na-answer-num">{q.answer}</span>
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
    </article>
  );
}

const topicFromHash = () => {
  const h = location.hash.slice(1);
  return TOPICS.find((t) => t.id === h || t.sections.some((s) => s.id === h))?.id ?? TOPICS[0].id;
};

function Demo() {
  const [id, setId] = useState(topicFromHash);
  useEffect(() => {
    const on = () => setId(topicFromHash());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const config = TOPICS.find((t) => t.id === id)!;
  return (
    <main className="na-page">
      <h1>כיתה ב׳ — ארבעה נושאים חדשים</h1>
      <p className="na-intro">
        שאלות לדוגמה מכל רמה בכל נושא חדש, עם הרמזים, השלבים והאנימציה של "איך פותרים?". האנימציה מתחילה רק בלחיצה.
        <br />
        בכל נושא רמה 1 היא עד 20 והרמה העליונה עד 100. הנושא מתחיל ברמה 1 ועולה לבד אחרי תשובות נכונות, כמו הנושאים הקיימים.
      </p>
      <nav className="na-tabs" aria-label="נושא">
        {TOPICS.map((t) => (
          <a key={t.id} href={`#${t.id}`} aria-current={t.id === id ? "page" : undefined}>{t.title}</a>
        ))}
      </nav>
      {config.sections.length > 1 && (
        <nav className="na-nav" aria-label="סוג שאלה">
          {config.sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
        </nav>
      )}
      {config.sections.map((s) => (
        <section key={s.id} id={s.id} className="na-section">
          <h2>{s.title} <small>({s.questions.length} שאלות)</small></h2>
          <p className="na-idea">{s.idea}</p>
          <div className="na-grid">
            {s.questions.map((q) => <Card key={q.id} q={q} />)}
          </div>
        </section>
      ))}
      <p className="na-foot">דף תצוגה בלבד. השאלות ושלבי ההסבר לקוחים מהאפליקציה. השאלות נוצרות כאן מהמחוללים החדשים; עוד לא באפליקציה.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

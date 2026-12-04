import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../numbers-anim/style.css";
import { grade2Topics } from "../../src/data/grade2";
import { grade1Topics } from "../../src/data/grade1";
import type { Question } from "../../src/data/curriculum";
import { explainAnimation } from "../../src/data/explainAnimation";
import { sceneFor } from "../../src/components/explain-anim/scenes";
import { useScenePlayer, SceneSvg } from "../../src/components/explain-anim/ExplainPlayer";
import "../../src/components/explain-anim/explainAnim.css";

/**
 * Preview of the grade-2 explanation animations: the app's real questions (written ones,
 * and ones the adaptive generators make, with a fixed seed so the page is the same every
 * time), drawn by the app's real components (src/components/explain-anim).
 */

type Q = Question & { style?: string; steps?: { label: string; math?: string }[] };
type Section = { id: string; title: string; idea: string; questions: Q[] };

/** A fixed-seed random source, so the generated examples don't change between visits. */
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const topic = (id: string) => grade2Topics.find((t) => t.id === id)!;
const written = (id: string, level?: number) => (level === undefined ? topic(id).levels : [topic(id).levels[level]]).flatMap((l) => l.questions as Q[]);
function generated(id: string, difficulty: number, count: number, seed: number, keep: (q: Q) => boolean = () => true): Q[] {
  const rng = seeded(seed), out: Q[] = [], seen = new Set<string>();
  for (let i = 0; out.length < count && i < 400; i++) {
    const q = topic(id).adaptive!.generate(difficulty, rng) as Q;
    if (keep(q) && !seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); }
  }
  return out;
}

const g1 = (topicId: string, style: string) => grade1Topics.find((t) => t.id === topicId)!.levels.flatMap((l) => l.questions as Q[]).filter((q) => q.style === style);
const crossesTen = (q: Q) => { const [a, b] = (q.prompt.match(/\d+/g) ?? []).map(Number); return a < 10 && a + b > 10; };

const TOPICS: { id: string; title?: string; sections: Section[] }[] = [
  {
    id: "g1",
    title: "תיקונים בכיתה א׳",
    sections: [
      { id: "g1-tens", title: "כמה עשרות (חדש: מספרים עד 50)", idea: "במקום 11 עד 19 (תמיד 1), עכשיו 17, 23, 35, 41, 50. המספר נבנה ממוטות של 10 וקוביות בודדות, סופרים את המוטות, ובסוף ספרת העשרות מוקפת.", questions: g1("place", "tens") },
      { id: "g1-cross", title: "חיבור עם מעבר עשרת (שלבים חדשים)", idea: "השלבים הכתובים אומרים עכשיו מה שהרמז והאנימציה אומרים: קודם משלימים לעשר, ואז מוסיפים את מה שנשאר.", questions: g1("addsub20", "add20").filter(crossesTen).slice(0, 4) },
    ],
  },
  {
    id: "add100",
    sections: [
      { id: "add-tens", title: "עשרות שלמות", idea: "רק מוטות של עשר. מחברים עשרות עם עשרות.", questions: generated("add100", 1, 3, 11) },
      { id: "add-units", title: "מוסיפים יחידות", idea: "העשרות לא זזות. היחידות של המספר השני (סגולות) נכנסות לעמודת היחידות.", questions: generated("add100", 2, 3, 12) },
      { id: "add-both", title: "עשרות ויחידות, בלי מעבר", idea: "קודם עשרות עם עשרות, אחר כך יחידות עם יחידות — כמו בשלבים.", questions: generated("add100", 3, 3, 13) },
      { id: "add-carry", title: "עם מעבר עשרת", idea: "כשעמודת היחידות מגיעה ל-10, הקוביות מתחברות למוט ועוברות לעשרות. למעלה נכתב 1 קטן מעל העשרות.", questions: [...generated("add100", 4, 2, 14), ...generated("add100", 5, 2, 15)] },
    ],
  },
  {
    id: "sub100",
    sections: [
      { id: "sub-tens", title: "עשרות שלמות", idea: "מוטות שמורידים נשארים כקו מקווקו.", questions: generated("sub100", 1, 3, 21) },
      { id: "sub-units", title: "מורידים יחידות", idea: "העשרות לא זזות. מורידים מעמודת היחידות.", questions: generated("sub100", 2, 3, 22) },
      { id: "sub-both", title: "עשרות ויחידות, בלי פריטה", idea: "קודם עשרות מעשרות, אחר כך יחידות מיחידות.", questions: generated("sub100", 3, 3, 23) },
      { id: "sub-borrow", title: "עם פריטה", idea: "אין מספיק יחידות: מוט אחד עובר ליחידות ומתפרק ל-10 קוביות. למעלה הספרה של העשרות נמחקת והופכת לקטנה ממנה ב-1.", questions: [...generated("sub100", 4, 2, 24), ...generated("sub100", 5, 2, 25)] },
    ],
  },
  {
    id: "muldiv",
    sections: [
      { id: "mul-small", title: "כפל", idea: "קבוצות של קוביות, שורה לכל קבוצה. בסוף כל שורה כתוב כמה יש עד עכשיו.", questions: [...generated("muldiv", 1, 3, 31), ...generated("muldiv", 2, 2, 32)] },
      { id: "div", title: "חילוק", idea: "מחלקים את הקוביות לקבוצות, סיבוב אחרי סיבוב: כל קבוצה מקבלת אחת. בסוף בודקים בכפל.", questions: generated("muldiv", 3, 4, 33, (q) => q.prompt.includes("÷")) },
    ],
  },
  {
    id: "shapes",
    sections: [
      { id: "shapes-easy", title: "צלעות וקדקודים", idea: "כל צלע או קדקוד נדלקים בצהוב ומקבלים מספר. בעיגול אצבע עוברת מסביב ולא מוצאת כלום.", questions: written("shapes", 0) },
      { id: "shapes-medium", title: "שתי צורות", idea: "סופרים כל צורה, ואז שמים את המספרים בשורות קוביות: מחברים או משווים, כמו בכיתה א׳.", questions: written("shapes", 1) },
      { id: "shapes-hard", title: "גופים", idea: "קוביה, כדור וגליל. מה שמאחור מקווקו.", questions: written("shapes", 2) },
    ],
  },
  {
    id: "clock",
    sections: [
      { id: "clock-hour", title: "שעה עגולה", idea: "קודם המחוג הארוך (על 12), אחר כך הקצר.", questions: written("clock", 0).slice(0, 4) },
      { id: "clock-half", title: "חצי שעה", idea: "מתחילים בשעה העגולה. הארוך עושה חצי סיבוב, והקצר זז רק חצי דרך.", questions: written("clock", 1).slice(0, 4) },
      { id: "clock-elapsed", title: "כמה זמן עבר", idea: "המחוג הארוך מסתובב חצי סיבוב בכל פעם. כל חצי סיבוב הוא 30 דקות, ונכתב למטה.", questions: written("clock", 2).slice(0, 4) },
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
      <h1>כיתה ב׳ — איך מראים את התשובה</h1>
      <p className="na-intro">
        השאלות של כיתה ב׳, כפי שהן באפליקציה. האנימציה מתחילה רק בלחיצה.
        <br />
        אותה שפה כמו בכיתה א׳: קוביות ורודות למספר הראשון, סגולות למה שמוסיפים, קו מקווקו למה שמורידים, צהוב למה שסופרים או להפרש. 10 קוביות מתחברות למוט אחד.
      </p>
      <nav className="na-tabs" aria-label="נושא">
        {TOPICS.map((t) => (
          <a key={t.id} href={`#${t.id}`} aria-current={t.id === id ? "page" : undefined}>{t.title ?? topic(t.id).title}</a>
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
      <p className="na-foot">דף תצוגה בלבד. השאלות ושלבי ההסבר לקוחים מהאפליקציה. האנימציות הן אב-טיפוס.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

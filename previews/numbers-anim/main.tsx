import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "./style.css";
import { grade1Topics } from "../../src/data/grade1";
import type { Question } from "../../src/data/curriculum";
import {
  stepScene, compareScene, betweenScene, addScene, subScene, toTargetScene, placeScene, digitGapScene, type Scene,
} from "./explain/scenes";
import { useScenePlayer, SceneSvg } from "./explain/ExplainPlayer";

/**
 * Mock-first preview: explanation animations for every grade-1 topic.
 * Questions, steps and levels are the app's real grade-1 data; the animated scenes are a
 * prototype that lives only here until the user approves a direction.
 *
 * One idea runs through every scene: a number line (left to right, ascending, as on the
 * classroom board) with a row of cubes under it that ends exactly on the number. A full
 * ten turns into one joined bar, so "12 = 10 and 2" is visible, not just said.
 */

type Q = Question & { style?: string; steps?: { label: string; math?: string }[] };
type Item = { q: Q; level: string };

/** Per topic: its question types, in the order they are shown, with what the animation does. */
const TOPICS: { id: string; styles: { id: string; title: string; idea: string }[] }[] = [
  {
    id: "numbers",
    styles: [
      { id: "after", title: "מה בא אחרי", idea: "הכדור קופץ צעד אחד קדימה על הציר, וקובייה אחת נוספת לשורה." },
      { id: "before", title: "מה בא לפני", idea: "הכדור קופץ צעד אחד אחורה, וקובייה אחת יוצאת מהשורה." },
      { id: "bigger", title: "מה גדול יותר", idea: "שתי שורות קוביות נבנות אחת מעל השנייה. ההפרש נצבע בצהוב." },
      { id: "smaller", title: "מה קטן יותר", idea: "אותן שתי שורות. הקצרה נגמרת קודם, וההפרש נצבע בצהוב." },
      { id: "between", title: "מה באמצע", idea: "שני דגלים וסימן שאלה ביניהם. הכדור קופץ מהקטן, ובודקים שנשאר צעד אחד לגדול." },
    ],
  },
  {
    id: "add10",
    styles: [{ id: "add10", title: "חיבור", idea: "מתחילים מהמספר הגדול וסופרים קדימה את הקטן: קפיצה וקובייה סגולה על כל צעד." }],
  },
  {
    id: "sub10",
    styles: [{ id: "sub10", title: "חיסור", idea: "מתחילים מהמספר הגדול וסופרים אחורה: על כל צעד קובייה נשארת ריקה." }],
  },
  {
    id: "addsub20",
    styles: [
      { id: "add20", title: "חיבור עד 20", idea: "בלי מעבר עשרת: ה-10 נשאר וסופרים קדימה. עם מעבר: קודם קפיצה עד 10, והעשרת מתחברת, ואז השאר." },
      { id: "sub20", title: "חיסור עד 20", idea: "בלי מעבר עשרת: סופרים אחורה. עם מעבר: קודם יורדים עד 10, ואז מורידים את השאר. העשרת נפתחת." },
    ],
  },
  {
    id: "place",
    styles: [
      { id: "tens", title: "כמה עשרות", idea: "השורה נבנית, 10 קוביות מתחברות לעשרת, וסוגר מסמן אותה. למעלה המספר, והספרה של העשרות מוקפת." },
      { id: "units", title: "כמה יחידות", idea: "אותה שורה. הסוגר מסמן את מה שנשאר מחוץ לעשרת, והספרה של היחידות מוקפת." },
      { id: "tenPlusUnits", title: "עשרת ועוד יחידות", idea: "קודם עשרת שלמה, ואז נכנסות היחידות. למעלה המספר שנוצר." },
      { id: "tenPlus", title: "10 ועוד", idea: "אותה תמונה: ה-10 נשאר במקום, והיחידות נכנסות אחריו." },
      { id: "digitGap", title: "הפרש בין הספרות", idea: "כל ספרה היא שורה: שורה של ספרת העשרות ושורה של ספרת היחידות. ההפרש נצבע בצהוב." },
      { id: "toTwenty", title: "כמה חסר ל-20", idea: "הכדור קופץ עד 20 וסופר קפיצות. עם הקפיצה האחרונה העשרת השנייה מתחברת." },
    ],
  },
];

const isBareMath = (s: string) => /^[\d\s+−-]+$/.test(s);

/** Question → scene. The only place that reads a prompt; every scene takes plain numbers. */
function sceneFor(q: Q): Scene {
  const n = (q.prompt.match(/\d+/g) ?? []).map(Number);
  switch (q.style) {
    case "after": return stepScene(n[0], 1);
    case "before": return stepScene(n[0], -1);
    case "bigger": return compareScene(n[0], n[1], "bigger");
    case "smaller": return compareScene(n[0], n[1], "smaller");
    case "between": return betweenScene(n[0], n[1]);
    case "add10": case "add20": return addScene(n[0], n[1]);
    case "sub10": case "sub20": return subScene(n[0], n[1]);
    case "tens": return placeScene(n[0], "tens");
    case "units": return placeScene(n[0], "units");
    case "tenPlusUnits": case "tenPlus": return placeScene(Number(q.answer), "build");
    case "digitGap": return digitGapScene(n[0]);
    case "toTwenty": return toTargetScene(n[0], n[1]);
    default: throw new Error(`no scene for style ${q.style}`);
  }
}

function Card({ item }: { item: Item }) {
  const { q, level } = item;
  const scene = useMemo(() => sceneFor(q), [q]);
  const { p, started, done, caption, play } = useScenePlayer(scene);
  // Bare arithmetic has no written steps in the data (the app computes them); show the sum itself.
  const steps = q.steps ?? (isBareMath(q.prompt) ? [{ label: "", math: `${q.prompt} = ${q.answer}` }] : []);
  return (
    <article className="na-card">
      <header className="na-card-head">
        <span className="na-level" data-l={level}>{level}</span>
        <h3 className="na-prompt">{isBareMath(q.prompt) ? <span dir="ltr">{q.prompt}</span> : q.prompt}</h3>
      </header>
      <SceneSvg scene={scene} p={p} />
      <p className="na-caption" aria-live="polite">{caption ?? "לחצו על ״איך פותרים?״ כדי לראות."}</p>
      <div className={`na-answer${done ? " on" : ""}`}>
        <span className="na-answer-num">{q.answer}</span>
        <span className="na-steps">
          {steps.map((s, i) => (
            <span key={i}>
              {s.label}
              {s.math && <>{s.label ? " " : ""}<span className="na-math" dir="ltr">{s.math}</span></>}
            </span>
          ))}
        </span>
      </div>
      <button className="na-play" type="button" onClick={play}>
        {started ? (done ? "שוב" : "מתחילים מחדש") : "איך פותרים?"}
      </button>
    </article>
  );
}

const topicIdFromHash = () => {
  const h = location.hash.slice(1);
  return TOPICS.find((t) => t.id === h || t.styles.some((s) => s.id === h))?.id ?? TOPICS[0].id;
};

function Demo() {
  const [topicId, setTopicId] = useState(topicIdFromHash);
  useEffect(() => {
    const on = () => setTopicId(topicIdFromHash());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const topic = grade1Topics.find((t) => t.id === topicId)!;
  const config = TOPICS.find((t) => t.id === topicId)!;
  const items: Item[] = topic.levels.flatMap((l) => l.questions.map((q) => ({ q: q as Q, level: l.title })));
  return (
    <main className="na-page">
      <h1>כיתה א׳ — איך מראים את התשובה</h1>
      <p className="na-intro">
        כל השאלות של כל נושא, כפי שהן באפליקציה. האנימציה מתחילה רק בלחיצה.
        <br />
        בכל השאלות יש אותו רעיון: ציר מספרים, ומתחתיו שורת קוביות שנגמרת בדיוק על המספר. 10 קוביות מתחברות לעשרת אחת.
      </p>
      <nav className="na-tabs" aria-label="נושא">
        {TOPICS.map((t) => (
          <a key={t.id} href={`#${t.id}`} aria-current={t.id === topicId ? "page" : undefined}>
            {grade1Topics.find((g) => g.id === t.id)!.title}
          </a>
        ))}
      </nav>
      {config.styles.length > 1 && (
        <nav className="na-nav" aria-label="סוג שאלה">
          {config.styles.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.title}</a>
          ))}
        </nav>
      )}
      {config.styles.map((s) => {
        const list = items.filter((it) => it.q.style === s.id);
        return (
          <section key={s.id} id={s.id} className="na-section">
            <h2>
              {s.title} <small>({list.length} שאלות)</small>
            </h2>
            <p className="na-idea">{s.idea}</p>
            <div className="na-grid">
              {list.map((it) => (
                <Card key={it.q.id} item={it} />
              ))}
            </div>
          </section>
        );
      })}
      <p className="na-foot">דף תצוגה בלבד. השאלות, הרמות ושלבי ההסבר לקוחים מהאפליקציה. האנימציות הן אב-טיפוס.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);

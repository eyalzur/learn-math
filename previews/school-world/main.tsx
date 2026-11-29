import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import { grades } from "../../src/data/curriculum";
import type { LevelIndex } from "../../src/data/levels";
import { SchoolWorld, type WorldTopic } from "../../src/cloud/SchoolWorld";

/** Demo progress: a child who has practised a little in grade ב׳ and more in grade ו׳. Not a real child. */
const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const seed: Record<string, { level: LevelIndex; reached: LevelIndex; scores: [number, LevelIndex][] }> = {
  "חיבור עד 100": { level: 1, reached: 1, scores: [[70, 1], [90, 0], [80, 0]] },
  "חיסור עד 100": { level: 0, reached: 0, scores: [[60, 0]] },
  "כפל וחילוק": { level: 2, reached: 2, scores: [[90, 2], [80, 1], [100, 1], [80, 0]] },
  "שברים פשוטים": { level: 2, reached: 2, scores: [[80, 2], [90, 1]] },
  "שברים עשרוניים": { level: 1, reached: 1, scores: [[60, 1], [80, 0]] },
  "אחוזים": { level: 0, reached: 1, scores: [[30, 1], [80, 0]] },
  "מספרים עד 20": { level: 2, reached: 2, scores: [[100, 2], [90, 1]] },
  "חיבור עד 10": { level: 1, reached: 1, scores: [[80, 0]] },
  "ביטויים אלגבריים": { level: 1, reached: 1, scores: [[70, 1], [80, 0]] },
  "משוואות": { level: 2, reached: 2, scores: [[90, 2], [80, 1]] },
};

function topicsOf(gradeId: string, linked: boolean, bumped: Record<string, LevelIndex>): WorldTopic[] {
  return grades.find((g) => g.id === gradeId)!.topicSets.map((t) => {
    const s = seed[t.title];
    const level = (bumped[t.id] ?? s?.level ?? 0) as LevelIndex;
    const lessons = (s?.scores ?? []).map(([score, l], i) => ({ at: day(i + 1), level: l, score }));
    return {
      id: t.id,
      title: t.title,
      state: !t.reviewed ? "soon" : linked ? "open" : "locked",
      level,
      reached: Math.max(level, s?.reached ?? 0) as LevelIndex,
      score: lessons.length ? Math.round(lessons.reduce((n, x) => n + x.score, 0) / lessons.length) : null,
      lessons,
    };
  });
}

function Demo() {
  const [gradeId, setGradeId] = useState("2");
  const [linked, setLinked] = useState(true);
  const [bumped, setBumped] = useState<Record<string, LevelIndex>>({});
  const [celebrate, setCelebrate] = useState<{ topicId: string; from: LevelIndex } | null>(null);
  const [note, setNote] = useState("");
  const topics = topicsOf(gradeId, linked, bumped);

  function levelUp() {
    const t = topics.find((x) => x.state === "open" && x.level < 2);
    if (!t) return setNote("כל בתי הספר בכיתה הזו כבר בשיא");
    setCelebrate(null);
    requestAnimationFrame(() => {
      setBumped((b) => ({ ...b, [t.id]: (t.level + 1) as LevelIndex }));
      setCelebrate({ topicId: t.id, from: t.level });
      document.querySelector(`[aria-label^="${t.title},"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  return (
    <>
      <div className="demo-bar" role="group" aria-label="כלי דמו">
        <span>🧪 דמו:</span>
        <button type="button" onClick={levelUp}>⬆️ עלייה ברמה</button>
        <button type="button" onClick={() => { setLinked((v) => !v); setCelebrate(null); }}>{linked ? "🔒 ילד לא מחובר" : "🔓 ילד מחובר"}</button>
        <button type="button" onClick={() => { setBumped({}); setCelebrate(null); setNote(""); }}>↺ איפוס</button>
        {note && <span role="status">{note}</span>}
      </div>
      <SchoolWorld
        name="נועם"
        greeting="שלום נועם!"
        onOpenSettings={() => setNote("כאן נפתחות ההגדרות")}
        avatarEmoji="🐼"
        grades={grades.map((g) => ({ id: g.id, label: g.label, letter: `${g.shortLabel}׳` }))}
        gradeId={gradeId}
        onGrade={(id) => { setGradeId(id); setCelebrate(null); }}
        topics={topics}
        celebrate={celebrate}
        onStart={(id, l) => setNote(`כאן היה מתחיל שיעור: ${topics.find((t) => t.id === id)?.title}${l !== null ? `, רמה ${["קלה", "בינונית", "קשה"][l]}` : ""}`)}
      />
    </>
  );
}

const style = document.createElement("style");
style.textContent = `body{margin:0;background:#7fbf5e}#root{width:auto;padding:0;max-width:none;text-align:start}.demo-bar{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:4px 6px;font:13px system-ui;background:rgba(255,255,255,.94);border-bottom:1px dashed #c4257a;direction:rtl}.demo-bar button{font:inherit;padding:4px 8px;border-radius:8px;border:1px solid #c4257a;background:#fff;cursor:pointer;min-height:32px}.world{padding-top:40px}.world-top{top:40px}`;
document.head.appendChild(style);
createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);

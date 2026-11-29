import { useEffect, useState } from "react";
import { LEVEL_NAMES, type LevelIndex } from "../data/levels";
import l1 from "../assets/world/school-l1.webp";
import l2 from "../assets/world/school-l2.webp";
import l3 from "../assets/world/school-l3.webp";
import locked from "../assets/world/school-locked.webp";
import professor from "../assets/world/professor.webp";
import bg from "../assets/world/bg-campus.webp";
import israeli1 from "../assets/world/themes/israeli-l1.webp";
import israeli2 from "../assets/world/themes/israeli-l2.webp";
import israeli3 from "../assets/world/themes/israeli-l3.webp";
import greek1 from "../assets/world/themes/greek-l1.webp";
import greek2 from "../assets/world/themes/greek-l2.webp";
import greek3 from "../assets/world/themes/greek-l3.webp";
import bauhaus1 from "../assets/world/themes/bauhaus-l1.webp";
import bauhaus2 from "../assets/world/themes/bauhaus-l2.webp";
import bauhaus3 from "../assets/world/themes/bauhaus-l3.webp";
import classic1 from "../assets/world/themes/classic-l1.webp";
import classic2 from "../assets/world/themes/classic-l2.webp";
import classic3 from "../assets/world/themes/classic-l3.webp";
import "./world.css";

/**
 * The kids' home screen as a world of schools (mock stage — see docs/design/school-world/).
 * Every topic is a school on a winding path; its building grows with the topic's level
 * (wooden hut → brick school → castle academy). Tapping a school opens it: level, score,
 * the three levels as buildings, the latest lessons, and "start". A scatterbrained professor
 * says what to do next in one big bubble.
 */

type Art = readonly [string, string, string];
export const SCHOOL_ART: Art = [l1, l2, l3];

/** Each grade has its own architecture (user's choice, 2026-11-29): the building grows
 *  within its style. Ten directions were drawn — the other six wait in
 *  assets/ai-art/gemini/school-world/options/ for future grades and places. */
export const GRADE_ART: Record<string, Art> = {
  "1": [israeli1, israeli2, israeli3], // ישראלי: קרוואן ← אבן ירושלמית ← קמפוס
  "2": [greek1, greek2, greek3], // אקדמיה יוונית: עץ זית ← מקדש ← אקדמיה
  "6": [bauhaus1, bauhaus2, bauhaus3], // העיר הלבנה
  "8": [classic1, classic2, classic3], // קלאסי אקדמי
};
const artOf = (gradeId: string): Art => GRADE_ART[gradeId] ?? SCHOOL_ART;

export interface WorldLesson {
  at: string;
  level: LevelIndex | null;
  score: number;
}

export interface WorldTopic {
  id: string;
  title: string;
  /** open: can practise · locked: no parent linked yet · soon: content not ready */
  state: "open" | "locked" | "soon";
  level: LevelIndex;
  reached: LevelIndex;
  score: number | null;
  lessons: WorldLesson[];
}

export interface SchoolWorldProps {
  name: string;
  avatarEmoji: string;
  grades: { id: string; label: string; letter: string }[];
  gradeId: string;
  onGrade: (id: string) => void;
  topics: WorldTopic[];
  onStart: (topicId: string, level: LevelIndex) => void;
  /** A topic whose school just went up a level: it plays the upgrade and the professor cheers. */
  celebrate?: { topicId: string; from: LevelIndex } | null;
}

/** A sign for each topic's badge — symbols, not words, so a pre-reader can find "her" school. */
export function topicGlyph(title: string): string {
  const rules: [RegExp, string][] = [
    [/חיבור וחיסור/, "±"],
    [/חיבור/, "+"],
    [/חיסור/, "−"],
    [/כפל|חילוק/, "×"],
    [/שעון|זמן/, "🕐"],
    [/צורות|גופים|שטח|היקף/, "▲"],
    [/עשרוני/, "0.5"],
    [/שבר/, "½"],
    [/אחוז/, "%"],
    [/יחס|פרופורציה/, "∶"],
    [/ממוצע/, "x̄"],
    [/חזקות|שורשים/, "x²"],
    [/פיתגורס/, "a²"],
    [/זוויות|משולש/, "∠"],
    [/פונקציה/, "📈"],
    [/משוואות/, "="],
    [/ביטויים/, "xy"],
    [/מילוליות/, "?"],
    [/עשרות|יחידות/, "10"],
    [/מספרים/, "123"],
  ];
  return rules.find(([re]) => re.test(title))?.[1] ?? "★";
}

const ROW = 200; // vertical distance between schools on the path
const xOf = (i: number) => (i % 2 === 0 ? 66 : 34); // % from the left — first school on the right (RTL reading start)

/** What the professor says: cheer an upgrade, else point at the school closest to its next level. */
function professorLine(name: string, topics: WorldTopic[], celebrate: SchoolWorldProps["celebrate"]): string {
  if (celebrate) {
    const t = topics.find((x) => x.id === celebrate.topicId);
    if (t) return `וואו, ${name}! בית הספר של ${t.title} גדל — עלית לרמה ${LEVEL_NAMES[t.level]}!`;
  }
  const open = topics.filter((t) => t.state === "open");
  if (open.length === 0) return `שלום ${name}! בתי הספר עוד סגורים. מקלידים את הקוד של ההורים — ופותחים אותם.`;
  const fresh = open.find((t) => t.lessons.length === 0);
  const close = open
    .filter((t) => t.level < 2 && t.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  if (close) return `שלום ${name}! בית הספר של ${close.title} כמעט גדל. עוד שיעור טוב אחד — ונבנה קומה!`;
  if (fresh) return `שלום ${name}! יש בית ספר שעוד לא ביקרת בו: ${fresh.title}. נציץ פנימה?`;
  return `שלום ${name}! לאיזה בית ספר הולכים היום?`;
}

function School({ topic, index, onOpen, upgrading, art: set }: { topic: WorldTopic; index: number; onOpen: () => void; upgrading: { from: LevelIndex } | null; art: Art }) {
  const art = topic.state === "open" ? set[topic.level] : locked;
  const label =
    topic.state === "soon"
      ? "בקרוב"
      : topic.state === "locked"
        ? "נעול"
        : topic.score === null
          ? `רמה ${LEVEL_NAMES[topic.level]} · עוד לא ביקרת`
          : `רמה ${LEVEL_NAMES[topic.level]} · ציון ${topic.score}`;
  return (
    <button
      type="button"
      className={`world-school world-school-${topic.state}${upgrading ? " world-upgrading" : ""}`}
      style={{ left: `${xOf(index)}%`, top: 40 + index * ROW, ["--i" as string]: index }}
      onClick={onOpen}
      disabled={topic.state !== "open"}
      aria-label={`${topic.title}, ${label}`}
    >
      <span className="world-school-art">
        {upgrading && <img className="world-art-old" src={set[upgrading.from]} alt="" />}
        <img className="world-art" src={art} alt="" />
        {upgrading && <span className="world-sparkles" aria-hidden="true">✨🎉✨</span>}
      </span>
      <span className="world-badge" aria-hidden="true">{topicGlyph(topic.title)}</span>
      <span className="world-plate">
        <span className="world-plate-title">{topic.title}</span>
        <span className={`world-plate-sub level-tone-${topic.level}`}>{label}</span>
      </span>
    </button>
  );
}

function SchoolInside({ topic, onClose, onStart, art }: { topic: WorldTopic; onClose: () => void; onStart: (l: LevelIndex) => void; art: Art }) {
  const [chosen, setChosen] = useState<LevelIndex>(topic.level);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "numeric" });
  return (
    <div className="world-sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="world-sheet" role="dialog" aria-modal="true" aria-labelledby="world-sheet-title">
        <button type="button" className="world-sheet-close" aria-label="סגירה" onClick={onClose}>✕</button>
        <div className="world-sheet-hero">
          <img src={art[topic.level]} alt="" />
          <span className="world-badge world-badge-big" aria-hidden="true">{topicGlyph(topic.title)}</span>
        </div>
        <h2 id="world-sheet-title">{topic.title}</h2>
        <div className="world-sheet-stats">
          <div>
            <span className="world-stat-big">{LEVEL_NAMES[topic.level]}</span>
            <span className="world-stat-label">הרמה שלך</span>
          </div>
          <div>
            <span className="world-stat-big">{topic.score ?? "—"}</span>
            <span className="world-stat-label">ציון בנושא</span>
          </div>
        </div>

        <h3>הבניינים של בית הספר</h3>
        <div className="world-levels" role="radiogroup" aria-label="באיזו רמה מתרגלים?">
          {([0, 1, 2] as LevelIndex[]).map((l) => {
            const open = l <= topic.reached;
            return (
              <label key={l} className={`world-level${open ? "" : " world-level-locked"}${chosen === l ? " world-level-on" : ""}`}>
                <input type="radio" name="world-level" checked={chosen === l} disabled={!open} onChange={() => setChosen(l)} aria-label={open ? `רמה ${LEVEL_NAMES[l]}` : `רמה ${LEVEL_NAMES[l]}, נעולה`} />
                <img src={art[l]} alt="" />
                <span>{LEVEL_NAMES[l]}</span>
                <span className="world-level-mark" aria-hidden="true">{!open ? "🔒" : l === topic.level ? "הרמה שלך" : "✓"}</span>
              </label>
            );
          })}
        </div>

        <h3>השיעורים האחרונים</h3>
        {topic.lessons.length === 0 ? (
          <p className="world-empty">עוד לא היו שיעורים כאן. השיעור הראשון מחכה!</p>
        ) : (
          <ul className="world-history">
            {topic.lessons.slice(0, 5).map((s, i) => (
              <li key={i}>
                <span>{fmt(s.at)}</span>
                <span>{s.level !== null ? `רמה ${LEVEL_NAMES[s.level]}` : ""}</span>
                <span className="world-history-score">{s.score}</span>
              </li>
            ))}
          </ul>
        )}

        <button type="button" className="world-start" onClick={() => onStart(chosen)}>
          {`נכנסים לשיעור · רמה ${LEVEL_NAMES[chosen]}`}
        </button>
      </div>
    </div>
  );
}

export function SchoolWorld({ name, avatarEmoji, grades, gradeId, onGrade, topics, onStart, celebrate }: SchoolWorldProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [bubble, setBubble] = useState(true);
  const open = topics.find((t) => t.id === openId) ?? null;
  const height = 40 + topics.length * ROW + 40;

  // Path through every school's centre: smooth S-curves.
  const pts = topics.map((_, i) => ({ x: xOf(i) * 4, y: 40 + i * ROW + 85 }));
  const d = pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y - 120} L ${p.x} ${p.y}`;
    const q = pts[i - 1];
    const my = (q.y + p.y) / 2;
    return `${acc} C ${q.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`;
  }, "");

  return (
    <div className="world" style={{ ["--bg-art" as string]: `url(${bg})` }}>
      <header className="world-top">
        <span className="world-hello">
          <span className="world-avatar" aria-hidden="true">{avatarEmoji}</span>
          {name}
        </span>
        <div className="world-grades" role="group" aria-label="בחירת כיתה">
          {grades.map((g) => (
            <button key={g.id} type="button" className={g.id === gradeId ? "on" : ""} aria-pressed={g.id === gradeId} aria-label={g.label} onClick={() => onGrade(g.id)}>
              {g.letter}
            </button>
          ))}
        </div>
      </header>

      <div className="world-sky" aria-hidden="true" />
      <div className="world-map" style={{ height }}>
        <svg className="world-path" viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={d} className="world-path-edge" />
          <path d={d} className="world-path-fill" />
          <path d={d} className="world-path-dots" />
        </svg>
        {topics.map((t, i) => (
          <School
            key={t.id}
            topic={t}
            index={i}
            onOpen={() => setOpenId(t.id)}
            art={artOf(gradeId)}
            upgrading={celebrate && celebrate.topicId === t.id ? { from: celebrate.from } : null}
          />
        ))}
      </div>

      <div className="world-professor">
        {bubble && (
          <div className="world-bubble" role="status">
            {professorLine(name, topics, celebrate)}
          </div>
        )}
        <button type="button" className="world-professor-btn" aria-label="הפרופסור" onClick={() => setBubble((b) => !b)}>
          <img src={professor} alt="" />
        </button>
      </div>

      {open && (
        <SchoolInside
          topic={open}
          art={artOf(gradeId)}
          onClose={() => setOpenId(null)}
          onStart={(l) => {
            setOpenId(null);
            onStart(open.id, l);
          }}
        />
      )}
    </div>
  );
}

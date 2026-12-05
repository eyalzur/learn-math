import { useEffect, useLayoutEffect, useState } from "react";
import { LEVEL_NAMES, type LevelIndex } from "../data/levels";
import locked from "../assets/world/school-locked.webp";
import professor from "../assets/world/professor.webp";
import bg from "../assets/world/bg-campus.webp";
import "./world.css";
import { GRADE_ART, SCHOOL_ART, topicGlyph, type Art } from "./worldArt";

/**
 * The kids' home screen as a world of schools (mock stage — see docs/design/school-world/).
 * Every topic is a school on a winding path; its building grows with the topic's level
 * (wooden hut → brick school → castle academy). Tapping a school opens it: level, score,
 * the three levels as buildings, the latest lessons, and "start". A scatterbrained professor
 * says what to do next in one big bubble.
 */

const artOf = (gradeId: string): Art => GRADE_ART[gradeId] ?? SCHOOL_ART;

/** Scrolls the grade row (only the row, never the page — the map keeps its own scroll) so the
 *  chosen grade's button is in view: eight grades do not fit one phone row. */
function showChosenGrade(button: HTMLButtonElement | null) {
  const row = button?.parentElement;
  if (!button || !row || row.scrollWidth <= row.clientWidth) return;
  const b = button.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  if (b.left < r.left) row.scrollLeft -= r.left - b.left + 8;
  else if (b.right > r.right) row.scrollLeft += b.right - r.right + 8;
}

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
  /** A lesson was left half-way: a tap resumes it straight away, no sheet. */
  inProgress?: boolean;
}

export interface SchoolWorldProps {
  /** The child's name — the professor uses it. */
  name: string;
  /** The header's greeting, e.g. "שלום נועם!". */
  greeting: string;
  avatarEmoji: string;
  grades: { id: string; label: string; letter: string }[];
  gradeId: string;
  onGrade: (id: string) => void;
  topics: WorldTopic[];
  /** `null`: resume the lesson under way, or start at the recommended level. */
  onStart: (topicId: string, level: LevelIndex | null) => void;
  /** ⚙️ in the header — absent when there is nothing to set. */
  onOpenSettings?: () => void;
  /** Off while the parents'-code panel sits at the bottom. */
  showProfessor?: boolean;
  /** A topic whose school just went up a level: it plays the upgrade and the professor cheers. */
  celebrate?: { topicId: string; from: LevelIndex } | null;
}

const ROW = 200; // vertical distance between schools on the path
const xOf = (i: number) => (i % 2 === 0 ? 66 : 34); // % from the left — first topic on the right (RTL reading start)
// Topics climb the map: the first is the bottom building, next to the professor; `row` 0 is the top.

/** What the professor says: cheer an upgrade, else point at the school closest to its next level. */
function professorLine(name: string, topics: WorldTopic[], celebrate: SchoolWorldProps["celebrate"]): string {
  if (celebrate) {
    const t = topics.find((x) => x.id === celebrate.topicId);
    if (t) return `וואו, ${name}! השיעור ${t.title} גדל — עלית לרמה ${LEVEL_NAMES[t.level]}!`;
  }
  const open = topics.filter((t) => t.state === "open");
  if (open.length === 0) return `שלום ${name}! השיעורים עוד סגורים. מקלידים את הקוד של ההורים — ופותחים אותם.`;
  const fresh = open.find((t) => t.lessons.length === 0);
  const close = open
    .filter((t) => t.level < 2 && t.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  if (close) return `שלום ${name}! השיעור ${close.title} כמעט גדל. עוד שיעור טוב אחד — ונבנה קומה!`;
  if (fresh) return `שלום ${name}! יש שיעור שעוד לא ביקרת בו: ${fresh.title}. נציץ פנימה?`;
  return `שלום ${name}! לאיזה שיעור הולכים היום?`;
}

function School({ topic, index, row, onOpen, upgrading, art: set }: { topic: WorldTopic; index: number; row: number; onOpen: () => void; upgrading: { from: LevelIndex } | null; art: Art }) {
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
      data-topic={topic.id}
      style={{ left: `${xOf(index)}%`, top: 40 + row * ROW, ["--i" as string]: index }}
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

        <h3>הבניינים של השיעור</h3>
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

export function SchoolWorld({ name, greeting, avatarEmoji, grades, gradeId, onGrade, topics, onStart, celebrate, onOpenSettings, showProfessor = true }: SchoolWorldProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [bubble, setBubble] = useState(true);
  const open = topics.find((t) => t.id === openId) ?? null;
  const height = 40 + topics.length * ROW + 40;

  // The map starts at the bottom, where the first topic is (Revision 2, R3) — unless an upgrade is shown.
  useLayoutEffect(() => {
    if (!celebrate) window.scrollTo(0, document.documentElement.scrollHeight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeId, topics.length]);

  // An upgrade is shown where it happens: bring that school into view.
  useEffect(() => {
    if (!celebrate) return;
    const t = topics.find((x) => x.id === celebrate.topicId);
    if (t) document.querySelector(`.world-school[data-topic="${CSS.escape(t.id)}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrate]);

  // Path through every school's centre, first (bottom) to last (top): smooth S-curves, no stub past either end.
  const pts = topics.map((_, i) => ({ x: xOf(i) * 4, y: 40 + (topics.length - 1 - i) * ROW + 85 }));
  const d = pts.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const q = pts[i - 1];
    const my = (q.y + p.y) / 2;
    return `${acc} C ${q.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`;
  }, "");

  return (
    <div className="world" style={{ ["--bg-art" as string]: `url(${bg})` }}>
      <header className="world-top">
        <span className="world-hello">
          <span className="world-avatar" aria-hidden="true">{avatarEmoji}</span>
          {greeting}
        </span>
        <div className="world-grades" role="group" aria-label="בחירת כיתה">
          {grades.map((g) => (
            <button key={g.id} type="button" className={g.id === gradeId ? "on" : ""} ref={g.id === gradeId ? showChosenGrade : undefined} aria-pressed={g.id === gradeId} aria-label={g.label} onClick={() => onGrade(g.id)}>
              {g.letter}
            </button>
          ))}
        </div>
        {onOpenSettings && (
          <button type="button" className="world-settings" aria-label="הגדרות" onClick={onOpenSettings}>
            <span aria-hidden="true">⚙️</span>
          </button>
        )}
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
            row={topics.length - 1 - i}
            onOpen={() => (t.inProgress ? onStart(t.id, null) : setOpenId(t.id))}
            art={artOf(gradeId)}
            upgrading={celebrate && celebrate.topicId === t.id ? { from: celebrate.from } : null}
          />
        ))}
      </div>

      {showProfessor && <div className="world-professor">
        {bubble && (
          <div className="world-bubble" role="status">
            {professorLine(name, topics, celebrate)}
          </div>
        )}
        <button type="button" className="world-professor-btn" aria-label="הפרופסור" onClick={() => setBubble((b) => !b)}>
          <img src={professor} alt="" />
        </button>
      </div>}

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

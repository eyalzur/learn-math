import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LEVEL_NAMES, type LevelIndex } from "../data/levels";
import locked from "../assets/world/school-locked.webp";
import professor from "../assets/world/professor.webp";
import bg from "../assets/world/bg-campus.webp";
import "./world.css";
import { Professor } from "./Professor";
import { GRADE_ART, SCHOOL_ART, themeOf, topicGlyph, type Art } from "./worldArt";

/**
 * The kids' home screen as a world of schools (mock stage — see docs/design/school-world/).
 * Every topic is a school on a winding path; its building grows with the topic's level
 * (wooden hut → brick school → castle academy). Tapping a school opens it: level, score,
 * the three levels as buildings, the latest lessons, and "start". A scatterbrained professor
 * says what to do next in one big bubble.
 */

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
  /** A lesson was left half-way: a tap resumes it straight away, no sheet. */
  inProgress?: boolean;
  /** Where that lesson stands: the next question is `answered + 1` of `total` (docs/features/map-continue-zoom). */
  progress?: { answered: number; total: number };
}

export interface SchoolWorldProps {
  /** The child's name — the professor uses it. */
  name: string;
  /** The grade on the map — its buildings' style. */
  gradeId: string;
  /** The grade's name for the sign on the map, e.g. "כיתה ב׳" (docs/features/kids-profile-menu). */
  gradeLabel?: string;
  /** What floats over the map's top-right corner: the avatar and its menu (docs/features/kids-profile-menu). */
  corner?: ReactNode;
  topics: WorldTopic[];
  /** `null`: resume the lesson under way, or start at the recommended level. */
  onStart: (topicId: string, level: LevelIndex | null) => void;
  /** Off while the parents'-code panel sits at the bottom. */
  showProfessor?: boolean;
  /** A topic whose school just went up a level: it plays the upgrade and the professor cheers. */
  celebrate?: { topicId: string; from: LevelIndex } | null;
}

/** How long the map zooms into a school before its sheet opens or its lesson starts (docs/features/map-continue-zoom). */
export const ZOOM_MS = 420;
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** "שאלה 4 מתוך 10": the question an unfinished lesson goes back to. */
const resumeAt = (t: WorldTopic) => (t.progress ? `שאלה ${t.progress.answered + 1} מתוך ${t.progress.total}` : "");

const ROW = 200; // vertical distance between schools on the path
const xOf = (i: number) => (i % 2 === 0 ? 66 : 34); // % from the left — first topic on the right (RTL reading start)
// Topics climb the map: the first is the bottom building, next to the professor; `row` 0 is the top.

/** What the professor says: cheer an upgrade, else point at the school closest to its next level. */
function professorLine(name: string, topics: WorldTopic[], celebrate: SchoolWorldProps["celebrate"]): string {
  if (celebrate) {
    const t = topics.find((x) => x.id === celebrate.topicId);
    if (t) return `וואו, ${name}! ב"${t.title}" עוברים עכשיו לרמה ${LEVEL_NAMES[t.level]}!`;
  }
  const open = topics.filter((t) => t.state === "open");
  if (open.length === 0) return `שלום ${name}! השיעורים עוד סגורים. מקלידים את הקוד של ההורים — ופותחים אותם.`;
  // A lesson left half-way comes first: one tap goes straight back into it.
  const halfway = open.find((t) => t.inProgress);
  if (halfway) return `שלום ${name}! עצרנו באמצע "${halfway.title}"${halfway.progress ? ` — ממשיכים מ${resumeAt(halfway)}?` : ". ממשיכים?"}`;
  const fresh = open.find((t) => t.lessons.length === 0);
  const close = open
    .filter((t) => t.level < 2 && t.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  // About the level only, never the building (user, 2026-12-06).
  if (close) return `שלום ${name}! ב"${close.title}" עוד שיעור טוב אחד — ועוברים לרמה ${LEVEL_NAMES[(close.level + 1) as LevelIndex]}!`;
  // User, 2026-12-11: not "עוד לא ביקרת" — "מחכה לך".
  if (fresh) return `שלום ${name}! "${fresh.title}" מחכה לך. נציץ פנימה?`;
  return `שלום ${name}! לאיזה שיעור הולכים היום?`;
}

function School({ topic, index, row, onOpen, upgrading, zooming, art: set }: { topic: WorldTopic; index: number; row: number; onOpen: (el: HTMLElement) => void; upgrading: { from: LevelIndex } | null; zooming: boolean; art: Art }) {
  const halfway = topic.state === "open" && !!topic.inProgress;
  const art = topic.state === "open" ? set[topic.level] : locked;
  const label =
    topic.state === "soon"
      ? "בקרוב"
      : topic.state === "locked"
        ? "נעול"
        : halfway
          ? topic.progress ? resumeAt(topic) : "ממשיכים מאיפה שעצרנו"
          : topic.score === null
            ? `רמה ${LEVEL_NAMES[topic.level]} · מחכה לך`
            : `רמה ${LEVEL_NAMES[topic.level]} · ציון ${topic.score}`;
  return (
    <button
      type="button"
      className={`world-school world-school-${topic.state}${upgrading ? " world-upgrading" : ""}${halfway ? " world-school-halfway" : ""}${zooming ? " world-school-zoom" : ""}`}
      data-topic={topic.id}
      style={{ left: `${xOf(index)}%`, top: 40 + row * ROW, ["--i" as string]: index }}
      onClick={(e) => onOpen(e.currentTarget)}
      disabled={topic.state !== "open"}
      aria-label={`${topic.title}, ${halfway && topic.progress ? "ממשיכים מ" : ""}${label}`}
    >
      <span className="world-school-art">
        {upgrading && <img className="world-art-old" src={set[upgrading.from]} alt="" />}
        <img className="world-art" src={art} alt="" />
        {upgrading && <span className="world-sparkles" aria-hidden="true">✨🎉✨</span>}
      </span>
      {/* Half-way: a tap goes straight back into the lesson, no sheet — the ▶ flag says so. */}
      {halfway && <span className="world-resume-flag" aria-hidden="true"><span className="world-resume-play">▶</span>ממשיכים</span>}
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

export function SchoolWorld({ name, gradeId, gradeLabel, corner, topics, onStart, celebrate, showProfessor = true }: SchoolWorldProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [bubble, setBubble] = useState(true);
  // The school being zoomed into, and the point of the map the zoom grows from.
  const [zoom, setZoom] = useState<{ id: string; x: number; y: number; dx: number; dy: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const zoomTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(zoomTimer.current), []);

  // If the lesson does not open (no connection), the map comes back out instead of staying zoomed.
  const unzoomLater = () => {
    window.clearTimeout(zoomTimer.current);
    zoomTimer.current = window.setTimeout(() => setZoom(null), 1500);
  };

  /** Zoom into the school, then open its sheet — or, half-way, go straight back into its lesson. */
  function enter(t: WorldTopic, el: HTMLElement) {
    if (zoom) return;
    const go = () => {
      if (!t.inProgress) return setOpenId(t.id);
      onStart(t.id, null);
      unzoomLater();
    };
    const map = mapRef.current;
    if (!map || reducedMotion()) return go();
    const m = map.getBoundingClientRect();
    const art = (el.querySelector(".world-school-art") ?? el).getBoundingClientRect();
    const cx = art.left + art.width / 2, cy = art.top + art.height / 2;
    // Grow from the school's centre while moving it to the middle of the screen, where the sheet's picture will be.
    setZoom({ id: t.id, x: cx - m.left, y: cy - m.top, dx: window.innerWidth / 2 - cx, dy: window.innerHeight * 0.3 - cy });
    zoomTimer.current = window.setTimeout(go, ZOOM_MS);
  }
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
      {gradeLabel && (
        <div className="world-grade-sign" style={{ ["--grade-accent" as string]: themeOf(gradeId).accent, ["--card" as string]: themeOf(gradeId).card }}>
          <span className="world-grade-sign-name">{gradeLabel}</span>
          {themeOf(gradeId).name && <span className="world-grade-sign-style">{themeOf(gradeId).name}</span>}
        </div>
      )}
      {corner}

      <div className="world-sky" aria-hidden="true" />
      <div
        ref={mapRef}
        className={`world-map${zoom ? " world-map-zoom" : ""}`}
        style={{ height, ...(zoom ? { transformOrigin: `${zoom.x}px ${zoom.y}px`, transform: `translate(${zoom.dx}px, ${zoom.dy}px) scale(2.6)` } : {}) }}
      >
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
            onOpen={(el) => enter(t, el)}
            zooming={zoom?.id === t.id}
            art={artOf(gradeId)}
            upgrading={celebrate && celebrate.topicId === t.id ? { from: celebrate.from } : null}
          />
        ))}
      </div>

      {showProfessor && <div className={`world-professor${zoom ? " world-professor-away" : ""}`}>
        {bubble && (
          <div className={`world-bubble${celebrate ? " levelup" : ""}`} role="status">
            {celebrate && <strong className="world-bubble-title">עלית רמה! 🎉</strong>}
            {professorLine(name, topics, celebrate)}
          </div>
        )}
        <button type="button" className={`world-professor-btn${celebrate ? " levelup" : ""}`} aria-label="הפרופסור" onClick={() => setBubble((b) => !b)}>
          {/* A level-up: he jumps for joy (docs/features/professor-reactions); otherwise he waves. */}
          {celebrate ? <Professor mood="levelup" className="world-professor-anim" /> : <img src={professor} alt="" />}
        </button>
      </div>}

      {open && (
        <SchoolInside
          topic={open}
          art={artOf(gradeId)}
          onClose={() => {
            setOpenId(null);
            setZoom(null); // the map zooms back out behind the closing sheet
          }}
          onStart={(l) => {
            setOpenId(null);
            onStart(open.id, l);
            unzoomLater();
          }}
        />
      )}
    </div>
  );
}

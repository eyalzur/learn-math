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
  /** The grade sign is a button: it opens the grade list (user, 2026-12-11). */
  onGradeSign?: () => void;
  /** What floats over the map's top-right corner: the avatar and its menu (docs/features/kids-profile-menu). */
  corner?: ReactNode;
  topics: WorldTopic[];
  /** `null`: resume the lesson under way, or start at the recommended level. */
  onStart: (topicId: string, level: LevelIndex | null) => void;
  /** Off while the parents'-code panel sits at the bottom. */
  showProfessor?: boolean;
  /** A topic whose school just went up a level: it plays the upgrade and the professor cheers. */
  celebrate?: { topicId: string; from: LevelIndex } | null;
  /** How bouncy a school opens (review page only, until the owner picks). */
  openStyle?: OpenStyle;
}

/** How long the map zooms into a half-way school before its lesson opens (docs/features/map-continue-zoom). */
export const ZOOM_MS = 420;
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Opening a school's sheet is a soft fade (owner's pick of five, 2026-12-11, docs/features/school-open-motion):
 * the map scrolls gently to the school, then fades back while the sheet appears in place, rising a little.
 * No overshoot, nothing flies (user: "הכל הרגיש כזה קופץ... הכל בעדינות").
 */
const OUT = "cubic-bezier(0.2, 0, 0, 1)";
const IN = "cubic-bezier(0.4, 0, 1, 1)";

/** Plays one keyframe animation that holds its end state; resolves when done (or cancelled). */
function run(el: Element | null | undefined, kf: Keyframe[], o: KeyframeAnimationOptions): Promise<void> {
  return el ? el.animate(kf, { fill: "both", ...o }).finished.then(() => {}, () => {}) : Promise.resolve();
}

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
  // The sign already says from which question; the bubble only names the topic (UX review: no triple signal).
  if (halfway) return `שלום ${name}! עצרנו באמצע "${halfway.title}". ממשיכים?`;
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
          ? topic.progress ? `ממשיכים משאלה ${topic.progress.answered + 1}` : "ממשיכים מאיפה שעצרנו"
          : topic.score === null
            ? "מחכה לך"
            : `רמה ${LEVEL_NAMES[topic.level]} · ציון ${topic.score}`;
  return (
    <button
      type="button"
      className={`world-school world-school-${topic.state}${upgrading ? " world-upgrading" : ""}${halfway ? " world-school-halfway" : ""}${zooming ? " world-school-zoom" : ""}`}
      data-topic={topic.id}
      style={{ left: `${xOf(index)}%`, top: 40 + row * ROW, ["--i" as string]: index }}
      onClick={(e) => onOpen(e.currentTarget)}
      disabled={topic.state !== "open"}
      aria-label={`${topic.title}, ${halfway && topic.progress ? `ממשיכים מ${resumeAt(topic)}` : label}`}
    >
      <span className="world-school-art">
        {/* Half-way: a soft glow under the building — "you are here". */}
        {halfway && <span className="world-here" aria-hidden="true" />}
        {upgrading && <img className="world-art-old" src={set[upgrading.from]} alt="" />}
        <img className="world-art" src={art} alt="" />
        {upgrading && <span className="world-sparkles" aria-hidden="true">✨🎉✨</span>}
      </span>
      {topicGlyph(topic.title) && <span className="world-badge" aria-hidden="true">{topicGlyph(topic.title)}</span>}
      <span className="world-plate">
        <span className="world-plate-title">{topic.title}</span>
        {halfway ? (
          // One signal, on the sign itself: "▶ continue" and how far the lesson got. A tap goes straight in.
          <>
            <span className="world-plate-sub world-plate-resume"><span className="world-resume-play" aria-hidden="true">▶</span>{label}</span>
            {topic.progress && (
              <span className="world-plate-bar" aria-hidden="true">
                <span style={{ width: `${(100 * topic.progress.answered) / topic.progress.total}%` }} />
              </span>
            )}
          </>
        ) : (
          <span className={`world-plate-sub level-tone-${topic.level}`}>{label}</span>
        )}
      </span>
    </button>
  );
}

/** How bouncy the opening is: the three options on the review page (owner picks one, 2026-12-12). */
export type OpenStyle = 1 | 2 | 3;
const STYLES: Record<OpenStyle, { zeta: number; omega: number; sheet: "fade" | "rise" | "pop" }> = {
  1: { zeta: 0.72, omega: 11, sheet: "fade" },
  2: { zeta: 0.5, omega: 11, sheet: "rise" },
  3: { zeta: 0.4, omega: 10, sheet: "pop" },
};

/** A damped spring from 0 to 1 (it overshoots and settles); `t` in seconds. */
function spring(t: number, zeta: number, omega: number): number {
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
}
/** How long the spring takes to come to rest (what is left is under 1% of the move: a pixel or two). */
const settle = (zeta: number, omega: number) => Math.min(1.1, Math.log(150) / (zeta * omega));

/**
 * Brings the school to the middle of the screen on a spring: it passes the middle a little and settles back.
 * Where the page cannot scroll that far (the top or bottom of the map), the rest of the bounce moves the map
 * itself, so it bounces the same everywhere.
 */
function springTo(want: number, map: HTMLElement | null, zeta: number, omega: number): Promise<void> {
  const start = window.scrollY, d = want - start;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (Math.abs(d) < 8) return new Promise((r) => window.setTimeout(r, 40));
  const T = settle(zeta, omega);
  return new Promise<void>((done) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(T, (now - t0) / 1000);
      const y = start + d * (t >= T ? 1 : spring(t, zeta, omega));
      const top = Math.max(0, Math.min(max, y));
      window.scrollTo(0, top);
      if (map) map.style.translate = top === y ? "" : `0 ${top - y}px`;
      if (t < T) requestAnimationFrame(step);
      else { if (map) map.style.translate = ""; done(); }
    };
    requestAnimationFrame(step);
  });
}

/** Keyframes that follow the spring, for a property that goes from `a` to `b`. */
function springFrames(zeta: number, omega: number, frame: (k: number) => Keyframe): { frames: Keyframe[]; ms: number } {
  const T = settle(zeta, omega), n = 40;
  return { frames: Array.from({ length: n + 1 }, (_, i) => frame(i === n ? 1 : spring((T * i) / n, zeta, omega))), ms: T * 1000 };
}

function SchoolInside({ topic, from, onClosed, onStart, art, style }: { topic: WorldTopic; from: DOMRect | null; onClosed: () => void; onStart: (l: LevelIndex) => void; art: Art; style: OpenStyle }) {
  const [chosen, setChosen] = useState<LevelIndex>(topic.level);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const animated = !!from && !reducedMotion();
  // scroll: the map moves to the school, the sheet not shown yet · in: opening · open · out: closing
  const [phase, setPhase] = useState<"scroll" | "in" | "open" | "out">(animated ? "scroll" : "open");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // First the school springs to the middle of the screen, then the sheet opens.
  useLayoutEffect(() => {
    if (!animated || !from) return;
    const { zeta, omega, sheet } = STYLES[style];
    const want = window.scrollY + from.top + from.height / 2 - window.innerHeight / 2;
    void springTo(want, document.querySelector<HTMLElement>(".world-map"), zeta, omega).then(() => {
      if (phaseRef.current !== "scroll") return;
      const open =
        sheet === "fade"
          ? run(sheetRef.current, [{ opacity: 0, transform: "translateY(16px) scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 80, easing: OUT })
          : (() => {
              const s = sheet === "rise"
                ? springFrames(0.6, 14, (k) => ({ opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 40}px)` }))
                : springFrames(0.5, 15, (k) => ({ opacity: Math.min(1, k * 2.5), transform: `scale(${0.86 + 0.14 * k})` }));
              return run(sheetRef.current, s.frames, { duration: s.ms, delay: 40, easing: "linear" });
            })();
      void Promise.all([run(dimRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "linear" }), open])
        .then(() => setPhase((p) => (p === "in" ? "open" : p)));
      setPhase("in");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Closing: the sheet fades out, sinking a little, and the map comes back. */
  const close = async () => {
    if (phaseRef.current === "out" || phaseRef.current === "scroll") return;
    setPhase("out");
    if (animated) {
      await Promise.all([
        run(sheetRef.current, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px)" }], { duration: 200, easing: IN }),
        run(dimRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "linear" }),
      ]);
    }
    onClosed();
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && void closeRef.current();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  // One job: start a lesson. So the sheet holds only what that needs (user, 2026-12-11: the lesson
  // history "מיותר", "עמוס"): where you stand in one line, the level to practise, and the button,
  // which stays at the bottom however short the screen (docs/features/map-continue-zoom).
  return (
    <div className={`world-sheet-backdrop world-sheet-${phase}`} onClick={(e) => (e.target === e.currentTarget || e.target === dimRef.current) && void close()}>
      <div ref={dimRef} className="world-sheet-dim" />
      <div ref={sheetRef} className="world-sheet" role="dialog" aria-modal="true" aria-labelledby="world-sheet-title">
        <button type="button" className="world-sheet-close" aria-label="סגירה" onClick={() => void close()}>✕</button>
        <div className="world-sheet-hero">
          <img src={art[topic.level]} alt="" />
        </div>
        <h2 id="world-sheet-title">{topic.title}</h2>
        <p className="world-sheet-sub">
          {topic.score === null ? "השיעור הראשון מחכה לך" : <>ציון <b>{topic.score}</b></>}
        </p>

        <h3 id="world-levels-title">באיזו רמה?</h3>
        <div className="world-levels" role="radiogroup" aria-labelledby="world-levels-title">
          {([0, 1, 2] as LevelIndex[]).map((l) => {
            const open = l <= topic.reached;
            return (
              <label key={l} className={`world-level${open ? "" : " world-level-locked"}${chosen === l ? " world-level-on" : ""}`}>
                <input type="radio" name="world-level" checked={chosen === l} disabled={!open} onChange={() => setChosen(l)} aria-label={open ? `רמה ${LEVEL_NAMES[l]}${l === topic.level ? ", הרמה שלך" : ""}` : `רמה ${LEVEL_NAMES[l]}, נעולה`} />
                <img src={art[l]} alt="" />
                <span>{LEVEL_NAMES[l]}</span>
                <span className="world-level-mark" aria-hidden="true">{!open ? "🔒" : l === topic.level ? "הרמה שלך" : ""}</span>
              </label>
            );
          })}
        </div>

        <div className="world-sheet-dock">
          <button type="button" className="world-start" onClick={() => onStart(chosen)}>
            {`נכנסים לשיעור · רמה ${LEVEL_NAMES[chosen]}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SchoolWorld({ name, gradeId, gradeLabel, onGradeSign, corner, topics, onStart, celebrate, showProfessor = true, openStyle = 2 }: SchoolWorldProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  // Where the opened school was on screen: the map scrolls it into place before the sheet opens.
  const [openFrom, setOpenFrom] = useState<DOMRect | null>(null);
  const [bubble, setBubble] = useState(true);
  // The bubble says its line, then steps aside after 6 seconds so it never covers the map; a tap on the
  // professor brings it back (user, 2026-12-11). A tap before then cancels the timer.
  const bubbleTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    bubbleTimer.current = window.setTimeout(() => setBubble(false), 6000);
    return () => window.clearTimeout(bubbleTimer.current);
  }, [gradeId, celebrate]);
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

  /**
   * A school opens its sheet with a soft fade. Half-way, there is no sheet: the map zooms
   * into the school and fades out, and the lesson opens where it stopped.
   */
  function enter(t: WorldTopic, el: HTMLElement) {
    if (zoom || openId) return;
    if (!t.inProgress) {
      setOpenFrom(el.querySelector(".world-art")?.getBoundingClientRect() ?? null);
      setOpenId(t.id);
      return;
    }
    const go = () => {
      onStart(t.id, null);
      unzoomLater();
    };
    const map = mapRef.current;
    if (!map || reducedMotion()) return go();
    const m = map.getBoundingClientRect();
    const art = (el.querySelector(".world-school-art") ?? el).getBoundingClientRect();
    const cx = art.left + art.width / 2, cy = art.top + art.height / 2;
    // Grow from the school's centre while moving it to the middle of the screen.
    setZoom({ id: t.id, x: cx - m.left, y: cy - m.top, dx: window.innerWidth / 2 - cx, dy: window.innerHeight * 0.3 - cy });
    zoomTimer.current = window.setTimeout(go, ZOOM_MS);
  }
  const open = topics.find((t) => t.id === openId) ?? null;
  const height = 40 + topics.length * ROW + 40;

  // The map starts at the bottom, where the first topic is (Revision 2, R3) — unless an upgrade is shown.
  useLayoutEffect(() => {
    if (celebrate) return;
    const toBottom = () => window.scrollTo(0, document.documentElement.scrollHeight);
    toBottom();
    // Safari lays the page out once more after the first paint (fonts, pictures): the first scroll
    // stopped short and the professor's bubble covered the first school. Scroll again once it settles.
    const f = requestAnimationFrame(() => requestAnimationFrame(toBottom));
    const t = window.setTimeout(toBottom, 400);
    return () => { cancelAnimationFrame(f); window.clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeId, topics.length, showProfessor]); // the professor's room at the bottom changes the height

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
        // Only the grade: the style's name ("אקדמיה יוונית") meant nothing to the kids (UX review 2026-12-11).
        <button
          type="button"
          className="world-grade-sign"
          style={{ ["--grade-accent" as string]: themeOf(gradeId).accent, ["--card" as string]: themeOf(gradeId).card }}
          onClick={onGradeSign}
          disabled={!onGradeSign}
          aria-label={`${gradeLabel}, החלפת כיתה`}
        >
          <span className="world-grade-sign-name">{gradeLabel}</span>
        </button>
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
        <button type="button" className={`world-professor-btn${celebrate ? " levelup" : ""}`} aria-label="הפרופסור" onClick={() => {
          window.clearTimeout(bubbleTimer.current);
          setBubble((b) => !b);
        }}>
          {/* A level-up: he jumps for joy (docs/features/professor-reactions); otherwise he waves. */}
          {celebrate ? <Professor mood="levelup" className="world-professor-anim" /> : <img src={professor} alt="" />}
        </button>
      </div>}

      {open && (
        <SchoolInside
          topic={open}
          art={artOf(gradeId)}
          from={openFrom}
          style={openStyle}
          onClosed={() => setOpenId(null)}
          onStart={(l) => onStart(open.id, l)}
        />
      )}
    </div>
  );
}

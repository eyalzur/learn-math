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
}

/** How long the map zooms into a half-way school before its lesson opens (docs/features/map-continue-zoom). */
export const ZOOM_MS = 420;
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How long the building flies between the map and the sheet, and the sheet opens or closes. */
// Gentle and a little bouncy, not linear (user, 2026-12-11: "באונס כזה, שיהיה נעים לעין... עדין").
const FLY_MS = 760;

/** A soft spring as a CSS `linear()` curve: about 7% past the target, one small swing back, settles. */
const SPRING = (() => {
  const zeta = 0.62, w = 11; // damping, stiffness — tuned for one gentle overshoot within FLY_MS
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const y = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
    pts.push((i === 40 ? 1 : y).toFixed(4));
  }
  return `linear(${pts.join(", ")})`;
})();
/** Browsers without `linear()` get a close overshooting curve instead. */
const EASE = typeof CSS !== "undefined" && CSS.supports?.("animation-timing-function", "linear(0, 1)") ? SPRING : "cubic-bezier(0.34, 1.32, 0.64, 1)";

/**
 * The building flies from one place on screen to another (a shared-element transition): a copy of its
 * picture is laid over everything at `to`, and moved there from `from`. Same picture, same size on the
 * map and in the sheet, so it only moves — no scaling, no blur, no jump.
 */
function fly(src: string, from: DOMRect, to: DOMRect): Promise<void> {
  const g = document.createElement("img");
  g.src = src;
  g.alt = "";
  g.className = "world-ghost";
  Object.assign(g.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  document.body.appendChild(g);
  const s = from.width / to.width;
  const a = g.animate(
    [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${s})` }, { transform: "none" }],
    { duration: FLY_MS, easing: EASE },
  );
  return a.finished.then(() => g.remove(), () => g.remove());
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

function School({ topic, index, row, onOpen, upgrading, zooming, lifted, art: set }: { topic: WorldTopic; index: number; row: number; onOpen: (el: HTMLElement) => void; upgrading: { from: LevelIndex } | null; zooming: boolean; lifted: boolean; art: Art }) {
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
      className={`world-school world-school-${topic.state}${upgrading ? " world-upgrading" : ""}${halfway ? " world-school-halfway" : ""}${zooming ? " world-school-zoom" : ""}${lifted ? " world-school-lifted" : ""}`}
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

/** Scrolls the page to `top` over a fixed time (smooth scrolling has no duration to wait for). */
function scrollPage(top: number): Promise<void> {
  const start = window.scrollY, d = top - start;
  if (Math.abs(d) < 2) return Promise.resolve();
  const ms = Math.min(900, 420 + Math.abs(d) * 0.5); // unhurried
  return new Promise((done) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; // ease in-out
      window.scrollTo(0, start + d * e);
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

function SchoolInside({ topic, from, onLift, onClosed, onStart, art }: { topic: WorldTopic; from: DOMRect | null; onLift: (up: boolean) => void; onClosed: () => void; onStart: (l: LevelIndex) => void; art: Art }) {
  const [chosen, setChosen] = useState<LevelIndex>(topic.level);
  const heroRef = useRef<HTMLImageElement>(null);
  const animated = !!from && !reducedMotion();
  // measure: laid out unseen, to learn where the picture will be · in: opening · open · out: closing
  const [phase, setPhase] = useState<"measure" | "in" | "open" | "out">(animated ? "measure" : "open");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Opening (user, 2026-12-11): the map first scrolls until the building is level with the sheet's
  // picture; then the sheet opens and the building only slides sideways into it. The lowest schools
  // can't scroll that far, so they also rise the rest of the way.
  useLayoutEffect(() => {
    if (!animated || !from || !heroRef.current) {
      onLift(true);
      return;
    }
    const hero = heroRef.current.getBoundingClientRect();
    const dy = from.top + from.height / 2 - (hero.top + hero.height / 2);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const before = window.scrollY;
    void scrollPage(Math.max(0, Math.min(max, before + dy))).then(() => {
      if (phaseRef.current !== "measure") return;
      const moved = window.scrollY - before;
      const start = new DOMRect(from.left, from.top - moved, from.width, from.height);
      onLift(true);
      setPhase("in");
      void fly(art[topic.level], start, heroRef.current?.getBoundingClientRect() ?? hero).then(() => setPhase((p) => (p === "in" ? "open" : p)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Closing: the reverse — the sheet wipes down and the building flies back to its place on the map. */
  const close = () => {
    if (phaseRef.current === "out" || phaseRef.current === "measure") return;
    setPhase("out");
    const target = document.querySelector(`.world-school[data-topic="${CSS.escape(topic.id)}"] .world-art`)?.getBoundingClientRect();
    if (reducedMotion() || !heroRef.current || !target) {
      onLift(false);
      return onClosed();
    }
    void fly(art[topic.level], heroRef.current.getBoundingClientRect(), target).then(() => {
      onLift(false);
      onClosed();
    });
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  // One job: start a lesson. So the sheet holds only what that needs (user, 2026-12-11: the lesson
  // history "מיותר", "עמוס"): where you stand in one line, the level to practise, and the button,
  // which stays at the bottom however short the screen (docs/features/map-continue-zoom).
  return (
    <div className={`world-sheet-backdrop world-sheet-${phase}`} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="world-sheet" role="dialog" aria-modal="true" aria-labelledby="world-sheet-title">
        <button type="button" className="world-sheet-close" aria-label="סגירה" onClick={close}>✕</button>
        <div className="world-sheet-hero">
          <img ref={heroRef} src={art[topic.level]} alt="" />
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

export function SchoolWorld({ name, gradeId, gradeLabel, onGradeSign, corner, topics, onStart, celebrate, showProfessor = true }: SchoolWorldProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  // Where the opened school's building was on screen: the sheet's picture flies in from there.
  const [openFrom, setOpenFrom] = useState<DOMRect | null>(null);
  // The opened school's building has left the map for the sheet (hidden on the map meanwhile).
  const [lifted, setLifted] = useState(false);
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
   * A school opens its sheet, its building flying up into it. Half-way, there is no sheet: the map zooms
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
            lifted={lifted && openId === t.id}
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
          onLift={setLifted}
          onClosed={() => setOpenId(null)}
          onStart={(l) => onStart(open.id, l)}
        />
      )}
    </div>
  );
}

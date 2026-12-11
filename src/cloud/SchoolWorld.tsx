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
  /** How a school's sheet opens; on trial (docs/features/school-open-motion). */
  openMotion?: OpenMotion;
}

/** How long the map zooms into a half-way school before its lesson opens (docs/features/map-continue-zoom). */
export const ZOOM_MS = 420;
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * How a school's sheet opens and closes (docs/features/school-open-motion). Five are on trial for the
 * owner to pick from; each starts with the same gentle scroll to the school. No overshoot anywhere
 * (user, 2026-12-11: "הכל הרגיש כזה קופץ... הכל בעדינות").
 */
export type OpenMotion = "grow" | "zoom" | "drawer" | "fade" | "slide";

const EMPH = "cubic-bezier(0.05, 0.7, 0.1, 1)"; // emphasized decelerate: quick start, long soft landing
const EMPH_IN = "cubic-bezier(0.3, 0, 0.8, 0.15)"; // its mirror, for closing
const SHEET = "cubic-bezier(0.32, 0.72, 0, 1)"; // a sheet sliding up, as on iOS
const OUT = "cubic-bezier(0.2, 0, 0, 1)";
const IN = "cubic-bezier(0.4, 0, 1, 1)";
const SHEET_RADIUS = "round 28px 28px 0px 0px";

/** Plays one keyframe animation that holds its end state; resolves when done (or cancelled). */
function run(el: Element | null | undefined, kf: Keyframe[], o: KeyframeAnimationOptions): Promise<void> {
  return el ? el.animate(kf, { fill: "both", ...o }).finished.then(() => {}, () => {}) : Promise.resolve();
}

/** The transform (origin top-left) that puts a box drawn at `to` over `from`. */
const moveFrom = (from: DOMRect, to: DOMRect) => `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;

/**
 * The building flies from one place on screen to another (a shared-element transition): a copy of its
 * picture is laid over everything at `to`, and moved there from `from`.
 */
function fly(src: string, from: DOMRect, to: DOMRect, ms: number, easing: string, delay = 0): Promise<void> {
  const g = document.createElement("img");
  g.src = src;
  g.alt = "";
  g.className = "world-ghost";
  Object.assign(g.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  document.body.appendChild(g);
  return run(g, [{ transform: moveFrom(from, to) }, { transform: "none" }], { duration: ms, easing, delay }).then(() => g.remove());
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

/**
 * Scrolls the page to `top`, then holds still for a moment so it reads as "scrolled, then opened".
 * Sine ease-in-out: its top speed is about 1.6× the average, not 3× (a cubic felt like a lurch).
 */
function scrollPage(top: number): Promise<void> {
  const hold = () => new Promise<void>((r) => window.setTimeout(r, 60));
  const start = window.scrollY, d = top - start;
  if (Math.abs(d) < 24) return hold();
  const ms = Math.max(360, Math.min(700, 300 + Math.abs(d) * 0.4));
  return new Promise<void>((done) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      window.scrollTo(0, start + d * (-(Math.cos(Math.PI * k) - 1) / 2));
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  }).then(hold);
}

function SchoolInside({ topic, from, motion, onLift, onClosed, onStart, art }: { topic: WorldTopic; from: DOMRect | null; motion: OpenMotion; onLift: (up: boolean) => void; onClosed: () => void; onStart: (l: LevelIndex) => void; art: Art }) {
  const [chosen, setChosen] = useState<LevelIndex>(topic.level);
  const heroRef = useRef<HTMLImageElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const zoomOrigin = useRef("50% 50%"); // the point of the map the "zoom" opening grew from
  const animated = !!from && !reducedMotion();
  // measure: laid out unseen, to learn where things will be · in: opening · open · out: closing
  const [phase, setPhase] = useState<"measure" | "in" | "open" | "out">(animated ? "measure" : "open");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const content = () => [...(sheetRef.current?.children ?? [])].filter((c) => !c.classList.contains("world-sheet-hero"));
  const mapEl = () => document.querySelector(".world-map");
  /** Where the school's building is on the map right now. */
  const schoolBox = () => document.querySelector(`.world-school[data-topic="${CSS.escape(topic.id)}"] .world-art`)?.getBoundingClientRect() ?? null;
  /** The sheet clipped down to a box on screen (a rounded card the size of the building). */
  const clipTo = (r: DOMRect, s: DOMRect) => `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 20px 20px 20px 20px)`;

  /** Opening, once the map has scrolled: `school` is where the building now is. */
  const play = (school: DOMRect): Promise<unknown> => {
    const sheet = sheetRef.current, hero = heroRef.current, dim = dimRef.current;
    if (!sheet || !hero) return Promise.resolve();
    const S = sheet.getBoundingClientRect(), H = hero.getBoundingClientRect(); // before anything moves them
    const dimIn = (duration: number, delay = 0) => run(dim, [{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: "linear" });
    switch (motion) {
      case "grow": // the building's own card grows into the sheet, carrying the building to its place
        onLift(true);
        return Promise.all([
          run(sheet, [{ clipPath: clipTo(school, S) }, { clipPath: `inset(0px 0px 0px 0px ${SHEET_RADIUS})` }], { duration: 520, easing: EMPH }),
          run(hero, [{ transformOrigin: "0 0", transform: moveFrom(school, H) }, { transformOrigin: "0 0", transform: "none" }], { duration: 520, easing: EMPH }),
          dimIn(520),
          ...content().map((c) => run(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 320, easing: "ease-out" })),
        ]);
      case "zoom": { // the map grows towards the school, and the sheet fades in over it
        const map = mapEl(), M = map?.getBoundingClientRect();
        const origin = (zoomOrigin.current = M ? `${school.left + school.width / 2 - M.left}px ${school.top + school.height / 2 - M.top}px` : "50% 50%");
        return Promise.all([
          run(map, [{ transformOrigin: origin, transform: "scale(1)" }, { transformOrigin: origin, transform: "scale(1.35)" }], { duration: 480, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }),
          dimIn(300, 180),
          run(sheet, [{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }], { duration: 280, delay: 240, easing: OUT }),
        ]);
      }
      case "drawer": // a drawer slides up from the bottom; the building stays on the map
        return Promise.all([dimIn(240), run(sheet, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 420, delay: 60, easing: SHEET })]);
      case "fade": // the map fades back and the sheet appears in place, rising a little
        return Promise.all([dimIn(260), run(sheet, [{ opacity: 0, transform: "translateY(16px) scale(0.98)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 80, easing: OUT })]);
      case "slide": // the sheet rises with its picture empty; then the building glides in sideways
        onLift(true);
        hero.style.visibility = "hidden";
        return Promise.all([
          dimIn(240),
          run(sheet, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 360, easing: SHEET }),
          fly(art[topic.level], school, H, 480, "cubic-bezier(0.33, 1, 0.68, 1)", 240).then(() => { hero.style.visibility = ""; }),
        ]);
    }
  };

  // First the map scrolls to the school (where it can), then the sheet opens.
  useLayoutEffect(() => {
    if (!animated || !from || !heroRef.current || !sheetRef.current) return;
    const hero = heroRef.current.getBoundingClientRect(), sheet = sheetRef.current.getBoundingClientRect();
    const want = motion === "grow" || motion === "slide" ? hero.top + hero.height / 2 // level with the sheet's picture
      : motion === "drawer" ? Math.max(window.innerHeight * 0.25, sheet.top / 2) // in the strip above the sheet
      : window.innerHeight * 0.4;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const before = window.scrollY;
    void scrollPage(Math.max(0, Math.min(max, before + from.top + from.height / 2 - want))).then(() => {
      if (phaseRef.current !== "measure") return;
      const moved = window.scrollY - before;
      void play(new DOMRect(from.left, from.top - moved, from.width, from.height)).then(() => setPhase((p) => (p === "in" ? "open" : p)));
      setPhase("in");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Closing: the reverse of the opening. */
  const close = async () => {
    if (phaseRef.current === "out" || phaseRef.current === "measure") return;
    setPhase("out");
    const sheet = sheetRef.current, hero = heroRef.current, dim = dimRef.current, target = schoolBox();
    const done = () => { onLift(false); onClosed(); };
    if (!animated || !sheet || !hero || !target) return done();
    const dimOut = (duration: number, delay = 0) => run(dim, [{ opacity: 1 }, { opacity: 0 }], { duration, delay, easing: "linear" });
    const S = sheet.getBoundingClientRect(), H = hero.getBoundingClientRect();
    switch (motion) {
      case "grow":
        await Promise.all(content().map((c) => run(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 100 })));
        await Promise.all([
          run(sheet, [{ clipPath: `inset(0px 0px 0px 0px ${SHEET_RADIUS})` }, { clipPath: clipTo(target, S) }], { duration: 400, easing: EMPH_IN }),
          run(hero, [{ transformOrigin: "0 0", transform: "none" }, { transformOrigin: "0 0", transform: moveFrom(target, H) }], { duration: 400, easing: EMPH_IN }),
          dimOut(400),
        ]);
        break;
      case "zoom": {
        const map = mapEl();
        const origin = zoomOrigin.current;
        await Promise.all([
          run(sheet, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.98)" }], { duration: 180, easing: IN }),
          run(map, [{ transformOrigin: origin, transform: "scale(1.35)" }, { transformOrigin: origin, transform: "scale(1)" }], { duration: 360, delay: 100, easing: OUT }),
          dimOut(360, 100),
        ]);
        map?.getAnimations().forEach((a) => a.cancel());
        break;
      }
      case "drawer":
        await Promise.all([run(sheet, [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 300, easing: IN }), dimOut(240)]);
        break;
      case "fade":
        await Promise.all([run(sheet, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px)" }], { duration: 200, easing: IN }), dimOut(220)]);
        break;
      case "slide":
        hero.style.visibility = "hidden";
        await Promise.all([
          fly(art[topic.level], H, target, 400, "cubic-bezier(0.65, 0, 0.35, 1)"),
          run(sheet, [{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 280, delay: 160, easing: IN }),
          dimOut(280, 160),
        ]);
        break;
    }
    done();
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

export function SchoolWorld({ name, gradeId, gradeLabel, onGradeSign, corner, topics, onStart, celebrate, showProfessor = true, openMotion = "slide" }: SchoolWorldProps) {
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
          motion={openMotion}
          onLift={setLifted}
          onClosed={() => setOpenId(null)}
          onStart={(l) => onStart(open.id, l)}
        />
      )}
    </div>
  );
}

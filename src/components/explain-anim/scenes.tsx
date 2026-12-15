import { moreSceneFor } from "./more";
import { stairsAddScene, stairsSequenceScene, stairsSubScene } from "./stairsScenes";
import { ltr, thenMath, type Scene } from "./sceneKit";
import { scaleFor, rowY, beatT, ease, clamp01, LINE_Y } from "./geometry";
import { NumberAxis } from "./NumberAxis";
import { CubeRow } from "./CubeRow";
import { Ball, ballOnHop, Hop, Flag, Ring, chainState, HopChain, type HopSpec } from "./marks";
import { Brace, NumberCard } from "./PlaceMarks";
import type { ExplainAnimation } from "../../data/explainAnimation";
import { columnScene } from "./columnScene";
import { tensMatScene } from "./tensMatScene";
import { groupsScene, shareScene } from "./groupScenes";
import { shapesScene } from "./shapeScenes";
import { hourScene, halfHourScene, elapsedScene } from "./clockScenes";
import { rulerScene, coinsScene, countUpScene } from "./measureScenes";
import { fractionOfScene, pieScene, halfTensScene } from "./fractionScenes";
import { pairsScene } from "./parityScenes";

export { ltr, thenMath, type Scene } from "./sceneKit";

/** "מה בא אחרי / לפני": one hop of ±1, one cube in or out. */
export function stepScene(start: number, dir: 1 | -1): Scene {
  const end = start + dir;
  const sc = scaleFor([start, end]);
  const fwd = dir === 1;
  return {
    beats: 3,
    captions: [
      `מתחילים ב-${start}. מתחת לציר יש ${start} קוביות.`,
      `קופצים צעד אחד ${fwd ? "קדימה" : "אחורה"}: ${fwd ? "+1" : "−1"}. ${fwd ? "נוספת קובייה אחת." : "קובייה אחת יוצאת."}`,
      fwd && end % 10 === 0
        ? `נאספו עוד 10 קוביות, והן נהיו עשרת. אחרי ${start} בא ${end}.`
        : `${fwd ? "אחרי" : "לפני"} ${start} בא ${end}.`,
    ],
    draw: (p) => {
      const t = beatT(p, 1);
      const landed = p >= 2;
      const ball = ballOnHop(sc, start, end, t);
      return (
        <>
          <NumberAxis sc={sc} strong={landed ? [start, end] : [start]} />
          {fwd ? (
            <CubeRow sc={sc} y={rowY(0)} tone="pink" count={t > 0.6 ? end : start}
              alpha={(k) => (k === end ? ease((t - 0.6) / 0.4) : 1)}
              highlight={landed ? [end, end] : undefined} />
          ) : (
            <CubeRow sc={sc} y={rowY(0)} tone="pink" count={start} alpha={(k) => (k === start ? 1 - t : 1)} />
          )}
          <Hop sc={sc} from={start} to={end} t={t} label={fwd ? "+1" : "−1"} />
          {landed && <Ring sc={sc} v={end} />}
          <Ball cx={ball.cx} cy={ball.cy} size={ease(p * 2)} />
        </>
      );
    },
  };
}

/** "מה גדול / קטן יותר": two rows built cube by cube; the difference lights up on the longer one. */
export function compareScene(a: number, b: number, want: "bigger" | "smaller", captions?: string[]): Scene {
  const big = Math.max(a, b), small = Math.min(a, b);
  const sc = scaleFor([a, b]);
  const bothTens = small >= 10;
  const answer = want === "bigger" ? big : small;
  return {
    beats: 4,
    captions: captions ?? [
      `שורה של ${a} קוביות.`,
      `ומתחתיה שורה של ${b} קוביות.`,
      bothTens
        ? `בשתי השורות יש עשרת שלמה. משווים רק את מה שאחריה: ${a - 10} מול ${b - 10}.`
        : `השורות מתחילות באותו מקום. איזו מגיעה רחוק יותר?`,
      want === "bigger"
        ? `לשורה של ${big} יש עוד ${big - small} קוביות. ${big} גדול יותר.`
        : `השורה של ${small} נגמרת קודם, חסרות לה ${big - small} קוביות. ${small} קטן יותר.`,
    ],
    draw: (p) => {
      const final = p >= 3;
      const row = (n: number, i: number) => (
        <CubeRow sc={sc} y={rowY(i)} tone={i === 0 ? "pink" : "purple"} count={n}
          shown={Math.ceil(clamp01((p - i) / 0.8) * n)}
          dim={bothTens && p >= 2 ? [1, 10] : undefined}
          highlight={final && n === big ? [small + 1, big] : undefined} />
      );
      return (
        <>
          <NumberAxis sc={sc} strong={[a, b]} />
          {row(a, 0)}
          {row(b, 1)}
          {final && <path className="na-guide" d={`M ${sc.x(small)} ${LINE_Y + 29} V ${rowY(1) + 18}`} />}
          <Flag sc={sc} v={a} tone="pink" on={clamp01(p / 0.8)} />
          <Flag sc={sc} v={b} tone="purple" on={clamp01((p - 1) / 0.8)} />
          {final && <Ring sc={sc} v={answer} />}
        </>
      );
    },
  };
}

/** "מה באמצע": flags on both ends, a hop of +1 from the small one, a dashed check to the big one. */
export function betweenScene(lo: number, hi: number): Scene {
  const mid = lo + 1;
  const sc = scaleFor([lo, hi]);
  return {
    beats: 4,
    captions: [
      `על הציר עומדים ${lo} ו-${hi}.`,
      `מי עומד ביניהם?`,
      `מתחילים ב-${lo} וקופצים צעד אחד: ${mid}.`,
      `ובאמת, מ-${mid} נשאר רק צעד אחד עד ${hi}. ${mid} באמצע.`,
    ],
    draw: (p) => {
      const t = beatT(p, 2);
      const ball = ballOnHop(sc, lo, mid, t);
      const done = p >= 3;
      return (
        <>
          <NumberAxis sc={sc} strong={done ? [lo, mid, hi] : [lo, hi]} />
          <Flag sc={sc} v={lo} tone="pink" on={clamp01(p / 0.8)} below />
          <Flag sc={sc} v={hi} tone="pink" on={clamp01(p / 0.8)} below />
          {p >= 1 && t < 0.4 && (
            <text className="na-q" x={sc.x(mid)} y={LINE_Y - 16} opacity={ease((p - 1) / 0.5)}>?</text>
          )}
          <Hop sc={sc} from={lo} to={mid} t={t} label="+1" />
          <Hop sc={sc} from={mid} to={hi} t={done ? ease((p - 3) / 0.6) : 0} label="+1" dashed />
          {done && <Ring sc={sc} v={mid} />}
          {p >= 2 && <Ball cx={ball.cx} cy={ball.cy} />}
        </>
      );
    },
  };
}

/* ---------- counting on and back: a chain of hops, a cube in or out per step ---------- */

/** Unit hops from one number to another, labelled 1, 2, 3… (counting the steps). */
export function unitHops(from: number, to: number): HopSpec[] {
  const d = to > from ? 1 : -1;
  return Array.from({ length: Math.abs(to - from) }, (_, i) => ({ from: from + i * d, to: from + (i + 1) * d, label: String(i + 1) }));
}

interface ChainConfig {
  start: number;
  hops: HopSpec[];
  mode: "add" | "sub";
  /** The line covers these numbers. */
  span: number[];
  intro: string;
  /** Caption while hop i runs. */
  during: (i: number) => string;
  final: string;
}

/** Beats per hop: short for counting single steps, a full beat for a "to ten" jump. */
const hopBeats = (h: HopSpec) => (Math.abs(h.to - h.from) === 1 ? 0.5 : 1);

/** The engine behind addition, subtraction and "how much to 20": ball on a chain of hops, cubes follow it. */
export function chainScene(c: ChainConfig): Scene {
  const sc = scaleFor(c.span);
  const each = c.hops.length ? Math.max(...c.hops.map(hopBeats)) : 1;
  const hopsEnd = 1 + c.hops.length * each;
  const end = c.hops.length ? c.hops[c.hops.length - 1].to : c.start;
  const beats = hopsEnd + 1;
  const captionAt = (p: number) => {
    if (p < 1) return c.intro;
    if (p >= hopsEnd) return c.final;
    return c.during(Math.min(c.hops.length - 1, Math.floor((p - 1) / each)));
  };
  return {
    beats,
    captions: [c.intro, ...c.hops.map((_, i) => c.during(i)), c.final],
    captionAt,
    draw: (p) => {
      const { ts, ball, reached } = chainState(sc, c.start, c.hops, 1, each, p);
      const done = p >= hopsEnd;
      const now = p < 1 ? c.start : reached;
      return (
        <>
          <NumberAxis sc={sc} strong={done ? [c.start, end] : [c.start]} />
          {c.mode === "add" ? (
            <CubeRow sc={sc} y={rowY(0)} tone="pink" count={now}
              shown={p < 1 ? Math.ceil(clamp01(p / 0.8) * c.start) : undefined}
              added={[c.start + 1, now]} />
          ) : (
            <CubeRow sc={sc} y={rowY(0)} tone="pink" count={c.start}
              shown={p < 1 ? Math.ceil(clamp01(p / 0.8) * c.start) : undefined}
              removed={[now + 1, c.start]} />
          )}
          <HopChain sc={sc} hops={c.hops} ts={ts} />
          {done && <Ring sc={sc} v={end} />}
          <Ball cx={p < 1 ? sc.x(c.start) : ball.cx} cy={p < 1 ? LINE_Y - 10 : ball.cy} size={ease(p * 2)} />
        </>
      );
    },
  };
}

/**
 * a + b. Crossing ten from below (8 + 5): complete to ten, then the rest — as the hint says,
 * starting from the first number. Otherwise count on from the bigger number, one step at a time.
 */
export function addScene(a: number, b: number): Scene {
  const sum = a + b;
  if (a < 10 && sum > 10) {
    const toTen = 10 - a;
    return chainScene({
      start: a, mode: "add", span: [a, sum],
      hops: [{ from: a, to: 10, label: `+${toTen}` }, { from: 10, to: sum, label: `+${b - toTen}` }],
      intro: `מתחילים ב-${a}.`,
      during: (i) => (i === 0 ? `משלימים לעשר: ל-${a} חסרים ${toTen}. לוקחים ${toTen} מתוך ה-${b}.` : `נשארו עוד ${b - toTen} מתוך ה-${b}: מ-10 קופצים ${b - toTen}.`),
      final: ltr(`${a} + ${b} = ${sum}`),
    });
  }
  const big = Math.max(a, b), small = Math.min(a, b);
  const swapped = b > a;
  return chainScene({
    start: big, mode: "add", span: [big, sum],
    hops: unitHops(big, sum),
    intro: small === 0 ? `מתחילים ב-${big}. להוסיף 0 זה לא לזוז.` : swapped ? `מתחילים מהמספר הגדול, ${big}, כדי לספור פחות.` : `מתחילים ב-${big}.`,
    during: (i) => `סופרים קדימה ${small}: ${Array.from({ length: i + 1 }, (_, k) => big + k + 1).join(", ")}`,
    final: ltr(`${a} + ${b} = ${sum}`),
  });
}

/**
 * a − b. Crossing ten from above (15 − 8): down to ten first, then the rest — as the hint says.
 * Otherwise count back one step at a time.
 */
export function subScene(a: number, b: number): Scene {
  const diff = a - b;
  if (a > 10 && diff < 10) {
    const toTen = a - 10;
    return chainScene({
      start: a, mode: "sub", span: [diff, a],
      hops: [{ from: a, to: 10, label: `−${toTen}` }, { from: 10, to: diff, label: `−${b - toTen}` }],
      intro: `מתחילים ב-${a}.`,
      during: (i) => (i === 0 ? `קודם יורדים לעשר: מ-${a} מורידים ${toTen}.` : `מתוך ${b} הורדנו כבר ${toTen}. נשאר להוריד ${b - toTen}.`),
      final: ltr(`${a} − ${b} = ${diff}`),
    });
  }
  return chainScene({
    start: a, mode: "sub", span: [diff, a],
    hops: unitHops(a, diff),
    intro: b === 0 ? `מתחילים ב-${a}. להוריד 0 זה לא לזוז.` : `מתחילים ב-${a}.`,
    during: (i) => `סופרים אחורה ${b}: ${Array.from({ length: i + 1 }, (_, k) => a - k - 1).join(", ")}`,
    final: ltr(`${a} − ${b} = ${diff}`),
  });
}

/** "כמה צריך להוסיף ל-15 כדי להגיע ל-20": count the hops, the answer is how many. */
export function toTargetScene(start: number, target: number): Scene {
  return chainScene({
    start, mode: "add", span: [start, target],
    hops: unitHops(start, target),
    intro: `מתחילים ב-${start} וקופצים עד ${target}.`,
    during: (i) => `סופרים קפיצות: ${i + 1}`,
    final: thenMath(`${target - start} קפיצות.${target === 20 ? " עכשיו יש שתי עשרות שלמות." : ""}`, `${start} + ${target - start} = ${target}`),
  });
}

/* ---------- tens and units ---------- */

/**
 * A number from 10 to 19 as one ten and some units, and how it is written.
 * focus "tens" / "units": build the row, mark one part, show its digit.
 * focus "build": a whole ten first, then the units join it (10 + 6, "ten and 4 units").
 */
export function placeScene(n: number, focus: "tens" | "units" | "build"): Scene {
  const sc = scaleFor([10, n]);
  const units = n - 10;
  const captions =
    focus === "build"
      ? [`עשרת אחת: 10 קוביות מחוברות.`, `מוסיפים ${units} יחידות.`, `עשרת אחת ו-${units} יחידות זה ${n}.`]
      : [
          `${n} קוביות. 10 מהן מתחברות לעשרת אחת.`,
          focus === "tens" ? `יש עשרת אחת שלמה.` : `מחוץ לעשרת נשארו ${units} יחידות.`,
          focus === "tens" ? `ב-${n} הספרה השמאלית היא 1: עשרת אחת.` : `ב-${n} הספרה הימנית היא ${units}: ${units} יחידות.`,
        ];
  return {
    beats: 3,
    captions,
    draw: (p) => {
      const shown = focus === "build" ? (p < 1 ? (p > 0.05 ? 10 : 0) : 10 + Math.ceil(clamp01((p - 1) / 0.8) * units)) : Math.ceil(clamp01(p / 0.8) * n);
      const braceOn = focus !== "build" && p >= 1 ? ease((p - 1) / 0.5) : 0;
      const card = p >= 2 ? ease((p - 2) / 0.5) : 0;
      return (
        <>
          <NumberAxis sc={sc} strong={p >= 2 ? [n] : []} />
          <CubeRow sc={sc} y={rowY(0)} tone="pink" count={n} shown={shown}
            added={[11, n]} />
          {braceOn > 0 && (
            <Brace sc={sc} from={focus === "tens" ? 0 : 10} to={focus === "tens" ? 10 : n} y={rowY(0) + 20}
              label={focus === "tens" ? "עשרת אחת" : `${units} יחידות`} on={braceOn} />
          )}
          {card > 0 && <NumberCard n={n} mark={focus === "build" ? "both" : focus} on={card} />}
        </>
      );
    },
  };
}

/** "במספר 16, בכמה גדולה ספרת היחידות מספרת העשרות": the two digits as two rows, the difference lit. */
export function digitGapScene(n: number): Scene {
  const t = Math.floor(n / 10), u = n % 10;
  return compareScene(t, u, "bigger", [
    `ספרת העשרות של ${n} היא ${t}: שורה של ${t}.`,
    `ספרת היחידות היא ${u}: שורה של ${u}.`,
    `משווים את שתי השורות.`,
    thenMath(`לשורה של ${u} יש עוד ${u - t}.`, `${u} − ${t} = ${u - t}`),
  ]);
}

/** The scene for an animation spec (src/data/explainAnimation.ts). */
export function sceneFor(a: ExplainAnimation): Scene {
  switch (a.kind) {
    case "step": return stepScene(a.start, a.dir);
    case "compare": return compareScene(a.a, a.b, a.want);
    case "between": return betweenScene(a.lo, a.hi);
    case "add": return stairsAddScene(a.a, a.b);
    case "sub": return stairsSubScene(a.a, a.b);
    case "place": return placeScene(a.n, a.focus);
    case "digitGap": return digitGapScene(a.n);
    case "toTarget": return toTargetScene(a.start, a.target);
    case "tensMat": return tensMatScene(a.n);
    case "column": return columnScene(a.op, a.a, a.b);
    case "groups": return groupsScene(a.a, a.b);
    case "share": return shareScene(a.n, a.k);
    case "shapes": return shapesScene(a.q);
    case "clock": return a.minute === 0 ? hourScene(a.hour) : halfHourScene(a.hour);
    case "elapsed": return elapsedScene(a.start, a.end);
    case "ruler": return rulerScene(a.from, a.to);
    case "coins": return coinsScene(a.coins);
    case "countUp": return countUpScene(a.from, a.to, a.unit);
    case "fractionOf": return fractionOfScene(a.n, a.k, a.take);
    case "pie": return pieScene(a.parts, a.wholes);
    case "halfTens": return halfTensScene(a.n);
    case "pairs": return pairsScene(a.n, a.want);
    case "sequence": return stairsSequenceScene(a.terms, a.gap);
    default: return moreSceneFor(a);
  }
}

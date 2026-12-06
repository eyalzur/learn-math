/**
 * Explanation animations for the topics of grades 1–8 added in docs/features/all-grades-topics.
 *
 * Every animation is plain numbers (no React), set by the generator that wrote the
 * question, and `moreResult` works out from those numbers alone what the picture ends on.
 * explainAnimation.ts shows the animation only when that result equals the question's
 * answer — a wrong picture is dropped, never shown.
 *
 * Imports nothing at runtime (kb/traps/circular-data-imports.md).
 */

export type Frac = readonly [number, number];

export type MoreAnimation =
  /** A number line from lo to hi with a tick every `tick`. The ball starts at `start` and hops to each `to` in turn.
   *  ask "land": where it ends; "count": how many hops; "sum": the distance travelled (end − start). */
  /** `pins`: numbers flagged on the line from the first moment (the two numbers a comparison
   *  is about). `ring`: the one the picture ends on, when it is not where the walk stops —
   *  "which is smaller?" walks past the smaller one to the bigger, then rings the smaller. */
  | { kind: "nline"; lo: number; hi: number; tick: number; start: number; hops: { to: number; label: string }[]; ask: "land" | "count" | "sum"; unit?: string; captions?: string[]; pins?: number[]; ring?: number }
  /** A place-value table. ask "digit"/"value" of the column 10^exp; "shift": n × 10^by (digits slide). */
  | { kind: "placeTable"; n: number; exps: number[]; ask: { type: "digit" | "value"; exp: number } | { type: "shift"; by: number } | { type: "build" } }
  /** Column addition or subtraction, decimals aligned on the point. */
  | { kind: "colArith"; op: "add" | "sub"; a: number; b: number }
  /** A rectangle split into parts: a × b as the sum of the partial products. `as` names the sides (algebra) when present. */
  | { kind: "areaModel"; partsA: number[]; partsB: number[]; as?: [string, string] }
  /** Long division, digit by digit. ask "q": the quotient; "r": the remainder. */
  | { kind: "longDiv"; n: number; d: number; ask: "q" | "r" }
  /** `total` dots in rows of `cols`. ask rows / rem (what is left over) / total; divisors: every rectangle of `total`. */
  | { kind: "array"; total: number; cols: number; ask: "rows" | "rem" | "divisors" | "smallest" }
  | { kind: "fracOf"; n: number; f: Frac }
  /** A bar of f, re-cut into `toDen` parts: the new numerator. */
  | { kind: "fracEquiv"; f: Frac; toDen: number }
  /** Two fractions on bars cut into `den` parts, added or taken away: the numerator over den. */
  | { kind: "fracAdd"; a: Frac; b: Frac; op: "+" | "-"; den: number }
  /** whole and f, as an improper fraction: the numerator. Or back: ask "whole". */
  | { kind: "fracMixed"; whole: number; f: Frac; ask: "num" | "whole" }
  /** a × b as an area: the numerator over a[1] × b[1]. a may be a whole number (a[1] = 1). */
  | { kind: "fracMul"; a: Frac; b: Frac }
  /** How many pieces of size f fit in `n` wholes. */
  | { kind: "fracDiv"; n: number; f: Frac }
  /** Two fractions on bars, cut to the same den: ask the bigger numerator over den. */
  | { kind: "fracCompare"; a: Frac; b: Frac; den: number }
  | { kind: "rect"; w: number; h: number; ask: "area" | "perimeter" | "side" }
  /** Triangle, parallelogram or trapezoid on a grid: cut and moved into a rectangle. */
  | { kind: "shapeArea"; shape: "triangle" | "parallelogram" | "trapezoid"; base: number; h: number; top?: number }
  /** Two rectangles together (an L shape): the area. */
  | { kind: "composite"; a: [number, number]; b: [number, number]; op: "+" | "-" }
  | { kind: "angle"; mode: "third"; a: number; b: number }
  | { kind: "angle"; mode: "straight" | "right" | "measure"; a: number }
  | { kind: "angle"; mode: "parallel"; a: number; rel: "corresponding" | "alternate" | "cointerior" }
  | { kind: "angle"; mode: "polygon"; n: number }
  | { kind: "angle"; mode: "type"; a: number }
  /** A polygon with its side lengths. ask sides / corners / perimeter / missing (the last side, from the perimeter). */
  | { kind: "poly"; sides: number[]; ask: "sides" | "corners" | "perimeter" | "missing"; perimeter?: number; name: string }
  /** A quadrilateral or triangle and one of its properties, counted on the picture. */
  | { kind: "quad"; shape: QuadShape; ask: "parallel" | "right" | "equal" }
  | { kind: "chart"; labels: string[]; values: number[]; ask: "value" | "diff" | "sum" | "max" | "mean" | "range" | "median"; i?: number; j?: number }
  /** Balls in a bag (or dice faces): `want` marks the favourable groups. ask percent, or the numerator over `den`. */
  | { kind: "prob"; groups: { label: string; count: number; tone: number }[]; want: number[]; ask: "percent" | "num" | "count"; den?: number; dice?: boolean }
  /** Points on a grid. ask a coordinate of a point, the distance between two points on one line, or where two lines meet. */
  | { kind: "plane"; points: { x: number; y: number; name: string }[]; ask: { type: "x" | "y"; i: number } | { type: "dist"; i: number; j: number } | { type: "meet"; coord: "x" | "y" }; lines?: [number, number][] }
  /** a·x + b = c on a balance. */
  | { kind: "balance"; a: number; b: number; c: number }
  /** x < bound (or >, ≤, ≥) on a number line: the biggest / smallest whole number that fits. */
  | { kind: "ray"; bound: number; rel: "<" | ">" | "≤" | "≥" }
  | { kind: "box"; l: number; w: number; h: number; ask: "volume" | "layer" | "height" }
  /** A prism: base (triangle b × hb / 2, or a given area) times length. */
  | { kind: "prism"; base: { type: "triangle"; b: number; h: number } | { type: "rect"; w: number; h: number }; len: number }
  | { kind: "circle"; r: number; ask: "circumference" | "area" | "diameter" }
  /** Lines of working, each one an expression equal to the next (x substituted). */
  | { kind: "steps"; lines: string[]; x?: number; y?: number; title?: string; notes?: string[] }
  /** Two similar triangles: small sides × k. ask the big side i, or k. */
  | { kind: "similar"; small: [number, number, number]; k: number; ask: number | "k" }
  /** value big units = value × factor small units (or back). */
  | { kind: "convert"; value: number; factor: number; from: string; to: string; dir: "down" | "up" }
  | { kind: "digitSum"; n: number; by: 3 | 9; ask: "sum" | "rem" }
  /** Two lengths built of cubes. ask the length of `a`, or the difference. */
  /** Two objects measured in the same unit: `colors` paint each object, `unit` is what is
   *  laid under it (cubes — the object is built from them; clips; steps), `captions` say it
   *  in words that agree with the object's gender. */
  /** A word problem told with cubes: groups of cubes arrive (each at its own beat, in its own
   *  colour), then the last `take` are crossed out; what is left is the answer. Rows of `per`. */
  | { kind: "cubeStory"; parts: { n: number; tone: number; beat: number }[]; take: number; takeBeat?: number; per: number; captions: string[] }
  | { kind: "lengths"; a: number; b: number; ask: "a" | "diff" | "longer"; names: [string, string]; colors?: [string, string]; unit?: "cube" | "clip" | "step"; thing?: "train" | "pencil" | "ribbon" | "rug"; captions?: string[] }
  /** base^exp as repeated multiplication. */
  | { kind: "power"; base: number; exp: number };

export type QuadShape = "square" | "rectangle" | "parallelogram" | "rhombus" | "trapezoid" | "equilateral" | "isosceles" | "scalene" | "rightTriangle";

/** Facts about each shape, as drawn: pairs of parallel sides, right angles, equal sides (the most that are equal to each other). */
export const QUAD_FACTS: Record<QuadShape, { parallel: number; right: number; equal: number; name: string; sides: number }> = {
  square: { parallel: 2, right: 4, equal: 4, name: "ריבוע", sides: 4 },
  rectangle: { parallel: 2, right: 4, equal: 2, name: "מלבן", sides: 4 },
  parallelogram: { parallel: 2, right: 0, equal: 2, name: "מקבילית", sides: 4 },
  rhombus: { parallel: 2, right: 0, equal: 4, name: "מעוין", sides: 4 },
  trapezoid: { parallel: 1, right: 0, equal: 1, name: "טרפז", sides: 4 },
  equilateral: { parallel: 0, right: 0, equal: 3, name: "משולש שווה-צלעות", sides: 3 },
  isosceles: { parallel: 0, right: 0, equal: 2, name: "משולש שווה-שוקיים", sides: 3 },
  scalene: { parallel: 0, right: 0, equal: 1, name: "משולש שונה-צלעות", sides: 3 },
  rightTriangle: { parallel: 0, right: 1, equal: 1, name: "משולש ישר-זווית", sides: 3 },
};

export const PI = 3.14;
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** Evaluates a line of working: numbers, + − × ÷ ( ) ², ^, and x / y. Null if it is not one. */
export function evalLine(line: string, x?: number, y?: number): number | null {
  let s = line.replace(/[⁦⁩]/g, "").replace(/−/g, "-").replace(/×/g, "*").replace(/·/g, "*").replace(/÷/g, "/").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (e) => "^" + [...e].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")).replace(/,(?=\d{3})/g, "");
  if ((/x/.test(s) && x === undefined) || (/y/.test(s) && y === undefined)) return null;
  // Implicit multiplication: 3x, 2(x + 1), (a)(b), x(…).
  s = s.replace(/(\d|\)|[xy])\s*(?=[xy(])/g, "$1*").replace(/x/g, `(${x})`).replace(/y/g, `(${y})`);
  if (!/^[\d\s+\-*/^().]+$/.test(s)) return null;
  const tokens = s.match(/\d+(?:\.\d+)?|[+\-*/^()]/g);
  if (!tokens) return null;
  let i = 0;
  const peek = () => tokens[i];
  const expr = (): number => {
    let v = term();
    while (peek() === "+" || peek() === "-") v = tokens[i++] === "+" ? v + term() : v - term();
    return v;
  };
  const term = (): number => {
    let v = factor();
    while (peek() === "*" || peek() === "/") v = tokens[i++] === "*" ? v * factor() : v / factor();
    return v;
  };
  const factor = (): number => {
    if (peek() === "-") { i++; return -factor(); }
    let v = atom();
    if (peek() === "^") { i++; v = v ** factor(); }
    return v;
  };
  const atom = (): number => {
    const t = tokens[i++];
    if (t === "(") { const v = expr(); if (tokens[i++] !== ")") throw new Error("paren"); return v; }
    if (t === undefined || !/^\d/.test(t)) throw new Error("token");
    return Number(t);
  };
  try {
    const v = expr();
    return i === tokens.length && Number.isFinite(v) ? r6(v) : null;
  } catch {
    return null;
  }
}

const digitAt = (n: number, exp: number) => Math.floor(r6(Math.abs(n) / 10 ** exp)) % 10;

function solveMeet([m1, b1]: [number, number], [m2, b2]: [number, number]) {
  if (m1 === m2) return null;
  const x = (b2 - b1) / (m1 - m2);
  return { x: r6(x), y: r6(m1 * x + b1) };
}

/** What the picture ends on, worked out from its own numbers. Null when the numbers make no picture. */
export function moreResult(a: MoreAnimation): number | null {
  switch (a.kind) {
    case "cubeStory": return a.parts.reduce((t, x) => t + x.n, 0) - a.take;
    case "nline": {
      const end = a.hops.length ? a.hops[a.hops.length - 1].to : a.start;
      const all = [a.start, ...a.hops.map((h) => h.to)];
      if (a.hi <= a.lo || [...all, ...(a.pins ?? [])].some((v) => v < a.lo || v > a.hi) || (a.hi - a.lo) / a.tick > 40) return null;
      if (a.ring !== undefined) return a.pins?.includes(a.ring) && a.ask === "land" ? a.ring : null;
      return a.ask === "land" ? end : a.ask === "count" ? a.hops.length : r6(end - a.start);
    }
    case "placeTable": {
      if (a.ask.type === "shift") return r6(a.n * 10 ** a.ask.by);
      if (a.ask.type === "build") return a.n;
      return a.ask.type === "digit" ? digitAt(a.n, a.ask.exp) : r6(digitAt(a.n, a.ask.exp) * 10 ** a.ask.exp);
    }
    case "colArith": return r6(a.op === "add" ? a.a + a.b : a.a - a.b);
    case "areaModel": {
      const s = (p: number[]) => p.reduce((x, y) => x + y, 0);
      return s(a.partsA) * s(a.partsB);
    }
    case "longDiv": return a.d > 0 ? (a.ask === "q" ? Math.floor(a.n / a.d) : a.n % a.d) : null;
    case "array": {
      if (a.ask === "rows") return Math.floor(a.total / a.cols);
      if (a.ask === "rem") return a.total % a.cols;
      const divs = Array.from({ length: a.total }, (_, i) => i + 1).filter((d) => a.total % d === 0);
      return a.ask === "divisors" ? divs.length : divs[1] ?? null;
    }
    case "fracOf": return a.n % a.f[1] === 0 ? (a.n / a.f[1]) * a.f[0] : null;
    case "fracEquiv": return (a.f[0] * a.toDen) % a.f[1] === 0 ? (a.f[0] * a.toDen) / a.f[1] : null;
    case "fracAdd": {
      if (a.den % a.a[1] || a.den % a.b[1]) return null;
      const x = (a.a[0] * a.den) / a.a[1], y = (a.b[0] * a.den) / a.b[1];
      return a.op === "+" ? x + y : x - y;
    }
    case "fracMixed": return a.ask === "num" ? a.whole * a.f[1] + a.f[0] : a.whole;
    case "fracMul": return a.a[0] * a.b[0];
    case "fracDiv": return (a.n * a.f[1]) % a.f[0] === 0 ? (a.n * a.f[1]) / a.f[0] : null;
    case "fracCompare": {
      if (a.den % a.a[1] || a.den % a.b[1]) return null;
      return Math.max((a.a[0] * a.den) / a.a[1], (a.b[0] * a.den) / a.b[1]);
    }
    case "rect": return a.ask === "area" ? a.w * a.h : a.ask === "perimeter" ? 2 * (a.w + a.h) : a.h;
    case "shapeArea":
      return a.shape === "triangle" ? r6((a.base * a.h) / 2) : a.shape === "parallelogram" ? a.base * a.h : r6(((a.base + (a.top ?? 0)) * a.h) / 2);
    case "composite": return a.op === "+" ? a.a[0] * a.a[1] + a.b[0] * a.b[1] : a.a[0] * a.a[1] - a.b[0] * a.b[1];
    case "angle":
      switch (a.mode) {
        case "third": return 180 - a.a - a.b;
        case "straight": return 180 - a.a;
        case "right": return 90 - a.a;
        case "measure": case "type": return a.a;
        case "parallel": return a.rel === "cointerior" ? 180 - a.a : a.a;
        case "polygon": return (a.n - 2) * 180;
      }
      return null;
    case "poly": {
      const sum = a.sides.reduce((x, y) => x + y, 0);
      if (a.ask === "missing") return a.perimeter === undefined ? null : r6(a.perimeter - sum);
      return a.ask === "perimeter" ? r6(sum) : a.sides.length;
    }
    case "quad": return QUAD_FACTS[a.shape][a.ask];
    case "chart": {
      const v = a.values, sorted = [...v].sort((x, y) => x - y);
      switch (a.ask) {
        case "value": return v[a.i ?? 0];
        case "diff": return Math.abs(v[a.i ?? 0] - v[a.j ?? 1]);
        case "sum": return v.reduce((x, y) => x + y, 0);
        case "max": return Math.max(...v);
        case "mean": return r6(v.reduce((x, y) => x + y, 0) / v.length);
        case "range": return sorted[sorted.length - 1] - sorted[0];
        case "median": return sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : r6((sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2);
      }
      return null;
    }
    case "prob": {
      const total = a.groups.reduce((s, g) => s + g.count, 0);
      const fav = a.want.reduce((s, i) => s + a.groups[i].count, 0);
      if (a.ask === "count") return fav;
      if (a.ask === "percent") return r6((fav / total) * 100);
      return a.den && (fav * a.den) % total === 0 ? (fav * a.den) / total : null;
    }
    case "plane": {
      const q = a.ask;
      if (q.type === "meet") {
        const m = a.lines && a.lines.length === 2 ? solveMeet(a.lines[0], a.lines[1]) : null;
        return m ? m[q.coord] : null;
      }
      if (q.type === "dist") {
        const p = a.points[q.i], r = a.points[q.j];
        if (p.x !== r.x && p.y !== r.y) return null;
        return Math.abs(p.x - r.x) + Math.abs(p.y - r.y);
      }
      return a.points[q.i][q.type];
    }
    case "balance": return (a.c - a.b) % a.a === 0 ? (a.c - a.b) / a.a : null;
    case "ray": {
      if (!Number.isInteger(a.bound)) return null;
      return a.rel === "<" ? a.bound - 1 : a.rel === "≤" ? a.bound : a.rel === ">" ? a.bound + 1 : a.bound;
    }
    case "box": return a.ask === "volume" ? a.l * a.w * a.h : a.ask === "height" ? a.h : a.l * a.w;
    case "prism": return r6((a.base.type === "triangle" ? (a.base.b * a.base.h) / 2 : a.base.w * a.base.h) * a.len);
    case "circle": return a.ask === "diameter" ? 2 * a.r : a.ask === "circumference" ? r6(2 * PI * a.r) : r6(PI * a.r * a.r);
    case "steps": {
      // Equations ("3x + 2 = 14"): every line must hold for the given x (and y), and the answer is x.
      if (a.lines.some((l) => l.includes("="))) {
        const ok = a.lines.every((l) => {
          const sides = l.split("=").map((s) => evalLine(s, a.x, a.y));
          return sides.length >= 2 && sides.every((v) => v !== null && v === sides[0]);
        });
        return ok && a.x !== undefined ? a.x : null;
      }
      // Expressions: every line is the same number, worked one step further.
      const vals = a.lines.map((l) => evalLine(l, a.x, a.y));
      if (vals.some((v) => v === null)) return null;
      return vals.every((v) => v === vals[0]) ? vals[vals.length - 1] : null;
    }
    case "similar": return a.ask === "k" ? a.k : r6(a.small[a.ask] * a.k);
    case "convert": return r6(a.dir === "down" ? a.value * a.factor : a.value / a.factor);
    case "digitSum": {
      const s = String(a.n).split("").reduce((x, d) => x + Number(d), 0);
      return a.ask === "sum" ? s : a.n % a.by;
    }
    case "lengths": return a.ask === "a" ? a.a : a.ask === "diff" ? Math.abs(a.a - a.b) : Math.max(a.a, a.b);
    case "power": return a.base ** a.exp;
  }
}

/** True when the animation ends on the answer and stays in what its picture can draw. */
/**
 * The denominator a fraction animation's result is counted in — `moreResult` gives the
 * numerator over this. 1 for every kind whose result is a plain number. Lets a question
 * whose answer is typed as a fraction (`answerFraction`) be checked by value: the picture
 * of 6/8 → 3/4 ends on 3 quarters, the picture of 3/4 vs 5/8 ends on 6 eighths.
 */
export function moreDen(a: MoreAnimation): number {
  switch (a.kind) {
    case "fracEquiv": return a.toDen;
    case "fracAdd": case "fracCompare": return a.den;
    case "fracMixed": return a.ask === "num" ? a.f[1] : 1;
    case "fracMul": return a.a[1] * a.b[1];
    default: return 1;
  }
}

export function validMore(a: MoreAnimation, answer: number): boolean {
  const r = moreResult(a);
  if (r === null || r6(r) !== r6(answer)) return false;
  switch (a.kind) {
    case "array": return a.total >= 1 && a.total <= 100 && (a.ask === "divisors" || a.ask === "smallest" || (a.cols >= 1 && a.cols <= 12));
    case "fracOf": return a.n <= 60 && a.f[1] <= 12;
    case "fracEquiv": case "fracAdd": case "fracCompare": return Math.max(...("den" in a ? [a.den] : [a.toDen])) <= 24;
    case "fracMul": return a.a[1] * a.b[1] <= 60;
    case "fracDiv": return a.n <= 6 && a.f[1] <= 12;
    case "fracMixed": return a.whole <= 5 && a.f[1] <= 12 && a.f[0] < a.f[1];
    case "rect": return a.w <= 20 && a.h <= 20;
    case "cubeStory": {
      const total = a.parts.reduce((t, x) => t + x.n, 0);
      return a.parts.length >= 1 && a.parts.length <= 10 && a.parts.every((x) => x.n >= 1 && Number.isInteger(x.n)) && total <= 100 && a.take >= 0 && a.take < total && a.per >= 2 && a.per <= 10 && a.captions.length >= 2;
    }
    case "similar": {
      // A real triangle (each side shorter than the other two together), so it can be drawn true.
      const [x, y, z] = a.small;
      return x > 0 && y > 0 && z > 0 && x < y + z && y < x + z && z < x + y && a.k > 0 && a.k <= 10;
    }
    case "box": return a.l <= 8 && a.w <= 8 && a.h <= 8;
    case "chart": return a.values.length >= 2 && a.values.length <= 7 && a.values.every((v) => v >= 0);
    case "prob": return a.groups.reduce((s, g) => s + g.count, 0) <= 30;
    case "plane": return a.points.every((p) => Math.abs(p.x) <= 10 && Math.abs(p.y) <= 10);
    case "balance": return a.a >= 1 && a.a <= 6 && a.b >= 0 && a.c <= 100 && a.c > a.b;
    case "power": return a.exp >= 0 && a.exp <= 6;
    case "areaModel": return a.partsA.length <= 3 && a.partsB.length <= 3;
    case "longDiv": return a.d >= 2 && a.d <= 9 && a.n < 100000;
    case "lengths": return Math.max(a.a, a.b) <= 15;
    case "digitSum": return a.n > 0 && a.n < 1e7;
    default: return true;
  }
}

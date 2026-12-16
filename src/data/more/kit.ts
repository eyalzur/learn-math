import type { Question } from "../curriculum";
import type { ExplainAnimation } from "../explainAnimation";
import { type Rng, makeFreshId, pick, randInt, withoutLeakingHints } from "../adaptiveHelpers";

/**
 * The shared shape of the topics added in docs/features/all-grades-topics: every topic is
 * three tiers, each tier a function that writes one question with its hints, steps, an
 * analogy and its explanation animation. `generatorOf` turns that into the
 * `generate(difficulty, rng)` an adaptive topic needs.
 *
 * Imports only types and adaptiveHelpers.ts (no runtime import of curriculum.ts —
 * kb/traps/circular-data-imports.md).
 */

export type { Rng };
export { pick, randInt };

export interface QDef {
  prompt: string;
  answer: number;
  hints: [string, string];
  steps: { label: string; math?: string }[];
  analogy: string;
  anim: ExplainAnimation;
  choices?: readonly [number, number];
  /** Tap-to-answer labels (docs/features/choice-answers/); `answer` is the right one's index. */
  options?: readonly string[];
  /** With `options`: the number the explanation picture ends on. */
  animValue?: number;
  /** The answer typed as a fraction, numerator and denominator (`answer` is then n / d). */
  frac?: readonly [number, number];
  /** Only for "צמצמו" questions: an equal fraction that is not in lowest terms is wrong. */
  simplest?: true;
}

export interface TopicDef {
  /** Unique across the app, used in ids. */
  id: string;
  grade: string;
  title: string;
  style: string;
  /** One line per tier, for the preview and the docs: what the tier asks. */
  tierNotes: [string, string, string];
  tiers: [(rng: Rng) => QDef, (rng: Rng) => QDef, (rng: Rng) => QDef];
  /** The extra key on the number pad, for every question of the topic: a fraction key, or
   *  a minus key. Absent = the decimal point, as everywhere else. */
  pad?: "fraction" | "minus";
}

/** Math inside a Hebrew sentence: isolated, left to right. */
export const bt = (s: string | number) => `\`${typeof s === "number" ? num(s) : s}\``;
/** A run of numbers (a sequence) kept left to right inside Hebrew text. */
export const ltr = (s: string) => `⁦${s}⁩`;
/** A number as written in the app: minus sign −, thousands with commas from 10,000. */
export function num(n: number): string {
  const neg = n < 0;
  const [i, d] = String(Math.abs(Math.round(n * 1e6) / 1e6)).split(".");
  const int = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : i;
  return `${neg ? "−" : ""}${int}${d ? `.${d}` : ""}`;
}
/** A signed number in an expression: negatives in brackets. */
export const sn = (n: number) => (n < 0 ? `(${num(n)})` : num(n));
export const frac = (n: number, d: number) => `${n}/${d}`;
export const r2 = (v: number) => Math.round(v * 100) / 100;
export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
export const shuffle = <T,>(xs: T[], rng: Rng) => xs.map((x) => [rng(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
/** Picks one of several question shapes. */
export const oneOf = (rng: Rng, ...fs: ((rng: Rng) => QDef)[]) => pick(fs, rng)(rng);

export function generatorOf(def: TopicDef) {
  const freshId = makeFreshId(`more-${def.id}`);
  return (difficulty: number, rng: Rng = Math.random): Question =>
    withoutLeakingHints(() => {
      const tier = def.tiers[Math.max(1, Math.min(3, Math.round(difficulty))) - 1];
      const { frac: f, simplest, ...q } = tier(rng);
      // A prompt with no Hebrew is shown as it is, left to right (Practice.tsx renders only
      // Hebrew prompts through the backtick splitter) — so its backticks must go.
      if (!/[\u0590-\u05FF]/.test(q.prompt)) q.prompt = q.prompt.replace(/`/g, "");
      // Every number in a hint is marked, so it keeps its direction inside the Hebrew
      // sentence (tests/e2e/content.spec.ts, "an unmarked number in a hint").
      q.hints = q.hints.map(markNumbers) as typeof q.hints;
      // A negative number inside a Hebrew sentence must be isolated too, or its minus sign
      // jumps to the number's right ("לפני 6−"). Reported on the live preview, 2026-12-05.
      if (/[\u0590-\u05FF]/.test(q.prompt)) q.prompt = markNegatives(q.prompt);
      q.analogy = markNegatives(q.analogy);
      q.steps = q.steps.map((st) => ({ ...st, label: markNegatives(st.label) }));
      return {
        id: freshId(rng),
        topic: def.title,
        style: def.style,
        ...q,
        ...(f ? { answer: f[0] / f[1], answerFraction: f } : {}),
        ...(simplest ? { simplest: true } : {}),
        ...(def.pad ? { pad: def.pad } : {}),
      };
    });
}

/** Wraps every number outside `backticks` in backticks: "סכום הזוויות הוא 180°" →
 *  "סכום הזוויות הוא `180°`". Text already marked is left as it is. */
export function markNumbers(text: string): string {
  return text
    .split(/(`[^`]*`)/)
    .map((part) => (part.startsWith("`") ? part : part.replace(/\(−\d+(?:\.\d+)?\)|−?\d+(?:\.\d+)?°?/g, (n) => `\`${n}\``)))
    .join("");
}

/** Wraps every negative number outside `backticks` in backticks: "לפני −6" → "לפני `−6`",
 *  "(−3)" included. Positive numbers are left alone. */
export function markNegatives(text: string): string {
  return text
    .split(/(`[^`]*`)/)
    .map((part) => (part.startsWith("`") ? part : part.replace(/\(−\d+(?:\.\d+)?\)|−\d+(?:\.\d+)?/g, (n) => `\`${n}\``)))
    .join("");
}

/**
 * "Which is bigger / smaller, a or b?" on the number line: both numbers flagged from the
 * start, then a walk that reaches them in order — from 0 when both sit on the same side of
 * it, from the negative one through 0 when they don't — and the answer ringed at the end.
 * `why` is the reason in words for the last caption ("ב-85 יש 8 מוטות של עשר, וב-55 רק 5").
 * Reported 2026-12-05: one hop labelled "ימינה" from one number to the other showed neither
 * where the numbers are nor why.
 */
export function compareOnLine(a: number, b: number, bigger: boolean, lo: number, hi: number, tick: number, why?: string) {
  const small = Math.min(a, b), big = Math.max(a, b);
  const answer = bigger ? big : small;
  const N = (v: number) => ltr(num(v));
  let start: number, hops: { to: number; label: string }[], c1: string, c2: string;
  if (small >= 0) {
    start = 0;
    hops = [{ to: small, label: "ימינה" }, { to: big, label: "ימינה" }];
    c1 = `מתחילים ב-${N(0)} והולכים ימינה. קודם מגיעים ל-${N(small)}.`;
    c2 = `ממשיכים ימינה עד ${N(big)}.`;
  } else if (big <= 0) {
    start = 0;
    hops = [{ to: big, label: "שמאלה" }, { to: small, label: "שמאלה" }];
    c1 = `מתחילים ב-${N(0)} והולכים שמאלה. קודם מגיעים ל-${N(big)}.`;
    c2 = `ממשיכים שמאלה עד ${N(small)}.`;
  } else {
    start = small;
    hops = [{ to: 0, label: "ימינה" }, { to: big, label: "ימינה" }];
    c1 = `מ-${N(small)} הולכים ימינה ומגיעים ל-${N(0)}.`;
    c2 = `ממשיכים ימינה עד ${N(big)}.`;
  }
  const verdict = bigger ? `${N(big)} ימינה יותר — הוא הגדול.` : `${N(small)} שמאלה יותר — הוא הקטן.`;
  return {
    kind: "nline" as const, lo, hi, tick, start, hops, ask: "land" as const, pins: [a, b], ring: answer,
    captions: [`שני המספרים על הישר: ${N(a)} ו-${N(b)}.`, c1, c2, why ? `${why} ${verdict}` : verdict],
  };
}

import type { Question } from "./curriculum";
import { clockFace } from "./clockFace";
import { readShapeQuestion, type ShapeQuestion } from "./shapeFacts";
import { moreDen, moreResult, validMore, type MoreAnimation } from "./moreAnim";
import { legacyAnimCandidates } from "./legacyAnim";

/**
 * Which explanation animation a question gets — plain numbers only, no React, so it can be
 * read and tested without drawing anything. See docs/features/grade1-explain-animations.
 *
 * Chosen by the question's `style`: the 15 grade-1 styles below are used by no other grade
 * (checked across src/data). When the numbers can't be read or fall outside what the
 * pictures are built for (0..20; 11..19 for tens and units), the answer is null and the
 * question keeps its old static pictures — a safety net for future content, not a case
 * today's questions hit.
 *
 * Grade 2 (add100, sub100, muldiv, shapes, clock) is read the same way: numbers from the
 * prompt, shapes by shapeFacts.ts, clock times by clockFace.ts. Every one is checked
 * against the question's own answer; a mismatch means no animation, never a wrong one.
 *
 * Imports only a type from curriculum.ts: grade files are imported by curriculum.ts, and a
 * runtime edge back into it is the circular import that once blanked the app
 * (kb/traps/circular-data-imports.md). clockFace.ts and shapeFacts.ts import nothing at
 * runtime, so they are safe.
 */
export type ExplainAnimation =
  | { kind: "step"; start: number; dir: 1 | -1 }
  | { kind: "compare"; a: number; b: number; want: "bigger" | "smaller" }
  | { kind: "between"; lo: number; hi: number }
  | { kind: "add"; a: number; b: number }
  | { kind: "sub"; a: number; b: number }
  | { kind: "place"; n: number; focus: "tens" | "units" | "build" }
  | { kind: "digitGap"; n: number }
  | { kind: "toTarget"; start: number; target: number }
  | { kind: "tensMat"; n: number }
  | { kind: "column"; op: "add" | "sub"; a: number; b: number }
  | { kind: "groups"; a: number; b: number }
  | { kind: "share"; n: number; k: number }
  | { kind: "shapes"; q: ShapeQuestion }
  | { kind: "clock"; hour: number; minute: 0 | 30 }
  | { kind: "elapsed"; start: { hour: number; minute: number }; end: { hour: number; minute: number } }
  | { kind: "ruler"; from: number; to: number }
  | { kind: "coins"; coins: number[] }
  | { kind: "countUp"; from: number; to: number; unit: string }
  | { kind: "fractionOf"; n: number; k: 2 | 4; take: number }
  | { kind: "pie"; parts: 2 | 4; wholes: number }
  | { kind: "halfTens"; n: number }
  | { kind: "pairs"; n: number; want: "even" | "odd" }
  | { kind: "sequence"; terms: number[]; gap: number }
  | MoreAnimation;

const inRange = (lo: number, hi: number, ...ns: number[]) => ns.every((n) => Number.isInteger(n) && n >= lo && n <= hi);

export function explainAnimation(question: Question): ExplainAnimation | null {
  // A tap-to-answer question (docs/features/choice-answers/) has an index for an answer; its
  // picture is checked against the number it is about instead, and has none without one.
  if (question.options) return question.animValue === undefined ? null : explainAnimation({ ...question, options: undefined, answer: question.animValue });
  const style = (question as { style?: string }).style;
  // The original grade-6 and grade-8 topics carry neither: read the picture from the prompt
  // (docs/features/legacy-explain-anims), first candidate that ends on the answer wins.
  if (!style && !question.anim) return legacyAnimCandidates(question).find((c) => valid(c, question.answer)) ?? null;
  const n = (question.prompt.match(/\d+/g) ?? []).map(Number);
  // A generator that knows its picture says so (word problems, money, sequences).
  const anim = question.anim ?? (style ? pick(style, n, question.answer) ?? pickGrade2(style, question, n) : null);
  if (!anim) return null;
  // An answer typed as a fraction is checked by value: the picture's numerator over the
  // denominator it counts in must equal the fraction (docs/features/all-grades-topics/).
  if (question.answerFraction) {
    const [n, d] = question.answerFraction;
    const r = isMoreKind(anim) ? moreResult(anim) : null;
    return r !== null && validMore(anim as MoreAnimation, r) && r * d === n * moreDen(anim as MoreAnimation) ? anim : null;
  }
  return valid(anim, question.answer) ? anim : null;
}

/** True for the kinds of docs/features/all-grades-topics (moreAnim.ts). */
function isMoreKind(a: ExplainAnimation): a is MoreAnimation {
  return MORE_KINDS.has(a.kind);
}
const MORE_KINDS = new Set<string>(["fracOf", "fracEquiv", "fracAdd", "fracMixed", "fracMul", "fracDiv", "fracCompare"]);

function pickGrade2(style: string, question: Question, n: number[]): ExplainAnimation | null {
  const p = question.prompt;
  switch (style) {
    case "add100": return /\+/.test(p) ? { kind: "column", op: "add", a: n[0], b: n[1] } : null;
    case "sub100": return /[−-]/.test(p) ? { kind: "column", op: "sub", a: n[0], b: n[1] } : null;
    case "muldiv":
      if (p.includes("×")) return { kind: "groups", a: n[0], b: n[1] };
      if (p.includes("÷")) return { kind: "share", n: n[0], k: n[1] };
      return null;
    case "shapes": {
      const q = readShapeQuestion(p, question.answer);
      return q ? { kind: "shapes", q } : null;
    }
    case "clock": {
      const c = clockFace(question);
      if (!c) return null;
      return c.kind === "single" ? { kind: "clock", hour: c.hour, minute: c.minute } : { kind: "elapsed", start: c.start, end: c.end };
    }
    default: return null;
  }
}

const elapsedMinutes = (s: { hour: number; minute: number }, e: { hour: number; minute: number }) =>
  ((((e.hour % 12) * 60 + e.minute - (s.hour % 12) * 60 - s.minute) % 720) + 720) % 720;

function pick(style: string, n: number[], answer: number): ExplainAnimation | null {
  switch (style) {
    case "after": return { kind: "step", start: n[0], dir: 1 };
    case "before": return { kind: "step", start: n[0], dir: -1 };
    case "bigger": return { kind: "compare", a: n[0], b: n[1], want: "bigger" };
    case "smaller": return { kind: "compare", a: n[0], b: n[1], want: "smaller" };
    case "between": return { kind: "between", lo: n[0], hi: n[1] };
    case "add10": case "add20": return { kind: "add", a: n[0], b: n[1] };
    case "sub10": case "sub20": return { kind: "sub", a: n[0], b: n[1] };
    case "tens": return { kind: "tensMat", n: n[0] };
    case "units": return { kind: "place", n: n[0], focus: "units" };
    case "tenPlusUnits": case "tenPlus": return { kind: "place", n: answer, focus: "build" };
    case "digitGap": return { kind: "digitGap", n: n[0] };
    case "toTwenty": return { kind: "toTarget", start: n[0], target: n[1] };
    default: return null;
  }
}

function valid(a: ExplainAnimation, answer: number): boolean {
  switch (a.kind) {
    case "step": return inRange(0, 20, a.start, a.start + a.dir);
    case "compare": return inRange(0, 20, a.a, a.b) && a.a !== a.b;
    case "between": return inRange(0, 20, a.lo, a.hi) && a.hi - a.lo === 2;
    case "add": return inRange(0, 20, a.a, a.b, a.a + a.b);
    case "sub": return inRange(0, 20, a.a, a.b) && a.b <= a.a;
    case "place": return inRange(11, 19, a.n) || (a.focus === "build" && a.n === 10);
    case "digitGap": return inRange(11, 19, a.n) && a.n % 10 > Math.floor(a.n / 10);
    case "toTarget": return inRange(0, 20, a.start, a.target) && a.start < a.target;
    case "tensMat": return inRange(10, 50, a.n) && answer === Math.floor(a.n / 10);
    case "column":
      return a.op === "add"
        ? inRange(1, 99, a.a, a.b, a.a + a.b) && answer === a.a + a.b
        : inRange(1, 99, a.a, a.b) && a.b <= a.a && answer === a.a - a.b;
    case "groups": return inRange(1, 9, a.a, a.b) && answer === a.a * a.b;
    case "share": return inRange(2, 6, a.k) && inRange(1, 9, a.n / a.k) && answer === a.n / a.k;
    case "shapes": return true; // readShapeQuestion already matched the answer.
    case "clock": return inRange(1, 12, a.hour) && answer === a.hour;
    case "elapsed": {
      const m = elapsedMinutes(a.start, a.end);
      return m > 0 && m <= 240 && m % 30 === 0 && answer === m;
    }
    case "ruler": return inRange(0, 20, a.from, a.to) && a.from < a.to && answer === a.to - a.from;
    case "coins": return a.coins.length >= 1 && a.coins.length <= 16 && a.coins.every((c) => [1, 2, 5, 10].includes(c)) && answer === a.coins.reduce((s, c) => s + c, 0) && answer <= 100;
    case "countUp": return inRange(0, 100, a.from, a.to) && a.from < a.to && answer === a.to - a.from;
    case "fractionOf": return inRange(1, a.k, a.take) && inRange(1, 9, a.n / a.k) && answer === (a.n / a.k) * a.take;
    case "halfTens": return inRange(20, 100, a.n) && a.n % 10 === 0 && answer === a.n / 2;
    case "pie": return [0.5, 1, 2, 3].includes(a.wholes) && answer === a.parts * a.wholes;
    case "pairs": {
      const next = a.n + 1 + ((a.n + 1) % 2 === (a.want === "even" ? 0 : 1) ? 0 : 1);
      return inRange(1, 30, a.n) && answer === next;
    }
    case "sequence": {
      const t = a.terms, step = t[1] - t[0];
      return t.length === 5 && inRange(0, 100, ...t) && step !== 0 && t.every((v, i) => i === 0 || v - t[i - 1] === step) && inRange(0, 4, a.gap) && answer === t[a.gap];
    }
    default: return validMore(a, answer);
  }
}

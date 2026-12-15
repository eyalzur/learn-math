import type { Question } from "./curriculum";

/**
 * Reading and judging a typed answer (docs/features/all-grades-topics/).
 *
 * The answer field holds what the pad wrote: digits, maybe a "." (decimals), a leading "-"
 * (the minus key) or one "/" (the fraction key — numerator before it, denominator after).
 * Pure functions, no React, so they can be tested directly.
 *
 * Imports only a type from curriculum.ts (no runtime edge — kb/traps/circular-data-imports).
 */

export type Typed = { value: number; frac?: readonly [number, number] };

/** "7", "2.5", "-3", "−3", "7/8" → the number (and the fraction as typed); anything
 *  incomplete or malformed ("7/", "-", "/8", "7/0") → null. */
export function parseTyped(raw: string): Typed | null {
  const s = raw.trim().replace(/−/g, "-");
  const f = /^(\d+)\/(\d+)$/.exec(s);
  if (f) {
    const n = Number(f[1]), d = Number(f[2]);
    return d === 0 ? null : { value: n / d, frac: [n, d] };
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return { value: Number(s) };
}

/** A fraction whose denominator has not been typed yet: "7/". */
export const missingDenominator = (raw: string) => /^\d+\/0*$/.test(raw.trim());

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/**
 * "right", "wrong", or "notSimplest" — an equal fraction that is not in lowest terms, which
 * is wrong only where the question asks to simplify (`simplest`).
 *
 * A question with `answerFraction` is judged on the fraction: any equal fraction is right
 * (14/16 for 7/8), and so is a whole number equal to it (3 for 12/4). Every other question
 * compares numbers as before — a fraction typed there is judged by its value.
 */
export function judge(question: Question, typed: Typed): "right" | "wrong" | "notSimplest" {
  const af = question.answerFraction;
  if (af) {
    const [n, d] = af;
    const [a, b] = typed.frac ?? [typed.value, 1];
    if (!Number.isInteger(a) || a * d !== n * b) return "wrong";
    if (question.simplest && typed.frac && gcd(a, b) !== 1) return "notSimplest";
    return "right";
  }
  return Math.abs(typed.value - question.answer) < 1e-9 ? "right" : "wrong";
}

/** The right answer as the feedback line writes it: "7/8", "−3", "2.5". */
export function answerText(question: Question): string {
  if (question.options) return question.options[question.answer] ?? "";
  if (question.answerFraction) return `${question.answerFraction[0]}/${question.answerFraction[1]}`;
  return question.answer < 0 ? `−${-question.answer}` : String(question.answer);
}

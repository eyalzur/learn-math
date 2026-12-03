/** Shared drawing space for every explanation scene: one SVG, 360 wide, number line at LINE_Y. */
export const W = 360;
export const H = 160;
export const LEFT = 15;
export const LINE_Y = 74;
/** Rows of cubes under the line: row 0 right under the numbers, row 1 under it. */
export const rowY = (row: number) => LINE_Y + 32 + row * 22;

export interface Scale {
  /** Last number on the line (10 or 20). */
  hi: number;
  /** True when 0..10 is squeezed into a short stretch so 10..20 gets the width. */
  broken: boolean;
  /** Number-line value to x. */
  x: (v: number) => number;
}

export const BREAK_X = 62;

/**
 * Picks the line for a set of numbers:
 * - all ≤ 10: 0..10, full width;
 * - all ≥ 10: 0..10 squeezed (the first ten), 10..20 full width, so 18 and 19 never collide;
 * - mixed (9 vs 12): the whole 0..20.
 */
export function scaleFor(values: number[]): Scale {
  const max = Math.max(...values), min = Math.min(...values);
  if (max <= 10) {
    const u = (W - LEFT * 2) / 10;
    return { hi: 10, broken: false, x: (v) => LEFT + v * u };
  }
  if (min >= 10) {
    const u = (W - LEFT - BREAK_X) / 10;
    return { hi: 20, broken: true, x: (v) => (v <= 10 ? LEFT + (v / 10) * (BREAK_X - LEFT) : BREAK_X + (v - 10) * u) };
  }
  const u = (W - LEFT * 2) / 20;
  return { hi: 20, broken: false, x: (v) => LEFT + v * u };
}

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const ease = (t: number) => 1 - (1 - clamp01(t)) ** 3;
/** Progress inside beat `b`, finished by 70% of the beat so every beat ends on a still frame. */
export const beatT = (p: number, b: number) => ease((p - b) / 0.7);

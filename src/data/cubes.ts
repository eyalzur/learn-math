/**
 * Where every cube of a row goes and how it looks — pure data, no drawing.
 *
 * A row of `count` cubes sits under a number line: cube k fills the space between
 * ticks k-1 and k, so the row ends exactly on the number. Every rule about the cubes
 * lives here, in one place, so a picture can never disagree with its own numbers:
 *   - a complete ten is drawn as one joined bar labelled "10";
 *   - a highlighted cube is ALWAYS drawn as its own highlighted cube. If a highlight reaches
 *     into a ten, that ten is drawn as separate cubes, never as a bar that hides it
 *     (9 vs 12: 9 plain cubes then 3 highlighted, not a "10" bar and 2);
 *   - an added cube (the second number of an addition) keeps its own colour all the way. When
 *     it completes a ten, the ten joins (no gaps, "10" on it) but the added part stays the
 *     added colour, so 8 + 5 shows a ten made of 8 and 2, then 3 more;
 *   - a removed cube (subtraction) stays as an empty outline, so you still see what was taken,
 *     and a ten with a removed cube is no longer a ten.
 */

/** Inclusive range of cube numbers, 1-based: [10, 12] means cubes 10, 11 and 12. */
export type CubeRange = readonly [from: number, to: number];

export interface CubeRowSpec {
  /** How many cubes the row has. */
  count: number;
  /** How many of them are on screen so far (for building the row cube by cube). Default: all. */
  shown?: number;
  /** Cubes to mark (the difference, the new one). */
  highlight?: CubeRange;
  /** Cubes to grey out (a ten both rows share). */
  dim?: CubeRange;
  /** Cubes that were added (second number of an addition). */
  added?: CubeRange;
  /** Cubes that were taken away: drawn as empty outlines. */
  removed?: CubeRange;
  /** Per-cube opacity, for a cube flying in or out. Default 1. */
  alpha?: (k: number) => number;
  /** Join complete tens into one bar. Default true. */
  groupTens?: boolean;
}

export type CubeLook = "plain" | "highlight" | "dim" | "added" | "removed";

export interface CubeBox {
  /** 1-based cube number. */
  k: number;
  /** Spans number-line values from..to (k-1..k). */
  from: number;
  to: number;
  look: CubeLook;
  /** Part of a joined ten: drawn flush, no rounded corners. */
  joined: boolean;
  alpha: number;
}

export interface CubeLayout {
  cubes: CubeBox[];
  /** One label per joined ten: the value at the middle of the bar (5, 15). */
  tenLabels: number[];
}

const inRange = (k: number, r?: CubeRange) => !!r && k >= r[0] && k <= r[1];

export function layoutCubes(spec: CubeRowSpec): CubeLayout {
  const { count, highlight, dim, added, removed, alpha = () => 1, groupTens = true } = spec;
  const shown = Math.max(0, Math.min(count, Math.floor(spec.shown ?? count)));

  // A ten joins only when all its 10 cubes are on screen, none is highlighted and none removed.
  const joinedTens = new Set<number>();
  if (groupTens) {
    for (let t = 0; (t + 1) * 10 <= shown; t++) {
      let clean = true;
      for (let k = t * 10 + 1; k <= t * 10 + 10; k++) if (inRange(k, highlight) || inRange(k, removed)) clean = false;
      if (clean) joinedTens.add(t);
    }
  }

  const cubes: CubeBox[] = [];
  for (let k = 1; k <= shown; k++) {
    const a = alpha(k);
    if (a <= 0) continue;
    const joined = joinedTens.has(Math.floor((k - 1) / 10));
    const look: CubeLook = inRange(k, highlight)
      ? "highlight"
      : inRange(k, removed)
        ? "removed"
        : inRange(k, dim)
          ? "dim"
          : inRange(k, added)
            ? "added"
            : "plain";
    cubes.push({
      k,
      from: k - 1,
      to: k,
      look,
      joined,
      alpha: Math.min(1, a),
    });
  }
  return { cubes, tenLabels: [...joinedTens].map((t) => t * 10 + 5) };
}

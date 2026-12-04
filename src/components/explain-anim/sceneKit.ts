import type { ReactNode } from "react";

/**
 * A scene is an explanation animation as data: a number of beats, one caption per beat,
 * and a picture that is a pure function of progress p (0..beats). Pure means any frame can
 * be drawn on its own: the player only moves p, reduced motion jumps straight to the end.
 * Every scene takes plain numbers, not a question, so it can be reused for any question
 * with the same shape.
 */
export interface Scene {
  beats: number;
  /** Every caption, in order (also read out to a screen reader). */
  captions: string[];
  /** Caption at progress p. Default: captions[floor(p)]. */
  captionAt?: (p: number) => string;
  /** Drawing height (the width is always W). Default H. */
  h?: number;
  draw: (p: number) => ReactNode;
}

/** Wraps math inside a Hebrew caption so it reads left to right ("6 + 7 = 13", not "13 = 7 + 6"), and never breaks across lines. */
export const ltr = (math: string) => `⁦${math.replaceAll(" ", " ")}⁩`;
/** A sentence, then its math on a line of its own. */
export const thenMath = (text: string, math: string) => `${text}\n${ltr(math)}`;

/**
 * Caption lookup for scenes made of segments of different lengths: `marks[i]` is where
 * caption i starts. Returns the last caption whose mark has been reached.
 */
export const captionByMarks = (captions: string[], marks: number[]) => (p: number) => {
  let i = 0;
  while (i + 1 < marks.length && p >= marks[i + 1]) i++;
  return captions[i];
};

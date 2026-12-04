/**
 * Counting up from one number to another the way a second-grader does it in their head:
 * first to the next whole ten, then whole tens, then what is left. Used for change ("from
 * the price up to what was paid"), for "how much is missing to a metre", and for "how much
 * heavier". Pure numbers, shared by the question generators (their written steps) and the
 * explanation animation (its hops), so the two always tell the same story.
 */
export function countUpHops(from: number, to: number): [number, number][] {
  const hops: [number, number][] = [];
  let at = from;
  const nextTen = Math.ceil(at / 10) * 10;
  if (nextTen > at && nextTen <= to && to - at > 10 - (at % 10)) {
    hops.push([at, nextTen]);
    at = nextTen;
  }
  if (to - at >= 10) {
    const tens = Math.floor((to - at) / 10) * 10;
    hops.push([at, at + tens]);
    at += tens;
  }
  if (to > at) hops.push([at, to]);
  return hops;
}

/** The hops as a line of sums: "37 + 3 = 40, 40 + 10 = 50". */
export const countUpMath = (from: number, to: number) =>
  countUpHops(from, to).map(([a, b]) => `${a} + ${b - a} = ${b}`).join(", ");

/** The hops as written steps, one line each, so a long count never wraps mid-sum. */
export const countUpSteps = (from: number, to: number) =>
  countUpHops(from, to).map(([a, b], i) => ({ label: i === 0 ? `סופרים מ-${from}:` : "ועוד:", math: `${a} + ${b - a} = ${b}` }));

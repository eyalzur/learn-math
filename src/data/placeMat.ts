import type { CubeRowSpec } from "./cubes";

/**
 * Addition and subtraction up to 100 on a place-value mat — pure data, no drawing.
 *
 * The mat has two zones, tens on the left and units on the right, like the written number.
 * A ten is a rod: a stack of 10 cubes joined into one bar (the same "joined ten" as the
 * grade-1 cube row, standing up). Units stand in a column of up to 10 cubes, so a full
 * column of units is literally the height of a rod — and when it fills up it joins into
 * one and moves to the tens (carrying). Borrowing is the same move backwards: a rod goes
 * to the units and comes apart into 10 cubes.
 *
 * Colours follow the grade-1 rules (src/data/cubes.ts): the second number's cubes are
 * "added" and keep that colour even inside a ten they complete; taken-away cubes stay as
 * dashed outlines.
 *
 * The steps run in the order the question's own written steps use (adaptiveAdd100.ts,
 * adaptiveSub100.ts): tens then units without carrying; units, carry, then tens with it;
 * borrow, units, then tens when subtracting needs a borrow.
 */

export type MatOp = "add" | "sub";
/** tens / units: work in that column. carry: 10 units become a rod in the tens. borrow: a rod becomes 10 units. tensStay: the tens are copied down unchanged. */
export type MatStep = "tens" | "units" | "carry" | "borrow" | "tensStay";

export interface MatStack {
  /** Stable across steps, so a stack that moves (carry, borrow) can be animated from where it was. */
  key: string;
  zone: "tens" | "units";
  /** Position inside its zone, 0 = leftmost. */
  slot: number;
  spec: CubeRowSpec;
}

export const digitsOf = (n: number) => [Math.floor(n / 10), n % 10] as const;

/** The steps after the first number is laid out, in order. */
export function matPlan(op: MatOp, a: number, b: number): MatStep[] {
  const au = a % 10, [bt, bu] = digitsOf(b);
  if (op === "add") {
    if (au + bu >= 10) return ["units", "carry", "tens"];
    if (bu === 0) return ["tens"];
    if (bt === 0) return ["units", "tensStay"];
    return ["tens", "units"];
  }
  if (au < bu) return ["borrow", "units", "tens"];
  if (bu === 0) return ["tens"];
  if (bt === 0) return ["units", "tensStay"];
  return ["tens", "units"];
}

const rod = (key: string, zone: MatStack["zone"], slot: number, extra: Partial<CubeRowSpec> = {}): MatStack => ({
  key, zone, slot, spec: { count: 10, groupTens: true, ...extra },
});
const column = (key: string, slot: number, count: number, extra: Partial<CubeRowSpec> = {}): MatStack => ({
  key, zone: "units", slot, spec: { count, groupTens: false, ...extra },
});

/** What is on the mat after the first `done` steps of the plan (0 = just the first number). */
export function matStacks(op: MatOp, a: number, b: number, done: number): MatStack[] {
  const plan = matPlan(op, a, b);
  const did = new Set(plan.slice(0, Math.max(0, done)));
  const [at, au] = digitsOf(a), [bt, bu] = digitsOf(b);
  const out: MatStack[] = [];

  if (op === "add") {
    const carries = plan.includes("carry");
    for (let i = 0; i < at; i++) out.push(rod(`a${i}`, "tens", i));
    if (did.has("tens")) for (let i = 0; i < bt; i++) out.push(rod(`b${i}`, "tens", at + (carries ? 1 : 0) + i, { added: [1, 10] }));
    if (!did.has("units")) {
      if (au > 0) out.push(column("u0", 0, au));
      return out;
    }
    const total = au + bu;
    const firstCount = Math.min(10, total);
    const firstAdded = bu > 0 && au < firstCount ? { added: [au + 1, firstCount] as const } : {};
    if (did.has("carry")) {
      out.push(rod("u0", "tens", at, firstAdded));
      if (total > 10) out.push(column("u1", 0, total - 10, { added: [1, total - 10] }));
    } else {
      if (firstCount > 0) out.push(column("u0", 0, firstCount, firstAdded));
      if (total > 10) out.push(column("u1", 1, total - 10, { added: [1, total - 10] }));
    }
    return out;
  }

  // Subtraction.
  const borrows = plan.includes("borrow");
  const borrowed = did.has("borrow");
  const keptRods = borrowed ? at - 1 : at;
  // Tens taken away: the rightmost of the rods that stay in the tens zone.
  const goneFrom = did.has("tens") ? keptRods - bt : keptRods;
  for (let i = 0; i < keptRods; i++) out.push(rod(`a${i}`, "tens", i, i >= goneFrom ? { removed: [1, 10] } : {}));
  const takeUnits = did.has("units");
  if (au > 0) out.push(column("u0", 0, au, takeUnits && !borrows && bu > 0 ? { removed: [au - bu + 1, au] } : {}));
  if (borrowed) {
    // The borrowed rod comes apart into 10 units; the units are taken from it first.
    out.push(column(`a${at - 1}`, au > 0 ? 1 : 0, 10, takeUnits && bu > 0 ? { removed: [11 - bu, 10] } : {}));
  }
  return out;
}

/** Which digits of the answer are known after `done` steps: the units digit, the tens digit. */
export function resultKnown(op: MatOp, a: number, b: number, done: number) {
  const plan = matPlan(op, a, b);
  const did = new Set(plan.slice(0, Math.max(0, done)));
  const tens = did.has("tens") || did.has("tensStay");
  const units = plan.includes("carry") ? did.has("carry") : plan.includes("units") ? did.has("units") : tens;
  return { units, tens };
}

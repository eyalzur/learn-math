import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutCubes } from "../../src/data/cubes.ts";
import { matPlan, matStacks, resultKnown, type MatOp } from "../../src/data/placeMat.ts";

/** Counts what is drawn on the mat: solid cubes, added (second-number) cubes, taken-away outlines. */
function count(op: MatOp, a: number, b: number, done: number) {
  let solid = 0, added = 0, removed = 0;
  for (const s of matStacks(op, a, b, done)) {
    for (const c of layoutCubes(s.spec).cubes) {
      if (c.look === "removed") removed++;
      else solid++;
      if (c.look === "added") added++;
    }
  }
  return { solid, added, removed };
}

const adds: [number, number][] = [];
const subs: [number, number][] = [];
for (let a = 1; a <= 99; a++) for (let b = 1; b <= 99; b++) {
  if (a + b <= 99) adds.push([a, b]);
  if (b <= a) subs.push([a, b]);
}

test("addition: when it ends, the mat holds exactly a + b cubes, b of them in the added colour", () => {
  for (const [a, b] of adds) {
    const end = count("add", a, b, matPlan("add", a, b).length);
    assert.equal(end.solid, a + b, `${a} + ${b}`);
    assert.equal(end.added, b, `${a} + ${b} added`);
    assert.equal(end.removed, 0);
  }
});

test("subtraction: when it ends, a − b cubes are left and b are dashed outlines", () => {
  for (const [a, b] of subs) {
    const end = count("sub", a, b, matPlan("sub", a, b).length);
    assert.equal(end.solid, a - b, `${a} − ${b}`);
    assert.equal(end.removed, b, `${a} − ${b} removed`);
  }
});

test("at the start the mat shows the first number only", () => {
  for (const [a, b] of [...adds, ...subs]) {
    assert.equal(count("add", a, b, 0).solid, a);
    assert.equal(count("sub", a, b, 0).solid, a);
  }
});

test("no step ever loses or invents a cube (borrowing keeps the total)", () => {
  for (const [a, b] of subs) {
    const plan = matPlan("sub", a, b);
    for (let d = 0; d <= plan.length; d++) {
      const c = count("sub", a, b, d);
      assert.equal(c.solid + c.removed, a, `${a} − ${b} after ${d} steps`);
    }
  }
  for (const [a, b] of adds) {
    const plan = matPlan("add", a, b);
    let prev = a;
    for (let d = 0; d <= plan.length; d++) {
      const c = count("add", a, b, d);
      assert.ok(c.solid >= prev, `${a} + ${b} never shrinks`);
      prev = c.solid;
    }
  }
});

test("every stack fits: at most 10 cubes, tens zone at most 9 rods wide, units at most 2 columns", () => {
  for (const op of ["add", "sub"] as const) for (const [a, b] of op === "add" ? adds : subs) {
    const plan = matPlan(op, a, b);
    for (let d = 0; d <= plan.length; d++) {
      const stacks = matStacks(op, a, b, d);
      const keys = new Set(stacks.map((s) => s.key));
      assert.equal(keys.size, stacks.length, "keys unique");
      for (const s of stacks) {
        assert.ok(s.spec.count >= 1 && s.spec.count <= 10, `${a} ${op} ${b}: count ${s.spec.count}`);
        if (s.zone === "tens") assert.ok(s.slot <= 9 && s.spec.count === 10);
        else assert.ok(s.slot <= 1);
      }
      const slots = stacks.map((s) => `${s.zone}${s.slot}`);
      assert.equal(new Set(slots).size, slots.length, `${a} ${op} ${b} after ${d}: two stacks in one place`);
    }
  }
});

test("a column of units in the tens zone only after it reached 10 (a carry), and a rod in the units only when borrowing", () => {
  assert.deepEqual(matPlan("add", 32, 19), ["units", "carry", "tens"]);
  assert.deepEqual(matPlan("add", 31, 23), ["tens", "units"]);
  assert.deepEqual(matPlan("add", 10, 80), ["tens"]);
  assert.deepEqual(matPlan("add", 82, 3), ["units", "tensStay"]);
  assert.deepEqual(matPlan("sub", 42, 24), ["borrow", "units", "tens"]);
  assert.deepEqual(matPlan("sub", 75, 51), ["tens", "units"]);
  assert.deepEqual(matPlan("sub", 90, 10), ["tens"]);
  assert.deepEqual(matPlan("sub", 89, 7), ["units", "tensStay"]);
  // 32 + 19: after the carry the units column is a rod in the tens, right after 32's three rods.
  const carried = matStacks("add", 32, 19, 2).find((s) => s.key === "u0")!;
  assert.equal(carried.zone, "tens");
  assert.equal(carried.slot, 3);
  assert.equal(layoutCubes(carried.spec).tenLabels.length, 1, "the carried ten is joined");
  // 42 − 24: the borrowed rod stands in the units, apart.
  const lent = matStacks("sub", 42, 24, 1).find((s) => s.zone === "units" && s.spec.count === 10)!;
  assert.equal(layoutCubes(lent.spec).tenLabels.length, 0);
});

test("the answer's digits appear when their column is done", () => {
  assert.deepEqual(resultKnown("add", 32, 19, 1), { units: false, tens: false });
  assert.deepEqual(resultKnown("add", 32, 19, 2), { units: true, tens: false });
  assert.deepEqual(resultKnown("add", 32, 19, 3), { units: true, tens: true });
  assert.deepEqual(resultKnown("add", 10, 80, 1), { units: true, tens: true });
  assert.deepEqual(resultKnown("sub", 75, 51, 1), { units: false, tens: true });
});

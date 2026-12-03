// Run: node previews/numbers-anim/explain/cubes.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutCubes } from "./cubes.ts";

const count = (l: ReturnType<typeof layoutCubes>, look: string) => l.cubes.filter((c) => c.look === look).length;

test("9 vs 12: the 12 row shows 9 plain cubes and 3 highlighted, no joined ten", () => {
  const l = layoutCubes({ count: 12, highlight: [10, 12] });
  assert.equal(l.cubes.length, 12);
  assert.equal(count(l, "plain"), 9);
  assert.equal(count(l, "highlight"), 3);
  assert.deepEqual(l.tenLabels, []);
  assert.ok(l.cubes.every((c) => !c.joined));
});

test("13 vs 18: the ten stays joined, 5 highlighted after 13", () => {
  const l = layoutCubes({ count: 18, highlight: [14, 18] });
  assert.equal(count(l, "highlight"), 5);
  assert.deepEqual(l.tenLabels, [5]);
  assert.equal(l.cubes.filter((c) => c.joined).length, 10);
});

test("every row of 1..20 against every smaller number highlights exactly the difference", () => {
  for (let big = 1; big <= 20; big++)
    for (let small = 0; small < big; small++) {
      const l = layoutCubes({ count: big, highlight: [small + 1, big] });
      assert.equal(l.cubes.length, big);
      assert.equal(count(l, "highlight"), big - small, `${small} vs ${big}`);
      assert.equal(count(l, "plain"), small, `${small} vs ${big}`);
    }
});

test("each cube ends on its own number", () => {
  const l = layoutCubes({ count: 7 });
  assert.deepEqual(l.cubes.map((c) => [c.from, c.to]), [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]]);
});

test("20 is two joined tens; a ten only joins once all 10 cubes are shown", () => {
  assert.deepEqual(layoutCubes({ count: 20 }).tenLabels, [5, 15]);
  assert.deepEqual(layoutCubes({ count: 20, shown: 19 }).tenLabels, [5]);
  assert.deepEqual(layoutCubes({ count: 9 }).tenLabels, []);
});

test("shown builds the row cube by cube; alpha 0 removes a cube", () => {
  assert.equal(layoutCubes({ count: 12, shown: 4.7 }).cubes.length, 4);
  assert.equal(layoutCubes({ count: 5, alpha: (k) => (k === 5 ? 0 : 1) }).cubes.length, 4);
});

test("dim greys out a shared ten without breaking it", () => {
  const l = layoutCubes({ count: 15, dim: [1, 10] });
  assert.equal(count(l, "dim"), 10);
  assert.deepEqual(l.tenLabels, [5]);
});

test("8 + 5: the ten joins, and the added cubes keep their colour inside it and after it", () => {
  const l = layoutCubes({ count: 13, added: [9, 13] });
  assert.deepEqual(l.tenLabels, [5]);
  assert.equal(count(l, "added"), 5);
  assert.equal(count(l, "plain"), 8);
  assert.ok(l.cubes.filter((c) => c.k <= 10).every((c) => c.joined));
});

test("15 to 20: the 5 added cubes stay added after the second ten joins", () => {
  const l = layoutCubes({ count: 20, added: [16, 20] });
  assert.deepEqual(l.tenLabels, [5, 15]);
  assert.equal(count(l, "added"), 5);
});

test("15 − 8: removed cubes stay as outlines, and a ten with a removed cube breaks", () => {
  const down10 = layoutCubes({ count: 15, removed: [11, 15] });
  assert.equal(count(down10, "removed"), 5);
  assert.deepEqual(down10.tenLabels, [5]);
  const l = layoutCubes({ count: 15, removed: [8, 15] });
  assert.equal(count(l, "removed"), 8);
  assert.equal(count(l, "plain"), 7);
  assert.deepEqual(l.tenLabels, []);
});

test("every subtraction a − b up to 20 leaves exactly a − b solid cubes", () => {
  for (let a = 1; a <= 20; a++)
    for (let b = 0; b <= a; b++) {
      const l = layoutCubes({ count: a, removed: [a - b + 1, a] });
      assert.equal(l.cubes.filter((c) => c.look !== "removed").length, a - b, `${a} − ${b}`);
    }
});

test("every addition a + b up to 20 shows a + b cubes", () => {
  for (let a = 0; a <= 20; a++)
    for (let b = 0; a + b <= 20; b++) {
      const l = layoutCubes({ count: a + b, added: [a + 1, a + b] });
      assert.equal(l.cubes.length, a + b, `${a} + ${b}`);
    }
});

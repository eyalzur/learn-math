import { test } from "node:test";
import assert from "node:assert/strict";
import { difficultiesForLesson, levelBands, levelOfDifficulty, nextLevel, topicScore } from "../../src/data/levels.ts";

test("bands cover the whole range, extras to the outer bands", () => {
  assert.deepEqual(levelBands(1, 3), [[1], [2], [3]]);
  assert.deepEqual(levelBands(1, 5), [[1, 2], [3], [4, 5]]);
  assert.deepEqual(levelBands(1, 6), [[1, 2], [3, 4], [5, 6]]);
  assert.equal(levelOfDifficulty(1, 5, 4), 2);
  assert.equal(levelOfDifficulty(1, 5, 2), 0);
  assert.deepEqual(difficultiesForLesson(1, 5, 0), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
  assert.deepEqual(difficultiesForLesson(1, 3, 2), Array(10).fill(3));
});

test("the level rule's boundaries are inclusive", () => {
  assert.equal(nextLevel(1, 1, 8, 10), 2);
  assert.equal(nextLevel(1, 1, 7, 10), 1);
  assert.equal(nextLevel(1, 1, 5, 10), 1);
  assert.equal(nextLevel(1, 1, 4, 10), 0);
  assert.equal(nextLevel(2, 0, 0, 10), 2);
});

test("topic score: newest five, rounded; none → null", () => {
  assert.equal(topicScore([]), null);
  const e = (at: string, correct: number, total = 10) => ({ at, correct, total });
  assert.equal(topicScore([e("1", 0), e("2", 10), e("3", 10), e("4", 10), e("5", 10), e("6", 9)]), 98);
  assert.equal(topicScore([e("1", 15, 20)]), 75);
});

import { test, expect } from '@playwright/test';
import { grades } from '../../src/data/curriculum';
import { explainAnimation } from '../../src/data/explainAnimation';

// docs/features/legacy-explain-anims — every question gets a solution animation, in every grade.
// Not a browser test: it reads the content the way the app does and checks the animation it picks.

/** The one question whose answer is approximate ("√72 is about 8"): no picture can end on it. */
const APPROXIMATE = new Set(['g8-pythagoras-m5']);

test('every written question has a solution animation (except the one with an approximate answer)', () => {
  const missing: string[] = [];
  for (const g of grades) for (const t of g.topicSets) for (const l of t.levels) for (const q of l.questions) {
    if (!explainAnimation(q) && !APPROXIMATE.has(q.id)) missing.push(`${q.id}: ${q.prompt}`);
  }
  expect(missing).toEqual([]);
});

test('every question the adaptive generators make has a solution animation', () => {
  let seed = 11;
  const rng = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
  const missing = new Map<string, string>();
  for (const g of grades) for (const t of g.topicSets) {
    const a = t.adaptive;
    if (!a) continue;
    for (let d = 1; d <= 6; d++) for (let i = 0; i < 120; i++) {
      let q;
      try { q = a.generate(d, rng); } catch { continue; }
      if (!explainAnimation(q)) missing.set(`${t.id}: ${q.prompt.replace(/\d+/g, '#')}`, q.prompt);
    }
  }
  expect([...missing.values()]).toEqual([]);
});

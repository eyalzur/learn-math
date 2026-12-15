import { test, expect } from '@playwright/test';
import { Fragment, createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { grades } from '../../src/data/curriculum';
import { explainAnimation } from '../../src/data/explainAnimation';
import { sceneFor } from '../../src/components/explain-anim/scenes';
import { stairsAddScene, stairsSubScene, stairsSequenceScene } from '../../src/components/explain-anim/stairsScenes';
import { pieAddScene, pieEquivScene, PIE_MAX } from '../../src/components/explain-anim/more/pieScenes';

// docs/features/stairs-pie-animations — the ball on the stairs and the pie that is cut and joined.
// Not a browser test: scenes are pure functions of p, so every frame can be drawn and read as markup.
// Playwright compiles JSX (in the scenes too) into its own component-testing objects; toReact turns them back.

type PwNode = { __pw_type: string; type: unknown; props: Record<string, unknown>; key?: string | null };
const wrapped = new Map<unknown, unknown>();
function toReact(n: unknown): ReactNode {
  if (Array.isArray(n)) return n.map(toReact);
  if (!n || typeof n !== 'object' || !('__pw_type' in n)) return n as ReactNode;
  const { type, props, key } = n as PwNode;
  let t = type && typeof type === 'object' && '__pw_jsx_fragment' in type ? Fragment : type;
  if (typeof type === 'function') {
    if (!wrapped.has(type)) wrapped.set(type, (p: object) => toReact((type as (p: object) => unknown)(p)));
    t = wrapped.get(type);
  }
  const { children, ...rest } = props;
  // Spread a JSX child list (as JSX does), so React does not ask for keys it never needed.
  const kids = Array.isArray(children) ? children.map(toReact) : [toReact(children)];
  return createElement(t as string, { ...rest, key: key ?? undefined }, ...kids);
}
const draw = (node: unknown) => renderToStaticMarkup(createElement('svg', null, toReact(node)));

const svg = (s: ReturnType<typeof stairsAddScene>, p: number) => draw(s.draw(p));
const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;
// Captions wrap math in direction isolates (U+2066–U+2069); compare without them.
const lastCaption = (s: { beats: number; captionAt: (p: number) => string }) => s.captionAt(s.beats).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s/g, ' ');
const frames = (beats: number) => Array.from({ length: Math.round(beats * 20) + 1 }, (_, i) => i / 20);

test('adding climbs the stairs: one stair per number from the start to the sum, the end stair glows', () => {
  const s = stairsAddScene(3, 4); // counts on from the bigger number: stairs 4, 5, 6, 7
  const end = svg(s, s.beats);
  expect(count(end, /class="st-stair[^"]*"/g)).toBe(4);
  expect(end).toContain('st-stair on end');
  expect(end).toContain('st-glow');
  expect(lastCaption(s)).toContain('3 + 4 = 7');
});

test('crossing ten: one jump up to the ten stair, then the rest (8 + 5)', () => {
  const s = stairsAddScene(8, 5);
  const end = svg(s, s.beats);
  expect(count(end, /class="st-stair[^"]*"/g)).toBe(6); // 8..13
  expect(end).toMatch(/st-stair[^"]*mark/); // the ten stair is marked
  expect(end).toContain('+2');
  expect(end).toContain('+3');
  expect(lastCaption(s)).toContain('8 + 5 = 13');
});

test('taking away goes down; crossing ten from above stops at ten first (15 − 8)', () => {
  const s = stairsSubScene(15, 8);
  const end = svg(s, s.beats);
  expect(count(end, /class="st-stair[^"]*"/g)).toBe(9); // 7..15
  expect(end).toContain('−5');
  expect(end).toContain('−3');
  expect(lastCaption(s)).toContain('15 − 8 = 7');
});

test('a sequence hides the missing stair behind "?" until the ball lands on it', () => {
  const s = stairsSequenceScene([2, 4, 6, 8, 10], 2);
  const before = svg(s, 1.2);
  expect(before).toContain('>?<');
  expect(before).not.toContain('>6<');
  const after = svg(s, s.beats);
  expect(after).toContain('>6<');
  expect(after).not.toContain('>?<');
  expect(lastCaption(s)).toContain('6');
});

test('the ball never leaves the drawing, in any frame of any grade 1–2 add, sub or sequence question', () => {
  const bad: string[] = [];
  for (const g of grades) for (const t of g.topicSets) for (const l of t.levels) for (const q of l.questions) {
    const a = explainAnimation(q);
    if (!a || !['add', 'sub', 'sequence'].includes(a.kind)) continue;
    const s = sceneFor(a);
    for (const p of frames(s.beats)) {
      const html = draw(s.draw(p));
      const m = /<g transform="translate\(([-\d.]+) ([-\d.]+)\)/.exec(html);
      if (!m) { bad.push(`${q.id}: no ball at ${p}`); break; }
      const [x, y] = [Number(m[1]), Number(m[2])];
      if (x < 0 || x > 360 || y < 0 || y > (s.h ?? 160)) { bad.push(`${q.id}: ball at ${x},${y} p=${p}`); break; }
    }
  }
  expect(bad).toEqual([]);
});

test('every add, sub and sequence animation ends on the question\'s answer', () => {
  const bad: string[] = [];
  for (const g of grades) for (const t of g.topicSets) for (const l of t.levels) for (const q of l.questions) {
    const a = explainAnimation(q);
    if (!a || !['add', 'sub', 'sequence'].includes(a.kind)) continue;
    const cap = lastCaption(sceneFor(a)).replace(/[⁦-⁩]/g, '');
    // A tap-to-answer question's answer is a button index; its picture ends on animValue.
    const end = q.options ? q.animValue : q.answer;
    if (!new RegExp(`(^|[^\\d])${end}([^\\d]|$)`).test(cap)) bad.push(`${q.id}: ${cap}`);
  }
  expect(bad).toEqual([]);
});

test('the pie is cut into the denominator\'s slices; adding fills them, the last caption says how many out of how many', () => {
  const s = pieAddScene(3, 2, '+', 8)!;
  const end = draw(s.draw(s.beats));
  expect(count(end, /<path /g)).toBe(8);
  expect(count(end, /fill="#fde7f1"/g)).toBe(3); // 8 − 5 still pale
  const cap = lastCaption(s);
  expect(cap).toContain('5/8');
  expect(cap).toContain('חלקים מתוך');
});

test('taking away leaves the slices that flew off as a hole to count (7/8 − 3/8)', () => {
  const s = pieAddScene(7, 3, '-', 8)!;
  expect(lastCaption(s)).toContain('4/8');
});

test('more than three pies or slices too thin fall back to the bars', () => {
  expect(pieAddScene(9, 5, '+', 4)).toBeNull(); // 14/4 needs four pies
  expect(pieAddScene(1, 1, '+', PIE_MAX + 4)).toBeNull();
  expect(pieEquivScene(1, 2, PIE_MAX * 2)).toBeNull();
});

test('equivalent fractions keep the coloured part; the pie ends on the new denominator', () => {
  const up = pieEquivScene(1, 2, 4)!;
  const upEnd = draw(up.draw(up.beats));
  expect(count(upEnd, /<path /g)).toBe(4);
  expect(lastCaption(up)).toContain('1/2 = 2/4');
  const down = pieEquivScene(6, 8, 4)!;
  const downEnd = draw(down.draw(down.beats));
  expect(count(downEnd, /<path /g)).toBe(4);
  expect(lastCaption(down)).toContain('6/8 = 3/4');
});

test('every frame of every fraction pie animation in the content draws without an error', () => {
  for (const g of grades) for (const t of g.topicSets) for (const l of t.levels) for (const q of l.questions) {
    const a = explainAnimation(q);
    if (!a || !['fracAdd', 'fracEquiv'].includes(a.kind)) continue;
    const s = sceneFor(a);
    for (const p of frames(s.beats)) draw(s.draw(p));
  }
});

/**
 * What a "צורות וגופים" question asks, read from its Hebrew prompt — for the explanation
 * animation, which has to know which shapes to draw and what to count on them.
 *
 * The facts repeat src/data/adaptiveShapes.ts on purpose (no runtime import between data
 * modules, kb/traps/circular-data-imports.md); the reader checks itself against the
 * question's own answer and gives up (null) on any mismatch, so a drift between the two
 * tables can only ever lose an animation, never show a wrong count.
 */

export type ShapeName = "משולש" | "ריבוע" | "מלבן" | "עיגול" | "מחומש" | "משושה" | "קוביה" | "כדור" | "גליל";
export type ShapeAttr = "צלעות" | "קדקודים" | "פאות" | "מקצועות";

export const SOLIDS: readonly ShapeName[] = ["קוביה", "כדור", "גליל"];

export const SHAPE_FACTS: Record<ShapeName, Partial<Record<ShapeAttr, number>>> = {
  משולש: { צלעות: 3, קדקודים: 3 },
  ריבוע: { צלעות: 4, קדקודים: 4 },
  מלבן: { צלעות: 4, קדקודים: 4 },
  עיגול: { צלעות: 0, קדקודים: 0 },
  מחומש: { צלעות: 5, קדקודים: 5 },
  משושה: { צלעות: 6, קדקודים: 6 },
  קוביה: { פאות: 6, קדקודים: 8, מקצועות: 12 },
  כדור: { פאות: 0, קדקודים: 0 },
  גליל: { פאות: 2, קדקודים: 0 },
};

/** Every way a prompt writes a shape, plural first so "משולשים" is not read as "משולש". */
const FORMS: [string, ShapeName][] = [
  ["משולשים", "משולש"], ["ריבועים", "ריבוע"], ["מלבנים", "מלבן"], ["עיגולים", "עיגול"],
  ["מחומשים", "מחומש"], ["משושים", "משושה"], ["קוביות", "קוביה"], ["כדורים", "כדור"], ["גלילים", "גליל"],
  ["משולש", "משולש"], ["ריבוע", "ריבוע"], ["מלבן", "מלבן"], ["עיגול", "עיגול"], ["מחומש", "מחומש"],
  ["משושה", "משושה"], ["קובייה", "קוביה"], ["קוביה", "קוביה"], ["כדור", "כדור"], ["גליל", "גליל"],
];
const COUNT_WORDS: Record<string, number> = { שני: 2, שתי: 2, שלושה: 3, שלוש: 3 };

export interface ShapeItem {
  shape: ShapeName;
  count: number;
}

export interface ShapeQuestion {
  /** The shapes in the order the prompt names them. */
  items: ShapeItem[];
  attr: ShapeAttr;
  /** count: one shape. sum: all of them together. diff: how many more the first has than the second. */
  op: "count" | "sum" | "diff";
}

const factOf = (s: ShapeName, attr: ShapeAttr) => SHAPE_FACTS[s][attr];

export function shapeAnswer(q: ShapeQuestion): number | null {
  const values = q.items.map((it) => {
    const f = factOf(it.shape, q.attr);
    return f === undefined ? null : f * it.count;
  });
  if (values.some((v) => v === null)) return null;
  const vs = values as number[];
  if (q.op === "diff") return vs.length === 2 ? Math.abs(vs[0] - vs[1]) : null;
  return vs.reduce((x, y) => x + y, 0);
}

export function readShapeQuestion(prompt: string, answer: number): ShapeQuestion | null {
  const attr: ShapeAttr | null = /מקצועות/.test(prompt) ? "מקצועות" : /פאות/.test(prompt) ? "פאות" : /קדקודים/.test(prompt) ? "קדקודים" : /צלעות/.test(prompt) ? "צלעות" : null;
  if (!attr) return null;
  const re = new RegExp(`(?:(${Object.keys(COUNT_WORDS).join("|")})\\s+)?(${FORMS.map(([f]) => f).join("|")})`, "g");
  const items: ShapeItem[] = [];
  for (const m of prompt.matchAll(re)) {
    const shape = FORMS.find(([f]) => f === m[2])![1];
    if (items.some((it) => it.shape === shape)) continue;
    items.push({ shape, count: m[1] ? COUNT_WORDS[m[1]] : 1 });
  }
  if (items.length === 0 || items.length > 3) return null;
  const op = /יותר/.test(prompt) ? "diff" : items.length === 1 && items[0].count === 1 ? "count" : "sum";
  const q: ShapeQuestion = { items, attr, op };
  return shapeAnswer(q) === answer ? q : null;
}

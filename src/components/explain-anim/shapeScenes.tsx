import { SHAPE_FACTS, SOLIDS, type ShapeAttr, type ShapeName, type ShapeQuestion } from "../../data/shapeFacts";
import { CubeRow, type Tone } from "./CubeRow";
import { clamp01, ease, type Scale } from "./geometry";
import { captionByMarks, thenMath, type Scene } from "./sceneKit";
import { figureFor, ShapeFigure } from "./ShapeFigure";

/**
 * "צורות וגופים": draw the shape (or solid), then light up and number what is counted —
 * side by side, corner by corner, face by face. A shape with none (a circle's corners, a
 * ball's faces) gets a finger that goes all the way around and finds nothing. Two shapes:
 * each is counted, then the counts become cube rows, added or compared exactly as in
 * grade 1.
 */

const DEFINITION: Record<ShapeAttr, (solid: boolean) => string> = {
  צלעות: () => "צלע היא קו ישר בשפה של הצורה.",
  קדקודים: (solid) => (solid ? "קדקוד הוא פינה של הגוף." : "קדקוד הוא פינה: שם נפגשות שתי צלעות."),
  פאות: () => "פאה היא משטח שטוח של הגוף.",
  מקצועות: () => "מקצוע הוא קו שבו נפגשות שתי פאות.",
};

/** Why there is nothing to count. */
function noneReason(shape: ShapeName, attr: ShapeAttr): string {
  if (shape === "עיגול") return attr === "צלעות" ? "אין בו אף קו ישר." : "אין בו אף פינה.";
  if (shape === "כדור") return attr === "פאות" ? "הוא עגול מכל הצדדים: אין בו משטח שטוח." : "הוא עגול מכל הצדדים: אין בו פינה.";
  return "השוליים שלו עגולים: אין בו פינה.";
}

const def = (s: ShapeName) => `ה${s}`;
const ONE: Record<ShapeAttr, string> = { צלעות: "צלע אחת", קדקודים: "קדקוד אחד", פאות: "פאה אחת", מקצועות: "מקצוע אחד" };
/** "3 צלעות", but "צלע אחת". */
const amount = (n: number, attr: ShapeAttr) => (n === 1 ? ONE[attr] : `${n} ${attr}`);
const rowScale = (x0: number, cell: number): Scale => ({ hi: 0, broken: false, x: (v) => x0 + v * cell });

export function shapesScene(q: ShapeQuestion): Scene {
  const { items, attr, op } = q;
  const figs = items.flatMap((it, i) => Array.from({ length: it.count }, () => ({ shape: it.shape, item: i })));
  const n = figs.length;
  const s = n === 1 ? 52 : n === 2 ? 42 : 32;
  // The first shape named stands on the right, where a Hebrew reader starts.
  const xs = n === 1 ? [180] : n === 2 ? [262, 98] : [296, 180, 64];
  const cy = 78;
  const values = figs.map((f) => SHAPE_FACTS[f.shape][attr] ?? 0);
  const itemValues = items.map((it) => (SHAPE_FACTS[it.shape][attr] ?? 0) * it.count);
  const total = op === "diff" ? Math.abs(itemValues[0] - itemValues[1]) : itemValues.reduce((x, y) => x + y, 0);
  const solid = SOLIDS.includes(figs[0].shape);

  // Timing: an intro beat, then each figure counted in turn, then (two shapes) the cube rows, then the end.
  const countTime = (v: number) => (v === 0 ? 1.3 : Math.min(3, v * Math.min(0.5, 3 / v)) + 0.3);
  const starts: number[] = [];
  let at = 1;
  for (const v of values) { starts.push(at); at += countTime(v); }
  const rowsAt = op === "count" ? null : at;
  const endAt = rowsAt === null ? at : rowsAt + 1;
  // Numbering: one count continues across shapes that are added; a comparison counts each on its own.
  const firstNum = values.map((_, i) => (op === "sum" ? values.slice(0, i).reduce((x, y) => x + y, 0) + 1 : 1));

  const figCaption = (i: number) => {
    const f = figs[i], v = values[i];
    const hiddenNote = f.shape === "קוביה" && attr !== "פאות" ? " הקווים המקווקווים הם מאחור." : f.shape === "קוביה" ? " שלוש פאות מסתתרות מאחור." : "";
    if (v === 0) return `עוברים מסביב ל${f.shape}: ${noneReason(f.shape, attr)} יש לו 0 ${attr}.`;
    return `סופרים את ה${attr} של ${def(f.shape)}.${hiddenNote}`;
  };
  const hiIdx = op === "diff" && itemValues[1] > itemValues[0] ? 1 : 0;
  const lastCaption =
    op === "count"
      ? `ל${items[0].shape} יש ${amount(total, attr)}.`
      : op === "sum"
        ? thenMath(`ביחד יש ${amount(total, attr)}.`, `${values.join(" + ")} = ${total}`)
        : thenMath(`ל${items[hiIdx].shape} יש עוד ${amount(total, attr)}.`, `${itemValues[hiIdx]} − ${itemValues[1 - hiIdx]} = ${total}`);
  const captions = [DEFINITION[attr](solid), ...figs.map((_, i) => figCaption(i))];
  const marks = [0, ...starts];
  if (rowsAt !== null) {
    captions.push(op === "sum" ? "שמים את כל מה שספרנו בשורה אחת של קוביות." : "שתי שורות קוביות, אחת לכל צורה. איזו ארוכה יותר?");
    marks.push(rowsAt);
  }
  captions.push(lastCaption);
  marks.push(endAt);

  const rowsH = op === "count" ? 0 : op === "sum" ? 34 : 56;
  const H = cy + s + 34 + rowsH;
  const maxRow = op === "sum" ? total : Math.max(...itemValues);
  const cell = Math.min(18, 300 / Math.max(1, maxRow));
  const rowY = cy + s + 34;

  return {
    beats: endAt + 1,
    h: H,
    captions,
    captionAt: captionByMarks(captions, marks),
    draw: (p) => {
      const rowsOn = rowsAt === null ? 0 : ease((p - rowsAt) / 0.7);
      return (
        <>
          {figs.map((f, i) => {
            const v = values[i];
            const fig = figureFor(f.shape, attr, xs[i], cy, s);
            const each = v === 0 ? 0 : Math.min(0.5, 3 / v);
            const lit = v === 0 ? 0 : clamp01((p - starts[i]) / (each * v)) * v;
            const trace = v === 0 ? clamp01((p - starts[i]) / 1.1) : undefined;
            const counted = p >= starts[i] + countTime(v) - 0.3;
            // Every shape its own colour, also when the same shape repeats (three triangles).
            const tone: Tone = i % 2 === 0 ? "pink" : "purple";
            return (
              <g key={i}>
                <ShapeFigure fig={fig} tone={tone} lit={lit} first={firstNum[i]} trace={trace} on={ease((p - i * 0.15) / 0.6)} />
                {counted && <text className={`na-figcount ${tone}`} x={xs[i]} y={cy + s + 24}>{v}</text>}
              </g>
            );
          })}
          {rowsOn > 0 && op === "sum" && (() => {
            const x0 = (360 - total * cell) / 2;
            let from = 0;
            return values.map((v, i) => {
              const sc = rowScale(x0 + from * cell, cell);
              from += v;
              return v > 0 ? <CubeRow key={i} sc={sc} y={rowY} tone={i % 2 === 0 ? "pink" : "purple"} count={v} shown={Math.ceil(rowsOn * v)} groupTens={false} /> : null;
            });
          })()}
          {rowsOn > 0 && op === "diff" && (() => {
            const x0 = (360 - maxRow * cell) / 2;
            const lo = Math.min(...itemValues);
            return itemValues.map((v, i) => (
              <CubeRow key={i} sc={rowScale(x0, cell)} y={rowY + i * 22} tone={i === 0 ? "pink" : "purple"} count={v}
                shown={Math.ceil(rowsOn * v)} groupTens={false}
                highlight={p >= endAt && v > lo ? [lo + 1, v] : undefined} />
            ));
          })()}
        </>
      );
    },
  };
}

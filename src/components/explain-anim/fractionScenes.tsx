import { clamp01, ease } from "./geometry";
import { shareLayout, shareScene } from "./groupScenes";
import { captionByMarks, thenMath, type Scene } from "./sceneKit";

/**
 * Halves and quarters (grade 2). "Three quarters of n" is the sharing of n into four, and
 * then three of the four groups are taken. "How many quarters in a whole" is a circle cut
 * into equal pieces, and the pieces counted.
 */

export function fractionOfScene(n: number, k: 2 | 4, take: number): Scene {
  const base = shareScene(n, k);
  const { ans, groupTop, pitch, cell, gx0 } = shareLayout(n, k);
  const b = base.beats;
  const name = k === 4 ? "רבע" : "חצי";
  const captions = [...base.captions, thenMath(`לוקחים ${take === 3 ? "שלושה רבעים" : `${take}`}: ${take} קבוצות.`, `${Array(take).fill(ans).join(" + ")} = ${ans * take}`)];
  return {
    beats: b + 1,
    h: base.h,
    captions,
    captionAt: (p) => (p >= b ? captions[captions.length - 1] : base.captionAt ? base.captionAt(p) : base.captions[Math.floor(p)]),
    draw: (p) => {
      const t = ease((p - b) / 0.6);
      return (
        <>
          {base.draw(Math.min(p, b))}
          {p >= b - 1 && <text className="na-q small" x={44} y={groupTop + 14.5}>{`${name} = ${ans}`}</text>}
          {t > 0 && (
            <>
              <rect className="na-take" x={gx0 - 10} y={groupTop - 5} width={ans * cell + 54} height={take * pitch + 5} rx={9} opacity={t} />
              <text className="na-total last" x={gx0 + ans * cell + 70} y={groupTop + (take * pitch) / 2 + 4} opacity={t}>{ans * take}</text>
            </>
          )}
        </>
      );
    },
  };
}

/** A pie as SVG: piece i of `parts`, starting at the top, clockwise. */
function piece(cx: number, cy: number, r: number, parts: number, i: number) {
  const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / parts, a1 = a0 + (2 * Math.PI) / parts;
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  return `M ${cx} ${cy} L ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} Z`;
}
function pieceLabel(cx: number, cy: number, r: number, parts: number, i: number) {
  const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / parts;
  return [cx + r * 0.55 * Math.cos(a), cy + r * 0.55 * Math.sin(a) + 5];
}

export function pieScene(parts: 2 | 4, wholes: number): Scene {
  const circles = Math.max(1, Math.ceil(wholes));
  const r = 40, gap = 100, cy = 52;
  const cxOf = (c: number) => 180 + (c - (circles - 1) / 2) * gap;
  // Pieces that count: all of them, or only half the circle for "in a half".
  const counted = wholes === 0.5 ? parts / 2 : parts * wholes;
  const name = parts === 2 ? "חצאים" : "רבעים";
  const each = counted > 6 ? 0.45 : 0.6;
  const end = 2 + counted * each;
  const captions = [
    wholes === 0.5 ? "עיגול שלם. מסתכלים רק על חצי ממנו." : wholes === 1 ? "עיגול שלם." : `${wholes} עיגולים שלמים.`,
    `חותכים כל עיגול ל-${parts} חלקים שווים: ${name}.`,
    ...Array.from({ length: counted }, (_, i) => `${i + 1}`),
    wholes === 0.5 ? `בחצי יש ${counted} ${name}.` : wholes === 1 ? `בשלם יש ${counted} ${name}.` : thenMath(`ב-${wholes} שלמים יש ${counted} ${name}.`, `${wholes} × ${parts} = ${counted}`),
  ];
  return {
    beats: end + 1,
    h: 112,
    captions,
    captionAt: captionByMarks(captions, [0, 1, ...Array.from({ length: counted }, (_, i) => 2 + i * each), end]),
    draw: (p) => {
      const cut = ease(p - 1);
      const lit = Math.floor(clamp01((p - 2) / (end - 2)) * counted + 1e-9);
      let k = 0;
      return (
        <>
          {Array.from({ length: circles }, (_, c) => (
            <g key={c} opacity={ease(p / 0.5)}>
              <circle className="na-pie" cx={cxOf(c)} cy={cy} r={r} />
              {Array.from({ length: parts }, (_, i) => {
                const inHalf = wholes !== 0.5 || i < parts / 2;
                const n = inHalf ? ++k : 0;
                const on = n > 0 && n <= lit;
                const [lx, ly] = pieceLabel(cxOf(c), cy, r, parts, i);
                return (
                  <g key={i}>
                    <path className={`na-piece${on ? " on" : ""}${!inHalf && p >= 1 ? " out" : ""}`} d={piece(cxOf(c), cy, r, parts, i)} opacity={cut > 0 ? 1 : 0} strokeOpacity={cut} />
                    {on && <text className="na-partnum" x={lx} y={ly}>{n}</text>}
                  </g>
                );
              })}
            </g>
          ))}
        </>
      );
    },
  };
}

/** One rod of ten (or a half rod of five), standing up, drawn as joined cubes. */
function Rod({ x, y, cells, tone }: { x: number; y: number; cells: number; tone: "pink" | "purple" }) {
  const c = 8.5, fill = tone === "pink" ? "#ff6fae" : "#8b6fe8";
  return (
    <g>
      <rect className="na-cube" x={x} y={y + (10 - cells) * c} width={14} height={cells * c} rx={2} fill={fill} />
      {Array.from({ length: cells - 1 }, (_, i) => (
        <path key={i} className="na-rod-line" d={`M ${x} ${y + (10 - cells + i + 1) * c} h 14`} />
      ))}
    </g>
  );
}

/**
 * Half of a whole number of tens: the rods are shared into two groups, one to each side in
 * turn. With an odd number of tens one rod is left in the middle; it breaks into two fives,
 * one to each side.
 */
export function halfTensScene(n: number): Scene {
  const tens = n / 10, odd = tens % 2 === 1, per = Math.floor(tens / 2), h = n / 2;
  const top = 14, pitch = 18;
  const groupX = (side: 0 | 1, j: number, count: number) => (side === 0 ? 92 : 268) + (j - (count - 1) / 2) * pitch - 7;
  const startX = (i: number) => 180 + (i - (tens - 1) / 2) * pitch - 7;
  const captions = [
    `${n} הם ${tens} עשרות.`,
    `מחלקים את העשרות לשתי קבוצות: אחת לכל צד.`,
    ...(odd ? [`עשרת אחת נשארה. מפרקים אותה לשתי חמישיות: חמש לכל צד.`] : []),
    odd ? thenMath(`בכל צד ${per} עשרות וחמש:`, `${per * 10} + 5 = ${h}`) : thenMath(`בכל צד ${per} עשרות:`, `${n} ÷ 2 = ${h}`),
  ];
  const end = captions.length - 1;
  return {
    beats: end + 1,
    h: 128,
    captions,
    draw: (p) => {
      const move = ease((p - 1) / 0.8);
      const split = odd ? ease((p - 2) / 0.8) : 0;
      return (
        <>
          {Array.from({ length: tens }, (_, i) => {
            const isLast = odd && i === tens - 1;
            if (isLast) {
              const x = startX(i) + (180 - 7 - startX(i)) * move;
              if (split <= 0) return <Rod key={i} x={x} y={top} cells={10} tone="pink" />;
              return (
                <g key={i}>
                  <Rod x={x + (groupX(0, per, per + 1) - x) * split} y={top + 5 * 8.5 * (1 - split)} cells={5} tone="purple" />
                  <Rod x={x + (groupX(1, per, per + 1) - x) * split} y={top} cells={5} tone="purple" />
                </g>
              );
            }
            const side = (i % 2) as 0 | 1, j = Math.floor(i / 2), count = odd ? per + 1 : per;
            const x = startX(i) + (groupX(side, j, count) - startX(i)) * move;
            return <Rod key={i} x={x} y={top} cells={10} tone="pink" />;
          })}
          {p >= 1 && <path className="na-divide" d={`M 180 ${top - 4} V ${top + 92}`} opacity={move} />}
          {p >= end && [92, 268].map((cx) => <text key={cx} className="na-total last" x={cx} y={top + 112}>{h}</text>)}
        </>
      );
    },
  };
}

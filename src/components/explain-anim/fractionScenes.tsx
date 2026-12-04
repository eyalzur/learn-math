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

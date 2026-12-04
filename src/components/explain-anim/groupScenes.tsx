import { CubeRow, type Tone } from "./CubeRow";
import { clamp01, ease, type Scale } from "./geometry";
import { captionByMarks, thenMath, type Scene } from "./sceneKit";

/**
 * Multiplication and division as groups of cubes, in the cube rows of grade 1.
 * a × b: a groups of b, one row per group, each row added in turn with the running total
 * at its end — the repeated addition the hint and steps describe.
 * n ÷ k: n cubes shared out into k groups, one cube to each group per round, until none
 * are left; the answer is how many each group got, checked by k × answer = n.
 */

/** A plain left-to-right scale for a row of cubes that starts at x0, `cell` wide each. */
const rowScale = (x0: number, cell: number, hi: number): Scale => ({ hi, broken: false, x: (v) => x0 + v * cell });
const toneOf = (i: number): Tone => (i % 2 === 0 ? "pink" : "purple");

export function groupsScene(a: number, b: number): Scene {
  const cell = 20, pitch = 21, top = 12;
  const x0 = (360 - b * cell - 44) / 2;
  const sc = rowScale(x0, cell, b);
  const each = a > 5 ? 0.6 : 0.85;
  const startOf = (i: number) => 1 + i * each;
  const end = startOf(a);
  const captions = [
    `${a} × ${b}: ${a} קבוצות, ובכל קבוצה ${b}.`,
    ...Array.from({ length: a }, (_, i) =>
      i === 0 ? `קבוצה ראשונה: ${b}.` : thenMath(`עוד קבוצה של ${b}:`, `${i * b} + ${b} = ${(i + 1) * b}`),
    ),
    thenMath(`${a} קבוצות של ${b}:`, `${a} × ${b} = ${a * b}`),
  ];
  return {
    beats: end + 1,
    h: top + a * pitch + 8,
    captions,
    captionAt: captionByMarks(captions, [0, ...Array.from({ length: a }, (_, i) => startOf(i)), end]),
    draw: (p) => (
      <>
        {Array.from({ length: a }, (_, i) => {
          const t = clamp01((p - startOf(i)) / (each * 0.8));
          const y = top + i * pitch;
          // Beat 0 shows the empty places of the groups, so "a groups" is seen before they fill.
          return (
            <g key={i}>
              <rect className="na-plate" x={x0 - 6} y={y - 2} width={b * cell + 12} height={pitch - 1} rx={6} opacity={ease(p / 0.6)} />
              {t > 0 && <CubeRow sc={sc} y={y + 1.5} tone={toneOf(i)} count={b} shown={Math.ceil(t * b)} groupTens={false} />}
              {t >= 1 && (
                <text className={`na-total${i === a - 1 && p >= end ? " last" : ""}`} x={x0 + b * cell + 24} y={y + 14.5}>
                  {(i + 1) * b}
                </text>
              )}
            </g>
          );
        })}
      </>
    ),
  };
}

/** Where shareScene puts its groups — for scenes that build on it (three quarters of n). */
export function shareLayout(n: number, k: number) {
  const ans = n / k;
  const pileCell = 16, perRow = 18, pileTop = 10, pileRows = Math.ceil(n / perRow);
  const pileX0 = (360 - Math.min(n, perRow) * pileCell) / 2;
  const groupTop = pileTop + pileRows * 19 + 22, pitch = 22, cell = 20;
  const gx0 = (360 - ans * cell - 40) / 2;
  return { ans, pileCell, perRow, pileTop, pileRows, pileX0, groupTop, pitch, cell, gx0 };
}

export function shareScene(n: number, k: number): Scene {
  const { ans, pileCell, perRow, pileTop, pileRows, pileX0, groupTop, pitch, cell, gx0 } = shareLayout(n, k);
  const each = ans > 6 ? 0.55 : 0.8;
  const startOf = (r: number) => 1 + r * each;
  const end = startOf(ans);
  const captions = [
    `${n} מתחלקים שווה בשווה ל-${k} קבוצות.`,
    ...Array.from({ length: ans }, (_, r) => `סיבוב ${r + 1}: כל קבוצה מקבלת עוד אחת. ${r + 1 === ans ? "לא נשאר כלום." : `נשארו ${n - (r + 1) * k}.`}`),
    thenMath(`בכל קבוצה ${ans}. בודקים:`, `${k} × ${ans} = ${n}`),
  ];
  return {
    beats: end + 1,
    h: groupTop + k * pitch + 6,
    captions,
    captionAt: captionByMarks(captions, [0, ...Array.from({ length: ans }, (_, r) => startOf(r)), end]),
    draw: (p) => {
      // How many cubes each group has right now (fractional while a round is under way).
      const rounds = clamp01((p - 1) / (end - 1)) * ans;
      const whole = Math.floor(rounds);
      const part = rounds - whole;
      // Cubes taken from the pile: whole rounds, plus this round's cubes one group at a time.
      const dealt = Math.min(k, Math.floor(part * k * 1.2));
      const taken = Math.min(n, whole * k + dealt);
      return (
        <>
          {Array.from({ length: pileRows }, (_, r) => {
            const from = r * perRow + 1, to = Math.min(n, (r + 1) * perRow);
            const count = to - from + 1;
            // Taken cubes leave from the end of the pile: they become outlines.
            const goneFrom = n - taken + 1;
            const removed: [number, number] | undefined = goneFrom <= to ? [Math.max(1, goneFrom - from + 1), count] : undefined;
            return (
              <CubeRow key={r} sc={rowScale(pileX0, pileCell, perRow)} y={pileTop + r * 19} tone="pink" count={count}
                shown={Math.ceil(clamp01(p / 0.7) * count)} removed={removed} groupTens={false} />
            );
          })}
          {Array.from({ length: k }, (_, g) => {
            const y = groupTop + g * pitch;
            const has = Math.min(ans, whole + (dealt > g ? 1 : 0));
            return (
              <g key={g} opacity={ease(p / 0.6)}>
                <rect className="na-plate" x={gx0 - 6} y={y - 2} width={ans * cell + 12} height={pitch - 1} rx={6} />
                {has > 0 && <CubeRow sc={rowScale(gx0, cell, ans)} y={y + 1.5} tone={toneOf(g)} count={has} groupTens={false} />}
                {p >= end && <text className="na-total last" x={gx0 + ans * cell + 24} y={y + 14.5}>{ans}</text>}
              </g>
            );
          })}
          {p >= end && <text className="na-q small" x={180} y={groupTop - 7}>{`${k} × ${ans} = ${n}`}</text>}
        </>
      );
    },
  };
}

import { CubeStack } from "./CubeStack";
import { NumberCard } from "./PlaceMarks";
import { clamp01, ease } from "./geometry";
import { captionByMarks, type Scene } from "./sceneKit";

/**
 * "כמה עשרות יש במספר 35?" for numbers up to 50: the number built as rods of ten (the
 * grade-2 place-value mat, src/data/placeMat.ts) and loose units, the rods counted one by
 * one, then the written number with its tens digit circled.
 */
const H = 176, FLOOR = 166, CELL = 8, ROD_W = 11, PITCH = 16;

export function tensMatScene(n: number): Scene {
  const t = Math.floor(n / 10), u = n % 10;
  const tensText = t === 1 ? "עשרת אחת" : `${t} עשרות`;
  // Rods, a gap, then the loose units: the whole group centred.
  const width = t * PITCH + (u > 0 ? 18 + ROD_W : 0);
  const x0 = 180 - width / 2;
  const rodX = (i: number) => x0 + i * PITCH;
  const unitsX = x0 + t * PITCH + 18;
  const countAt = 1, each = Math.min(0.5, 2 / t), cardAt = countAt + t * each + 0.4;
  const captions = [
    `${n} קוביות. כל 10 מתחברות למוט אחד.`,
    `סופרים את המוטות: ${Array.from({ length: t }, (_, i) => i + 1).join(", ")}.${u === 0 ? " לא נשארו יחידות בודדות." : ` ועוד ${u === 1 ? "יחידה אחת" : `${u} יחידות`} בצד.`}`,
    `ב-${n} הספרה השמאלית היא ${t}: ${tensText}.`,
  ];
  return {
    beats: cardAt + 1,
    h: H,
    captions,
    captionAt: captionByMarks(captions, [0, countAt, cardAt]),
    draw: (p) => (
      <>
        {Array.from({ length: t }, (_, i) => {
          const on = ease((p - i * 0.12) / 0.4);
          const counted = p >= countAt + i * each;
          return (
            <g key={i} opacity={on} transform={`translate(0 ${(1 - on) * -10})`}>
              <CubeStack x={rodX(i)} bottom={FLOOR} cell={CELL} width={ROD_W} tone="pink" count={10} />
              {counted && <text className="na-total" x={rodX(i) + ROD_W / 2} y={FLOOR - 10 * CELL - 6}>{i + 1}</text>}
            </g>
          );
        })}
        {u > 0 && <CubeStack x={unitsX} bottom={FLOOR} cell={CELL} width={ROD_W} tone="purple" count={u} groupTens={false} shown={u * clamp01((p - t * 0.12) / 0.6)} />}
        <line className="na-floor" x1={30} y1={FLOOR + 2} x2={330} y2={FLOOR + 2} />
        {p >= cardAt && <NumberCard n={n} mark="tens" on={ease((p - cardAt) / 0.5)} />}
      </>
    ),
  };
}

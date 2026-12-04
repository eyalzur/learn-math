import { LEFT, LINE_Y, W, BREAK_X, type Scale } from "./geometry";

/**
 * The number line: left to right and ascending, as on an Israeli first-grade board
 * (the page is right-to-left, the line is not). `strong` numbers are written large.
 */
export function NumberAxis({ sc, strong = [] }: { sc: Scale; strong?: number[] }) {
  const { hi, x, broken } = sc;
  const ticks = Array.from({ length: hi + 1 }, (_, i) => i).filter((v) => !broken || v === 0 || v >= 10);
  const zx = (LEFT + BREAK_X) / 2;
  return (
    <g>
      <path className="na-axis" d={`M ${LEFT - 8} ${LINE_Y} H ${W - 6}`} />
      {broken && <path className="na-break" d={`M ${zx - 7} ${LINE_Y - 7} l 5 14 M ${zx + 1} ${LINE_Y - 7} l 5 14`} />}
      <path className="na-arrow" d={`M ${W - 10} ${LINE_Y - 4} L ${W - 2} ${LINE_Y} L ${W - 10} ${LINE_Y + 4} Z`} />
      {ticks.map((v) => {
        const big = strong.includes(v);
        // On the full 0..20 line only every 5th number is written, and never one right next to
        // a strong number (it would sit on top of it).
        const label = hi === 10 || broken || big || (v % 5 === 0 && !strong.some((n) => Math.abs(n - v) <= 1));
        return (
          <g key={v}>
            <path className={v % 10 === 0 ? "na-tick ten" : "na-tick"} d={`M ${x(v)} ${LINE_Y - 5} V ${LINE_Y + 5}`} />
            {label && (
              <text className={big ? "na-num big" : "na-num"} x={x(v)} y={LINE_Y + (big ? 25 : 19)}>
                {v}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

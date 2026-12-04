import { LINE_Y, W, type Scale } from "./geometry";

/**
 * A number line for any stretch of numbers up to 100 (the grade-1 line only knows 0..20):
 * from `lo` to `hi`, left to right, with a tick at every whole ten and at every number in
 * `marks`, and only those written. The same Hop / Flag / Ring marks draw on it.
 */
export function lineScale(lo: number, hi: number, pad = 22): Scale {
  const u = (W - pad * 2) / Math.max(1, hi - lo);
  return { hi, broken: false, x: (v) => pad + (v - lo) * u };
}

export function SpanAxis({ sc, lo, hi, marks, strong = [] }: { sc: Scale; lo: number; hi: number; marks: number[]; strong?: number[] }) {
  const tens: number[] = [];
  for (let t = Math.ceil(lo / 10) * 10; t <= hi; t += 10) tens.push(t);
  const shown = [...new Set([...tens, ...marks])].filter((v) => v >= lo && v <= hi).sort((a, b) => a - b);
  // A ten too close to a marked number is ticked but not written, so labels never touch.
  const close = (v: number) => marks.some((m) => m !== v && Math.abs(sc.x(m) - sc.x(v)) < 16);
  return (
    <g>
      <path className="na-axis" d={`M ${sc.x(lo) - 10} ${LINE_Y} H ${W - 6}`} />
      <path className="na-arrow" d={`M ${W - 10} ${LINE_Y - 4} L ${W - 2} ${LINE_Y} L ${W - 10} ${LINE_Y + 4} Z`} />
      {shown.map((v) => {
        const big = strong.includes(v);
        const label = marks.includes(v) || !close(v);
        return (
          <g key={v}>
            <path className={v % 10 === 0 ? "na-tick ten" : "na-tick"} d={`M ${sc.x(v)} ${LINE_Y - 5} V ${LINE_Y + 5}`} />
            {label && <text className={big ? "na-num big" : "na-num"} x={sc.x(v)} y={LINE_Y + (big ? 25 : 19)}>{v}</text>}
          </g>
        );
      })}
    </g>
  );
}

import type { Scale } from "./geometry";

/** A curly brace under part of a cube row, with what that part is. */
export function Brace({ sc, from, to, y, label, on }: { sc: Scale; from: number; to: number; y: number; label: string; on: number }) {
  const x0 = sc.x(from) + 2, x1 = sc.x(to) - 2, m = (x0 + x1) / 2;
  const d = `M ${x0} ${y} Q ${x0} ${y + 5} ${x0 + 5} ${y + 5} H ${m - 5} Q ${m} ${y + 5} ${m} ${y + 10} Q ${m} ${y + 5} ${m + 5} ${y + 5} H ${x1 - 5} Q ${x1} ${y + 5} ${x1} ${y}`;
  return (
    <g opacity={on}>
      <path className="na-brace" d={d} />
      <text className="na-bracelabel" x={Math.max(m, 44)} y={y + 24}>{label}</text>
    </g>
  );
}

/**
 * The number as it is written, digit by digit, above the line. The tens digit takes the ten's
 * colour and the units digit the units' colour; the digit the question asks about is circled.
 */
export function NumberCard({ n, mark, on }: { n: number; mark: "tens" | "units" | "both"; on: number }) {
  const t = Math.floor(n / 10), u = n % 10;
  const cx = 180, y = 48;
  return (
    <g opacity={on} transform={`translate(0 ${(1 - on) * -8})`}>
      <text className="na-card-digit tens" x={cx - 22} y={y}>{t}</text>
      <text className="na-card-digit units" x={cx + 22} y={y}>{u}</text>
      {(mark === "tens" || mark === "both") && <circle className="na-digit-ring" cx={cx - 22} cy={y - 11} r={17} />}
      {(mark === "units" || mark === "both") && <circle className="na-digit-ring" cx={cx + 22} cy={y - 11} r={17} />}
      <text className="na-card-tag" x={cx - 22} y={y - 36}>עשרות</text>
      <text className="na-card-tag" x={cx + 22} y={y - 36}>יחידות</text>
    </g>
  );
}

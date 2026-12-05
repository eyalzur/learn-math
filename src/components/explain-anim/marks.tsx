import { LINE_Y, ease, type Scale } from "./geometry";

/** The hopping ball, with its shadow on the line. */
export function Ball({ cx, cy, size = 1 }: { cx: number; cy: number; size?: number }) {
  if (size <= 0) return null;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${size})`}>
      <ellipse className="na-shadow" cx={0} cy={LINE_Y - cy - 1} rx={7} ry={2} />
      <circle className="na-ball" r={9} />
      <circle className="na-eye" cx={-3} cy={-2} r={1.6} />
      <circle className="na-eye" cx={3} cy={-2} r={1.6} />
      <path className="na-smile" d="M -3 2.5 Q 0 5 3 2.5" />
    </g>
  );
}

const HOP_H = 30;
/** Where the ball is, `t` (0..1) of the way through a hop. */
export function ballOnHop(sc: Scale, from: number, to: number, t: number) {
  return { cx: sc.x(from) + (sc.x(to) - sc.x(from)) * t, cy: LINE_Y - 10 - 4 * HOP_H * t * (1 - t) };
}

/** A hop arc from one number to the next, drawn as far as `t` (0..1). Dashed = a check, not a move. */
export function Hop({ sc, from, to, t, label, dashed = false }: { sc: Scale; from: number; to: number; t: number; label: string; dashed?: boolean }) {
  if (t <= 0) return null;
  const x0 = sc.x(from), x1 = sc.x(to), top = LINE_Y - 44;
  return (
    <g>
      <path
        className={dashed ? "na-hop dashed" : "na-hop"}
        d={`M ${x0} ${LINE_Y - 8} Q ${(x0 + x1) / 2} ${top} ${x1} ${LINE_Y - 8}`}
        pathLength={1}
        strokeDasharray={dashed ? undefined : 1}
        strokeDashoffset={dashed ? undefined : 1 - t}
        opacity={dashed ? t : 1}
      />
      {t > 0.5 && (
        <text className="na-hoplabel" x={(x0 + x1) / 2} y={top + 6}>
          {label}
        </text>
      )}
    </g>
  );
}

/** A numbered flag on the line, above it (or below, where hops use the space above). `on` 0..1 drops it in. */
export function Flag({ sc, v, tone, on, below = false }: { sc: Scale; v: number; tone: "pink" | "purple"; on: number; below?: boolean }) {
  if (on <= 0) return null;
  const cx = sc.x(v), d = below ? 1 : -1;
  const flagY = below ? LINE_Y + 32 : LINE_Y - 50;
  return (
    <g opacity={Math.min(1, on * 2)} transform={`translate(0 ${(1 - Math.min(1, on)) * 12 * d})`}>
      <path className={`na-pin ${tone}`} d={`M ${cx} ${LINE_Y + 4 * d} V ${LINE_Y + 30 * d}`} />
      <rect className={`na-flag ${tone}`} x={cx - 13} y={flagY} width={26} height={20} rx={6} />
      <text className="na-flagtext" x={cx} y={flagY + 15}>{v < 0 ? `−${-v}` : v}</text>
    </g>
  );
}

/** The ring around the answer on the line. */
export function Ring({ sc, v }: { sc: Scale; v: number }) {
  return <circle className="na-land" cx={sc.x(v)} cy={LINE_Y} r={10} />;
}

/** One hop of a chain: from → to, with the label written over its arc. */
export interface HopSpec {
  from: number;
  to: number;
  label: string;
}

/**
 * How far along a chain of hops we are. The chain starts at progress `p0` and each hop
 * takes `each` (in beats). Returns each hop's own progress, where the ball is, and the
 * number the ball has reached so far (whole steps only: a cube appears per step passed).
 */
export function chainState(sc: Scale, start: number, hops: HopSpec[], p0: number, each: number, p: number) {
  if (hops.length === 0) return { ts: [] as number[], ball: ballOnHop(sc, start, start, 0), reached: start };
  const ts = hops.map((_, i) => ease((p - p0 - i * each) / (each * 0.85)));
  let i = ts.findIndex((t) => t < 1);
  if (i === -1) i = hops.length - 1;
  const h = hops[i];
  const t = ts[i];
  const reached = h.from + Math.trunc((h.to - h.from) * t);
  return { ts, ball: ballOnHop(sc, h.from, h.to, t), reached };
}

/** Draws every hop of a chain as far as it has got. */
export function HopChain({ sc, hops, ts }: { sc: Scale; hops: HopSpec[]; ts: number[] }) {
  return (
    <>
      {hops.map((h, i) => (
        <Hop key={i} sc={sc} from={h.from} to={h.to} t={ts[i]} label={h.label} />
      ))}
    </>
  );
}

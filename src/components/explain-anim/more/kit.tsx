import type { ReactNode } from "react";
import { LINE_Y, W, clamp01, ease, type Scale } from "../geometry";
import { captionByMarks, ltr } from "../sceneKit";

/**
 * Shared drawing pieces for the scenes of docs/features/all-grades-topics. Same space as
 * every scene: one SVG, W = 360 wide. Hebrew inside an SVG gets `className="na-he"`
 * (direction rtl, letter-spacing 0 — kb/traps: WebKit reverses Hebrew in SVG text otherwise).
 */

export const PINK = "#ff6fae", PINK_L = "#ffd3e6", PURPLE = "#8b6fe8", PURPLE_L = "#ddd3fb", YELLOW = "#ffc93c", YELLOW_L = "#fff1c4", ORANGE = "#e08a00", INK = "var(--text-h)";
export const TONES = [PINK, PURPLE, YELLOW, "#4cc3a5", "#5aa9ff", ORANGE];
export const TONES_L = [PINK_L, PURPLE_L, YELLOW_L, "#cdeee5", "#d4e8ff", "#ffe0b3"];

/** Progress of a stage that starts at beat `b` and lasts `len` beats, eased, 0..1. */
export const at = (p: number, b: number, len = 0.7) => ease((p - b) / len);
/** Linear progress, 0..1. */
export const lin = (p: number, b: number, len = 1) => clamp01((p - b) / len);

/** A number written for a caption: thousands with a comma, decimals as they are, minus as −. */
export function fmt(n: number): string {
  const neg = n < 0;
  const [i, d] = String(Math.abs(Math.round(n * 1e6) / 1e6)).split(".");
  const int = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : i;
  return `${neg ? "−" : ""}${int}${d ? `.${d}` : ""}`;
}

/** Math inside a caption, kept left to right. */
export const m = (s: string) => ltr(s);

/** Hebrew text in the SVG. */
export function He({ x, y, children, size = 13, fill, anchor = "middle", weight = 600, opacity }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; opacity?: number }) {
  return (
    <text className="na-he" x={x} y={y} fontSize={size} fill={fill ?? INK} textAnchor={anchor} fontWeight={weight} opacity={opacity}>
      {children}
    </text>
  );
}

/** Numbers / math in the SVG (left to right). */
export function Num({ x, y, children, size = 14, fill, anchor = "middle", weight = 700, opacity }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; opacity?: number }) {
  return (
    <text className="na-mnum" x={x} y={y} fontSize={size} fill={fill ?? INK} textAnchor={anchor} fontWeight={weight} opacity={opacity}>
      {children}
    </text>
  );
}

/** A plain linear scale from lo..hi onto x0..x1. */
export function linScale(lo: number, hi: number, x0 = 24, x1 = W - 24): Scale {
  const u = (x1 - x0) / Math.max(1e-9, hi - lo);
  return { hi, broken: false, x: (v) => x0 + (v - lo) * u };
}

/** A number line with a tick every `tick`, labelled every `every` ticks (and at `marks`). */
export function Axis({ sc, lo, hi, tick, marks = [], strong = [], y = LINE_Y }: { sc: Scale; lo: number; hi: number; tick: number; marks?: number[]; strong?: number[]; y?: number }) {
  const n = Math.round((hi - lo) / tick);
  const every = n <= 12 ? 1 : n <= 24 ? 2 : 5;
  const ticks = Array.from({ length: n + 1 }, (_, i) => Math.round((lo + i * tick) * 1e6) / 1e6);
  const close = (v: number) => marks.some((mk) => mk !== v && Math.abs(sc.x(mk) - sc.x(v)) < 18);
  return (
    <g>
      <path className="na-axis" d={`M ${sc.x(lo) - 12} ${y} H ${sc.x(hi) + 12}`} />
      <path className="na-arrow" d={`M ${sc.x(hi) + 10} ${y - 4} L ${sc.x(hi) + 18} ${y} L ${sc.x(hi) + 10} ${y + 4} Z`} />
      {ticks.map((v, i) => {
        const big = strong.includes(v);
        const label = marks.includes(v) || (i % every === 0 && !close(v));
        return (
          <g key={v}>
            <path className={v === 0 ? "na-tick ten" : "na-tick"} d={`M ${sc.x(v)} ${y - 5} V ${y + 5}`} />
            {label && <text className={big ? "na-num big" : "na-num"} x={sc.x(v)} y={y + (big ? 25 : 19)}>{fmt(v)}</text>}
          </g>
        );
      })}
    </g>
  );
}

/** A bar cut into `den` equal parts, the first `shade` of them coloured. `cut` (0..1) draws the cuts in. */
export function FracBar({ x, y, w, h = 26, den, shade, color = PINK, cut = 1, from = 0, label }: { x: number; y: number; w: number; h?: number; den: number; shade: number; color?: string; cut?: number; from?: number; label?: string }) {
  const u = w / den;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="#fff" stroke="var(--text-h)" strokeWidth={1.6} />
      {Array.from({ length: den }, (_, i) =>
        i >= from && i < from + shade ? <rect key={i} x={x + i * u + 1} y={y + 1} width={u - 2} height={h - 2} rx={2} fill={color} opacity={0.9} /> : null,
      )}
      {Array.from({ length: den - 1 }, (_, i) => (
        <path key={i} d={`M ${x + (i + 1) * u} ${y + h / 2 - (h / 2) * cut} V ${y + h / 2 + (h / 2) * cut}`} stroke="var(--text-h)" strokeWidth={1.2} opacity={cut > 0 ? 1 : 0} />
      ))}
      {label && <Num x={x - 8} y={y + h / 2 + 5} anchor="end" size={13}>{label}</Num>}
    </g>
  );
}

/** A fraction written as a stack: numerator over denominator. */
export function FracText({ x, y, n, d, size = 15, fill }: { x: number; y: number; n: number | string; d: number | string; size?: number; fill?: string }) {
  return (
    <g>
      <Num x={x} y={y - 3} size={size} fill={fill}>{n}</Num>
      <path d={`M ${x - size * 0.6} ${y + 1} H ${x + size * 0.6}`} stroke={fill ?? "var(--text-h)"} strokeWidth={1.5} />
      <Num x={x} y={y + size + 2} size={size} fill={fill}>{d}</Num>
    </g>
  );
}

/** The big result at the end of a scene. */
export function Result({ x = W / 2, y, text, on }: { x?: number; y: number; text: string; on: number }) {
  if (on <= 0) return null;
  return (
    <g opacity={on}>
      <text className="na-q" x={x} y={y} direction="ltr">{text}</text>
    </g>
  );
}

/** Caption list with stage marks → a Scene's captionAt. */
export function marksOf(lengths: number[]): number[] {
  const out: number[] = [];
  let t = 0;
  for (const l of lengths) {
    out.push(t);
    t += l;
  }
  return out;
}

/** captionByMarks, safe when a scene passes more marks than it has captions. */
export const capMarks = (captions: string[], marks: number[]) => captionByMarks(captions, marks.slice(0, captions.length));

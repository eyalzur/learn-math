import { LINE_Y } from "../geometry";
import { Ball, Hop, ballOnHop, Flag, Ring } from "../marks";
import type { Scene } from "../sceneKit";
import { Axis, He, Num, INK, PINK, PURPLE, YELLOW, at, fmt, lin, linScale, m , capMarks } from "./kit";

/**
 * A number line for any stretch (negatives, hundreds, thousands): the ball starts at a
 * number and hops, each hop labelled; the last caption names what was asked — where it
 * landed, how many hops, or how far it went.
 */
export function nlineScene(a: { lo: number; hi: number; tick: number; start: number; hops: { to: number; label: string }[]; ask: "land" | "count" | "sum"; unit?: string; captions?: string[]; pins?: number[]; ring?: number }): Scene {
  const sc = linScale(a.lo, a.hi, 26, 334);
  const pts = [a.start, ...a.hops.map((h) => h.to)];
  const end = a.ring ?? pts[pts.length - 1];
  const each = a.hops.length > 6 ? 0.6 : 1;
  const hopStart = (i: number) => 1 + i * each;
  const last = hopStart(a.hops.length);
  const unit = a.unit ? ` ${a.unit}` : "";
  const finalCap =
    a.ask === "land" ? `הגענו ל-${m(fmt(end))}.` : a.ask === "count" ? `${a.hops.length} קפיצות.` : `מ-${m(fmt(a.start))} עד ${m(fmt(end))}: ${m(fmt(end - a.start))}${unit}.`;
  const captions = a.captions ?? [
    `מתחילים ב-${m(fmt(a.start))}.`,
    ...a.hops.map((h) => `${m(h.label)}: מגיעים ל-${m(fmt(h.to))}.`),
    finalCap,
  ];
  const marks = [...new Set(pts)];
  return {
    beats: last + 1,
    h: a.ask === "land" ? 130 : 146,
    captions,
    captionAt: capMarks(captions, [0, ...a.hops.map((_, i) => hopStart(i)), last]),
    draw: (p) => {
      const ts = a.hops.map((_, i) => at(p, hopStart(i), each * 0.85));
      let i = ts.findIndex((t) => t < 1);
      if (i === -1) i = a.hops.length;
      const from = i === 0 ? a.start : pts[i];
      const ball = i < a.hops.length ? ballOnHop(sc, i === 0 ? a.start : pts[i], pts[i + 1], ts[i]) : ballOnHop(sc, from, from, 0);
      return (
        <>
          <Axis sc={sc} lo={a.lo} hi={a.hi} tick={a.tick} marks={a.pins ? (a.lo <= 0 && a.hi >= 0 ? [0] : []) : marks.filter((_, k) => k === 0 || ts[k - 1] > 0.5)} strong={a.pins ? [0] : [a.start, ...(p >= last ? [end] : [])]} />
          {a.hops.map((h, k) => (
            <Hop key={k} sc={sc} from={pts[k]} to={h.to} t={ts[k]} label={h.label} />
          ))}
          {!a.pins && <Flag sc={sc} v={a.start} tone="purple" on={at(p, 0, 0.5)} below />}
          {a.pins?.map((v) => <Flag key={v} sc={sc} v={v} tone={p >= last && v === end ? "pink" : "purple"} on={1} below />)}
          {p >= last && <Ring sc={sc} v={end} />}
          <Ball cx={ball.cx} cy={ball.cy} />
          {p >= last && a.ask !== "land" && (
            <He x={180} y={LINE_Y + 66} size={15} fill={PINK}>
              {a.ask === "count" ? `${a.hops.length} קפיצות` : `${fmt(end - a.start)}${unit}`}
            </He>
          )}
        </>
      );
    },
  };
}

/** x < bound (or >, ≤, ≥): the ray coloured in, then the whole numbers on it, then the first one. */
export function rayScene(bound: number, rel: "<" | ">" | "≤" | "≥"): Scene {
  const lo = bound - 6, hi = bound + 6;
  const sc = linScale(lo, hi, 26, 334);
  const left = rel === "<" || rel === "≤";
  const closed = rel === "≤" || rel === "≥";
  const answer = rel === "<" ? bound - 1 : rel === ">" ? bound + 1 : bound;
  const words = { "<": "קטן מ", ">": "גדול מ", "≤": "קטן או שווה ל", "≥": "גדול או שווה ל" }[rel];
  const captions = [
    `${m(`x ${rel} ${fmt(bound)}`)}: כל מספר ש${words}-${m(fmt(bound))}.`,
    closed ? `העיגול מלא: ${m(fmt(bound))} עצמו בפנים.` : `העיגול ריק: ${m(fmt(bound))} עצמו לא בפנים.`,
    left ? "צובעים את כל מה שמשמאל — המספרים הקטנים." : "צובעים את כל מה שמימין — המספרים הגדולים.",
    `המספר השלם ${left ? "הגדול" : "הקטן"} ביותר שנמצא בצבע: ${m(fmt(answer))}.`,
  ];
  const ints = Array.from({ length: 13 }, (_, i) => lo + i).filter((v) => (rel === "<" ? v < bound : rel === "≤" ? v <= bound : rel === ">" ? v > bound : v >= bound));
  return {
    beats: 4,
    h: 120,
    captions,
    draw: (p) => {
      const t = at(p, 2, 0.8);
      const x0 = sc.x(bound), x1 = left ? sc.x(lo) - 10 : sc.x(hi) + 10;
      return (
        <>
          <Axis sc={sc} lo={lo} hi={hi} tick={1} strong={[bound]} marks={[bound]} />
          {t > 0 && <path d={`M ${x0} ${LINE_Y - 14} H ${x0 + (x1 - x0) * t}`} stroke={PINK} strokeWidth={6} strokeLinecap="round" opacity={0.75} />}
          {p >= 1 && <circle cx={x0} cy={LINE_Y - 14} r={6} fill={closed ? PINK : "#fff"} stroke={PINK} strokeWidth={2.5} />}
          {p >= 3 && ints.map((v) => <circle key={v} cx={sc.x(v)} cy={LINE_Y} r={3.5} fill={v === answer ? YELLOW : PURPLE} />)}
          {p >= 3 && <Ring sc={sc} v={answer} />}
          {p >= 3 && <Num x={180} y={LINE_Y + 46} size={16} fill={INK} opacity={lin(p, 3, 0.4)}>{`x = ${fmt(answer)}`}</Num>}
        </>
      );
    },
  };
}

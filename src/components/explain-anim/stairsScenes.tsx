import { W, clamp01, ease } from "./geometry";
import { captionByMarks, ltr, thenMath, type Scene } from "./sceneKit";

/**
 * A ball bouncing on stairs (owner, 2026-12-13: "מדרגות, נראה כדור קופץ במדרגות"; docs/features/stairs-pie-animations).
 * Each stair is one number. Adding climbs, taking away goes down, a sequence climbs (or goes down) its terms.
 * Pure function of p, like every scene: any frame can be drawn on its own.
 */

const SH = 176; // drawing height
const BASE = SH - 14; // where the stairs stand
const TOP_ROOM = 54; // room above the highest stair for the ball's arc

interface Stair { label: string; level: number; mark?: boolean; hiddenUntil?: number }
interface StairHop { from: number; to: number; label?: string }

/** Where stair i is, for `n` stairs that climb `levels` high. */
function layout(n: number, levels: number) {
  const sw = Math.min(44, (W - 28) / n);
  const left = (W - sw * n) / 2;
  const rise = Math.min(16, (BASE - TOP_ROOM - 24) / Math.max(1, levels - 1));
  return {
    sw,
    x: (i: number) => left + sw * i + sw / 2,
    top: (level: number) => BASE - 24 - rise * level,
  };
}

function StairBall({ cx, cy, squash, floor }: { cx: number; cy: number; squash: number; floor: number }) {
  // squash 0..1: flatter on landing, taller in the air.
  const sx = 1 + 0.22 * squash, sy = 1 - 0.25 * squash;
  const lift = Math.max(0, floor - cy - 9);
  return (
    <g>
      <ellipse className="na-shadow" cx={cx} cy={floor} rx={8 * Math.max(0.45, 1 - lift / 70)} ry={2.2} />
      <g transform={`translate(${cx} ${cy + 9 * (1 - sy)}) scale(${sx} ${sy})`}>
        <circle className="na-ball" r={9} />
        <circle className="na-eye" cx={-3} cy={-2} r={1.6} />
        <circle className="na-eye" cx={3} cy={-2} r={1.6} />
        <path className="na-smile" d="M -3 2.5 Q 0 5 3 2.5" />
      </g>
    </g>
  );
}

interface StairsConfig {
  stairs: Stair[];
  start: number;
  hops: StairHop[];
  intro: string;
  during: (i: number) => string;
  final: string;
}

/** Beats per hop: a quick bounce for one stair, a full beat for a long jump (to ten). */
const hopBeats = (h: StairHop) => (Math.abs(h.to - h.from) === 1 ? 0.5 : 1);

export function stairsScene(c: StairsConfig): Scene {
  const n = c.stairs.length;
  const levels = Math.max(...c.stairs.map((s) => s.level)) + 1;
  const L = layout(n, levels);
  const each = c.hops.length ? Math.max(...c.hops.map(hopBeats)) : 1;
  const hopsEnd = 1 + c.hops.length * each;
  const end = c.hops.length ? c.hops[c.hops.length - 1].to : c.start;
  const captions = [c.intro, ...c.hops.map((_, i) => c.during(i)), c.final];
  const marks = [0, ...c.hops.map((_, i) => 1 + i * each), hopsEnd];
  const floorAt = (i: number) => L.top(c.stairs[i].level);
  return {
    beats: hopsEnd + 1,
    h: SH,
    captions,
    captionAt: captionByMarks(captions, marks),
    draw: (p) => {
      // Which hop is running, and how far into it.
      const k = p < 1 ? -1 : Math.min(c.hops.length - 1, Math.floor((p - 1) / each));
      const t = k < 0 ? 0 : clamp01((p - 1 - k * each) / each);
      let cx: number, cy: number, squash = 0, floor: number;
      if (k < 0 || !c.hops.length) {
        floor = floorAt(c.start); cx = L.x(c.start);
        // It drops in from above and lands with a squash.
        const d = clamp01(p / 0.7);
        // From the top of the drawing at most, so a ball starting on a high stair is never out of view.
        cy = Math.max(12, floor - 9 - (1 - d * d) * 60);
        squash = d >= 1 ? Math.max(0, 1 - (p - 0.7) / 0.18) : 0;
      } else {
        const h = c.hops[k];
        // The ball takes off in the first 85% of the hop; the rest is the landing squash.
        const air = clamp01(t / 0.85);
        const f0 = floorAt(h.from), f1 = floorAt(h.to);
        const span = Math.abs(h.to - h.from);
        const peak = 20 + 7 * Math.min(span, 6) + Math.max(0, f0 - f1) * 0.5;
        cx = L.x(h.from) + (L.x(h.to) - L.x(h.from)) * air;
        const base = f0 + (f1 - f0) * air;
        cy = Math.max(12, base - 9 - 4 * peak * air * (1 - air));
        floor = air < 0.5 ? f0 : f1;
        // Over the edge of a stair the shadow falls on the stair below it.
        squash = air >= 1 ? 1 - (t - 0.85) / 0.15 : air < 0.12 ? 0.6 * (1 - air / 0.12) : 0;
      }
      const reached = k < 0 ? c.start : t >= 0.85 ? c.hops[k].to : c.hops[k].from;
      const done = p >= hopsEnd;
      // Stairs the ball has stood on, from the start up to where it is now.
      const lo = Math.min(c.start, reached), hi = Math.max(c.start, reached);
      return (
        <>
          {c.stairs.map((s, i) => {
            const y = L.top(s.level);
            const on = i >= lo && i <= hi && p >= 0.5;
            const hidden = s.hiddenUntil !== undefined && p < s.hiddenUntil;
            return (
              <g key={i}>
                <rect className={`st-stair${on ? " on" : ""}${s.mark ? " mark" : ""}${done && i === end ? " end" : ""}`}
                  x={L.x(i) - L.sw / 2 + 1} y={y} width={L.sw - 2} height={BASE - y} rx={4} />
                <text className={`st-num${hidden ? " q" : ""}`} x={L.x(i)} y={y + 18}>{hidden ? "?" : s.label}</text>
              </g>
            );
          })}
          <line className="st-floor" x1={8} x2={W - 8} y1={BASE} y2={BASE} />
          {c.hops.map((h, i) => {
            if (!h.label) return null;
            const show = k > i || (k === i && t > 0.2);
            if (!show) return null;
            const fade = k === i ? ease((t - 0.2) / 0.4) : 1;
            const y = Math.min(floorAt(h.from), floorAt(h.to)) - 9 - (20 + 7 * Math.min(Math.abs(h.to - h.from), 6)) - 8;
            return <text key={i} className="st-hop" x={(L.x(h.from) + L.x(h.to)) / 2} y={Math.max(14, y)} opacity={fade}>{h.label}</text>;
          })}
          {done && <circle className="st-glow" cx={L.x(end)} cy={floorAt(end) - 9} r={17} />}
          <StairBall cx={cx} cy={cy} squash={squash} floor={floor} />
        </>
      );
    },
  };
}

/** Stairs for every number from lo to hi, climbing one level per number. */
const numberStairs = (lo: number, hi: number, mark?: number): Stair[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => ({ label: String(lo + i), level: i, mark: lo + i === mark }));

/**
 * a + b on stairs. Crossing ten from below (8 + 5): one jump up to the ten stair, then the rest — as the hint
 * says. Otherwise count on from the bigger number, one stair at a time.
 */
export function stairsAddScene(a: number, b: number): Scene {
  const sum = a + b;
  if (a < 10 && sum > 10) {
    const toTen = 10 - a;
    return stairsScene({
      stairs: numberStairs(a, sum, 10), start: 0,
      hops: [{ from: 0, to: toTen, label: `+${toTen}` }, { from: toTen, to: b, label: `+${b - toTen}` }],
      intro: `מתחילים במדרגה ${a}.`,
      during: (i) => (i === 0 ? `משלימים לעשר: ל-${a} חסרים ${toTen}. קופצים ${toTen} מדרגות עד 10.` : `נשארו עוד ${b - toTen} מתוך ה-${b}: מ-10 קופצים עוד ${b - toTen}.`),
      final: ltr(`${a} + ${b} = ${sum}`),
    });
  }
  const big = Math.max(a, b), small = Math.min(a, b);
  return stairsScene({
    stairs: numberStairs(big, sum), start: 0,
    hops: Array.from({ length: small }, (_, i) => ({ from: i, to: i + 1 })),
    intro: small === 0 ? `מתחילים במדרגה ${big}. להוסיף 0 זה לא לזוז.` : b > a ? `מתחילים מהמספר הגדול, ${big}, כדי לספור פחות.` : `מתחילים במדרגה ${big}.`,
    during: (i) => `עולים ${small} מדרגות: ${Array.from({ length: i + 1 }, (_, k) => big + k + 1).join(", ")}`,
    final: ltr(`${a} + ${b} = ${sum}`),
  });
}

/** a − b on stairs: going down. Crossing ten from above (15 − 8): down to ten first, then the rest. */
export function stairsSubScene(a: number, b: number): Scene {
  const diff = a - b;
  const top = a - diff; // the start stair's index (stairs go from diff up to a)
  if (a > 10 && diff < 10) {
    const toTen = a - 10;
    return stairsScene({
      stairs: numberStairs(diff, a, 10), start: top,
      hops: [{ from: top, to: 10 - diff, label: `−${toTen}` }, { from: 10 - diff, to: 0, label: `−${b - toTen}` }],
      intro: `מתחילים במדרגה ${a}.`,
      during: (i) => (i === 0 ? `קודם יורדים לעשר: מ-${a} יורדים ${toTen} מדרגות.` : `מתוך ${b} ירדנו כבר ${toTen}. יורדים עוד ${b - toTen}.`),
      final: ltr(`${a} − ${b} = ${diff}`),
    });
  }
  return stairsScene({
    stairs: numberStairs(diff, a), start: top,
    hops: Array.from({ length: b }, (_, i) => ({ from: top - i, to: top - i - 1 })),
    intro: b === 0 ? `מתחילים במדרגה ${a}. להוריד 0 זה לא לזוז.` : `מתחילים במדרגה ${a}.`,
    during: (i) => `יורדים ${b} מדרגות: ${Array.from({ length: i + 1 }, (_, k) => a - k - 1).join(", ")}`,
    final: ltr(`${a} − ${b} = ${diff}`),
  });
}

/** A sequence with one missing term: the ball climbs (or goes down) its terms, and the missing stair shows when it lands. */
export function stairsSequenceScene(terms: number[], gap: number): Scene {
  const step = terms[1] - terms[0];
  const s = Math.abs(step), sign = step > 0 ? "+" : "−";
  const up = step > 0;
  const n = terms.length;
  const each = 0.5;
  // The ball lands on the missing stair at the end of hop gap-1.
  const landGap = 1 + (gap - 1) * each + each * 0.85;
  return stairsScene({
    stairs: terms.map((v, i) => ({ label: String(v), level: up ? i : n - 1 - i, hiddenUntil: i === gap ? landGap : undefined })),
    start: 0,
    hops: terms.slice(1).map((_, i) => ({ from: i, to: i + 1, label: `${sign}${s}` })),
    intro: `כל מדרגה היא מספר בסדרה. במדרגה אחת חסר מספר.`,
    during: (i) => (i + 1 === gap ? thenMath(`קופצים ${s} מ-${terms[gap - 1]}:`, `${terms[gap - 1]} ${sign} ${s} = ${terms[gap]}`) : `בכל קפיצה הסדרה ${up ? "עולה" : "יורדת"} ב-${s}.`),
    final: thenMath(`המספר החסר:`, String(terms[gap])),
  });
}

import { clamp01, ease } from "./geometry";
import { captionByMarks, thenMath, type Scene } from "./sceneKit";

/**
 * "שעון וזמן": one clock whose hands really move. A whole hour: the long hand on 12, then
 * the short hand on the hour. A half hour: start at the whole hour and let the long hand go
 * half way round (half an hour) while the short hand goes only half way to the next number.
 * Elapsed time: start at the first clock's time and turn the long hand half a round at a
 * time; every half round is 30 minutes, written as a chip under the clock.
 */

export interface Time {
  hour: number;
  minute: number;
}

const HOUR_WORDS = ["", "אחת", "שתיים", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע", "עשר", "אחת עשרה", "שתים עשרה"];
const timeWords = (t: Time) => `${HOUR_WORDS[t.hour] ?? t.hour}${t.minute === 30 ? " וחצי" : ""}`;
/** Minutes past 12:00 on the dial, for moving the hands continuously. */
const dialMinutes = (t: Time) => (t.hour % 12) * 60 + t.minute;

const R = 64, CX = 180, CY = 80;
const polar = (deg: number, r: number) => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)] as const;

/** A sector of the dial between two minute-hand angles: the time that went by. */
function wedge(fromDeg: number, toDeg: number, r: number) {
  const [x0, y0] = polar(fromDeg, r), [x1, y1] = polar(toDeg, r);
  const large = toDeg - fromDeg > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

/**
 * The dial at `minutes` past 12:00 (any real number: the hands move smoothly). `glow`
 * marks a hand; `ring` circles a number on the dial; `swept` shades what the long hand
 * just went over.
 */
export function ClockDial({ minutes, glow, ring = [], swept }: { minutes: number; glow?: "hour" | "minute"; ring?: number[]; swept?: { from: number; to: number; tone: "pink" | "purple" } }) {
  const minDeg = (minutes % 60) * 6, hourDeg = ((minutes / 60) % 12) * 30;
  const [mx, my] = polar(minDeg, R - 12), [hx, hy] = polar(hourDeg, R - 30);
  return (
    <g>
      <circle className="na-dial" cx={CX} cy={CY} r={R} />
      {swept && swept.to > swept.from && <path className={`na-swept ${swept.tone}`} d={wedge(swept.from, swept.to, R - 4)} />}
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const [x0, y0] = polar(i * 6, R - (big ? 7 : 4)), [x1, y1] = polar(i * 6, R - 1.5);
        return <line key={i} className={big ? "na-dial-tick big" : "na-dial-tick"} x1={x0} y1={y0} x2={x1} y2={y1} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const h = i + 1, [x, y] = polar(h * 30, R - 17);
        return (
          <g key={h}>
            {ring.includes(h) && <circle className="na-land" cx={x} cy={y} r={10} />}
            <text className="na-dial-num" x={x} y={y + 4.5}>{h}</text>
          </g>
        );
      })}
      <line className={`na-hand minute${glow === "minute" ? " glow" : ""}`} x1={CX} y1={CY} x2={mx} y2={my} />
      <line className={`na-hand hour${glow === "hour" ? " glow" : ""}`} x1={CX} y1={CY} x2={hx} y2={hy} />
      <circle className="na-hub" cx={CX} cy={CY} r={4} />
    </g>
  );
}

const next = (h: number) => (h % 12) + 1;

export function hourScene(h: number): Scene {
  const at = dialMinutes({ hour: h, minute: 0 });
  return {
    beats: 3,
    h: 156,
    captions: [
      `בשעון יש שני מחוגים: ארוך וקצר.`,
      `המחוג הארוך מצביע על 12: זו שעה עגולה.`,
      `המחוג הקצר מצביע על ${h}. השעה ${timeWords({ hour: h, minute: 0 })}.`,
    ],
    draw: (p) => (
      <ClockDial minutes={at} glow={p >= 2 ? "hour" : p >= 1 ? "minute" : undefined} ring={p >= 2 ? [h] : p >= 1 ? [12] : []} />
    ),
  };
}

export function halfHourScene(h: number): Scene {
  const at = dialMinutes({ hour: h, minute: 0 });
  const captions = [
    `בשעה ${timeWords({ hour: h, minute: 0 })} בדיוק, הארוך על 12 והקצר על ${h}.`,
    `המחוג הארוך עושה חצי סיבוב, עד 6: עוברת חצי שעה.`,
    `בזמן הזה המחוג הקצר זז רק חצי דרך, מ-${h} לכיוון ${next(h)}.`,
    `הקצר עבר את ${h} ועוד לא הגיע ל-${next(h)}: זו חצי שעה אחרי ${h}.`,
  ];
  return {
    beats: 4,
    h: 156,
    captions,
    captionAt: captionByMarks(captions, [0, 1, 2.2, 3]),
    draw: (p) => {
      const t = ease((p - 1) / 1.6);
      return (
        <ClockDial minutes={at + 30 * t} glow={p >= 2.2 ? "hour" : p >= 1 ? "minute" : undefined}
          swept={{ from: 0, to: 180 * t, tone: "purple" }} ring={p >= 3 ? [h, next(h)] : []} />
      );
    },
  };
}

export function elapsedScene(start: Time, end: Time): Scene {
  const from = dialMinutes(start);
  const total = (((dialMinutes(end) - from) % 720) + 720) % 720;
  const k = total / 30;
  const each = 1;
  const startOf = (i: number) => 1 + i * each;
  const endAt = startOf(k);
  const captions = [
    `מתחילים ב${timeWords(start)}, וצריכים להגיע ל${timeWords(end)}.`,
    ...Array.from({ length: k }, (_, i) =>
      i === 0 ? `המחוג הארוך עושה חצי סיבוב: עברו 30 דקות.` : thenMath(`עוד חצי סיבוב: עוד 30 דקות.`, `${i * 30} + 30 = ${(i + 1) * 30}`),
    ),
    thenMath(`הגענו ל${timeWords(end)}. עברו ${k === 1 ? "חצי שעה אחת" : `${k} חצאי שעה`}:`, `${k} × 30 = ${total}`),
  ];
  const chipW = 46, chips0 = 180 - (k * (chipW + 6) - 6) / 2;
  return {
    beats: endAt + 1,
    h: 184,
    captions,
    captionAt: captionByMarks(captions, [0, ...Array.from({ length: k }, (_, i) => startOf(i)), endAt]),
    draw: (p) => {
      const went = clamp01((p - 1) / (endAt - 1)) * k;
      const i = Math.min(k - 1, Math.floor(went));
      const inHalf = went - i;
      // Only the half round under way is shaded; the ones before are already chips.
      const halfFrom = (from + i * 30) % 60;
      return (
        <>
          <ClockDial minutes={from + went * 30} glow={p >= 1 && p < endAt ? "minute" : undefined}
            swept={p >= 1 && p < endAt ? { from: halfFrom * 6, to: halfFrom * 6 + 180 * inHalf, tone: i % 2 === 0 ? "pink" : "purple" } : undefined} />
          {Array.from({ length: k }, (_, c) => {
            const on = ease((p - startOf(c) - each * 0.75) / 0.25);
            if (on <= 0) return null;
            const x = chips0 + c * (chipW + 6);
            return (
              <g key={c} opacity={on}>
                <rect className={`na-chip ${c % 2 === 0 ? "pink" : "purple"}`} x={x} y={156} width={chipW} height={22} rx={11} />
                <text className="na-chiptext" x={x + chipW / 2} y={171.5}>30</text>
              </g>
            );
          })}
        </>
      );
    },
  };
}

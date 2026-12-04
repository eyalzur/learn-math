import { countUpHops } from "../../data/countUp";
import { LINE_Y, clamp01, ease } from "./geometry";
import { Hop } from "./marks";
import { lineScale, SpanAxis } from "./lineKit";
import { captionByMarks, ltr, thenMath, type Scene } from "./sceneKit";

/**
 * Measuring and money (grade 2): a ruler, a purse of coins, and counting up from one
 * number to another (change, "missing to a metre", "how much heavier").
 */

/** A ruler from 0 with an object lying from `from` to `to`; the centimetres between are counted one by one. */
export function rulerScene(from: number, to: number): Scene {
  const len = to - from;
  const end = Math.max(10, to + 1);
  const pad = 20, u = (360 - pad * 2) / end, x = (v: number) => pad + v * u;
  const rulerY = 70, objY = 38;
  const each = len > 6 ? 0.45 : 0.6;
  const countStart = 2, countEnd = countStart + len * each;
  const captions = [
    `הדבר מונח על הסרגל: מתחיל ב-${from} ונגמר ב-${to}.`,
    `הוא לא מתחיל ב-0, אז ${to} הוא לא האורך.`,
    ...Array.from({ length: len }, (_, i) => `סנטימטר ${i + 1}`),
    thenMath(`מ-${from} עד ${to} יש ${len} סנטימטרים.`, `${to} − ${from} = ${len}`),
  ];
  return {
    beats: countEnd + 1,
    h: 112,
    captions,
    captionAt: captionByMarks(captions, [0, 1, ...Array.from({ length: len }, (_, i) => countStart + i * each), countEnd]),
    draw: (p) => {
      const counted = Math.floor(clamp01((p - countStart) / (countEnd - countStart)) * len + 1e-9);
      const obj = ease(p / 0.6);
      return (
        <>
          <rect className="na-ruler" x={pad - 8} y={rulerY} width={end * u + 16} height={30} rx={4} />
          {Array.from({ length: end + 1 }, (_, v) => (
            <g key={v}>
              <path className="na-ruler-tick" d={`M ${x(v)} ${rulerY} V ${rulerY + 10}`} />
              <text className={`na-ruler-num${v === from || v === to ? " strong" : ""}`} x={x(v)} y={rulerY + 23}>{v}</text>
            </g>
          ))}
          <g opacity={obj} transform={`translate(0 ${(1 - obj) * -10})`}>
            <rect className="na-object" x={x(from)} y={objY} width={x(to) - x(from) - 10} height={18} rx={3} />
            <path className="na-object-tip" d={`M ${x(to) - 10} ${objY} L ${x(to)} ${objY + 9} L ${x(to) - 10} ${objY + 18} Z`} />
          </g>
          {p >= 1 && p < countStart && <path className="na-cross" d={`M ${x(0) - 6} ${rulerY - 16} l 12 12 M ${x(0) + 6} ${rulerY - 16} l -12 12`} />}
          {Array.from({ length: counted }, (_, i) => (
            <g key={i}>
              <rect className="na-cm" x={x(from + i) + 1} y={rulerY + 1} width={u - 2} height={9} rx={2} />
              <text className="na-cm-num" x={x(from + i + 0.5)} y={objY - 6}>{i + 1}</text>
            </g>
          ))}
        </>
      );
    },
  };
}

const COIN_R: Record<number, number> = { 10: 17, 5: 16, 2: 14, 1: 12 };

/** Coins counted biggest first, each with the running total under it. */
export function coinsScene(coins: number[]): Scene {
  const sorted = [...coins].sort((a, b) => b - a);
  const perRow = 8, pitch = 42, rows = Math.ceil(sorted.length / perRow);
  const each = sorted.length > 8 ? 0.45 : 0.65;
  const end = 1 + sorted.length * each;
  const totals = sorted.map((_, i) => sorted.slice(0, i + 1).reduce((s, c) => s + c, 0));
  const total = totals[totals.length - 1];
  const captions = [
    `מסדרים: קודם המטבעות הגדולים.`,
    ...sorted.map((c, i) => (i === 0 ? `${c}.` : thenMath(`ועוד ${c}:`, `${totals[i - 1]} + ${c} = ${totals[i]}`))),
    `בסך הכל ${ltr(String(total))} שקלים.`,
  ];
  const at = (i: number) => {
    const r = Math.floor(i / perRow), c = i % perRow, inRow = Math.min(perRow, sorted.length - r * perRow);
    return { cx: 180 + (c - (inRow - 1) / 2) * pitch, cy: 26 + r * 66 };
  };
  return {
    beats: end + 1,
    h: rows * 66 + 14,
    captions,
    captionAt: captionByMarks(captions, [0, ...sorted.map((_, i) => 1 + i * each), end]),
    draw: (p) => {
      const counted = Math.floor(clamp01((p - 1) / (end - 1)) * sorted.length + 1e-9);
      return (
        <>
          {sorted.map((c, i) => {
            const { cx, cy } = at(i);
            const on = counted > i;
            return (
              <g key={i} opacity={ease(p / 0.6)}>
                <circle className={`na-coin v${c}${on ? " on" : ""}`} cx={cx} cy={cy} r={COIN_R[c]} />
                <text className="na-coin-v" x={cx} y={cy + 5}>{c}</text>
                {on && <text className={`na-total${i === sorted.length - 1 && p >= end ? " last" : ""}`} x={cx} y={cy + 36}>{totals[i]}</text>}
              </g>
            );
          })}
        </>
      );
    },
  };
}

/** Counting up from `from` to `to`: to the next whole ten, whole tens, then the rest; the hops add up to the answer. */
export function countUpScene(from: number, to: number, unit: string): Scene {
  const hops = countUpHops(from, to);
  const lo = Math.floor(from / 10) * 10;
  const sc = lineScale(lo, to);
  const sizes = hops.map(([a, b]) => b - a);
  const captions = [
    `מתחילים ב-${from} וסופרים עד ${to}.`,
    ...hops.map(([a, b], i) =>
      b % 10 === 0 && a % 10 !== 0 && i === 0 ? `קודם עד העשרת: מ-${a} עד ${b} זה ${b - a}.` : b - a >= 10 && a % 10 === 0 ? `עשרות שלמות: מ-${a} עד ${b} זה ${b - a}.` : `ועוד ${b - a} עד ${b}.`,
    ),
    thenMath(`ביחד: ${to - from} ${unit}.`, sizes.length > 1 ? `${sizes.join(" + ")} = ${to - from}` : `${to} − ${from} = ${to - from}`),
  ];
  const end = 1 + hops.length;
  return {
    beats: end + 1,
    h: 128,
    captions,
    draw: (p) => (
      <>
        <SpanAxis sc={sc} lo={lo} hi={to} marks={[from, to, ...hops.map(([, b]) => b)]} strong={[from, to]} />
        {hops.map(([a, b], i) => (
          <Hop key={i} sc={sc} from={a} to={b} t={clamp01((p - 1 - i) / 0.7)} label={`+${b - a}`} />
        ))}
        {p >= end && (
          <>
            <text className="na-q small" x={180} y={LINE_Y + 44}>{sizes.length > 1 ? `${sizes.join(" + ")} = ${to - from}` : `${to - from}`}</text>
          </>
        )}
      </>
    ),
  };
}

import type { Scene } from "../sceneKit";
import { He, INK, Num, ORANGE, PINK, PINK_L, PURPLE, PURPLE_L, YELLOW, YELLOW_L, at, fmt, lin, m , capMarks } from "./kit";

/**
 * Place value (any size, decimals too), written column arithmetic, short division and
 * the digit sum. Columns always read left to right, the biggest place first.
 */

const NAME: Record<number, [string, string]> = {
  6: ["מיליונים", "מ׳"], 5: ["מאות אלפים", "מ״א"], 4: ["עשרות אלפים", "ע״א"], 3: ["אלפים", "א׳"],
  2: ["מאות", "מ׳"], 1: ["עשרות", "ע׳"], 0: ["יחידות", "י׳"], [-1]: ["עשיריות", "עש׳"], [-2]: ["מאיות", "מא׳"], [-3]: ["אלפיות", "אל׳"],
};
export const placeName = (exp: number) => NAME[exp]?.[0] ?? "";
const digitAt = (n: number, exp: number) => Math.floor(Math.round((Math.abs(n) / 10 ** exp) * 1e6) / 1e6) % 10;
const COL_FILL = [PINK_L, PURPLE_L, YELLOW_L];

function columns(exps: number[]) {
  const w = Math.min(64, 320 / exps.length);
  const x0 = 180 - (w * exps.length) / 2;
  return { w, xOf: (exp: number) => x0 + exps.indexOf(exp) * w + w / 2, x0 };
}

function Table({ exps, y, h, hl, digits, slide = 0 }: { exps: number[]; y: number; h: number; hl?: number; digits: { exp: number; d: number; on: number; color?: string }[]; slide?: number }) {
  const { w, xOf, x0 } = columns(exps);
  const short = exps.length > 5;
  return (
    <g>
      {exps.map((e, i) => (
        <g key={e}>
          <rect x={x0 + i * w + 1} y={y} width={w - 2} height={h} rx={6} fill={e === hl ? YELLOW_L : COL_FILL[((e % 3) + 3) % 3]} stroke={e === hl ? YELLOW : "none"} strokeWidth={2.5} />
          <He x={xOf(e)} y={y + 16} size={short ? 11 : 11}>{NAME[e]?.[short ? 1 : 0]}</He>
          {e === 0 && exps.includes(-1) && <circle cx={x0 + (i + 1) * w} cy={y + h - 14} r={3.2} fill={INK} />}
        </g>
      ))}
      {digits.map(({ exp, d, on, color }) =>
        on > 0 ? (
          <Num key={exp} x={xOf(exp) - slide * w} y={y + h - 10 - (1 - on) * 10} size={26} fill={color ?? INK} opacity={on}>
            {d}
          </Num>
        ) : null,
      )}
    </g>
  );
}

/** The digits of n, one per column, for the columns that hold something (zeros inside are kept). */
function digitsOf(n: number, exps: number[]) {
  const top = Math.max(0, Math.floor(Math.log10(Math.max(1, Math.abs(n)))));
  return exps.filter((e) => e <= top && (e >= 0 || Math.round(n * 10 ** -e) % 1 === 0)).map((e) => ({ exp: e, d: digitAt(n, e) }));
}

export function placeScene(n: number, exps: number[], ask: { type: "digit" | "value"; exp: number } | { type: "shift"; by: number } | { type: "build" }): Scene {
  const ds = digitsOf(n, exps).filter((x) => x.exp >= Math.min(...exps));
  // Keep trailing decimal zeros out: 2.5 has no hundredths digit.
  const dec = String(n).split(".")[1]?.length ?? 0;
  const shown = ds.filter((x) => x.exp >= -dec);
  const each = 0.35;
  const fill = (p: number) => shown.map((x, i) => ({ ...x, on: at(p, 1 + i * each, 0.4) }));
  const filled = 1 + shown.length * each + 0.3;
  if (ask.type === "shift") {
    const by = ask.by, res = Math.round(n * 10 ** by * 1e6) / 1e6;
    const allExps = exps;
    const resDigits = digitsOf(res, allExps).filter((x) => x.exp >= -(String(res).split(".")[1]?.length ?? 0));
    const times = by > 0 ? `× ${10 ** by}` : `÷ ${10 ** -by}`;
    const captions = [
      `${m(fmt(n))} בטבלת הערכים.`,
      `${m(times)}: כל ספרה זזה ${Math.abs(by) === 1 ? "מקום אחד" : `${Math.abs(by)} מקומות`} ${by > 0 ? "שמאלה — לערך גדול יותר" : "ימינה — לערך קטן יותר"}.`,
      by > 0 && Number.isInteger(n) ? `במקומות שהתפנו כותבים ${by === 1 ? "אפס" : "אפסים"}.` : "הספרות במקומן החדש.",
      `${m(`${fmt(n)} ${times} = ${fmt(res)}`)}`,
    ];
    const marks = [0, filled, filled + 1.2, filled + 2.2];
    return {
      beats: filled + 3.2,
      h: 120,
      captions,
      captionAt: capMarks(captions, marks),
      draw: (p) => {
        const s = at(p, filled + 1, 1);
        const done = p >= filled + 2.2;
        return (
          <>
            <Table exps={allExps} y={12} h={62} digits={done ? resDigits.map((x) => ({ ...x, on: 1, color: PINK })) : fill(p).map((x) => ({ ...x, exp: x.exp }))} slide={done ? 0 : -s * by} />
            {p >= filled && !done && <Num x={180} y={100} size={18} fill={PURPLE}>{times}</Num>}
            {done && <Num x={180} y={104} size={18} fill={INK}>{`${fmt(n)} ${times} = ${fmt(res)}`}</Num>}
          </>
        );
      },
    };
  }
  if (ask.type === "build") {
    const parts = shown.filter((x) => x.d !== 0).map((x) => fmt(x.d * 10 ** x.exp));
    const captions = [`בונים את המספר בטבלה, ספרה בכל עמודה.`, `כל ספרה שווה לפי המקום שלה: ${m(parts.join(" + "))}.`, `${m(`${parts.join(" + ")} = ${fmt(n)}`)}`];
    return {
      beats: filled + 2,
      h: 124,
      captions,
      captionAt: capMarks(captions, [0, filled, filled + 1]),
      draw: (p) => (
        <>
          <Table exps={exps} y={10} h={62} digits={fill(p)} />
          {p >= filled && <Num x={180} y={98} size={15} fill={PURPLE} opacity={lin(p, filled, 0.5)}>{parts.join(" + ")}</Num>}
          {p >= filled + 1 && <Num x={180} y={118} size={17}>{`= ${fmt(n)}`}</Num>}
        </>
      ),
    };
  }
  const d = digitAt(n, ask.exp), val = Math.round(d * 10 ** ask.exp * 1e6) / 1e6;
  const captions = [
    `כותבים את ${m(fmt(n))} בטבלה, ספרה בכל עמודה.`,
    `עמודת ה${placeName(ask.exp)}: הספרה ${m(String(d))}.`,
    ...(ask.type === "value" ? [`הערך שלה: ${m(String(d))} ${placeName(ask.exp)} = ${m(fmt(val))}.`] : []),
  ];
  return {
    beats: filled + captions.length - 1 + 0.4,
    h: ask.type === "value" ? 118 : 96,
    captions,
    captionAt: capMarks(captions, [0, filled, filled + 1]),
    draw: (p) => (
      <>
        <Table exps={exps} y={10} h={62} hl={p >= filled ? ask.exp : undefined} digits={fill(p).map((x) => ({ ...x, color: p >= filled && x.exp === ask.exp ? ORANGE : undefined }))} />
        {ask.type === "value" && p >= filled + 1 && <Num x={180} y={102} size={17} fill={PINK}>{`${d} × ${fmt(10 ** ask.exp)} = ${fmt(val)}`}</Num>}
      </>
    ),
  };
}

// ------------------------------------------------------------------ column arithmetic

export function colArithScene(op: "add" | "sub", a: number, b: number): Scene {
  const decOf = (v: number) => String(v).split(".")[1]?.length ?? 0;
  const dec = Math.max(decOf(a), decOf(b));
  const scale = 10 ** dec;
  const A = Math.round(a * scale), B = Math.round(b * scale);
  const R = op === "add" ? A + B : A - B;
  const len = Math.max(String(A).length, String(B).length, String(R).length, dec + 1);
  const dig = (v: number, i: number) => Math.floor(v / 10 ** i) % 10;
  const has = (v: number, i: number) => i < Math.max(String(v).length, dec + 1);
  // Column by column, right to left: carry (add) or borrow (sub).
  const cols: { top: number; bot: number; res: number; carryOut: number; eff?: number }[] = [];
  let carry = 0;
  for (let i = 0; i < len; i++) {
    const t = dig(A, i), u = dig(B, i);
    if (op === "add") {
      const s = t + u + carry;
      cols.push({ top: t, bot: u, res: s % 10, carryOut: s >= 10 ? 1 : 0 });
      carry = s >= 10 ? 1 : 0;
    } else {
      let e = t - carry;
      let out = 0;
      if (e < u) { e += 10; out = 1; }
      cols.push({ top: t, bot: u, res: e - u, carryOut: out, eff: e !== t ? e : undefined });
      carry = out;
    }
  }
  const cw = Math.min(34, 280 / (len + 1));
  const xOf = (i: number) => 180 + ((len - 1) / 2 - i) * cw + cw / 2;
  const y1 = 40, y2 = 74, y3 = 116;
  const used = (i: number) => (op === "add" ? i < String(R).length : i < String(R).length || i < String(A).length);
  const resLen = String(R).length;
  const opSign = op === "add" ? "+" : "−";
  const each = len > 4 ? 0.8 : 1;
  const colStart = (i: number) => 1 + i * each;
  const end = colStart(len);
  const name = (i: number) => (i - dec >= -3 && i - dec <= 6 ? placeName(i - dec) : "");
  const captions = [
    dec ? "כותבים אחד מתחת לשני — נקודה מתחת לנקודה." : "כותבים אחד מתחת לשני — יחידות מתחת ליחידות.",
    ...cols.map((c, i) => {
      const nm = name(i);
      if (op === "add") {
        const s = c.top + c.bot + (i > 0 ? cols[i - 1].carryOut : 0);
        const sum = `${c.top} + ${c.bot}${i > 0 && cols[i - 1].carryOut ? " + 1" : ""} = ${s}`;
        return `${nm}: ${m(sum)}${c.carryOut ? ` — כותבים ${m(String(c.res))}, ו-${m("1")} עובר הלאה.` : "."}`;
      }
      const top = c.eff ?? c.top;
      return `${nm}: ${c.carryOut ? `${m(`${c.top - (i > 0 ? cols[i - 1].carryOut : 0)} < ${c.bot}`)}, פורטים ${m("10")} מהעמודה הבאה. ` : ""}${m(`${top} − ${c.bot} = ${c.res}`)}.`;
    }),
    `${m(`${fmt(a)} ${opSign} ${fmt(b)} = ${fmt(R / scale)}`)}`,
  ];
  return {
    beats: end + 1,
    h: 132,
    captions,
    captionAt: capMarks(captions, [0, ...cols.map((_, i) => colStart(i)), end]),
    draw: (p) => (
      <>
        {Array.from({ length: len }, (_, i) => {
          const on = at(p, colStart(i), each * 0.7);
          const c = cols[i];
          const topShown = has(A, i) || i < String(A).length;
          const botShown = i < String(B).length || (dec && i < dec + 1);
          const active = p >= colStart(i) && p < colStart(i) + each;
          return (
            <g key={i}>
              {active && <rect x={xOf(i) - cw / 2 + 2} y={y1 - 24} width={cw - 4} height={y3 - y1 + 34} rx={6} fill={YELLOW_L} />}
              {topShown && <Num x={xOf(i)} y={y1} size={24} fill={PINK} opacity={c.eff !== undefined && on > 0.5 ? 0.4 : 1}>{c.top}</Num>}
              {c.eff !== undefined && on > 0.5 && <Num x={xOf(i) + 2} y={y1 - 20} size={13} fill={ORANGE}>{c.eff}</Num>}
              {botShown && <Num x={xOf(i)} y={y2} size={24} fill={PURPLE}>{c.bot}</Num>}
              {used(i) && i < resLen && on > 0 && <Num x={xOf(i)} y={y3 - (1 - on) * 8} size={24} opacity={on}>{c.res}</Num>}
              {op === "add" && c.carryOut === 1 && on > 0.5 && i + 1 < len && <Num x={xOf(i + 1)} y={y1 - 20} size={13} fill={ORANGE}>1</Num>}
            </g>
          );
        })}
        {dec > 0 && [y1, y2, y3].map((y) => <circle key={y} cx={(xOf(dec) + xOf(dec - 1)) / 2} cy={y - 2} r={2.6} fill={INK} />)}
        <Num x={xOf(len - 1) - cw} y={y2} size={22}>{opSign}</Num>
        <path className="na-rule" d={`M ${xOf(len - 1) - cw * 1.3} ${y2 + 12} H ${xOf(0) + cw / 2}`} />
      </>
    ),
  };
}

// ------------------------------------------------------------------ short division

export function longDivScene(n: number, d: number, ask: "q" | "r"): Scene {
  const ds = String(n).split("").map(Number);
  const steps: { cur: number; q: number; rem: number }[] = [];
  let rem = 0;
  for (const x of ds) {
    const cur = rem * 10 + x;
    const q = Math.floor(cur / d);
    rem = cur - q * d;
    steps.push({ cur, q, rem });
  }
  const q = Math.floor(n / d), r = n % d;
  const cw = 34;
  const x0 = 180 - (ds.length * cw) / 2 + 14;
  const xOf = (i: number) => x0 + i * cw + cw / 2;
  const yN = 92, yQ = 40;
  const each = ds.length > 4 ? 0.8 : 1;
  const st = (i: number) => 1 + i * each;
  const end = st(ds.length);
  const captions = [
    `${m(`${fmt(n)} ÷ ${d}`)}: מחלקים ספרה אחרי ספרה, משמאל.`,
    ...steps.map((s, i) =>
      s.q === 0 && i === 0
        ? `${m(String(s.cur))} קטן מ-${m(String(d))}: עוד אין. ממשיכים עם הספרה הבאה.`
        : `${m(`${s.cur} ÷ ${d}`)}: ${m(String(s.q))}${s.rem ? `, ונשאר ${m(String(s.rem))} — הוא עובר לספרה הבאה.` : ", בלי שארית."}`,
    ),
    ask === "q" ? `${m(`${fmt(n)} ÷ ${d} = ${fmt(q)}`)}${r ? ` (שארית ${m(String(r))})` : ""}` : `התוצאה ${m(fmt(q))}, והשארית ${m(String(r))}: ${m(`${d} × ${q} + ${r} = ${n}`)}`,
  ];
  const lead = steps.findIndex((s) => s.q > 0);
  return {
    beats: end + 1,
    h: 130,
    captions,
    captionAt: capMarks(captions, [0, ...steps.map((_, i) => st(i)), end]),
    draw: (p) => (
      <>
        <path className="na-rule" d={`M ${x0 - 6} ${yN - 30} H ${x0 + ds.length * cw + 6} M ${x0 - 6} ${yN - 30} V ${yN + 10}`} />
        <Num x={x0 - 22} y={yN} size={26} fill={PURPLE}>{d}</Num>
        {ds.map((x, i) => {
          const s = steps[i];
          const on = at(p, st(i), each * 0.7);
          const active = p >= st(i) && p < st(i) + each;
          const carryIn = i > 0 ? steps[i - 1].rem : 0;
          return (
            <g key={i}>
              {active && <rect x={xOf(i) - cw / 2 + 2} y={yQ - 26} width={cw - 4} height={yN - yQ + 36} rx={6} fill={YELLOW_L} />}
              <Num x={xOf(i)} y={yN} size={26} fill={PINK}>{x}</Num>
              {carryIn > 0 && on > 0 && <Num x={xOf(i) - 13} y={yN - 12} size={12} fill={ORANGE}>{carryIn}</Num>}
              {on > 0 && (i >= lead || lead === -1) && <Num x={xOf(i)} y={yQ - (1 - on) * 6} size={24} opacity={on}>{s.q}</Num>}
            </g>
          );
        })}
        {p >= end && r > 0 && <He x={180} y={124} size={14} fill={ORANGE}>{`שארית ${r}`}</He>}
      </>
    ),
  };
}

// ------------------------------------------------------------------ digit sum

export function digitSumScene(n: number, by: 3 | 9, ask: "sum" | "rem"): Scene {
  const ds = String(n).split("").map(Number);
  const sum = ds.reduce((a, b) => a + b, 0);
  const remS = sum % by;
  const captions = [
    `כדי לבדוק התחלקות ב-${m(String(by))}, מחברים את הספרות של ${m(fmt(n))}.`,
    `${m(`${ds.join(" + ")} = ${sum}`)}`,
    remS === 0 ? `${m(String(sum))} מתחלק ב-${m(String(by))} — אז גם ${m(fmt(n))}.` : `${m(String(sum))} לא מתחלק ב-${m(String(by))}: נשאר ${m(String(remS))}.`,
    ask === "sum" ? `סכום הספרות: ${m(String(sum))}.` : `השארית של ${m(fmt(n))} בחלוקה ב-${m(String(by))}: ${m(String(n % by))}, כמו של ${m(String(sum))}.`,
  ];
  const cw = 38, x0 = 180 - ((ds.length - 1) * cw) / 2;
  return {
    beats: 4,
    h: 128,
    captions,
    draw: (p) => {
      const t = at(p, 1, 0.8);
      return (
        <>
          {ds.map((d, i) => {
            const x = x0 + i * cw;
            return (
              <g key={i}>
                <circle cx={x} cy={36} r={15} fill={i % 2 ? PURPLE_L : PINK_L} />
                <Num x={x} y={44} size={22} fill={i % 2 ? PURPLE : PINK}>{d}</Num>
                {i < ds.length - 1 && t > 0 && <Num x={x + cw / 2} y={44} size={16} opacity={t}>+</Num>}
              </g>
            );
          })}
          {t > 0 && <Num x={180} y={84} size={22} opacity={t}>{`= ${sum}`}</Num>}
          {p >= 2 && (
            <Num x={180} y={118} size={16} fill={remS === 0 ? "#2f9e72" : ORANGE} opacity={lin(p, 2, 0.4)}>
              {remS === 0 ? `${sum} = ${by} × ${sum / by} ✓` : `${sum} = ${by} × ${Math.floor(sum / by)} + ${remS}`}
            </Num>
          )}
        </>
      );
    },
  };
}

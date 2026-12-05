import type { Scene } from "../sceneKit";
import { FracBar, FracText, INK, Num, ORANGE, PINK, PURPLE, PURPLE_L, TONES, YELLOW, at, fmt, lin, m } from "./kit";

/**
 * Fractions on bars. A fraction is written a/b inside captions (kept left to right).
 * Every scene ends on the numerator the question asks for.
 */

const f = (n: number, d: number) => m(`${n}/${d}`);

export function fracOfScene(n: number, [num, den]: readonly [number, number]): Scene {
  const per = n / den;
  const res = per * num;
  const cell = Math.min(18, 300 / n);
  const groupW = per * cell + 6;
  const x0 = 180 - (den * groupW) / 2;
  const captions = [
    `${f(num, den)} מתוך ${m(String(n))}: מחלקים את ה-${m(String(n))} ל-${m(String(den))} קבוצות שוות.`,
    `בכל קבוצה ${m(`${n} ÷ ${den} = ${per}`)}.`,
    num === 1 ? `לוקחים קבוצה אחת: ${m(String(res))}.` : `לוקחים ${m(String(num))} קבוצות: ${m(`${num} × ${per} = ${res}`)}.`,
  ];
  return {
    beats: 3,
    h: 100,
    captions,
    draw: (p) => {
      const t = at(p, 0.2, 0.8);
      return (
        <>
          {Array.from({ length: n }, (_, i) => {
            const g = Math.floor(i / per), k = i % per;
            const lineX = 180 - (n * cell) / 2 + i * cell;
            const grpX = x0 + g * groupW + 3 + k * cell;
            const x = lineX + (grpX - lineX) * t;
            const taken = p >= 2 && g < num;
            return <circle key={i} cx={x + cell / 2} cy={44} r={cell * 0.38} fill={taken ? PINK : p >= 1 ? PURPLE_L : PURPLE} />;
          })}
          {p >= 1 && Array.from({ length: den }, (_, g) => (
            <rect key={g} x={x0 + g * groupW} y={30} width={groupW - 2} height={28} rx={8} fill="none" stroke={g < num && p >= 2 ? PINK : "#d8c8d2"} strokeWidth={g < num && p >= 2 ? 2.4 : 1.4} />
          ))}
          {p >= 1 && <Num x={180} y={86} size={15} fill={p >= 2 ? ORANGE : INK}>{p >= 2 ? `${num} × ${per} = ${res}` : `${n} ÷ ${den} = ${per}`}</Num>}
        </>
      );
    },
  };
}

export function fracEquivScene([num, den]: readonly [number, number], toDen: number): Scene {
  const res = (num * toDen) / den;
  const up = toDen > den;
  const k = up ? toDen / den : den / toDen;
  const captions = up
    ? [`${f(num, den)}: ${m(String(num))} חלקים מתוך ${m(String(den))}.`, `חותכים כל חלק ל-${m(String(k))}: עכשיו יש ${m(String(toDen))} חלקים.`, `הצבוע לא השתנה: ${m(`${num} × ${k} = ${res}`)} חלקים. ${m(`${num}/${den} = ${res}/${toDen}`)}`]
    : [`${f(num, den)}: ${m(String(num))} חלקים מתוך ${m(String(den))}.`, `מאחדים כל ${m(String(k))} חלקים לחלק אחד גדול: ${m(String(toDen))} חלקים.`, `הצבוע לא השתנה: ${m(`${num} ÷ ${k} = ${res}`)}. ${m(`${num}/${den} = ${res}/${toDen}`)}`];
  return {
    beats: 3,
    h: 110,
    captions,
    draw: (p) => (
      <>
        <FracBar x={60} y={20} w={240} den={den} shade={num} />
        <FracText x={330} y={30} n={num} d={den} />
        {p >= 1 && <FracBar x={60} y={64} w={240} den={toDen} shade={p >= 2 ? res : 0} color={PURPLE} cut={lin(p, 1, 0.6)} />}
        {p >= 2 && <FracText x={330} y={74} n={res} d={toDen} fill={ORANGE} />}
      </>
    ),
  };
}

export function fracCompareScene(a: readonly [number, number], b: readonly [number, number], den: number): Scene {
  const A = (a[0] * den) / a[1], B = (b[0] * den) / b[1];
  const captions = [
    `${f(a[0], a[1])} ו-${f(b[0], b[1])}: חלקים בגודל שונה — קשה להשוות.`,
    `חותכים את שניהם ל-${m(String(den))} חלקים: ${m(`${a[0]}/${a[1]} = ${A}/${den}`)}, ${m(`${b[0]}/${b[1]} = ${B}/${den}`)}.`,
    `${m(String(Math.max(A, B)))} חלקים יותר מ-${m(String(Math.min(A, B)))}: ${A > B ? f(a[0], a[1]) : f(b[0], b[1])} גדול יותר.`,
  ];
  return {
    beats: 3,
    h: 104,
    captions,
    draw: (p) => (
      <>
        <FracBar x={60} y={18} w={240} den={p >= 1 ? den : a[1]} shade={p >= 1 ? A : a[0]} color={PINK} />
        <FracBar x={60} y={60} w={240} den={p >= 1 ? den : b[1]} shade={p >= 1 ? B : b[0]} color={PURPLE} />
        <FracText x={330} y={28} n={p >= 1 ? A : a[0]} d={p >= 1 ? den : a[1]} fill={p >= 2 && A > B ? ORANGE : undefined} />
        <FracText x={330} y={70} n={p >= 1 ? B : b[0]} d={p >= 1 ? den : b[1]} fill={p >= 2 && B > A ? ORANGE : undefined} />
      </>
    ),
  };
}

export function fracAddScene(a: readonly [number, number], b: readonly [number, number], op: "+" | "-", den: number): Scene {
  const A = (a[0] * den) / a[1], B = (b[0] * den) / b[1];
  const res = op === "+" ? A + B : A - B;
  const same = a[1] === den && b[1] === den;
  const sign = op === "+" ? "+" : "−";
  const captions = [
    `${m(`${a[0]}/${a[1]} ${sign} ${b[0]}/${b[1]}`)}`,
    same ? `אותו מכנה: החלקים באותו גודל, אפשר ${op === "+" ? "לחבר" : "להחסיר"} מונים.` : `מכנה משותף: חותכים את שניהם ל-${m(String(den))} חלקים. ${m(`${a[0]}/${a[1]} = ${A}/${den}`)}, ${m(`${b[0]}/${b[1]} = ${B}/${den}`)}.`,
    op === "+" ? `שמים את החלקים יחד: ${m(`${A} + ${B} = ${res}`)}.` : `מורידים ${m(String(B))} חלקים: ${m(`${A} − ${B} = ${res}`)}.`,
    `${m(`${a[0]}/${a[1]} ${sign} ${b[0]}/${b[1]} = ${res}/${den}`)}`,
  ];
  return {
    beats: 4,
    h: 150,
    captions,
    draw: (p) => {
      const c = p >= 1 ? den : 0;
      return (
        <>
          <FracBar x={60} y={14} w={240} den={c || a[1]} shade={c ? A : a[0]} color={PINK} />
          <FracBar x={60} y={52} w={240} den={c || b[1]} shade={c ? B : b[0]} color={PURPLE} />
          <Num x={40} y={58 + 13} size={18}>{sign}</Num>
          <FracText x={330} y={24} n={c ? A : a[0]} d={c || a[1]} />
          <FracText x={330} y={62} n={c ? B : b[0]} d={c || b[1]} />
          {p >= 2 && (
            <g opacity={lin(p, 2, 0.5)}>
              <path d="M 60 92 H 300" stroke={INK} strokeWidth={1.5} />
              <rect x={60} y={100} width={240} height={26} rx={4} fill="#fff" stroke={INK} strokeWidth={1.6} />
              {Array.from({ length: res }, (_, i) => (
                <rect key={i} x={60 + (i * 240) / den + 1} y={101} width={240 / den - 2} height={24} rx={2} fill={op === "+" && i >= A ? PURPLE : PINK} opacity={0.9} />
              ))}
              {op === "-" && Array.from({ length: B }, (_, i) => (
                <rect key={`x${i}`} x={60 + ((res + i) * 240) / den + 1} y={101} width={240 / den - 2} height={24} rx={2} fill="none" stroke={PURPLE} strokeDasharray="3 2" />
              ))}
              {Array.from({ length: den - 1 }, (_, i) => <path key={`c${i}`} d={`M ${60 + ((i + 1) * 240) / den} 100 v 26`} stroke={INK} strokeWidth={1.1} />)}
              <FracText x={330} y={110} n={res} d={den} fill={ORANGE} />
            </g>
          )}
        </>
      );
    },
  };
}

export function fracMixedScene(whole: number, [num, den]: readonly [number, number], ask: "num" | "whole"): Scene {
  const total = whole * den + num;
  const bars = whole + (num > 0 ? 1 : 0);
  const bw = Math.min(70, (300 - (bars - 1) * 8) / bars);
  const x0 = 180 - (bars * bw + (bars - 1) * 8) / 2;
  const captions =
    ask === "num"
      ? [`${m(`${whole} ${num}/${den}`)}: ${m(String(whole))} שלמים ועוד ${f(num, den)}.`, `כל שלם הוא ${m(String(den))} חלקים: ${m(`${whole} × ${den} = ${whole * den}`)}.`, `ועוד ${m(String(num))}: ${m(`${whole * den} + ${num} = ${total}`)}. כלומר ${f(total, den)}.`]
      : [`${f(total, den)}: ${m(String(total))} חלקים, ${m(String(den))} בכל שלם.`, `ממלאים שלמים: ${m(`${total} ÷ ${den} = ${whole}`)}${num ? `, ונשארים ${m(String(num))}` : ""}.`, `${m(String(whole))} שלמים${num ? ` ו-${f(num, den)}` : ""}.`];
  return {
    beats: 3,
    h: 104,
    captions,
    draw: (p) => (
      <>
        {Array.from({ length: bars }, (_, i) => (
          <g key={i}>
            <FracBar x={x0 + i * (bw + 8)} y={26} w={bw} h={36} den={den} shade={i < whole ? den : num} color={i < whole ? TONES[i % 2] : YELLOW} cut={p >= 1 || ask === "whole" ? 1 : 0} />
            {i < whole && p >= 1 && <Num x={x0 + i * (bw + 8) + bw / 2} y={82} size={13} fill={ORANGE}>{(i + 1) * den}</Num>}
          </g>
        ))}
        {p >= 2 && <Num x={180} y={100} size={16} fill={ORANGE}>{ask === "num" ? `${whole * den} + ${num} = ${total}` : `${total} ÷ ${den} = ${whole}${num ? ` (+${num})` : ""}`}</Num>}
      </>
    ),
  };
}

export function fracMulScene(a: readonly [number, number], b: readonly [number, number]): Scene {
  const whole = a[1] === 1;
  if (whole) {
    // n × b: n copies of b laid end to end.
    const n = a[0], res = n * b[0];
    const bw = Math.min(64, (300 - (n - 1) * 6) / n);
    const x0 = 180 - (n * bw + (n - 1) * 6) / 2;
    const captions = [`${m(`${n} × ${b[0]}/${b[1]}`)}: ${m(String(n))} פעמים ${f(b[0], b[1])}.`, `סופרים את כל החלקים הצבועים: ${m(`${n} × ${b[0]} = ${res}`)}.`, `${m(`${n} × ${b[0]}/${b[1]} = ${res}/${b[1]}`)}`];
    return {
      beats: 3,
      h: 96,
      captions,
      draw: (p) => (
        <>
          {Array.from({ length: n }, (_, i) => (
            <FracBar key={i} x={x0 + i * (bw + 6)} y={24} w={bw} h={30} den={b[1]} shade={at(p, 0.2 + i * 0.2, 0.3) > 0 ? b[0] : 0} color={TONES[i % 2]} />
          ))}
          {p >= 1 && <Num x={180} y={80} size={16} fill={ORANGE}>{`${n} × ${b[0]} = ${res}`}</Num>}
        </>
      ),
    };
  }
  const D = a[1] * b[1], res = a[0] * b[0];
  const S = 110, x0 = 120, y0 = 14;
  const captions = [
    `${m(`${a[0]}/${a[1]} × ${b[0]}/${b[1]}`)}: ${f(a[0], a[1])} מתוך ${f(b[0], b[1])}.`,
    `צובעים ${f(b[0], b[1])} מהריבוע — פסים לאורך.`,
    `מתוך זה לוקחים ${f(a[0], a[1])} — פסים לרוחב. החפיפה: ${m(`${a[0]} × ${b[0]} = ${res}`)} משבצות.`,
    `כל הריבוע: ${m(`${a[1]} × ${b[1]} = ${D}`)} משבצות. התשובה ${f(res, D)}.`,
  ];
  return {
    beats: 4,
    h: S + 30,
    captions,
    draw: (p) => (
      <>
        <rect x={x0} y={y0} width={S} height={S} fill="#fff" stroke={INK} strokeWidth={2} />
        {p >= 1 && <rect x={x0} y={y0} width={(S * b[0]) / b[1]} height={S} fill={PURPLE_L} opacity={lin(p, 1, 0.5)} />}
        {p >= 2 && <rect x={x0} y={y0} width={(S * b[0]) / b[1]} height={(S * a[0]) / a[1]} fill={PINK} opacity={0.75 * lin(p, 2, 0.5)} />}
        {p >= 2 && Array.from({ length: a[1] - 1 }, (_, i) => <path key={`h${i}`} d={`M ${x0} ${y0 + ((i + 1) * S) / a[1]} h ${S}`} stroke={INK} strokeWidth={1} />)}
        {p >= 1 && Array.from({ length: b[1] - 1 }, (_, i) => <path key={`v${i}`} d={`M ${x0 + ((i + 1) * S) / b[1]} ${y0} v ${S}`} stroke={INK} strokeWidth={1} />)}
        {p >= 3 && <FracText x={290} y={y0 + S / 2 - 6} n={res} d={D} fill={ORANGE} size={18} />}
      </>
    ),
  };
}

export function fracDivScene(n: number, [num, den]: readonly [number, number]): Scene {
  const pieces = n * den;
  const res = pieces / num;
  const bw = Math.min(80, (300 - (n - 1) * 6) / n);
  const x0 = 180 - (n * bw + (n - 1) * 6) / 2;
  const u = bw / den;
  const captions = [
    `${m(`${n} ÷ ${num}/${den}`)}: כמה פעמים ${f(num, den)} נכנס ב-${m(String(n))}?`,
    `חותכים כל שלם ל-${m(String(den))}: ${m(`${n} × ${den} = ${pieces}`)} חלקים.`,
    num === 1 ? `כל חלק הוא ${f(1, den)} — יש ${m(String(res))}.` : `אוספים כל ${m(String(num))} חלקים יחד: ${m(`${pieces} ÷ ${num} = ${res}`)}.`,
  ];
  return {
    beats: 3,
    h: 100,
    captions,
    draw: (p) => {
      const t = at(p, 2, 1);
      const groupsOn = Math.ceil(t * res);
      return (
        <>
          {Array.from({ length: n }, (_, i) => (
            <FracBar key={i} x={x0 + i * (bw + 6)} y={24} w={bw} h={34} den={den} shade={0} cut={lin(p, 1, 0.6)} />
          ))}
          {Array.from({ length: groupsOn }, (_, g) => {
            // Group g covers pieces g*num .. g*num+num-1, which may cross from one whole into the next.
            return Array.from({ length: num }, (_, k) => {
              const idx = g * num + k, w = Math.floor(idx / den), j = idx % den;
              return <rect key={`${g}-${k}`} x={x0 + w * (bw + 6) + j * u + 1} y={25} width={u - 2} height={32} rx={2} fill={TONES[g % 2]} opacity={0.85} />;
            });
          })}
          {p >= 2 && <Num x={180} y={84} size={16} fill={ORANGE}>{`${fmt(res)}`}</Num>}
        </>
      );
    },
  };
}


import type { Scene } from "../sceneKit";
import { He, INK, Num, ORANGE, PINK, PINK_L, PURPLE, PURPLE_L, TONES, YELLOW, YELLOW_L, at, fmt, lin, m , capMarks } from "./kit";

/** Coordinates, a balance for equations, lines of working, powers and unit conversion. */

export function planeScene(points: { x: number; y: number; name: string }[], ask: { type: "x" | "y"; i: number } | { type: "dist"; i: number; j: number } | { type: "meet"; coord: "x" | "y" }, lines?: [number, number][]): Scene {
  const all = [...points.flatMap((p) => [p.x, p.y]), 0];
  let meet: { x: number; y: number } | null = null;
  if (ask.type === "meet" && lines) {
    const [[m1, b1], [m2, b2]] = lines;
    const x = (b2 - b1) / (m1 - m2);
    meet = { x, y: m1 * x + b1 };
    all.push(meet.x, meet.y);
  }
  const R = Math.max(5, Math.ceil(Math.max(...all.map(Math.abs)) + 1));
  const S = 196, cx = 180, cy = 112, u = S / (2 * R);
  const X = (v: number) => cx + v * u, Y = (v: number) => cy - v * u;
  const fmtPt = (p: { x: number; y: number }) => `(${fmt(p.x)}, ${fmt(p.y)})`;
  let captions: string[];
  if (ask.type === "meet") {
    const eq = (l: [number, number]) => `y = ${l[0] === 1 ? "" : l[0] === -1 ? "−" : fmt(l[0])}x${l[1] ? (l[1] > 0 ? ` + ${fmt(l[1])}` : ` − ${fmt(-l[1])}`) : ""}`;
    captions = [`כל משוואה היא ישר: ${m(eq(lines![0]))} ו-${m(eq(lines![1]))}.`, `הפתרון של שתיהן יחד: הנקודה שבה הישרים נפגשים.`, `נפגשים ב-${m(fmtPt(meet!))}, כלומר ${m(`${ask.coord} = ${fmt(meet![ask.coord])}`)}.`];
  } else if (ask.type === "dist") {
    const a = points[ask.i], b = points[ask.j];
    const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    captions = [`${a.name} ${m(fmtPt(a))} ו-${b.name} ${m(fmtPt(b))}.`, a.x === b.x ? `אותו ${m("x")} — הן על קו אנכי. סופרים משבצות למעלה ולמטה.` : `אותו ${m("y")} — הן על קו אופקי. סופרים משבצות.`, `המרחק: ${m(String(d))}.`];
  } else {
    const p = points[ask.i];
    captions = [`הנקודה ${p.name}.`, ask.type === "x" ? `יורדים ממנה ישר אל הציר האופקי (ציר ${m("x")}).` : `זזים ממנה ישר אל הציר האנכי (ציר ${m("y")}).`, `${m(`${ask.type} = ${fmt(p[ask.type])}`)}. הנקודה: ${m(fmtPt(p))}.`];
  }
  return {
    beats: 3,
    h: 228,
    captions,
    draw: (p) => (
      <>
        {Array.from({ length: 2 * R + 1 }, (_, k) => k - R).map((v) => (
          <g key={v}>
            <path d={`M ${X(v)} ${Y(-R)} V ${Y(R)} M ${X(-R)} ${Y(v)} H ${X(R)}`} stroke="#eee3ea" strokeWidth={0.8} />
            {v !== 0 && (R <= 5 || v % 2 === 0) && <Num x={X(v)} y={cy + 12} size={10} weight={500}>{fmt(v)}</Num>}
            {v !== 0 && (R <= 5 || v % 2 === 0) && <Num x={cx - 4} y={Y(v) + 4} size={10} anchor="end" weight={500}>{fmt(v)}</Num>}
          </g>
        ))}
        <path d={`M ${X(-R)} ${cy} H ${X(R)} M ${cx} ${Y(-R)} V ${Y(R)}`} stroke={INK} strokeWidth={1.6} />
        <Num x={X(R) + 8} y={cy + 4} size={11}>x</Num>
        <Num x={cx} y={Y(R) - 4} size={11}>y</Num>
        {ask.type === "meet" && lines!.map(([mm, b], k) => {
          // Clip the line to the grid: the x range where −R ≤ y ≤ R.
          const xs = mm === 0 ? [-R, R] : [(-R - b) / mm, (R - b) / mm].sort((u, v) => u - v);
          const xa = Math.max(-R, xs[0]), xb = Math.min(R, xs[1]);
          const t = at(p, 0.2 + k * 0.4, 0.6);
          const xe = xa + (xb - xa) * t;
          return <path key={k} d={`M ${X(xa)} ${Y(mm * xa + b)} L ${X(xe)} ${Y(mm * xe + b)}`} stroke={TONES[k]} strokeWidth={2.4} />;
        })}
        {ask.type === "meet" && p >= 1 && <circle cx={X(meet!.x)} cy={Y(meet!.y)} r={6} fill={YELLOW} stroke={ORANGE} strokeWidth={2} />}
        {ask.type === "meet" && p >= 2 && <path d={`M ${X(meet!.x)} ${Y(meet!.y)} ${ask.coord === "x" ? `V ${cy}` : `H ${cx}`}`} stroke={ORANGE} strokeWidth={1.6} strokeDasharray="4 3" />}
        {ask.type !== "meet" && points.map((q, k) => (
          <g key={k}>
            <circle cx={X(q.x)} cy={Y(q.y)} r={5} fill={TONES[k % 2]} />
            <He x={X(q.x) + 9} y={Y(q.y) - 6} size={12} anchor="start">{q.name}</He>
          </g>
        ))}
        {(ask.type === "x" || ask.type === "y") && p >= 1 && (() => {
          const q = points[ask.i];
          const t = lin(p, 1, 0.7);
          return ask.type === "x"
            ? <path d={`M ${X(q.x)} ${Y(q.y)} V ${Y(q.y) + (cy - Y(q.y)) * t}`} stroke={ORANGE} strokeWidth={2} strokeDasharray="4 3" />
            : <path d={`M ${X(q.x)} ${Y(q.y)} H ${X(q.x) + (cx - X(q.x)) * t}`} stroke={ORANGE} strokeWidth={2} strokeDasharray="4 3" />;
        })()}
        {ask.type === "dist" && p >= 1 && (() => {
          const a = points[ask.i], b = points[ask.j];
          return <path d={`M ${X(a.x)} ${Y(a.y)} L ${X(a.x + (b.x - a.x) * lin(p, 1, 0.8))} ${Y(a.y + (b.y - a.y) * lin(p, 1, 0.8))}`} stroke={ORANGE} strokeWidth={3} />;
        })()}
      </>
    ),
  };
}

// ------------------------------------------------------------------ balance

export function balanceScene(a: number, b: number, c: number): Scene {
  const x = (c - b) / a;
  const lhs = `${a === 1 ? "" : a}x${b ? ` + ${b}` : ""}`;
  const captions = [
    `${m(`${lhs} = ${c}`)}: מאזניים בשיווי משקל.`,
    ...(b ? [`מורידים ${m(String(b))} משני הצדדים — עדיין בשיווי משקל: ${m(`${a === 1 ? "" : a}x = ${c - b}`)}.`] : []),
    ...(a > 1 ? [`${m(String(a))} קופסאות שוקלות ${m(String(c - b))}: מחלקים ל-${m(String(a))}. ${m(`${c - b} ÷ ${a} = ${x}`)}.`] : []),
    `${m(`x = ${fmt(x)}`)}`,
  ];
  const sB = b ? 1 : 0, sA = a > 1 ? 1 : 0;
  return {
    beats: captions.length,
    h: 130,
    captions,
    draw: (p) => {
      const gone = sB ? at(p, 1, 0.7) : 0;
      const split = sA ? at(p, 1 + sB, 0.7) : 0;
      const L = 100, Rr = 260, beamY = 70;
      const bx = (k: number, n: number) => L - ((n - 1) * 26) / 2 + k * 26 - (b && gone < 1 ? 20 : 0);
      return (
        <>
          <path d={`M 180 ${beamY} L 165 118 H 195 Z`} fill={PURPLE_L} stroke={INK} strokeWidth={1.4} />
          <path d={`M ${L - 60} ${beamY} H ${Rr + 60}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d={`M ${L - 60} ${beamY} v 6 h 120 v -6 M ${Rr - 60} ${beamY} v 6 h 120 v -6`} stroke={INK} strokeWidth={1.4} fill="none" />
          {Array.from({ length: a }, (_, k) => (
            <g key={k}>
              <rect x={bx(k, a) - 11} y={beamY - 24} width={22} height={22} rx={4} fill={PURPLE} />
              <Num x={bx(k, a)} y={beamY - 8} size={13} fill="#fff">x</Num>
            </g>
          ))}
          {b > 0 && gone < 1 && (
            <g opacity={1 - gone} transform={`translate(0 ${-gone * 20})`}>
              <rect x={L + (a * 26) / 2 - 4} y={beamY - 26} width={34} height={24} rx={8} fill={PINK} />
              <Num x={L + (a * 26) / 2 + 13} y={beamY - 9} size={13} fill="#fff">{b}</Num>
            </g>
          )}
          {split === 0 ? (
            <g>
              <rect x={Rr - 24} y={beamY - 26} width={48} height={24} rx={8} fill={PINK} />
              <Num x={Rr} y={beamY - 9} size={13} fill="#fff">{gone > 0 ? fmt(c - b * gone > c - b ? Math.round(c - b * gone) : c - b) : c}</Num>
              {b > 0 && gone > 0 && gone < 1 && <Num x={Rr + 40} y={beamY - 30} size={12} fill={ORANGE} opacity={1 - gone}>{`−${b}`}</Num>}
            </g>
          ) : (
            Array.from({ length: a }, (_, k) => (
              <g key={k} opacity={split}>
                <rect x={Rr - ((a - 1) * 30) / 2 + k * 30 - 13} y={beamY - 26} width={26} height={24} rx={7} fill={PINK} />
                <Num x={Rr - ((a - 1) * 30) / 2 + k * 30} y={beamY - 9} size={12} fill="#fff">{fmt(x)}</Num>
              </g>
            ))
          )}
          {p >= captions.length - 1 && <Num x={180} y={22} size={20} fill={ORANGE}>{`x = ${fmt(x)}`}</Num>}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ lines of working

export function stepsScene(lines: string[], notes: string[] | undefined, title: string | undefined): Scene {
  const n = lines.length;
  const captions = notes && notes.length === n ? notes : [title ?? "פותרים שלב אחרי שלב.", ...lines.slice(1).map((l) => `${m(l)}`)];
  const rowH = 26, y0 = 26;
  return {
    beats: n + 0.2,
    h: y0 + n * rowH + 8,
    captions,
    captionAt: capMarks(captions, captions.map((_, i) => i)),
    draw: (p) => (
      <>
        {lines.map((l, i) => {
          const on = at(p, i, 0.6);
          if (on <= 0) return null;
          const current = p >= i && p < i + 1;
          const last = i === n - 1;
          return (
            <g key={i} opacity={on}>
              {current && <rect x={30} y={y0 + i * rowH - 19} width={300} height={rowH} rx={8} fill={last ? YELLOW_L : PINK_L} />}
              {i > 0 && <Num x={44} y={y0 + i * rowH - 1} size={15} fill={PURPLE}>{l.includes("=") ? "⇐" : "="}</Num>}
              <Num x={180} y={y0 + i * rowH} size={18} fill={last && p >= n - 0.4 ? ORANGE : INK}>{l}</Num>
            </g>
          );
        })}
      </>
    ),
  };
}

// ------------------------------------------------------------------ powers

export function powerScene(base: number, exp: number): Scene {
  const prods = Array.from({ length: exp }, (_, i) => base ** (i + 1));
  const captions = exp === 0
    ? [`כל מספר (חוץ מ-${m("0")}) בחזקת ${m("0")} שווה ${m("1")}.`, `${m(`${base}⁰ = 1`)}`]
    : [
      `${m(`${base}^${exp}`)}: הבסיס ${m(String(base))}, המעריך ${m(String(exp))} — כופלים את ${m(String(base))} בעצמו ${m(String(exp))} פעמים.`,
      `${m(Array(exp).fill(base).join(" × "))}`,
      ...prods.slice(1).map((v, i) => `${m(`${prods[i]} × ${base} = ${v}`)}`),
      `${m(`${base}^${exp} = ${base ** exp}`)}`,
    ];
  return {
    beats: captions.length,
    h: 110,
    captions,
    draw: (p) => {
      const k = Math.max(0, Math.min(exp - 1, Math.floor(p - 1)));
      const cw = Math.min(46, 300 / Math.max(1, exp));
      const x0 = 180 - ((exp - 1) * cw) / 2;
      return (
        <>
          <Num x={180} y={30} size={26} fill={PINK}>{exp === 0 ? `${base}⁰` : `${base}`}</Num>
          {exp > 0 && <Num x={180 + String(base).length * 8 + 4} y={18} size={15} fill={PURPLE}>{exp}</Num>}
          {exp > 0 && p >= 1 && Array.from({ length: exp }, (_, i) => (
            <g key={i} opacity={at(p, 1 + i * 0.12, 0.3)}>
              <circle cx={x0 + i * cw} cy={64} r={15} fill={i <= k + (p >= captions.length - 1 ? exp : 0) ? YELLOW_L : "#fff"} stroke={i <= k ? ORANGE : PURPLE} strokeWidth={1.6} />
              <Num x={x0 + i * cw} y={69} size={14}>{base}</Num>
              {i < exp - 1 && <Num x={x0 + i * cw + cw / 2} y={69} size={12}>×</Num>}
            </g>
          ))}
          {p >= 2 && exp > 0 && <Num x={180} y={102} size={18} fill={ORANGE}>{`= ${fmt(prods[Math.min(exp - 1, Math.max(1, Math.floor(p - 1)))])}`}</Num>}
          {exp === 0 && p >= 1 && <Num x={180} y={80} size={22} fill={ORANGE}>= 1</Num>}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ unit conversion

export function convertScene(value: number, factor: number, from: string, to: string, dir: "down" | "up"): Scene {
  const big = dir === "down" ? value : value / factor;
  const small = dir === "down" ? value * factor : value;
  const whole = Math.floor(big), part = big - whole;
  const bars = Math.min(6, Math.ceil(big));
  const bw = Math.min(70, (300 - (bars - 1) * 8) / bars);
  const x0 = 180 - (bars * bw + (bars - 1) * 8) / 2;
  const captions =
    dir === "down"
      ? [`${m(`1 ${from} = ${fmt(factor)} ${to}`)}`, `${m(fmt(value))} ${from}: ${m(fmt(value))} פעמים ${m(fmt(factor))}.`, `${m(`${fmt(value)} × ${fmt(factor)} = ${fmt(small)}`)} ${to}.`]
      : [`${m(`1 ${to} = ${fmt(factor)} ${from}`)}`, `כמה פעמים ${m(fmt(factor))} נכנס ב-${m(fmt(value))}?`, `${m(`${fmt(value)} ÷ ${fmt(factor)} = ${fmt(big)}`)} ${to}.`];
  return {
    beats: 3,
    h: 110,
    captions,
    draw: (p) => (
      <>
        {Array.from({ length: bars }, (_, i) => {
          const fill = i < whole ? 1 : part;
          const on = at(p, 1 + i * 0.25, 0.3);
          return (
            <g key={i}>
              <rect x={x0 + i * (bw + 8)} y={30} width={bw} height={30} rx={6} fill="#fff" stroke={INK} strokeWidth={1.4} />
              <rect x={x0 + i * (bw + 8) + 1} y={31} width={(bw - 2) * fill * on} height={28} rx={5} fill={TONES[i % 2]} />
              {on > 0 && <Num x={x0 + i * (bw + 8) + bw / 2} y={78} size={11} fill={PURPLE}>{fmt(factor * fill)}</Num>}
              <He x={x0 + i * (bw + 8) + bw / 2} y={22} size={10}>{fill === 1 ? `1 ${dir === "down" ? from : to}` : ""}</He>
            </g>
          );
        })}
        {p >= 2 && <Num x={180} y={102} size={17} fill={ORANGE}>{dir === "down" ? `${fmt(value)} × ${fmt(factor)} = ${fmt(small)}` : `${fmt(value)} ÷ ${fmt(factor)} = ${fmt(big)}`}</Num>}
      </>
    ),
  };
}


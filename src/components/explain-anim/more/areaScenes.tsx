import type { Scene } from "../sceneKit";
import { INK, Num, ORANGE, PINK, PINK_L, PURPLE, PURPLE_L, TONES, TONES_L, at, fmt, lin, m , capMarks } from "./kit";

/**
 * Area and volume: a multiplication as a rectangle split into parts; a rectangle of unit
 * squares (area, perimeter, a missing side); a triangle, parallelogram or trapezoid cut
 * and moved into a rectangle; an L shape; a box built layer by layer; a prism; a circle.
 */

export function areaModelScene(partsA: number[], partsB: number[], as?: [string, string]): Scene {
  const A = partsA.reduce((x, y) => x + y, 0), B = partsB.reduce((x, y) => x + y, 0);
  const W0 = 230, H0 = 96;
  // Each part's share of the side, but never thinner than a label needs.
  const widths = (parts: number[], total: number, len: number) => {
    const raw = parts.map((p) => Math.max(len * 0.22, (p / total) * len));
    const k = len / raw.reduce((x, y) => x + y, 0);
    return raw.map((r) => r * k);
  };
  const wa = widths(partsA, A, W0), hb = widths(partsB, B, H0);
  const x0 = 180 - W0 / 2 + 14, y0 = 26;
  const cells = partsB.flatMap((b, j) => partsA.map((a, i) => ({ a, b, i, j })));
  const prods = cells.map((c) => c.a * c.b);
  const each = cells.length > 4 ? 0.7 : 1;
  const st = (k: number) => 1 + k * each;
  const end = st(cells.length);
  const lab = (v: number, side: 0 | 1) => (as ? as[side] : fmt(v));
  const sideA = as ? as[0] : `${partsA.map(fmt).join(" + ")}`;
  const sideB = as ? as[1] : `${partsB.map(fmt).join(" + ")}`;
  const captions = [
    as ? `מלבן שהצלע שלו ${m(sideA)} — מפרקים כל צלע לחלקים.` : `${m(`${fmt(A)} × ${fmt(B)}`)}: מפרקים ${partsA.length > 1 ? m(`${fmt(A)} = ${sideA}`) : ""}${partsA.length > 1 && partsB.length > 1 ? " ו-" : ""}${partsB.length > 1 ? m(`${fmt(B)} = ${sideB}`) : ""}.`,
    ...cells.map((c) => `${m(`${fmt(c.a)} × ${fmt(c.b)} = ${fmt(c.a * c.b)}`)}`),
    `מחברים את כל החלקים: ${m(`${prods.map(fmt).join(" + ")} = ${fmt(A * B)}`)}`,
  ];
  return {
    beats: end + 1,
    h: 150,
    captions,
    captionAt: capMarks(captions, [0, ...cells.map((_, k) => st(k)), end]),
    draw: (p) => {
      let cx = x0;
      const xs = wa.map((w) => { const v = cx; cx += w; return v; });
      let cy = y0;
      const ys = hb.map((h) => { const v = cy; cy += h; return v; });
      return (
        <>
          {partsA.map((a, i) => <Num key={`a${i}`} x={xs[i] + wa[i] / 2} y={y0 - 8} size={14} fill={PINK}>{as && partsA.length === 2 ? (i === 0 ? as[0].split(" + ")[0] : as[0].split(" + ")[1] ?? lab(a, 0)) : fmt(a)}</Num>)}
          {partsB.map((b, j) => <Num key={`b${j}`} x={x0 - 8} y={ys[j] + hb[j] / 2 + 5} size={14} fill={PURPLE} anchor="end">{as && partsB.length === 2 ? (j === 0 ? as[1].split(" + ")[0] : as[1].split(" + ")[1] ?? lab(b, 1)) : fmt(b)}</Num>)}
          {cells.map((c, k) => {
            const on = at(p, st(k), each * 0.6);
            return (
              <g key={k}>
                <rect x={xs[c.i]} y={ys[c.j]} width={wa[c.i]} height={hb[c.j]} fill={on > 0 ? TONES_L[k % TONES_L.length] : "#fff"} stroke={INK} strokeWidth={1.6} />
                {on > 0 && <Num x={xs[c.i] + wa[c.i] / 2} y={ys[c.j] + hb[c.j] / 2 + 6} size={16} opacity={on}>{as ? `${fmt(c.a)}·${fmt(c.b)}`.replace(/^1·|·1$/, "") : fmt(c.a * c.b)}</Num>}
              </g>
            );
          })}
          {p >= end && <Num x={180} y={y0 + H0 + 26} size={17} fill={ORANGE}>{`${prods.map(fmt).join(" + ")} = ${fmt(A * B)}`}</Num>}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ rectangle of unit squares

export function rectScene(w: number, h: number, ask: "area" | "perimeter" | "side"): Scene {
  const u = Math.min(22, 300 / w, 104 / h);
  const x0 = 180 - (w * u) / 2, y0 = 18;
  const area = w * h;
  const captions =
    ask === "area"
      ? [`מלבן: ${m(String(w))} יחידות לאורך, ${m(String(h))} לרוחב.`, `שורה אחת: ${m(String(w))} ריבועים.`, `${m(String(h))} שורות כאלה: ${m(`${w} × ${h} = ${area}`)} ריבועים.`]
      : ask === "perimeter"
        ? [`מלבן ${m(`${w} × ${h}`)}. ההיקף הוא הדרך מסביב.`, `שתי צלעות ארוכות: ${m(`${w} + ${w} = ${2 * w}`)}.`, `שתי צלעות קצרות: ${m(`${h} + ${h} = ${2 * h}`)}.`, `ביחד: ${m(`${2 * w} + ${2 * h} = ${2 * (w + h)}`)}.`]
        : [`השטח ${m(String(area))}, וצלע אחת ${m(String(w))}.`, `כל שורה של ${m(String(w))} ריבועים.`, `כמה שורות? ${m(`${area} ÷ ${w} = ${h}`)}.`];
  return {
    beats: captions.length,
    h: y0 + h * u + 30,
    captions,
    draw: (p) => {
      const rows = ask === "perimeter" ? 0 : p < 1 ? 0 : p < 2 ? 1 : 1 + Math.ceil(at(p, 2, 0.8) * (h - 1));
      const per = ask === "perimeter" ? [at(p, 1, 0.8), at(p, 2, 0.8)] : [0, 0];
      return (
        <>
          <rect x={x0} y={y0} width={w * u} height={h * u} fill="#fff" stroke={INK} strokeWidth={2} />
          {Array.from({ length: h }, (_, r) =>
            Array.from({ length: w }, (_, c) => (
              <rect key={`${r}-${c}`} x={x0 + c * u + 1} y={y0 + r * u + 1} width={u - 2} height={u - 2} rx={2} fill={r < rows ? (r === 0 ? PINK_L : PURPLE_L) : "none"} stroke="#e7dce3" strokeWidth={0.8} />
            )),
          )}
          {per[0] > 0 && <path d={`M ${x0} ${y0} H ${x0 + w * u * per[0]} M ${x0 + w * u} ${y0 + h * u} H ${x0 + w * u * (1 - per[0])}`} stroke={PINK} strokeWidth={5} strokeLinecap="round" />}
          {per[1] > 0 && <path d={`M ${x0 + w * u} ${y0} V ${y0 + h * u * per[1]} M ${x0} ${y0 + h * u} V ${y0 + h * u * (1 - per[1])}`} stroke={PURPLE} strokeWidth={5} strokeLinecap="round" />}
          <Num x={x0 + (w * u) / 2} y={y0 + h * u + 20} size={14} fill={PINK}>{w}</Num>
          <Num x={x0 - 8} y={y0 + (h * u) / 2 + 5} size={14} fill={PURPLE} anchor="end">{ask === "side" && p < 2 ? "?" : h}</Num>
          {ask === "area" && rows > 0 && rows < h && <Num x={x0 + w * u + 10} y={y0 + rows * u - 4} size={13} anchor="start" fill={ORANGE}>{rows * w}</Num>}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ triangle / parallelogram / trapezoid

export function shapeAreaScene(shape: "triangle" | "parallelogram" | "trapezoid", base: number, h: number, top = 0): Scene {
  const u = Math.min(20, 280 / (base + (shape === "parallelogram" ? 3 : 0)), 92 / h);
  const x0 = 180 - (base * u) / 2 - (shape === "parallelogram" ? 1.5 * u : 0), y0 = 14, yb = y0 + h * u;
  const shift = shape === "parallelogram" ? 3 * u : 0;
  const res = shape === "triangle" ? (base * h) / 2 : shape === "parallelogram" ? base * h : ((base + top) * h) / 2;
  const captions =
    shape === "triangle"
      ? [`משולש: בסיס ${m(fmt(base))}, גובה ${m(fmt(h))}.`, `משלימים אותו למלבן ${m(`${fmt(base)} × ${fmt(h)} = ${fmt(base * h)}`)}.`, `המשולש הוא בדיוק חצי מהמלבן.`, `${m(`${fmt(base)} × ${fmt(h)} ÷ 2 = ${fmt(res)}`)}`]
      : shape === "parallelogram"
        ? [`מקבילית: בסיס ${m(fmt(base))}, גובה ${m(fmt(h))}.`, `חותכים משולש מצד אחד...`, `...ומזיזים אותו לצד השני: יוצא מלבן.`, `${m(`${fmt(base)} × ${fmt(h)} = ${fmt(res)}`)}`]
        : [`טרפז: בסיסים ${m(fmt(base))} ו-${m(fmt(top))}, גובה ${m(fmt(h))}.`, `מסובבים עותק שלו ומצמידים: יוצאת מקבילית.`, `הבסיס שלה ${m(`${fmt(base)} + ${fmt(top)} = ${fmt(base + top)}`)}.`, `חצי מהמקבילית: ${m(`(${fmt(base)} + ${fmt(top)}) × ${fmt(h)} ÷ 2 = ${fmt(res)}`)}`];
  return {
    beats: 4,
    h: shape === "trapezoid" ? yb + 34 : yb + 34,
    captions,
    draw: (p) => {
      const t1 = at(p, 1, 0.8), t2 = at(p, 2, 0.8);
      const X = (v: number) => x0 + v * u;
      if (shape === "triangle") {
        const apex = base * 0.35;
        return (
          <>
            {t1 > 0 && <rect x={X(0)} y={y0} width={base * u} height={h * u} fill="none" stroke={PURPLE} strokeWidth={1.6} strokeDasharray="5 4" opacity={t1} />}
            {t2 > 0 && <path d={`M ${X(0)} ${yb} L ${X(0)} ${y0} L ${X(apex)} ${y0} Z M ${X(base)} ${yb} L ${X(base)} ${y0} L ${X(apex)} ${y0} Z`} fill={PURPLE_L} opacity={t2} />}
            <path d={`M ${X(0)} ${yb} L ${X(base)} ${yb} L ${X(apex)} ${y0} Z`} fill={PINK_L} stroke={INK} strokeWidth={2} />
            <path d={`M ${X(apex)} ${y0} V ${yb}`} stroke={ORANGE} strokeWidth={1.4} strokeDasharray="3 3" />
            <Num x={X(base / 2)} y={yb + 18} size={14} fill={PINK}>{fmt(base)}</Num>
            <Num x={X(apex) + 6} y={(y0 + yb) / 2 + 5} size={13} fill={ORANGE} anchor="start">{fmt(h)}</Num>
          </>
        );
      }
      if (shape === "parallelogram") {
        const moved = t2 * base * u;
        return (
          <>
            <path d={`M ${X(0)} ${yb} L ${X(base)} ${yb} L ${X(base) + shift} ${y0} L ${X(0) + shift} ${y0} Z`} fill={PINK_L} stroke={INK} strokeWidth={2} opacity={t1 > 0 ? 0.35 : 1} />
            {t1 > 0 && (
              <>
                <path d={`M ${X(0) + shift} ${y0} L ${X(base)} ${y0} L ${X(base)} ${yb} L ${X(0) + shift} ${yb} Z`} fill={PINK_L} stroke={INK} strokeWidth={1.6} />
                <path transform={`translate(${moved} 0)`} d={`M ${X(0)} ${yb} L ${X(0) + shift} ${y0} L ${X(0) + shift} ${yb} Z`} fill={PURPLE_L} stroke={INK} strokeWidth={1.6} />
              </>
            )}
            <path d={`M ${X(0) + shift} ${y0} V ${yb}`} stroke={ORANGE} strokeWidth={1.4} strokeDasharray="3 3" />
            <Num x={X(base / 2) + shift / 2} y={yb + 18} size={14} fill={PINK}>{fmt(base)}</Num>
            <Num x={X(0) + shift + 6} y={(y0 + yb) / 2 + 5} size={13} fill={ORANGE} anchor="start">{fmt(h)}</Num>
          </>
        );
      }
      // Trapezoid: bottom base, top centred; a rotated copy joins on the right.
      const tu = Math.min(u, 300 / (2 * (base + top)) * 1.9);
      const xa = 180 - ((base + top) * tu) / 2, off = ((base - top) / 2) * tu;
      const pts = (x: number) => `M ${x} ${yb} L ${x + base * tu} ${yb} L ${x + off + top * tu} ${y0} L ${x + off} ${y0} Z`;
      return (
        <>
          <path d={pts(xa)} fill={PINK_L} stroke={INK} strokeWidth={2} />
          {t1 > 0 && <path d={`M ${xa + base * tu} ${yb} L ${xa + (base + top) * tu} ${yb} L ${xa + (base + top) * tu + off} ${y0} L ${xa + off + top * tu} ${y0} Z`.replace(/NaN/g, "0")} fill={PURPLE_L} stroke={INK} strokeWidth={1.6} opacity={t1} />}
          <Num x={xa + (base * tu) / 2} y={yb + 18} size={14} fill={PINK}>{fmt(base)}</Num>
          <Num x={xa + off + (top * tu) / 2} y={y0 - 4} size={13} fill={PURPLE}>{fmt(top)}</Num>
          {t2 > 0 && <path d={`M ${xa} ${yb + 26} H ${xa + (base + top) * tu}`} stroke={ORANGE} strokeWidth={3} opacity={t2} />}
          {t2 > 0 && <Num x={xa + ((base + top) * tu) / 2} y={yb + 30 + 0} size={12} fill={ORANGE} opacity={0}>{fmt(base + top)}</Num>}
          <Num x={xa + off - 6} y={(y0 + yb) / 2 + 5} size={13} fill={ORANGE} anchor="end">{fmt(h)}</Num>
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ L shape

export function compositeScene(a: [number, number], b: [number, number], op: "+" | "-"): Scene {
  const big = op === "+" ? Math.max(a[1], b[1]) : a[1];
  const totalW = op === "+" ? a[0] + b[0] : a[0];
  const u = Math.min(18, 280 / totalW, 96 / big);
  const x0 = 180 - (totalW * u) / 2, y0 = 14, yb = y0 + big * u;
  const A = a[0] * a[1], B = b[0] * b[1];
  const captions =
    op === "+"
      ? [`מחלקים את הצורה לשני מלבנים.`, `מלבן ראשון: ${m(`${a[0]} × ${a[1]} = ${A}`)}.`, `מלבן שני: ${m(`${b[0]} × ${b[1]} = ${B}`)}.`, `ביחד: ${m(`${A} + ${B} = ${A + B}`)}.`]
      : [`מלבן גדול שחסרה בו פינה.`, `המלבן השלם: ${m(`${a[0]} × ${a[1]} = ${A}`)}.`, `הפינה החסרה: ${m(`${b[0]} × ${b[1]} = ${B}`)}.`, `מורידים: ${m(`${A} − ${B} = ${A - B}`)}.`];
  return {
    beats: 4,
    h: yb + 30,
    captions,
    draw: (p) => {
      const t1 = at(p, 1, 0.6), t2 = at(p, 2, 0.6);
      if (op === "+") {
        return (
          <>
            <rect x={x0} y={yb - a[1] * u} width={a[0] * u} height={a[1] * u} fill={t1 > 0 ? PINK_L : "#fff"} stroke={INK} strokeWidth={2} />
            <rect x={x0 + a[0] * u} y={yb - b[1] * u} width={b[0] * u} height={b[1] * u} fill={t2 > 0 ? PURPLE_L : "#fff"} stroke={INK} strokeWidth={2} />
            {t1 > 0 && <Num x={x0 + (a[0] * u) / 2} y={yb - (a[1] * u) / 2 + 6} size={15} opacity={t1}>{A}</Num>}
            {t2 > 0 && <Num x={x0 + a[0] * u + (b[0] * u) / 2} y={yb - (b[1] * u) / 2 + 6} size={15} opacity={t2}>{B}</Num>}
            <Num x={x0 + (a[0] * u) / 2} y={yb + 17} size={13} fill={PINK}>{a[0]}</Num>
            <Num x={x0 - 6} y={yb - (a[1] * u) / 2 + 5} size={13} fill={PINK} anchor="end">{a[1]}</Num>
            <Num x={x0 + a[0] * u + (b[0] * u) / 2} y={yb + 17} size={13} fill={PURPLE}>{b[0]}</Num>
            <Num x={x0 + totalW * u + 6} y={yb - (b[1] * u) / 2 + 5} size={13} fill={PURPLE} anchor="start">{b[1]}</Num>
          </>
        );
      }
      return (
        <>
          <rect x={x0} y={y0} width={a[0] * u} height={a[1] * u} fill={t1 > 0 ? PINK_L : "#fff"} stroke={INK} strokeWidth={2} />
          <rect x={x0 + (a[0] - b[0]) * u} y={y0} width={b[0] * u} height={b[1] * u} fill={t2 > 0 ? "#fff" : PINK_L} stroke={PURPLE} strokeWidth={2} strokeDasharray={t2 > 0 ? "5 4" : undefined} />
          {t1 > 0 && <Num x={x0 + ((a[0] - b[0]) * u) / 2} y={y0 + (a[1] * u) / 2 + 6} size={15} opacity={t1}>{A}</Num>}
          {t2 > 0 && <Num x={x0 + (a[0] - b[0] / 2) * u} y={y0 + (b[1] * u) / 2 + 6} size={14} fill={PURPLE} opacity={t2}>{`−${B}`}</Num>}
          <Num x={x0 + (a[0] * u) / 2} y={yb + 17} size={13} fill={PINK}>{a[0]}</Num>
          <Num x={x0 - 6} y={y0 + (a[1] * u) / 2 + 5} size={13} fill={PINK} anchor="end">{a[1]}</Num>
          <Num x={x0 + (a[0] - b[0] / 2) * u} y={y0 - 3 + 0} size={12} fill={PURPLE} opacity={0}>{b[0]}</Num>
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ box and prism

/** An isometric unit cube at grid position (i along, j deep, k up). */
function Cube({ ox, oy, i, j, k, s, fill }: { ox: number; oy: number; i: number; j: number; k: number; s: number; fill: string }) {
  const dx = s * 0.5, dy = s * 0.35;
  const x = ox + i * s + j * dx, y = oy - k * s - j * dy;
  return (
    <g>
      <path d={`M ${x} ${y} h ${s} v ${-s} h ${-s} Z`} fill={fill} stroke="#fff" strokeWidth={1} />
      <path d={`M ${x} ${y - s} l ${dx} ${-dy} h ${s} l ${-dx} ${dy} Z`} fill={fill} opacity={0.7} stroke="#fff" strokeWidth={1} />
      <path d={`M ${x + s} ${y} l ${dx} ${-dy} v ${-s} l ${-dx} ${dy} Z`} fill={fill} opacity={0.5} stroke="#fff" strokeWidth={1} />
    </g>
  );
}

export function boxScene(l: number, w: number, h: number, ask: "volume" | "layer" | "height"): Scene {
  const s = Math.min(20, 220 / (l + w * 0.5), 110 / (h + w * 0.35));
  const ox = 180 - ((l + w * 0.5) * s) / 2, oy = 20 + (h + w * 0.35) * s;
  const layer = l * w;
  const captions =
    ask === "layer"
      ? [`תיבה של קוביות: ${m(String(l))} לאורך, ${m(String(w))} לעומק.`, `שכבה אחת על הרצפה: ${m(`${l} × ${w} = ${layer}`)} קוביות.`]
      : ask === "height"
        ? [`נפח ${m(String(layer * h))}: ${m(String(layer * h))} קוביות.`, `שכבה אחת: ${m(`${l} × ${w} = ${layer}`)} קוביות.`, `מניחים שכבות עד שנגמרות הקוביות.`, `${m(`${layer * h} ÷ ${layer} = ${h}`)} שכבות — זה הגובה.`]
        : [`תיבה: ${m(`${l} × ${w} × ${h}`)}.`, `שכבה אחת: ${m(`${l} × ${w} = ${layer}`)} קוביות.`, `${m(String(h))} שכבות כאלה, זו על זו.`, `${m(`${layer} × ${h} = ${layer * h}`)} קוביות.`];
  const layers = ask === "layer" ? 1 : h;
  return {
    beats: captions.length,
    h: oy + 14,
    captions,
    draw: (p) => {
      const shown = p < 1 ? 0 : ask === "layer" ? 1 : p < 2 ? 1 : 1 + Math.ceil(at(p, 2, 0.9) * (layers - 1));
      const cubes: { i: number; j: number; k: number }[] = [];
      for (let k = 0; k < shown; k++) for (let j = w - 1; j >= 0; j--) for (let i = 0; i < l; i++) cubes.push({ i, j, k });
      return (
        <>
          <path d={`M ${ox} ${oy} h ${l * s} l ${w * s * 0.5} ${-w * s * 0.35} h ${-l * s} Z`} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="4 3" />
          {cubes.map((c) => <Cube key={`${c.i}-${c.j}-${c.k}`} ox={ox} oy={oy} {...c} s={s} fill={TONES[c.k % 2]} />)}
          {shown > 0 && <Num x={ox + l * s + w * s * 0.5 + 12} y={oy - (shown * s) / 2} size={14} anchor="start" fill={ORANGE}>{shown * layer}</Num>}
        </>
      );
    },
  };
}

export function prismScene(base: { type: "triangle"; b: number; h: number } | { type: "rect"; w: number; h: number }, len: number): Scene {
  const area = base.type === "triangle" ? (base.b * base.h) / 2 : base.w * base.h;
  const vol = area * len;
  const captions = [
    `מנסרה: אותו בסיס לכל האורך.`,
    base.type === "triangle" ? `שטח הבסיס (משולש): ${m(`${fmt(base.b)} × ${fmt(base.h)} ÷ 2 = ${fmt(area)}`)}.` : `שטח הבסיס: ${m(`${fmt(base.w)} × ${fmt(base.h)} = ${fmt(area)}`)}.`,
    `הבסיס נמתח לאורך ${m(fmt(len))}.`,
    `נפח = שטח בסיס × אורך: ${m(`${fmt(area)} × ${fmt(len)} = ${fmt(vol)}`)}.`,
  ];
  return {
    beats: 4,
    h: 140,
    captions,
    draw: (p) => {
      const t = at(p, 2, 1);
      const bx = 70, by = 118, bw = 70, bh = 70, dx = 150 * t, dy = -36 * t;
      const shape = base.type === "triangle" ? [[bx, by], [bx + bw, by], [bx + bw * 0.4, by - bh]] : [[bx, by], [bx + bw, by], [bx + bw, by - bh], [bx, by - bh]];
      const path = (o: [number, number]) => `M ${shape.map(([x, y]) => `${x + o[0]} ${y + o[1]}`).join(" L ")} Z`;
      return (
        <>
          {t > 0 && shape.map(([x, y], i) => <path key={i} d={`M ${x} ${y} l ${dx} ${dy}`} stroke={INK} strokeWidth={1.4} />)}
          {t > 0 && <path d={path([dx, dy])} fill={PURPLE_L} stroke={INK} strokeWidth={1.6} opacity={0.85} />}
          <path d={path([0, 0])} fill={p >= 1 ? PINK : PINK_L} stroke={INK} strokeWidth={2} opacity={0.9} />
          {p >= 1 && <Num x={bx + bw * 0.45} y={by - bh * 0.3} size={14} fill="#fff">{fmt(area)}</Num>}
          {t > 0.6 && <Num x={bx + bw + dx / 2 + 6} y={by + dy / 2 + 16} size={14} fill={ORANGE}>{fmt(len)}</Num>}
          {p >= 3 && <Num x={290} y={34} size={18} fill={ORANGE}>{fmt(vol)}</Num>}
        </>
      );
    },
  };
}

// ------------------------------------------------------------------ circle

export function circleScene(r: number, ask: "circumference" | "area" | "diameter"): Scene {
  const R = 46, cx = 90, cy = 70;
  const c = 2 * 3.14 * r, A = 3.14 * r * r;
  const captions =
    ask === "diameter"
      ? [`רדיוס: ממרכז המעגל לקצה — ${m(fmt(r))}.`, `קוטר: מקצה לקצה דרך המרכז — שני רדיוסים.`, `${m(`2 × ${fmt(r)} = ${fmt(2 * r)}`)}`]
      : ask === "circumference"
        ? [`מעגל ברדיוס ${m(fmt(r))}, קוטר ${m(fmt(2 * r))}.`, `פותחים את המעגל לקו ישר: בערך פי ${m("3.14")} מהקוטר.`, `${m(`3.14 × ${fmt(2 * r)} = ${fmt(c)}`)}`]
        : [`מעגל ברדיוס ${m(fmt(r))}.`, `ריבוע על הרדיוס: ${m(`${fmt(r)} × ${fmt(r)} = ${fmt(r * r)}`)}.`, `השטח בערך ${m("3.14")} ריבועים כאלה: ${m(`3.14 × ${fmt(r * r)} = ${fmt(A)}`)}`];
  return {
    beats: 3,
    h: 140,
    captions,
    draw: (p) => {
      const t = at(p, 1, 1);
      const unroll = ask === "circumference" ? t : 0;
      const L = Math.PI * 2 * R * 0.55;
      return (
        <>
          <circle cx={cx} cy={cy} r={R} fill={ask === "area" && p >= 2 ? PINK_L : "#fff"} stroke={PINK} strokeWidth={3} strokeDasharray={`${2 * Math.PI * R * (1 - unroll)} 999`} />
          <circle cx={cx} cy={cy} r={2.5} fill={INK} />
          <path d={`M ${cx} ${cy} H ${cx + R}`} stroke={PURPLE} strokeWidth={2.2} />
          <Num x={cx + R / 2} y={cy - 6} size={13} fill={PURPLE}>{fmt(r)}</Num>
          {ask === "diameter" && p >= 1 && <path d={`M ${cx - R} ${cy} H ${cx}`} stroke={ORANGE} strokeWidth={2.2} opacity={lin(p, 1, 0.5)} />}
          {ask === "circumference" && unroll > 0 && <path d={`M 170 120 h ${L * unroll}`} stroke={PINK} strokeWidth={3} strokeLinecap="round" />}
          {ask === "circumference" && p >= 2 && <Num x={170 + L / 2} y={110} size={15} fill={ORANGE}>{fmt(c)}</Num>}
          {ask === "area" && t > 0 && (
            <g opacity={t}>
              {[0, 1, 2].map((i) => <rect key={i} x={170 + i * 54} y={cy - 24} width={46} height={46} fill={TONES_L[i]} stroke={INK} strokeWidth={1.2} />)}
              <rect x={170 + 3 * 54} y={cy - 24} width={46 * 0.14} height={46} fill={TONES_L[3]} stroke={INK} strokeWidth={1.2} />
              <Num x={170 + 23} y={cy + 5} size={12}>{fmt(r * r)}</Num>
            </g>
          )}
          {ask === "area" && p >= 2 && <Num x={260} y={cy + 50} size={15} fill={ORANGE}>{fmt(A)}</Num>}
          {ask === "diameter" && p >= 2 && <Num x={230} y={cy + 5} size={18} fill={ORANGE}>{fmt(2 * r)}</Num>}
        </>
      );
    },
  };
}

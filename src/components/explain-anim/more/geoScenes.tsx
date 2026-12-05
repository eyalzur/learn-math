import type { QuadShape } from "../../../data/moreAnim";
import { QUAD_FACTS } from "../../../data/moreAnim";
import type { Scene } from "../sceneKit";
import { He, INK, Num, ORANGE, PINK, PINK_L, PURPLE, PURPLE_L, YELLOW, YELLOW_L, at, fmt, lin, m } from "./kit";

/**
 * Angles (types, a protractor reading, a straight / right angle split, the third angle of
 * a triangle, angles at parallel lines, the angle sum of a polygon), polygons with their
 * sides, quadrilaterals and triangles with their properties, and similar triangles.
 */

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))] as const;
/** An arc for an angle at (cx, cy) from direction d0 to d1 (degrees, counter-clockwise). */
function arc(cx: number, cy: number, r: number, d0: number, d1: number) {
  const [x0, y0] = pt(cx, cy, r, d0), [x1, y1] = pt(cx, cy, r, d1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 0 ${x1} ${y1} Z`;
}
function Ray({ cx, cy, len, deg, t = 1, color = INK }: { cx: number; cy: number; len: number; deg: number; t?: number; color?: string }) {
  const [x, y] = pt(cx, cy, len * t, deg);
  return <path d={`M ${cx} ${cy} L ${x} ${y}`} stroke={color} strokeWidth={2.6} strokeLinecap="round" />;
}
function AngleMark({ cx, cy, d0, d1, r = 26, fill = PINK_L, label, on = 1 }: { cx: number; cy: number; d0: number; d1: number; r?: number; fill?: string; label?: string; on?: number }) {
  if (on <= 0) return null;
  const mid = (d0 + d1) / 2;
  const [lx, ly] = pt(cx, cy, r + 14, mid);
  const right = Math.abs(d1 - d0 - 90) < 0.01;
  return (
    <g opacity={on}>
      {right ? (
        <path d={`M ${pt(cx, cy, 14, d0).join(" ")} L ${pt(cx, cy, 14 * Math.SQRT2, d0 + 45).join(" ")} L ${pt(cx, cy, 14, d1).join(" ")}`} fill="none" stroke={INK} strokeWidth={1.6} />
      ) : (
        <path d={arc(cx, cy, r, d0, d1)} fill={fill} stroke={INK} strokeWidth={1} opacity={0.9} />
      )}
      {label && <Num x={lx} y={ly + 5} size={13}>{label}</Num>}
    </g>
  );
}

type AngleArgs =
  | { mode: "third"; a: number; b: number }
  | { mode: "straight" | "right" | "measure" | "type"; a: number }
  | { mode: "parallel"; a: number; rel: "corresponding" | "alternate" | "cointerior" }
  | { mode: "polygon"; n: number };

export function angleScene(q: AngleArgs): Scene {
  switch (q.mode) {
    case "measure":
    case "type": {
      const a = q.a, cx = 180, cy = 118, R = 96;
      const kind = a < 90 ? "חדה" : a === 90 ? "ישרה" : a < 180 ? "קהה" : "שטוחה";
      const captions =
        q.mode === "measure"
          ? [`מניחים את מד-הזווית: המרכז על הקודקוד, האפס על קרן אחת.`, `עוקבים אחרי הקרן השנייה עד הסימון.`, `הזווית: ${m(`${a}°`)}.`]
          : [`זווית של ${m(`${a}°`)}. משווים לזווית ישרה (${m("90°")}).`, a < 90 ? "קטנה מזווית ישרה — זווית חדה." : a === 90 ? "בדיוק זווית ישרה." : "גדולה מזווית ישרה — זווית קהה.", `זווית ${kind}: ${m(`${a}°`)}.`];
      return {
        beats: 3,
        h: 132,
        captions,
        draw: (p) => {
          const t = at(p, 1, 1);
          return (
            <>
              {q.mode === "measure" && (
                <g opacity={0.9}>
                  <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`} fill={YELLOW_L} stroke={ORANGE} strokeWidth={1.2} />
                  {Array.from({ length: 19 }, (_, i) => {
                    const [x0, y0] = pt(cx, cy, R, i * 10), [x1, y1] = pt(cx, cy, R - (i % 3 === 0 ? 12 : 6), i * 10);
                    const [lx, ly] = pt(cx, cy, R - 22, i * 10);
                    return (
                      <g key={i}>
                        <path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={ORANGE} strokeWidth={1} />
                        {i % 3 === 0 && <Num x={lx} y={ly + 4} size={9} fill={ORANGE} weight={600}>{i * 10}</Num>}
                      </g>
                    );
                  })}
                </g>
              )}
              {q.mode === "type" && p >= 1 && <path d={`M ${cx} ${cy} L ${pt(cx, cy, 70, 90).join(" ")}`} stroke={PURPLE} strokeWidth={1.6} strokeDasharray="4 3" />}
              <AngleMark cx={cx} cy={cy} d0={0} d1={a * Math.max(t, q.mode === "type" ? 1 : 0)} r={30} on={q.mode === "type" || t > 0 ? 1 : 0} label={p >= 2 ? `${a}°` : undefined} />
              <Ray cx={cx} cy={cy} len={R - 4} deg={0} />
              <Ray cx={cx} cy={cy} len={R - 4} deg={a} color={PINK} />
              {q.mode === "measure" && t > 0 && <circle cx={pt(cx, cy, R, a)[0]} cy={pt(cx, cy, R, a)[1]} r={5} fill={PINK} />}
              {q.mode === "type" && p >= 2 && <He x={60} y={30} size={15} fill={PINK}>{`זווית ${kind}`}</He>}
            </>
          );
        },
      };
    }
    case "straight":
    case "right": {
      const total = q.mode === "straight" ? 180 : 90, a = q.a, b = total - a;
      const cx = 180, cy = 112;
      const captions = [
        q.mode === "straight" ? `זווית שטוחה (קו ישר) היא ${m("180°")}.` : `זווית ישרה היא ${m("90°")}.`,
        `חלק אחד שלה: ${m(`${a}°`)}.`,
        `החלק השני: ${m(`${total} − ${a} = ${b}`)}${m("°")}.`,
      ];
      return {
        beats: 3,
        h: 128,
        captions,
        draw: (p) => (
          <>
            <Ray cx={cx} cy={cy} len={110} deg={0} />
            <Ray cx={cx} cy={cy} len={total === 180 ? 110 : 90} deg={total} />
            <AngleMark cx={cx} cy={cy} d0={0} d1={a} r={34} fill={PINK_L} on={lin(p, 1, 0.5)} label={`${a}°`} />
            <AngleMark cx={cx} cy={cy} d0={a} d1={total} r={26} fill={PURPLE_L} on={lin(p, 2, 0.5)} label={p >= 2 ? `${b}°` : "?"} />
            <Ray cx={cx} cy={cy} len={96} deg={a} color={PINK} />
          </>
        ),
      };
    }
    case "third": {
      const { a, b } = q, c = 180 - a - b;
      // Triangle drawn with its true angles: base angles a (left) and b (right), shrunk to fit.
      const ta = Math.tan(rad(a)), tb = Math.tan(rad(b));
      const fx = tb / (ta + tb), fy = (ta * tb) / (ta + tb);
      const base = Math.min(200, 100 / fy), x0 = 24 + (200 - base) / 2, y0 = 124;
      const A = [x0, y0], B = [x0 + base, y0], C = [x0 + base * fx, y0 - base * fy];
      const toward = (v: number[], d: number) => {
        const gx = (A[0] + B[0] + C[0]) / 3, gy = (A[1] + B[1] + C[1]) / 3, l = Math.hypot(gx - v[0], gy - v[1]) || 1;
        return [v[0] + ((gx - v[0]) / l) * d, v[1] + ((gy - v[1]) / l) * d + 5];
      };
      const captions = [`במשולש, סכום שלוש הזוויות הוא תמיד ${m("180°")}.`, `שתי זוויות ידועות: ${m(`${a} + ${b} = ${a + b}`)}.`, `השלישית: ${m(`180 − ${a + b} = ${c}`)}${m("°")}.`, `אפשר לראות: שלוש הזוויות יחד יוצרות קו ישר.`];
      return {
        beats: 4,
        h: 140,
        captions,
        draw: (p) => (
          <>
            <path d={`M ${A.join(" ")} L ${B.join(" ")} L ${C.join(" ")} Z`} fill="#fff" stroke={INK} strokeWidth={2} />
            <path d={arc(A[0], A[1], 16, 0, a)} fill={PINK_L} />
            <path d={arc(B[0], B[1], 16, 180 - b, 180)} fill={PURPLE_L} />
            <Num x={toward(A, 34)[0]} y={toward(A, 34)[1]} size={12} fill={PINK}>{`${a}°`}</Num>
            <Num x={toward(B, 34)[0]} y={toward(B, 34)[1]} size={12} fill={PURPLE}>{`${b}°`}</Num>
            <Num x={toward(C, 26)[0]} y={toward(C, 26)[1]} size={12} fill={ORANGE}>{p >= 2 ? `${c}°` : "?"}</Num>
            {p >= 3 && (
              <g opacity={lin(p, 3, 0.5)}>
                <path d="M 254 124 H 346" stroke={INK} strokeWidth={1.6} />
                <path d={arc(300, 124, 34, 0, b)} fill={PURPLE_L} />
                <path d={arc(300, 124, 34, b, b + c)} fill={YELLOW} opacity={0.7} />
                <path d={arc(300, 124, 34, b + c, 180)} fill={PINK_L} />
              </g>
            )}
          </>
        ),
      };
    }
    case "parallel": {
      const { a, rel } = q, res = rel === "cointerior" ? 180 - a : a;
      // Two horizontal parallel lines cut by a transversal at angle a.
      const y1 = 44, y2 = 108, slope = 1 / Math.tan(rad(a));
      const xAt = (y: number) => 180 + (76 - y) * slope;
      const P = [xAt(y1), y1], Q = [xAt(y2), y2];
      const name = { corresponding: "זוויות מתאימות", alternate: "זוויות מתחלפות", cointerior: "זוויות חד-צדדיות" }[rel];
      // The given angle at P (upper crossing) and its partner at Q (lower crossing). Corresponding:
      // the same place at both crossings (above-right). Alternate: both between the parallels, on
      // opposite sides of the transversal (below-left at P, above-right at Q). Co-interior: both
      // between the parallels on the same side (below-left at P, above-left at Q, 180 − a).
      const atP = rel === "corresponding" ? { d0: 0, d1: a } : { d0: 180, d1: 180 + a };
      const atQ = rel === "corresponding" ? { d0: 0, d1: a } : rel === "alternate" ? { d0: 0, d1: a } : { d0: a, d1: 180 };
      const captions = [
        `שני ישרים מקבילים, וישר שחותך את שניהם.`,
        `${name}: ${rel === "cointerior" ? "באותו צד, בין המקבילים" : rel === "alternate" ? "משני הצדדים של החותך, בין המקבילים" : "באותו מקום בכל צומת"}.`,
        rel === "cointerior" ? `זוויות חד-צדדיות משלימות ל-${m("180°")}: ${m(`180 − ${a} = ${res}`)}${m("°")}.` : `${name} שוות: ${m(`${res}°`)}.`,
      ];
      return {
        beats: 3,
        h: 140,
        captions,
        draw: (p) => (
          <>
            <path d={`M 30 ${y1} H 330 M 30 ${y2} H 330`} stroke={INK} strokeWidth={2.4} />
            <path d={`M ${xAt(8)} 8 L ${xAt(136)} 136`} stroke={PURPLE} strokeWidth={2.2} />
            <path d={arc(P[0], P[1], 22, atP.d0, atP.d1)} fill={PINK} opacity={0.6} />
            <Num x={pt(P[0], P[1], 36, (atP.d0 + atP.d1) / 2)[0]} y={pt(P[0], P[1], 36, (atP.d0 + atP.d1) / 2)[1] + 5} size={13} fill={PINK}>{`${a}°`}</Num>
            {p >= 1 && <path d={arc(Q[0], Q[1], 22, atQ.d0, atQ.d1)} fill={YELLOW} opacity={0.75 * lin(p, 1, 0.5)} />}
            {p >= 2 && (
              <Num x={pt(Q[0], Q[1], 40, (atQ.d0 + atQ.d1) / 2)[0]} y={pt(Q[0], Q[1], 40, (atQ.d0 + atQ.d1) / 2)[1] + 5} size={13} fill={ORANGE}>{`${res}°`}</Num>
            )}
          </>
        ),
      };
    }
    case "polygon": {
      const n = q.n, tri = n - 2;
      const R = 56, cx = 180, cy = 70;
      const vs = Array.from({ length: n }, (_, i) => pt(cx, cy, R, 90 + (i * 360) / n));
      const captions = [`מצולע עם ${m(String(n))} צלעות.`, `מקודקוד אחד מעבירים אלכסונים: יוצאים ${m(String(tri))} משולשים.`, `בכל משולש ${m("180°")}: ${m(`${tri} × 180 = ${tri * 180}`)}${m("°")}.`];
      return {
        beats: 3,
        h: 140,
        captions,
        draw: (p) => (
          <>
            {p >= 1 && Array.from({ length: tri }, (_, i) => (
              <path key={i} d={`M ${vs[0].join(" ")} L ${vs[i + 1].join(" ")} L ${vs[i + 2].join(" ")} Z`} fill={i % 2 ? PURPLE_L : PINK_L} opacity={at(p, 1 + i * 0.15, 0.3)} />
            ))}
            <path d={`M ${vs.map((v) => v.join(" ")).join(" L ")} Z`} fill="none" stroke={INK} strokeWidth={2} />
            {p >= 1 && vs.slice(2, n - 1).map((v, i) => <path key={i} d={`M ${vs[0].join(" ")} L ${v.join(" ")}`} stroke={PURPLE} strokeWidth={1.4} strokeDasharray="4 3" />)}
            {p >= 2 && <Num x={180} y={136} size={16} fill={ORANGE}>{`${tri} × 180° = ${tri * 180}°`}</Num>}
          </>
        ),
      };
    }
  }
}

// ------------------------------------------------------------------ polygons

function polyPoints(n: number, cx: number, cy: number, r: number, square = false) {
  if (n === 4 && square) return [[cx - r * 0.85, cy + r * 0.85], [cx + r * 0.85, cy + r * 0.85], [cx + r * 0.85, cy - r * 0.85], [cx - r * 0.85, cy - r * 0.85]] as [number, number][];
  if (n === 4) return [[cx - r * 1.2, cy + r * 0.7], [cx + r * 1.2, cy + r * 0.7], [cx + r * 1.2, cy - r * 0.7], [cx - r * 1.2, cy - r * 0.7]] as [number, number][];
  return Array.from({ length: n }, (_, i) => pt(cx, cy, r, -90 - 180 / n + (i * 360) / n) as unknown as [number, number]).map(([x, y]) => [x, y] as [number, number]);
}

export function polyScene(sides: number[], ask: "sides" | "corners" | "perimeter" | "missing", name: string, perimeter?: number): Scene {
  const n = ask === "missing" ? sides.length + 1 : sides.length;
  const vs = polyPoints(n, 180, 66, 50, name === "ריבוע");
  const sum = sides.reduce((a, b) => a + b, 0);
  const missing = perimeter !== undefined ? perimeter - sum : 0;
  const lens = ask === "missing" ? [...sides, missing] : sides;
  const each = n > 6 ? 0.4 : 0.55;
  const captions =
    ask === "sides"
      ? [`${name}. סופרים את הצלעות, אחת אחת.`, `ל${name} יש ${m(String(n))} צלעות.`]
      : ask === "corners"
        ? [`${name}. סופרים את הפינות (הקודקודים).`, `ל${name} יש ${m(String(n))} פינות.`]
        : ask === "perimeter"
          ? [`היקף: מחברים את כל הצלעות מסביב.`, `${m(`${lens.map(fmt).join(" + ")} = ${fmt(sum)}`)}`]
          : [`ההיקף ${m(fmt(perimeter ?? 0))}, וצלע אחת חסרה.`, `מחברים את הצלעות הידועות: ${m(`${sides.map(fmt).join(" + ")} = ${fmt(sum)}`)}.`, `החסרה: ${m(`${fmt(perimeter ?? 0)} − ${fmt(sum)} = ${fmt(missing)}`)}.`];
  const countStart = 0.3;
  return {
    beats: captions.length === 2 ? 1 + n * each + 0.6 : 3,
    h: 140,
    captions,
    captionAt: (p) => (captions.length === 2 ? captions[p < countStart + n * each ? 0 : 1] : captions[Math.min(2, Math.floor(p))]),
    draw: (p) => (
      <>
        <path d={`M ${vs.map((v) => v.join(" ")).join(" L ")} Z`} fill={PINK_L} stroke={INK} strokeWidth={2} />
        {vs.map((v, i) => {
          const w = vs[(i + 1) % n];
          const on = ask === "sides" || ask === "perimeter" ? at(p, countStart + i * each, 0.3) : 0;
          const mx = (v[0] + w[0]) / 2, my = (v[1] + w[1]) / 2;
          const ox = (mx - 180) * 0.28, oy = (my - 66) * 0.28;
          const showLen = ask === "perimeter" || ask === "missing";
          return (
            <g key={i}>
              {on > 0 && <path d={`M ${v.join(" ")} L ${w.join(" ")}`} stroke={i % 2 ? PURPLE : PINK} strokeWidth={5} strokeLinecap="round" opacity={on} />}
              {ask === "sides" && on > 0 && <Num x={mx + ox} y={my + oy + 5} size={13} fill={ORANGE}>{i + 1}</Num>}
              {showLen && <Num x={mx + ox} y={my + oy + 5} size={13} fill={i === n - 1 && ask === "missing" ? ORANGE : INK}>{i === n - 1 && ask === "missing" ? (p >= 2 ? fmt(missing) : "?") : fmt(lens[i])}</Num>}
            </g>
          );
        })}
        {ask === "corners" && vs.map((v, i) => <circle key={i} cx={v[0]} cy={v[1]} r={6} fill={YELLOW} stroke={ORANGE} opacity={at(p, countStart + i * each, 0.3)} />)}
        {ask === "corners" && vs.map((v, i) => at(p, countStart + i * each, 0.3) > 0 && <Num key={`n${i}`} x={v[0] + (v[0] - 180) * 0.25} y={v[1] + (v[1] - 66) * 0.3 + 5} size={12} fill={ORANGE}>{i + 1}</Num>)}
      </>
    ),
  };
}

// ------------------------------------------------------------------ quadrilaterals and triangles

const QUAD_PTS: Record<QuadShape, [number, number][]> = {
  square: [[130, 120], [230, 120], [230, 20], [130, 20]],
  rectangle: [[100, 110], [260, 110], [260, 30], [100, 30]],
  parallelogram: [[90, 110], [230, 110], [270, 30], [130, 30]],
  rhombus: [[180, 124], [250, 70], [180, 16], [110, 70]],
  trapezoid: [[90, 112], [270, 112], [220, 32], [140, 32]],
  equilateral: [[120, 120], [240, 120], [180, 16]],
  isosceles: [[135, 122], [225, 122], [180, 14]],
  scalene: [[100, 120], [270, 120], [150, 30]],
  rightTriangle: [[120, 120], [250, 120], [120, 30]],
};
/** Which sides are parallel (pairs of side indices), equal (groups) and which corners are right. */
const QUAD_MARKS: Record<QuadShape, { par: [number, number][]; eq: number[][]; right: number[] }> = {
  square: { par: [[0, 2], [1, 3]], eq: [[0, 1, 2, 3]], right: [0, 1, 2, 3] },
  rectangle: { par: [[0, 2], [1, 3]], eq: [[0, 2], [1, 3]], right: [0, 1, 2, 3] },
  parallelogram: { par: [[0, 2], [1, 3]], eq: [[0, 2], [1, 3]], right: [] },
  rhombus: { par: [[0, 2], [1, 3]], eq: [[0, 1, 2, 3]], right: [] },
  trapezoid: { par: [[0, 2]], eq: [], right: [] },
  equilateral: { par: [], eq: [[0, 1, 2]], right: [] },
  isosceles: { par: [], eq: [[1, 2]], right: [] },
  scalene: { par: [], eq: [], right: [] },
  rightTriangle: { par: [], eq: [], right: [0] },
};

export function quadScene(shape: QuadShape, ask: "parallel" | "right" | "equal"): Scene {
  const P = QUAD_PTS[shape], F = QUAD_FACTS[shape], M = QUAD_MARKS[shape];
  const n = P.length;
  const res = F[ask];
  const what = { parallel: "זוגות של צלעות מקבילות", right: "זוויות ישרות", equal: "צלעות שוות זו לזו (הכי הרבה)" }[ask];
  const captions = [
    `${F.name}. מחפשים ${what}.`,
    ask === "parallel" ? (res ? "צלעות מקבילות לא נפגשות לעולם, גם אם ממשיכים אותן." : "אין כאן צלעות שלא ייפגשו אם נמשיך אותן.") : ask === "right" ? (res ? "זווית ישרה נראית כמו פינה של דף." : "אף פינה כאן היא לא פינה של דף.") : "מודדים את הצלעות ומשווים.",
    `${what}: ${m(String(res))}.`,
  ];
  const side = (i: number) => [P[i], P[(i + 1) % n]] as const;
  return {
    beats: 3,
    h: 140,
    captions,
    draw: (p) => (
      <>
        <path d={`M ${P.map((v) => v.join(" ")).join(" L ")} Z`} fill={PINK_L} stroke={INK} strokeWidth={2} />
        {ask === "parallel" && p >= 1 && M.par.map((pair, k) => pair.map((i) => {
          const [a, b] = side(i);
          return <path key={`${k}-${i}`} d={`M ${a.join(" ")} L ${b.join(" ")}`} stroke={k ? PURPLE : ORANGE} strokeWidth={5} strokeLinecap="round" opacity={at(p, 1 + k * 0.4, 0.4)} />;
        }))}
        {ask === "right" && p >= 1 && M.right.map((i, k) => {
          const v = P[i], a = P[(i + 1) % n], b = P[(i - 1 + n) % n];
          const u = (q: readonly number[]) => { const d = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / d * 14, (q[1] - v[1]) / d * 14]; };
          const [ax, ay] = u(a), [bx, by] = u(b);
          return <path key={i} d={`M ${v[0] + ax} ${v[1] + ay} l ${bx} ${by} l ${-ax} ${-ay}`} fill={YELLOW} stroke={ORANGE} strokeWidth={2} opacity={at(p, 1 + k * 0.3, 0.3)} />;
        })}
        {ask === "equal" && p >= 1 && M.eq.map((grp, k) => grp.map((i) => {
          const [a, b] = side(i);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
          return (
            <g key={`${k}-${i}`} opacity={at(p, 1 + k * 0.4, 0.4)}>
              {Array.from({ length: k + 1 }, (_, j) => <path key={j} d={`M ${mx + (j - k / 2) * 5 * Math.cos(ang - Math.PI / 2) - 7 * Math.cos(ang)} ${my + (j - k / 2) * 5 * Math.sin(ang - Math.PI / 2) - 7 * Math.sin(ang)} l ${14 * Math.cos(ang)} ${14 * Math.sin(ang)}`} stroke={k ? PURPLE : ORANGE} strokeWidth={2.4} />)}
            </g>
          );
        }))}
        {p >= 2 && <Num x={320} y={70} size={24} fill={ORANGE}>{res}</Num>}
      </>
    ),
  };
}

// ------------------------------------------------------------------ similar triangles

export function similarScene(small: [number, number, number], k: number, ask: number | "k"): Scene {
  const big = small.map((s) => Math.round(s * k * 1e6) / 1e6);
  // The triangle drawn from its real sides: side 0 the base (vertex 0 to 1), side 1 from vertex 1
  // to 2, side 2 from vertex 2 back to 0. Both at the same scale when it fits, so the picture is true.
  const [a, b, c] = small;
  const tx = (a * a + c * c - b * b) / (2 * a), ty = Math.sqrt(Math.max(0, c * c - tx * tx));
  const minX = Math.min(0, tx), maxX = Math.max(a, tx);
  const uBig = Math.min(180 / ((maxX - minX) * k), 82 / (ty * k));
  const uSmall = Math.max(uBig, 48 / Math.max(maxX - minX, ty));
  const BASE = 124;
  const tri = (x0: number, u: number) => [[x0 - minX * u, BASE], [x0 + (a - minX) * u, BASE], [x0 + (tx - minX) * u, BASE - ty * u]] as [number, number][];
  const A = tri(24, uSmall), B = tri(24 + (maxX - minX) * uSmall + 44, uBig * k);
  const known = 0;
  const captions =
    ask === "k"
      ? [`שני משולשים דומים: אותה צורה, גודל אחר.`, `משווים צלע מתאימה: ${m(`${fmt(big[0])} ÷ ${fmt(small[0])} = ${fmt(k)}`)}.`, `יחס הדמיון: ${m(fmt(k))}. כל צלע גדולה פי ${m(fmt(k))}.`]
      : [`שני משולשים דומים: אותה צורה, גודל אחר.`, `יחס הדמיון מהצלע הידועה: ${m(`${fmt(big[known])} ÷ ${fmt(small[known])} = ${fmt(k)}`)}.`, `הצלע המבוקשת: ${m(`${fmt(small[ask])} × ${fmt(k)} = ${fmt(big[ask])}`)}.`];
  // Each side's number sits just outside its edge, along the edge's outward normal.
  const label = (pts: [number, number][], vals: string[], color: string) =>
    pts.map((v, i) => {
      if (!vals[i]) return null;
      const w = pts[(i + 1) % 3];
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      const mx = (v[0] + w[0]) / 2, my = (v[1] + w[1]) / 2;
      let nx = w[1] - v[1], ny = v[0] - w[0];
      const len = Math.hypot(nx, ny) || 1;
      nx /= len; ny /= len;
      if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
      return <Num key={i} x={mx + nx * 11} y={my + ny * 11 + 4} size={12} fill={color}>{vals[i]}</Num>;
    });
  // A side that is not a whole or half number (a shadow's slant) is left unlabelled.
  const shown = (v: number) => (Number.isInteger(v * 2) ? fmt(v) : "");
  return {
    beats: 3,
    h: 144,
    captions,
    draw: (p) => (
      <>
        <path d={`M ${A.map((v) => v.join(" ")).join(" L ")} Z`} fill={PINK_L} stroke={INK} strokeWidth={2} />
        <path d={`M ${B.map((v) => v.join(" ")).join(" L ")} Z`} fill={PURPLE_L} stroke={INK} strokeWidth={2} />
        {label(A, small.map(shown), PINK)}
        {label(B, big.map((v, i) => (ask === i && p < 2 ? "?" : ask === "k" || i === known || p >= 2 ? shown(v) : "")), PURPLE)}
        {p >= 1 && (
          <g>
            <path d={`M ${A[2][0]} ${BASE - ty * uSmall - 10} Q ${(A[2][0] + B[2][0]) / 2} 4 ${B[2][0] - 8} ${BASE - ty * uBig * k - 6}`} fill="none" stroke={ORANGE} strokeWidth={1.6} strokeDasharray="4 3" />
            <Num x={(A[2][0] + B[2][0]) / 2} y={22} size={15} fill={ORANGE}>{`× ${fmt(k)}`}</Num>
          </g>
        )}
      </>
    ),
  };
}

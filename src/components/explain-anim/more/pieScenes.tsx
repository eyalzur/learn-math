import { W } from "../geometry";
import { captionByMarks, type Scene } from "../sceneKit";
import { PINK, PURPLE, at, lin, m } from "./kit";

/**
 * A pie that is cut in front of the child, comes apart, and comes back together (owner, 2026-12-13: "כשזה
 * פאי... תחלק אותה ל-32 חלקים... תתחיל להרכיב חלקים ביחד, בסוף תכתוב כמה היה שם מתוך כמה";
 * docs/features/stairs-pie-animations). Pure functions of p, like every scene.
 */

const f = (n: number, d: number) => m(`${n}/${d}`);
const PALE = "#fde7f1";
const PH = 170; // drawing height
const CY = 84;

/** The most slices a pie is cut into before it is too thin to see; past it the bars stay. */
export const PIE_MAX = 36;

interface Pies { n: number; r: number; cx: (pie: number) => number }
function pies(n: number): Pies {
  const r = n === 1 ? 66 : n === 2 ? 56 : 44;
  const gap = n === 1 ? 0 : (W - 24) / n;
  return { n, r, cx: (i) => (n === 1 ? W / 2 : 12 + gap * (i + 0.5)) };
}

/** Slice i of `den` around (cx, cy), pushed out from the middle by `out` px. */
function slicePath(cx: number, cy: number, r: number, den: number, i: number, out: number) {
  if (den === 1) return { d: `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`, ox: 0, oy: 0 };
  const a0 = -Math.PI / 2 + (2 * Math.PI * i) / den, a1 = a0 + (2 * Math.PI) / den, mid = (a0 + a1) / 2;
  const ox = Math.cos(mid) * out, oy = Math.sin(mid) * out;
  const x0 = cx + ox, y0 = cy + oy;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return {
    d: `M ${x0} ${y0} L ${x0 + r * Math.cos(a0)} ${y0 + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${x0 + r * Math.cos(a1)} ${y0 + r * Math.sin(a1)} Z`,
    ox: Math.cos(mid), oy: Math.sin(mid),
  };
}

interface SliceLook { fill: string; scale?: number; fly?: number; opacity?: number }

/** Every slice of every pie; `look(g)` for slice g (counted across the pies) says how it looks. */
function PieSlices({ P, den, out, cut, look }: { P: Pies; den: number; out: number; cut: number; look: (g: number) => SliceLook }) {
  const items = [];
  for (let pie = 0; pie < P.n; pie++) {
    const cx = P.cx(pie);
    for (let i = 0; i < den; i++) {
      const g = pie * den + i;
      const L = look(g);
      const fly = L.fly ?? 0;
      const s = slicePath(cx, CY, P.r, den, i, out + fly * 70);
      const sc = L.scale ?? 1;
      // Scale a slice around its own middle, so a "pop" grows it in place.
      const a = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / den;
      const mx = cx + Math.cos(a) * P.r * 0.55 + s.ox * (out + fly * 70), my = CY + Math.sin(a) * P.r * 0.55 + s.oy * (out + fly * 70);
      items.push(
        <path key={g} d={s.d} fill={L.fill} opacity={L.opacity ?? 1}
          stroke="#fff" strokeWidth={cut > 0 ? 1.6 * cut + 0.4 : 0} strokeLinejoin="round"
          transform={sc === 1 ? undefined : `translate(${mx} ${my}) scale(${sc}) translate(${-mx} ${-my})`} />,
      );
    }
    // The whole pie's rim, so it reads as one pie before it is cut.
    items.push(<circle key={`rim${pie}`} cx={cx} cy={CY} r={P.r + out} fill="none" stroke="#f3b6d1" strokeWidth={1.5} opacity={Math.max(0, 1 - out / 4)} />);
  }
  return <>{items}</>;
}

/** The knife's cuts: lines from the middle out, drawn as `t` goes 0..1, one after another. */
function Cuts({ P, den, t }: { P: Pies; den: number; t: number }) {
  if (t <= 0 || t >= 1 || den < 2) return null;
  const lines = [];
  for (let pie = 0; pie < P.n; pie++) {
    for (let i = 0; i < den; i++) {
      const k = (pie * den + i) / (P.n * den);
      const len = Math.max(0, Math.min(1, (t - k * 0.7) / 0.3));
      if (!len) continue;
      const a = -Math.PI / 2 + (2 * Math.PI * i) / den;
      const cx = P.cx(pie);
      lines.push(<line key={`${pie}-${i}`} x1={cx} y1={CY} x2={cx + Math.cos(a) * P.r * len} y2={CY + Math.sin(a) * P.r * len} stroke="#fff" strokeWidth={2} strokeLinecap="round" />);
    }
  }
  return <>{lines}</>;
}

/** A small bounce for a slice that just got its colour: 0 → a little too big → 1. */
const pop = (t: number) => (t <= 0 ? 1 : t >= 1 ? 1 : 1 + 0.18 * Math.sin(Math.PI * t) * (1 - t));

/**
 * a/d + b/d (or −) with the same denominator, on pies: the pie is cut into d slices that come apart, a slices
 * get their colour, b slices fly in (or out), and they all come back together — "how many out of how many".
 * Null when it needs more than three pies or slices too thin to see (the bars stay then).
 */
export function pieAddScene(A: number, B: number, op: "+" | "-", den: number): Scene | null {
  const res = op === "+" ? A + B : A - B;
  const need = Math.max(1, Math.ceil(Math.max(A, op === "+" ? res : A) / den));
  if (need > 3 || den > PIE_MAX || res < 0) return null;
  const P = pies(need);
  const sign = op === "+" ? "+" : "−";
  const wholes = need === 1 ? "את העוגה" : need === 2 ? "שתי עוגות" : "שלוש עוגות";
  const captions = [
    `חותכים ${wholes} ל-${m(String(den))} חלקים שווים.`,
    `${f(A, den)}: צובעים ${m(String(A))} חלקים.`,
    op === "+" ? `מוסיפים ${f(B, den)}: עוד ${m(String(B))} חלקים מצטרפים.` : `מורידים ${f(B, den)}: ${m(String(B))} חלקים עפים.`,
    `${m(String(res))} חלקים מתוך ${m(String(den))}: ${m(`${A}/${den} ${sign} ${B}/${den} = ${res}/${den}`)}`,
  ];
  return {
    beats: 4,
    h: PH,
    captions,
    captionAt: captionByMarks(captions, [0, 1, 2, 3]),
    draw: (p) => {
      const cut = lin(p, 0.15, 0.7);
      // Apart after the cut, back together at the end.
      const out = 7 * at(p, 0.8, 0.3) * (1 - at(p, 3, 0.6));
      return (
        <>
          <PieSlices P={P} den={den} out={out} cut={cut >= 1 ? 1 : 0} look={(g) => {
            const own = g < A;
            const shade = lin(p, 1 + (g / Math.max(1, A)) * 0.6, 0.25);
            if (op === "+") {
              if (own) return { fill: shade > 0 ? PINK : PALE, scale: pop(shade) };
              if (g < A + B) {
                const j = g - A;
                const t = at(p, 2 + (j / Math.max(1, B)) * 0.5, 0.45);
                return { fill: t > 0 ? PURPLE : PALE, fly: t > 0 ? 1 - t : 0, opacity: t > 0 ? Math.min(1, 0.2 + t) : 1 };
              }
              return { fill: PALE };
            }
            // Taking away: the last B coloured slices fly off and leave a pale hole.
            if (own && g >= A - B) {
              const j = A - 1 - g;
              const t = at(p, 2 + (j / Math.max(1, B)) * 0.5, 0.45);
              if (t <= 0) return { fill: shade > 0 ? PINK : PALE, scale: pop(shade) };
              return { fill: PINK, fly: t, opacity: 1 - t };
            }
            return own ? { fill: shade > 0 ? PINK : PALE, scale: pop(shade) } : { fill: PALE };
          }} />
          {op === "-" && p >= 2 && (
            // Where the slices were: pale, dashed, so the hole is still there to count.
            <PieSlices P={P} den={den} out={out} cut={1} look={(g) => (g >= A - B && g < A ? { fill: "none", opacity: lin(p, 2.2, 0.5) } : { fill: "none", opacity: 0 })} />
          )}
          <Cuts P={P} den={den} t={cut} />
        </>
      );
    },
  };
}

/**
 * num/den = res/toDen on a pie. Expanding: every slice is cut again into k; reducing: every k slices join into one.
 * The coloured part never changes size. Null when the slices would be too thin to see.
 */
export function pieEquivScene(num: number, den: number, toDen: number): Scene | null {
  if (Math.max(den, toDen) > PIE_MAX || num > den) return null;
  const up = toDen > den;
  const k = up ? toDen / den : den / toDen;
  const res = (num * toDen) / den;
  const P = pies(1);
  const captions = up
    ? [`${f(num, den)}: ${m(String(num))} חלקים מתוך ${m(String(den))}.`, `חותכים כל חלק ל-${m(String(k))}: עכשיו יש ${m(String(toDen))} חלקים.`, `הצבוע לא השתנה: ${m(String(res))} חלקים מתוך ${m(String(toDen))}. ${m(`${num}/${den} = ${res}/${toDen}`)}`]
    : [`${f(num, den)}: ${m(String(num))} חלקים מתוך ${m(String(den))}.`, `מחברים כל ${m(String(k))} חלקים לחלק אחד גדול: עכשיו יש ${m(String(toDen))} חלקים.`, `הצבוע לא השתנה: ${m(String(res))} חלקים מתוך ${m(String(toDen))}. ${m(`${num}/${den} = ${res}/${toDen}`)}`];
  const fine = Math.max(den, toDen), coarse = Math.min(den, toDen);
  const per = fine / coarse;
  return {
    beats: 3,
    h: PH,
    captions,
    captionAt: captionByMarks(captions, [0, 1, 2]),
    draw: (p) => {
      const shade = lin(p, 0.3, 0.5);
      // Expanding: the knife cuts every slice again (1 → 1.7), the fine slices come apart and back (1.75 → 2.5).
      // Reducing: the fine slices come apart and back (0.7 → 1.3), then the cuts between them fade (1.3 → 1.9).
      const fineCut = up ? lin(p, 1, 0.7) : 1 - lin(p, 1.3, 0.6);
      const fineNow = up ? p >= 1.7 : p < 1.3;
      const out = up ? 6 * at(p, 1.75, 0.25) * (1 - at(p, 2, 0.5)) : 6 * at(p, 0.7, 0.25) * (1 - at(p, 1, 0.3));
      const slices = fineNow ? fine : coarse;
      const shadedNow = fineNow ? (up ? num * k : num) : (up ? num : res);
      return (
        <>
          <PieSlices P={P} den={slices} out={out} cut={1} look={(g) => ({ fill: g < shadedNow && shade > 0 ? PINK : PALE, scale: g < shadedNow ? pop(shade) : 1 })} />
          {!fineNow && fineCut > 0 && fineCut < 1 + (up ? 0 : 1) && Array.from({ length: fine }, (_, i) => {
            if (i % per === 0) return null;
            const a = -Math.PI / 2 + (2 * Math.PI * i) / fine;
            const len = up ? fineCut : 1;
            return <line key={i} x1={W / 2} y1={CY} x2={W / 2 + Math.cos(a) * P.r * len} y2={CY + Math.sin(a) * P.r * len} stroke="#fff" strokeWidth={1.6} opacity={up ? 1 : fineCut} strokeLinecap="round" />;
          })}
        </>
      );
    },
  };
}

import type { ShapeAttr, ShapeName } from "../../data/shapeFacts";

/**
 * A flat shape or a solid, and the parts of it a question counts (sides, corners, faces,
 * edges), each with where its number goes. Pure geometry here, drawing below: the scene
 * says how many parts are lit, this draws them lit and numbered.
 */

type Pt = readonly [number, number];
export interface Part {
  /** A side or edge: a line. A face: a closed polygon or an ellipse path. A corner: a point. */
  kind: "line" | "area" | "point";
  d?: string;
  at: Pt;
  /** Where its number is written. */
  label: Pt;
  /** Behind the solid: drawn fainter. */
  hidden?: boolean;
}

export interface Figure {
  /** The shape itself, drawn first. */
  body: { d: string; hidden?: boolean }[];
  parts: Part[];
  /** For a count of 0: a point that goes once around the shape, t 0..1. */
  around: (t: number) => Pt;
}

const path = (pts: readonly Pt[], close = true) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")}${close ? " Z" : ""}`;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** A point pushed `by` away from the centre, for a label outside the shape. */
const out = (p: Pt, c: Pt, by: number): Pt => {
  const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1;
  return [p[0] + (dx / l) * by, p[1] + (dy / l) * by];
};
const regular = (n: number, cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
const centroid = (pts: readonly Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const ellipse = (cx: number, cy: number, rx: number, ry: number, half?: "front" | "back") => {
  if (!half) return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
  return half === "front" ? `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}` : `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
};

function polygonFigure(pts: Pt[], c: Pt, attr: ShapeAttr): Figure {
  const n = pts.length;
  const sides: Part[] = pts.map((p, i) => {
    const q = pts[(i + 1) % n];
    return { kind: "line", d: path([p, q], false), at: mid(p, q), label: out(mid(p, q), c, 14) };
  });
  const corners: Part[] = pts.map((p) => ({ kind: "point", at: p, label: out(p, c, 15) }));
  return {
    body: [{ d: path(pts) }],
    parts: attr === "צלעות" ? sides : corners,
    around: (t) => {
      const k = t * n, i = Math.min(n - 1, Math.floor(k)), f = k - i, p = pts[i], q = pts[(i + 1) % n];
      return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    },
  };
}

function cubeFigure(cx: number, cy: number, s: number, attr: ShapeAttr): Figure {
  const L = s * 1.15, d = L * 0.42;
  const x0 = cx - L / 2 - d / 2, y0 = cy - L / 2 + d / 2;
  const f: Pt[] = [[x0, y0], [x0 + L, y0], [x0 + L, y0 + L], [x0, y0 + L]];
  const b: Pt[] = f.map(([x, y]) => [x + d, y - d]);
  const c: Pt = [cx, cy];
  // b[3] (back, bottom, left) is the corner you cannot see; everything that meets it is hidden.
  const edge = (p: Pt, q: Pt, hidden = false): Part => ({ kind: "line", d: path([p, q], false), at: mid(p, q), label: out(mid(p, q), c, 11), hidden });
  const edges: Part[] = [
    edge(f[0], f[1]), edge(f[1], f[2]), edge(f[2], f[3]), edge(f[3], f[0]),
    edge(b[0], b[1]), edge(b[1], b[2]), edge(b[2], b[3], true), edge(b[3], b[0], true),
    edge(f[0], b[0]), edge(f[1], b[1]), edge(f[2], b[2]), edge(f[3], b[3], true),
  ];
  const face = (pts: Pt[], hidden = false): Part => ({ kind: "area", d: path(pts), at: centroid(pts), label: centroid(pts), hidden });
  const faces: Part[] = [
    face(f), face([f[0], f[1], b[1], b[0]]), face([f[1], b[1], b[2], f[2]]),
    face(b, true), face([f[3], f[2], b[2], b[3]], true), face([f[0], b[0], b[3], f[3]], true),
  ];
  const corners: Part[] = [...f, ...b].map((p, i) => ({ kind: "point", at: p, label: out(p, c, 13), hidden: i === 7 }));
  return {
    body: [
      { d: path(f) }, { d: path([f[0], b[0], b[1], f[1]]) }, { d: path([f[1], b[1], b[2], f[2]]) },
      { d: path([b[2], b[3], b[0]], false), hidden: true }, { d: path([f[3], b[3]], false), hidden: true },
    ],
    parts: attr === "פאות" ? faces : attr === "מקצועות" ? edges : corners,
    around: (t) => [cx + s * Math.cos(2 * Math.PI * t - Math.PI / 2), cy + s * Math.sin(2 * Math.PI * t - Math.PI / 2)],
  };
}

function cylinderFigure(cx: number, cy: number, s: number): Figure {
  const rx = s * 0.62, ry = s * 0.2, hh = s * 0.62;
  const top = cy - hh, bot = cy + hh;
  return {
    body: [
      // The silhouette: both sides, the near half of the bottom rim, the far half of the top.
      { d: `M ${cx - rx} ${top} L ${cx - rx} ${bot} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bot} L ${cx + rx} ${top} A ${rx} ${ry} 0 0 0 ${cx - rx} ${top} Z` },
      { d: ellipse(cx, top, rx, ry) }, { d: ellipse(cx, bot, rx, ry, "back"), hidden: true },
    ],
    parts: [
      { kind: "area", d: ellipse(cx, top, rx, ry), at: [cx, top], label: [cx, top + 1] },
      { kind: "area", d: ellipse(cx, bot, rx, ry), at: [cx, bot], label: [cx, bot + 1], hidden: true },
    ],
    // Around the top rim: no corner anywhere on it.
    around: (t) => [cx + rx * Math.cos(2 * Math.PI * t + Math.PI), top + ry * Math.sin(2 * Math.PI * t + Math.PI)],
  };
}

export function figureFor(shape: ShapeName, attr: ShapeAttr, cx: number, cy: number, s: number): Figure {
  const c: Pt = [cx, cy];
  switch (shape) {
    case "משולש": return polygonFigure(regular(3, cx, cy + s * 0.15, s * 1.05), c, attr);
    case "ריבוע": { const a = s * 0.75; return polygonFigure([[cx - a, cy - a], [cx + a, cy - a], [cx + a, cy + a], [cx - a, cy + a]], c, attr); }
    case "מלבן": { const w = s * 1.05, h = s * 0.6; return polygonFigure([[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]], c, attr); }
    case "מחומש": return polygonFigure(regular(5, cx, cy + s * 0.05, s * 0.9), c, attr);
    case "משושה": return polygonFigure(regular(6, cx, cy, s * 0.88), c, attr);
    case "עיגול": case "כדור": {
      const r = s * 0.85;
      return {
        body: shape === "כדור"
          ? [{ d: ellipse(cx, cy, r, r) }, { d: ellipse(cx, cy, r, r * 0.3, "front") }, { d: ellipse(cx, cy, r, r * 0.3, "back"), hidden: true }]
          : [{ d: ellipse(cx, cy, r, r) }],
        parts: [],
        around: (t) => [cx + r * Math.cos(2 * Math.PI * t - Math.PI / 2), cy + r * Math.sin(2 * Math.PI * t - Math.PI / 2)],
      };
    }
    case "קוביה": return cubeFigure(cx, cy, s, attr);
    case "גליל": return cylinderFigure(cx, cy, s);
  }
}

/**
 * Draws a figure with its first `lit` parts lit and numbered from `first`. A fractional
 * `lit` fades the current part in. `trace` (0..1) moves a finger around a shape with
 * nothing to count.
 */
export function ShapeFigure({ fig, tone, lit, first = 1, trace, on = 1 }: { fig: Figure; tone: "pink" | "purple"; lit: number; first?: number; trace?: number; on?: number }) {
  const finger = trace !== undefined && trace > 0 && trace < 1 ? fig.around(trace) : null;
  return (
    <g opacity={on} className={`na-fig ${tone}`}>
      {fig.body.map((b, i) => (
        <path key={i} className={b.hidden ? "na-fig-body hidden" : i === 0 ? "na-fig-body main" : "na-fig-body"} d={b.d} />
      ))}
      {fig.parts.map((part, i) => {
        const a = Math.min(1, Math.max(0, lit - i));
        if (a <= 0) return null;
        const cls = part.hidden ? " hidden" : "";
        return (
          <g key={i} opacity={a}>
            {part.kind === "line" && <path className={`na-part-line${cls}`} d={part.d} />}
            {part.kind === "area" && <path className={`na-part-area${cls}`} d={part.d} />}
            {part.kind === "point" && <circle className={`na-part-dot${cls}`} cx={part.at[0]} cy={part.at[1]} r={4.5} />}
            <text className={`na-partnum${cls}`} x={part.label[0]} y={part.label[1] + 4}>{first + i}</text>
          </g>
        );
      })}
      {finger && <circle className="na-finger" cx={finger[0]} cy={finger[1]} r={6} />}
    </g>
  );
}

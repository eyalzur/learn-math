import { layoutCubes, type CubeRowSpec, type CubeLook } from "../../data/cubes";
import type { Scale } from "./geometry";

export type Tone = "pink" | "purple";

/** Fill per tone and look. Explicit, not a CSS cascade: a highlighted cube can never be repainted by its ten. */
const FILL: Record<Tone, { plain: string; joined: string }> = {
  pink: { plain: "#ff9fca", joined: "#ff6fae" },
  purple: { plain: "#b7a4f5", joined: "#8b6fe8" },
};
const LOOK_FILL: Partial<Record<CubeLook, string>> = { highlight: "#ffc93c", dim: "#e7dce3", removed: "none" };

const HEIGHT = 16;
const GAP = 1.5;

/**
 * A row of cubes under a number line. Give it a count from outside; `layoutCubes` decides
 * everything else (which cubes join into a ten, which are highlighted), and this only draws.
 */
export function CubeRow({ sc, y, tone, ...spec }: CubeRowSpec & { sc: Scale; y: number; tone: Tone }) {
  const { cubes, tenLabels } = layoutCubes(spec);
  const { x } = sc;
  return (
    <g>
      {cubes.map((c) => {
        const gap = c.joined ? 0 : GAP;
        const other: Tone = tone === "pink" ? "purple" : "pink";
        const fill =
          c.look === "added"
            ? FILL[other][c.joined ? "joined" : "plain"]
            : LOOK_FILL[c.look] ?? (c.joined ? FILL[tone].joined : FILL[tone].plain);
        return (
          <rect
            key={c.k}
            className={`na-cube${c.look === "highlight" ? " hl" : c.look === "removed" ? " gone" : ""}`}
            x={x(c.from) + gap}
            y={y - (1 - c.alpha) * 10}
            width={x(c.to) - x(c.from) - gap * 2}
            height={HEIGHT}
            rx={c.joined ? 0 : 3}
            fill={fill}
            opacity={c.alpha}
          />
        );
      })}
      {tenLabels.map((v) => (
        <text key={v} className="na-tenlabel" x={x(v)} y={y + HEIGHT / 2 + 4}>
          10
        </text>
      ))}
    </g>
  );
}

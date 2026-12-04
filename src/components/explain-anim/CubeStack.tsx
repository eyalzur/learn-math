import { layoutCubes, type CubeRowSpec } from "../../data/cubes";
import { cubeFill, cubeClass, type Tone } from "./CubeRow";

/**
 * A cube row standing up: cube 1 at the bottom. The same rules as CubeRow (layoutCubes
 * decides joins and looks, cubeFill the colours) — a complete ten is a rod, ten units in a
 * column are exactly as tall as one.
 */
export function CubeStack({ x, bottom, cell, width, tone, ...spec }: CubeRowSpec & { x: number; bottom: number; cell: number; width: number; tone: Tone }) {
  const { cubes, tenLabels } = layoutCubes(spec);
  return (
    <g>
      {cubes.map((c) => {
        const gap = c.joined ? 0 : 1;
        return (
          <rect
            key={c.k}
            className={cubeClass(c)}
            x={x + gap * 0.5}
            y={bottom - c.to * cell + gap - (1 - c.alpha) * 8}
            width={width - gap}
            height={cell - gap * 2}
            rx={c.joined ? 0 : 2}
            fill={cubeFill(tone, c)}
            opacity={c.alpha}
          />
        );
      })}
      {tenLabels.map((v) => (
        <text key={v} className="na-tenlabel small" transform={`translate(${x + width / 2 + 3} ${bottom - v * cell}) rotate(-90)`}>
          10
        </text>
      ))}
    </g>
  );
}

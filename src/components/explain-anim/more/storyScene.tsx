import type { MoreAnimation } from "../../../data/moreAnim";
import type { Scene } from "../sceneKit";
import { INK, ORANGE, TONES, at } from "./kit";

/**
 * A word problem told with cubes (docs/features/all-grades-topics): the cubes that were
 * there, the cubes that came (another colour, at their own beat), and the cubes that left —
 * the last ones, crossed out. Rows of `per` (10 shows the tens; a group size shows the groups).
 * The count of what is left appears at the end. Rows fill from the right, as a Hebrew reader counts.
 */
export function cubeStoryScene(q: Extract<MoreAnimation, { kind: "cubeStory" }>): Scene {
  const { parts, take, per, captions } = q;
  const total = parts.reduce((t, x) => t + x.n, 0);
  const left = total - take;
  const takeBeat = q.takeBeat ?? parts.reduce((b, x) => Math.max(b, x.beat), 0) + 1;
  const rows = Math.ceil(total / per);
  const cell = Math.min(24, 300 / per, 170 / rows);
  // Rows of 10 get a small gap after five, like a ten-frame, so a row is easy to read at a glance.
  const gap = per === 10 ? 6 : 0;
  const x0 = 180 - (per * cell + gap) / 2, y0 = 10;
  // Filled from the right, the way a Hebrew reader counts.
  const colX = (col: number) => x0 + (per - 1 - col) * cell + (per === 10 && col < 5 ? gap : 0);
  // Every cube with its part's colour and the beat it arrives at; within a part they come one after another.
  const cubes = parts.flatMap((part) => Array.from({ length: part.n }, (_, i) => ({ tone: part.tone, beat: part.beat, i, n: part.n })));
  const lastBeat = captions.length - 1;
  return {
    beats: captions.length,
    h: y0 + rows * cell + 34,
    captions,
    draw: (p) => (
      <>
        {cubes.map((c, k) => {
          const show = at(p, c.beat + (0.6 * c.i) / Math.max(1, c.n), 0.25);
          if (show <= 0) return null;
          const x = colX(k % per), y = y0 + Math.floor(k / per) * cell;
          const gone = take > 0 && k >= left ? at(p, takeBeat + (0.5 * (k - left)) / take, 0.3) : 0;
          return (
            <g key={k} opacity={show * (1 - 0.65 * gone)}>
              <rect x={x + 1.5} y={y + 1.5} width={cell - 3} height={cell - 3} rx={Math.min(4, cell / 5)} fill={TONES[c.tone]} />
              {gone > 0 && <path d={`M ${x + 4} ${y + 4} L ${x + cell - 4} ${y + cell - 4} M ${x + cell - 4} ${y + 4} L ${x + 4} ${y + cell - 4}`} stroke={ORANGE} strokeWidth={2.4} strokeLinecap="round" opacity={gone} />}
            </g>
          );
        })}
        {p >= lastBeat && (
          <text className="na-q" x={180} y={y0 + rows * cell + 26} direction="ltr" fill={INK} opacity={at(p, lastBeat, 0.4)}>{left}</text>
        )}
      </>
    ),
  };
}

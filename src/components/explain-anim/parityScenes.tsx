import { LINE_Y, clamp01, ease } from "./geometry";
import { Hop, Ring } from "./marks";
import { lineScale, SpanAxis } from "./lineKit";
import { captionByMarks, thenMath, type Scene } from "./sceneKit";

/**
 * Even and odd as pairs of cubes, and sequences as equal hops on the line (grade 2).
 */

/** n cubes put into pairs (columns of two); one left alone means odd. Then cubes are added up to the next number that is even/odd as asked. */
export function pairsScene(n: number, want: "even" | "odd"): Scene {
  const target = n + 1 + ((n + 1) % 2 === (want === "even" ? 0 : 1) ? 0 : 1);
  const cols = Math.ceil(target / 2), pitch = Math.min(28, 330 / cols), x0 = 180 - (cols * pitch) / 2;
  const word = (v: number) => (v % 2 === 0 ? "זוגי" : "אי-זוגי");
  const captions = [
    `${n} קוביות. מסדרים אותן בזוגות.`,
    n % 2 === 0 ? `לכל קוביה יש זוג: ${n} הוא זוגי.` : `קוביה אחת נשארה בלי זוג: ${n} הוא אי-זוגי.`,
    `מוסיפים קוביה: ${n + 1} הוא ${word(n + 1)}.`,
    ...(target === n + 2 ? [`עוד קוביה: ${n + 2} הוא ${word(n + 2)}.`] : []),
    `המספר ה${want === "even" ? "זוגי" : "אי-זוגי"} הבא הוא ${target}.`,
  ];
  const end = captions.length - 1;
  return {
    beats: end + 1,
    h: 96,
    captions,
    draw: (p) => {
      const shown = p < 2 ? n : p < 3 ? n + 1 : target;
      const pairUp = ease(p - 0.3);
      return (
        <>
          {Array.from({ length: shown }, (_, i) => {
            const added = i >= n;
            const col = Math.floor(i / 2), row = i % 2;
            // Before pairing: one long row; after: columns of two.
            const lx = 180 - (Math.min(shown, 16) * 19) / 2 + (i % 16) * 19, ly = 30 + Math.floor(i / 16) * 20;
            const px = x0 + col * pitch, py = 14 + row * 26;
            const x = added ? px : lx + (px - lx) * pairUp, y = added ? py : ly + (py - ly) * pairUp;
            const alone = !added && p >= 1 && p < 2 && n % 2 === 1 && i === n - 1;
            const a = added ? ease((p - (i === n ? 2 : 3)) / 0.5) : ease(p / 0.4);
            return (
              <rect key={i} className={`na-cube${alone ? " hl" : ""}`} x={x} y={y - (1 - a) * 10} width={pitch - 4} height={22} rx={3} opacity={a}
                fill={alone ? "#ffc93c" : added ? "#b7a4f5" : "#ff9fca"} />
            );
          })}
          {p >= end && <text className="na-q small" x={180} y={86}>{target}</text>}
        </>
      );
    },
  };
}
/** A sequence as equal hops on the line; the missing number is a "?" until the last hop lands on it. */
export function sequenceScene(terms: number[], gap: number): Scene {
  const step = terms[1] - terms[0];
  const lo = Math.min(...terms), hi = Math.max(...terms);
  const sc = lineScale(lo - Math.abs(step) / 2, hi + Math.abs(step) / 2);
  const dir = step > 0 ? "עולה" : "יורדת";
  const s = Math.abs(step), sign = step > 0 ? "+" : "−";
  const captions = [
    `המספרים של הסדרה על הקו. במקום אחד חסר מספר.`,
    `בכל צעד הסדרה ${dir} ב-${s}.`,
    thenMath(`קופצים ${s} מ-${terms[gap - 1]}:`, `${terms[gap - 1]} ${sign} ${s} = ${terms[gap]}`),
  ];
  return {
    beats: 3,
    h: 104,
    captions,
    captionAt: captionByMarks(captions, [0, 1, 2]),
    draw: (p) => (
      <>
        <SpanAxis sc={sc} lo={lo - s / 2} hi={hi + s / 2} marks={terms.filter((_, i) => i !== gap || p >= 2.6)} strong={p >= 2.6 ? [terms[gap]] : []} />
        {p < 2.6 && <text className="na-q" x={sc.x(terms[gap])} y={LINE_Y + 28}>?</text>}
        {terms.slice(1).map((v, j) => {
          const i = j + 1;
          if (i === gap || (i - 1 === gap && p < 2.6)) return null;
          return <Hop key={i} sc={sc} from={terms[i - 1]} to={v} t={clamp01((p - 1 - j * 0.15) / 0.5)} label={`${sign}${s}`} />;
        })}
        <Hop sc={sc} from={terms[gap - 1]} to={terms[gap]} t={clamp01((p - 2) / 0.6)} label={`${sign}${s}`} />
        {p >= 2.6 && (
          <>
            <Ring sc={sc} v={terms[gap]} />
          </>
        )}
      </>
    ),
  };
}

import { matPlan, matStacks, resultKnown, digitsOf, type MatOp, type MatStack, type MatStep } from "../../data/placeMat";
import { CubeStack } from "./CubeStack";
import { beatT, clamp01, ease, W } from "./geometry";
import { captionByMarks, ltr, thenMath, type Scene } from "./sceneKit";

/**
 * Addition and subtraction up to 100, the way the written steps do it: a place-value table
 * with the exercise written in columns at the top, and the mat under it — rods in the tens,
 * a column of cubes in the units. Each step works in one column; the answer's digits are
 * written in as their column is done. The model (what is on the mat after each step) is
 * src/data/placeMat.ts; this only draws it and moves it.
 */

const H = 214;
/** Column centres of the written exercise, and the line between the zones. */
const TX = 98, UX = 232, DIVIDE = 192;
const ROW_A = 46, ROW_B = 72, RULE = 80, ROW_R = 104;
/** The mat: rods and unit columns stand on this line. */
const FLOOR = H - 8, CELL = 9, ROD_W = 11;
const slotX = (s: MatStack) => (s.zone === "tens" ? 24 + s.slot * 15 : 214 + s.slot * 24);

const tensWord = (n: number) => (n === 1 ? "עשרת אחת" : `${n} עשרות`);
const unitsWord = (n: number) => (n === 1 ? "יחידה אחת" : `${n} יחידות`);
const andUnits = (n: number) => (n === 1 ? "ויחידה אחת" : `ו-${n} יחידות`);
const parts = (n: number) => {
  const [t, u] = digitsOf(n);
  if (t === 0) return unitsWord(u);
  return u === 0 ? tensWord(t) : `${tensWord(t)} ${andUnits(u)}`;
};

function stepCaption(op: MatOp, a: number, b: number, step: MatStep): string {
  const [at, au] = digitsOf(a), [bt, bu] = digitsOf(b);
  const plan = matPlan(op, a, b);
  if (op === "add") {
    const carries = plan.includes("carry");
    switch (step) {
      case "units": return thenMath(`מחברים יחידות עם יחידות.`, `${au} + ${bu} = ${au + bu}`);
      case "carry":
        return au + bu === 10
          ? `10 יחידות הן עשרת שלמה. היא עוברת לעשרות.`
          : thenMath(`${au + bu} יחידות: 10 מהן נהיות עשרת, והיא עוברת לעשרות.`, `${au + bu} = 10 + ${au + bu - 10}`);
      case "tens":
        return carries
          ? thenMath(`מחברים עשרות עם עשרות, יחד עם העשרת שעברה.`, `${at * 10}${bt ? ` + ${bt * 10}` : ""} + 10 = ${(at + bt + 1) * 10}`)
          : thenMath(`מחברים עשרות עם עשרות.`, `${at * 10} + ${bt * 10} = ${(at + bt) * 10}`);
      case "tensStay": return thenMath(`העשרות נשארות כמו שהן.`, `${at * 10} + ${au + bu} = ${a + b}`);
      default: return "";
    }
  }
  const borrows = plan.includes("borrow");
  const uFrom = borrows ? au + 10 : au, tFrom = borrows ? at - 1 : at;
  switch (step) {
    case "borrow":
      return thenMath(
        `${au === 0 ? "אין יחידות בכלל" : `${au === 1 ? "ביחידה אחת" : `ב-${au} יחידות`} אין מספיק`} כדי להוריד ${bu}. פורטים עשרת אחת ל-10 יחידות.`,
        `${a} = ${tFrom * 10} + ${uFrom}`,
      );
    case "units": return thenMath(`מורידים ${unitsWord(bu)} מהיחידות.`, `${uFrom} − ${bu} = ${uFrom - bu}`);
    case "tens": return thenMath(`מורידים ${tensWord(bt)} מהעשרות.`, `${tFrom * 10} − ${bt * 10} = ${(tFrom - bt) * 10}`);
    case "tensStay": return thenMath(`העשרות נשארות כמו שהן.`, `${at * 10} + ${au - bu} = ${a - b}`);
    default: return "";
  }
}

/** Which zone a step works in, for the soft band behind it. */
const stepZone = (s: MatStep): "tens" | "units" | null => (s === "tens" || s === "tensStay" ? "tens" : s === "units" ? "units" : null);

/** A stack part-way between two steps: slides if it changed zone, grows if it got cubes, fades in if new. */
function Moving({ from, to, t, index }: { from?: MatStack; to: MatStack; t: number; index: number }) {
  if (!from) {
    // New on the mat: rods drop in one after another; a new units column grows cube by cube.
    if (to.zone === "units") {
      return <CubeStack x={slotX(to)} bottom={FLOOR} cell={CELL} width={ROD_W} tone="pink" {...to.spec} shown={to.spec.count * clamp01(t / 0.85)} />;
    }
    const a = ease((t - index * 0.1) / 0.4);
    if (a <= 0) return null;
    return (
      <g opacity={a} transform={`translate(0 ${(1 - a) * -10})`}>
        <CubeStack x={slotX(to)} bottom={FLOOR} cell={CELL} width={ROD_W} tone="pink" {...to.spec} />
      </g>
    );
  }
  const carry = from.zone === "units" && to.zone === "tens";
  const lend = from.zone === "tens" && to.zone === "units";
  // Carry: join first, then slide. Borrow: slide first, then come apart.
  const move = carry ? ease((t - 0.35) / 0.6) : lend ? ease(t / 0.55) : ease(t);
  const switchAt = carry ? 0.3 : lend ? 0.65 : 0.35;
  const x = slotX(from) + (slotX(to) - slotX(from)) * move;
  const grew = to.spec.count > from.spec.count && !carry;
  const spec = t >= switchAt || grew ? to.spec : from.spec;
  const shown = grew ? from.spec.count + (to.spec.count - from.spec.count) * clamp01(t / 0.85) : undefined;
  return <CubeStack x={x} bottom={FLOOR} cell={CELL} width={ROD_W} tone="pink" {...spec} shown={shown} />;
}

export function columnScene(op: MatOp, a: number, b: number): Scene {
  const plan = matPlan(op, a, b);
  const sign = op === "add" ? "+" : "−";
  const result = op === "add" ? a + b : a - b;
  const [at, au] = digitsOf(a), [bt, bu] = digitsOf(b), [rt, ru] = digitsOf(result);
  const last = op === "add" ? ltr(`${a} + ${b} = ${result}`) : ltr(`${a} − ${b} = ${result}`);
  const captions = [`${a} זה ${parts(a)}.`, ...plan.map((s) => stepCaption(op, a, b, s)), last];
  const beats = plan.length + 2;
  const borrows = plan.includes("borrow"), carries = plan.includes("carry");

  return {
    beats,
    h: H,
    captions,
    captionAt: captionByMarks(captions, captions.map((_, i) => i)),
    draw: (p) => {
      // Beat 0 lays out the first number; beat i (1..plan) does step i; the last beat is the answer.
      const beat = Math.min(plan.length + 1, Math.floor(p));
      const done = Math.min(plan.length, Math.max(0, beat - 1));
      const inStep = beat >= 1 && beat <= plan.length;
      const t = inStep ? beatT(p, beat) : 1;
      const now = matStacks(op, a, b, inStep ? beat : done);
      const before = new Map(matStacks(op, a, b, inStep ? beat - 1 : done).map((s) => [s.key, s] as const));
      let newIndex = 0;
      const known = resultKnown(op, a, b, inStep && t > 0.6 ? beat : done);
      const stepDone = (s: MatStep) => plan.indexOf(s) >= 0 && plan.indexOf(s) < (inStep && t > 0.5 ? beat : done);
      const zone = inStep ? stepZone(plan[beat - 1]) : null;
      const intro = beat === 0 ? clamp01(p / 0.8) : 1;
      const final = p >= plan.length + 1;
      return (
        <>
          {zone && <rect className="na-zone" x={zone === "tens" ? 6 : DIVIDE + 6} y={4} width={zone === "tens" ? DIVIDE - 12 : W - DIVIDE - 12} height={H - 8} rx={12} />}
          <line className="na-divide" x1={DIVIDE} y1={8} x2={DIVIDE} y2={H - 6} />
          <text className="na-card-tag" x={TX} y={18}>עשרות</text>
          <text className="na-card-tag" x={UX} y={18}>יחידות</text>

          {/* The exercise, written in columns. */}
          <g opacity={intro}>
            <text className={`na-col-digit a${borrows && stepDone("borrow") ? " struck" : ""}`} x={TX} y={ROW_A}>{at}</text>
            {borrows && stepDone("borrow") && (
              <>
                <line className="na-strike" x1={TX - 9} y1={ROW_A - 6} x2={TX + 9} y2={ROW_A - 16} />
                <text className="na-col-small" x={TX + 17} y={ROW_A - 13}>{at - 1}</text>
                <text className="na-col-small" x={UX - 17} y={ROW_A - 12}>1</text>
              </>
            )}
            <text className="na-col-digit a" x={UX} y={ROW_A}>{au}</text>
            <text className="na-col-sign" x={30} y={ROW_B}>{sign}</text>
            {bt > 0 && <text className="na-col-digit b" x={TX} y={ROW_B}>{bt}</text>}
            <text className="na-col-digit b" x={UX} y={ROW_B}>{bu}</text>
            <line className="na-rule" x1={20} y1={RULE} x2={W - 70} y2={RULE} />
            {carries && stepDone("carry") && <text className="na-col-small carry" x={TX + 17} y={ROW_A - 13}>1</text>}
            {known.tens && rt > 0 && <text className="na-col-digit r" x={TX} y={ROW_R}>{rt}</text>}
            {known.units && <text className="na-col-digit r" x={UX} y={ROW_R}>{ru}</text>}
            {final && <rect className="na-answer-ring" x={TX - 24} y={ROW_R - 26} width={UX - TX + 48} height={34} rx={17} />}
          </g>

          {/* The mat. */}
          <line className="na-floor" x1={14} y1={FLOOR + 2} x2={W - 14} y2={FLOOR + 2} />
          {beat === 0
            ? matStacks(op, a, b, 0).map((s, i) => (
                <g key={s.key} opacity={ease((p - i * 0.08) / 0.5)}>
                  <CubeStack x={slotX(s)} bottom={FLOOR} cell={CELL} width={ROD_W} tone="pink" {...s.spec} />
                </g>
              ))
            : now.map((s) => {
                const from = before.get(s.key);
                return <Moving key={s.key} from={from} to={s} t={t} index={from ? 0 : newIndex++} />;
              })}
        </>
      );
    },
  };
}

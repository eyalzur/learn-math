import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId, wantsDecimal, round2 } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";

/**
 * "פונקציה קווית" (עומר, כיתה ח׳), built at runtime — see
 * docs/features/levels-as-practice/architecture.md.
 *
 * Five patterns read directly off the 30 written questions in `grade8.ts`: evaluating
 * `y` from `x`, evaluating with a subtraction, reading off the slope, reading off the
 * y-intercept, and solving for `x` given `y` — every expression wrapped in backticks so
 * it renders isolated inside the Hebrew sentence, same as the written questions.
 */

const freshId = makeFreshId("g8-linear-adaptive");

function makeQuestion(
  prompt: string,
  answer: number,
  hints: [string, string],
  steps: { label: string; math?: string }[],
  analogy: string,
  rng: Rng,
): Question {
  return { id: freshId(rng), topic: "פונקציה קווית", prompt, answer, hints, steps, analogy };
}

/** Pattern 1 — evaluate `y = Ax + B` at a given `x`. */
function evaluateAdd(rng: Rng): Question {
  const a = randInt(2, 7, rng);
  const b = randInt(1, 12, rng);
  const x = randInt(2, 9, rng);
  const answer = a * x + b;
  return makeQuestion(
    `בפונקציה \`y = ${a}x + ${b}\`, מה הערך של \`y\`, כאשר \`x\` שווה ל-\`${x}\`?`,
    answer,
    ["מציבים את הערך של `x` ומחשבים", `\`${a}\` כפול \`${x}\`, ועוד \`${b}\``],
    [{ label: `מציבים ${x} במקום x` }, { label: "", math: `${a} × ${x} + ${b} = ${answer}` }],
    `מונית שגובה ${b} שקל דמי פתיחה, ועוד ${a} שקלים לכל קילומטר — כמה עולה נסיעה של ${x} קילומטרים?`,
    rng,
  );
}

/** Pattern 2 — evaluate `y = Ax − B` at a given `x` (answer kept positive). */
function evaluateSubtract(rng: Rng): Question {
  const a = randInt(2, 7, rng);
  const x = randInt(3, 9, rng);
  const b = randInt(1, a * x - 1, rng);
  const answer = a * x - b;
  return makeQuestion(
    `בפונקציה \`y = ${a}x − ${b}\`, מה הערך של \`y\`, כאשר \`x\` שווה ל-\`${x}\`?`,
    answer,
    ["מציבים את הערך של `x` ומחשבים", `\`${a}\` כפול \`${x}\`, ואז פחות \`${b}\``],
    [
      { label: `מציבים ${x} במקום x` },
      { label: "", math: `${a} × ${x} = ${a * x}` },
      { label: "", math: `${a * x} − ${b} = ${answer}` },
    ],
    `חניון שגובה ${a} שקל לכל שעה, עם הנחה קבועה של ${b} שקל — כמה עולה חניה של ${x} שעות?`,
    rng,
  );
}

/** Pattern 3 — read the slope off `y = Ax + B`, sometimes negative. */
function readSlope(rng: Rng): Question {
  const negative = rng() < 0.4;
  const magnitude = randInt(2, 9, rng);
  const a = negative ? -magnitude : magnitude;
  const b = randInt(1, 12, rng);
  const slopeText = negative ? `−${magnitude}` : `${magnitude}`;
  return makeQuestion(
    `מה השיפוע של הישר \`y = ${slopeText}x + ${b}\`?`,
    a,
    ["השיפוע הוא המספר שצמוד ל-`x`, כולל הסימן שלפניו", "מסתכלים רק על מה שכופל את `x`"],
    [{ label: "השיפוע הוא המקדם של x, כולל הסימן" }, { label: "", math: `${slopeText}` }],
    negative
      ? "כביש במורד שיורד באופן קבוע ככל שמתקדמים בו — מה השיפוע שלו?"
      : "מדרגות שעולות באופן קבוע בכל צעד — מה השיפוע שלהן?",
    rng,
  );
}

/** Pattern 4 — read the y-intercept off `y = Ax + B`. */
function readIntercept(rng: Rng): Question {
  const a = randInt(2, 9, rng);
  const b = randInt(1, 20, rng);
  return makeQuestion(
    `מה החותך עם ציר \`y\` בישר \`y = ${a}x + ${b}\`?`,
    b,
    ["החותך עם ציר `y` הוא הערך שמתקבל כאשר `x` שווה `0`", "מציבים `0` במקום `x` ורואים מה נשאר"],
    [
      { label: "מציבים אפס במקום x" },
      { label: "", math: `${a} × 0 = 0` },
      { label: "", math: `0 + ${b} = ${b}` },
    ],
    `קצב החיסכון בחשבון הוא ${a} שקל בשבוע — כמה כסף היה בחשבון עוד לפני שהתחילו לחסוך?`,
    rng,
  );
}

/** Pattern 5 — solve for `x` given `y`, built from a chosen solution outward (`x` first,
 *  `y` derived from it — never the other way around, so the arithmetic is exact). `y` is
 *  always whole — it is a given number shown directly in the prompt, and a question never
 *  shows a decimal among its own givens. A ~30% share instead give `x` itself a clean
 *  fraction (`a` restricted to `2`/`4`/`5`, whose fractions terminate within two decimal
 *  digits): `x = wholePart + r/a`, so `a × x = a × wholePart + r` is exactly whole, and
 *  `y` comes out whole no matter which `x` was chosen. */
function solveForX(rng: Rng): Question {
  const decimal = wantsDecimal(rng);
  const a = decimal ? pick([2, 4, 5] as const, rng) : randInt(2, 6, rng);
  const b = randInt(1, 15, rng);
  const wholePart = randInt(2, 10, rng);
  const x = decimal ? round2(wholePart + randInt(1, a - 1, rng) / a) : wholePart;
  const isPlus = rng() < 0.5;
  const y = round2(isPlus ? a * x + b : a * x - b);
  const op = isPlus ? "+" : "−";
  return makeQuestion(
    `הישר \`y = ${a}x ${op} ${b}\` עובר בנקודה שבה \`y\` שווה \`${y}\`. מה הערך של \`x\`?`,
    x,
    ["מציבים את הערך של `y` ופותרים את המשוואה שנשארת", isPlus ? `\`${y}\` שווה \`${a}x\` ועוד \`${b}\`. קודם מורידים \`${b}\`` : `\`${y}\` שווה \`${a}x\` פחות \`${b}\`. קודם מוסיפים \`${b}\``],
    [
      { label: `מציבים ${y} במקום y:`, math: isPlus ? `${y} = ${a}x + ${b}` : `${y} = ${a}x − ${b}` },
      { label: isPlus ? `מורידים ${b} משני הצדדים:` : `מוסיפים ${b} לשני הצדדים:`, math: isPlus ? `${a}x = ${y} − ${b}` : `${a}x = ${y} + ${b}` },
      { label: "", math: `x = ${x}` },
    ],
    pick(
      [
        (n: number) => `חיסכון שמתחיל ב-${b} שקל ועולה ב-${a} שקל בכל שבוע, עד שהגיע ל-${n} שקל — כמה שבועות עברו?`,
        (n: number) => `מנוי שגובה ${b} שקל בסיס ועוד ${a} שקל ליחידה, עד שהגיע ל-${n} שקל — כמה יחידות נצרכו?`,
      ],
      rng,
    )(y),
    rng,
  );
}

export function generateLinearFunctionQuestion(difficulty: number, rng: Rng = Math.random): Question {
  switch (Math.min(5, Math.max(1, Math.round(difficulty)))) {
    case 1:
      return evaluateAdd(rng);
    case 2:
      return evaluateSubtract(rng);
    case 3:
      return readSlope(rng);
    case 4:
      return readIntercept(rng);
    default:
      return solveForX(rng);
  }
}

export const LINEAR_FUNCTION_MIN_DIFFICULTY = 1;
export const LINEAR_FUNCTION_MAX_DIFFICULTY = 5;
export const LINEAR_FUNCTION_INITIAL_DIFFICULTY = 1;
export const LINEAR_FUNCTION_QUESTION_COUNT = 20;

export function nextLinearFunctionDifficulty(
  current: number,
  wasCorrect: boolean,
  streak: number,
  pace: PaceLevel,
): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, LINEAR_FUNCTION_MIN_DIFFICULTY, LINEAR_FUNCTION_MAX_DIFFICULTY, pace);
}

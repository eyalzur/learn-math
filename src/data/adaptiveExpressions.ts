import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";

/**
 * "ביטויים אלגבריים" (עומר, כיתה ח׳), built at runtime — see
 * docs/features/levels-as-practice/architecture.md.
 *
 * Five patterns read directly off the 30 written questions in `grade8.ts`: substituting
 * into a linear expression, combining like terms, opening brackets, substituting into a
 * squared expression, and opening brackets then combining — every algebraic run wrapped
 * in backticks so it renders isolated inside the Hebrew sentence, exactly like the written
 * questions (see the direction note at the top of `grade8.ts`).
 */

const freshId = makeFreshId("g8-expressions-adaptive");
const VARS = ["x", "y"] as const;

function makeQuestion(
  prompt: string,
  answer: number,
  hints: [string, string],
  steps: { label: string; math?: string }[],
  analogy: string | undefined,
  rng: Rng,
): Question {
  const q: Question = { id: freshId(rng), topic: "ביטויים אלגבריים", prompt, answer, hints, steps };
  if (analogy) q.analogy = analogy;
  return q;
}

/** Pattern 1 — substitution into `Ax + B`. */
function linearSubstitution(rng: Rng): Question {
  const v = pick(VARS, rng);
  const a = randInt(2, 6, rng);
  const b = randInt(1, 12, rng);
  const x = randInt(2, 9, rng);
  const answer = a * x + b;
  return makeQuestion(
    `כמה זה \`${a}${v} + ${b}\` כאשר \`${v}\` שווה ${x}?`,
    answer,
    ["מציבים את המספר במקום המשתנה ואז מחשבים", `\`${a}\` כפול \`${x}\`, ואז מוסיפים \`${b}\``],
    [{ label: `מציבים ${x} במקום ${v}` }, { label: "", math: `${a} × ${x} + ${b} = ${answer}` }],
    `כרטיס עולה ${a} שקל ליחידה ועוד ${b} שקל דמי טיפול, עבור ${x} יחידות — כמה זה עולה בסך הכל?`,
    rng,
  );
}

/** Pattern 2 — combining like terms, addition or subtraction. */
function combineLikeTerms(rng: Rng): Question {
  const v = pick(VARS, rng);
  const isAdd = rng() < 0.5;
  const a = randInt(2, 9, rng);
  const b = isAdd ? randInt(2, 9, rng) : randInt(1, a - 1, rng);
  const answer = isAdd ? a + b : a - b;
  const op = isAdd ? "+" : "−";
  return makeQuestion(
    `כנסו איברים: \`${a}${v} ${op} ${b}${v}\`. מה המקדם של \`${v}\`?`,
    answer,
    [
      "אוספים יחד רק איברים עם אותו משתנה: המקדם הוא המספר שכופל את המשתנה",
      `מסתכלים רק על המקדמים \`${a}\` ו-\`${b}\`, ו${isAdd ? "מחברים" : "מחסרים"} ביניהם — בלי לגעת ב-\`${v}\``,
    ],
    [
      { label: `${isAdd ? "מחברים" : "מחסרים"} רק את המקדמים של אותו המשתנה (אצלנו \`${v}\`)` },
      { label: "", math: `${a} ${op} ${b} = ${answer}` },
    ],
    // No analogy: an eighth-grader needs none here (user, 2026-12-10).
    undefined,
    rng,
  );
}

/** Pattern 3 — opening brackets: `A(x + B)`, asking for the free number. */
function openBrackets(rng: Rng): Question {
  const v = pick(VARS, rng);
  const a = randInt(2, 6, rng);
  const b = randInt(2, 9, rng);
  const answer = a * b;
  return makeQuestion(
    `פתחו סוגריים: \`${a}(${v} + ${b})\`. מה המספר החופשי?`,
    answer,
    [
      "כופלים את מה שמחוץ לסוגריים בכל אחד מהאיברים שבפנים",
      `\`${a}\` הוא המקדם (המספר שכופל את \`${v}\`), ו-\`${a}\` כפול \`${b}\` הוא המספר החופשי`,
    ],
    [
      { label: "כופלים את המספר שמחוץ לסוגריים בכל איבר בסוגריים" },
      { label: "כופלים את המשתנה:", math: `${a} × ${v} = ${a}${v}` },
      { label: "כופלים את המספר:", math: `${a} × ${b} = ${answer}` },
      { label: "הביטוי הפתוח:", math: `${a}${v} + ${answer}` },
    ],
    `${a} חבילות שבכל אחת אותו פריט ועוד ${b} מדבקות — מה המספר החופשי בביטוי הפתוח?`,
    rng,
  );
}

/** Pattern 4 — substitution into `x² + B` or `Ax² + B`. `x` is always whole — it is
 *  a given number shown directly in the prompt ("כאשר x שווה..."), and a question never
 *  shows a decimal among its own givens, only the answer may land on one. Substituting a
 *  whole `x` into whole `a`/`b` with only `×`/`+` always stays whole too, so this pattern
 *  structurally cannot produce a decimal answer without decimal-izing a given instead. */
function squareSubstitution(rng: Rng): Question {
  const v = pick(VARS, rng);
  const withCoefficient = rng() < 0.5;
  const a = withCoefficient ? randInt(2, 4, rng) : 1;
  const b = randInt(1, 10, rng);
  const x = randInt(2, 8, rng);
  const xSquared = x * x;
  const answer = a * xSquared + b;
  const exprText = withCoefficient ? `${a}${v}² + ${b}` : `${v}² + ${b}`;
  return makeQuestion(
    `כמה זה \`${exprText}\` כאשר \`${v}\` שווה ${x}?`,
    answer,
    ["קודם החזקה, ורק אחריה שאר הפעולות", `\`${x}\` בריבוע הוא \`${xSquared}\`${withCoefficient ? `, כפול \`${a}\`` : ""}, ואז ועוד \`${b}\``],
    [
      { label: `מציבים ${x} במקום ${v}` },
      // One operation per line, in order (user, 2026-12-11: the power first, then the multiplication,
      // "לא בצעד אחד").
      { label: "החזקה:", math: `${x}² = ${xSquared}` },
      ...(withCoefficient ? [{ label: "הכפל:", math: `${a} × ${xSquared} = ${a * xSquared}` }] : []),
      { label: "", math: `${a * xSquared} + ${b} = ${answer}` },
    ],
    `שטח ריבוע בצלע ${x}, ${withCoefficient ? `כפול ${a}, ` : ""}ועוד ${b} — כמה זה בסך הכל?`,
    rng,
  );
}

/** Pattern 5 — opening brackets then combining: `A(x + B) + Cx`. */
function openAndCombine(rng: Rng): Question {
  const v = pick(VARS, rng);
  const a = randInt(2, 5, rng);
  const b = randInt(1, 9, rng);
  const c = randInt(1, 6, rng);
  const answer = a + c;
  const constant = a * b;
  return makeQuestion(
    `פתחו וכנסו: \`${a}(${v} + ${b}) + ${c}${v}\`. מה המקדם של \`${v}\`?`,
    answer,
    ["קודם פותחים את הסוגריים, ורק אז אוספים", `מהסוגריים יוצא \`${a}${v}\`, ויש עוד \`${c}${v}\``],
    [
      { label: "פותחים סוגריים:", math: `${a}${v} + ${constant}` },
      { label: "מוסיפים את מה שבחוץ:", math: `${a}${v} + ${constant} + ${c}${v}` },
      { label: `מכנסים את האיברים עם ${v}:`, math: `${a} + ${c} = ${answer}` },
    ],
    `${a} חבילות זהות ועוד ${c} פריטים בודדים מאותו סוג — מה המקדם אחרי שמכנסים?`,
    rng,
  );
}

/**
 * Pattern 6 — the hard level's variety (user, 2026-12-11: "כשדברים הופכים להיות קשים, צריכים להיות קצת
 * מסוגים שונים, לא לחזור תמיד על אותו דבר"): a coefficient inside the brackets (`3(2x + 5) + 4x`), a
 * subtraction after them, two brackets, a half outside (`½(4x + 6) + 3x`), and asking for the free number
 * instead of the coefficient. Every answer stays a positive whole number.
 */
function hardMix(rng: Rng): Question {
  const v = pick(VARS, rng);
  const t = (k: number) => (k === 1 ? v : `${k}${v}`);
  const variant = randInt(1, 5, rng);
  let expr: string, expanded: string, ask: "coef" | "free", answer: number, collect: string;
  if (variant === 1) {
    // A(Dx + B) + Cx
    const a = randInt(2, 5, rng), d = randInt(2, 4, rng), b = randInt(1, 9, rng), c = randInt(1, 6, rng);
    expr = `${a}(${t(d)} + ${b}) + ${t(c)}`;
    expanded = `${t(a * d)} + ${a * b} + ${t(c)}`;
    collect = `${a * d} + ${c} = ${a * d + c}`;
    ask = "coef"; answer = a * d + c;
  } else if (variant === 2) {
    // A(Dx + B) − Cx, with AD > C
    const a = randInt(2, 5, rng), d = randInt(2, 4, rng), b = randInt(1, 9, rng), c = randInt(1, a * d - 1, rng);
    expr = `${a}(${t(d)} + ${b}) − ${t(c)}`;
    expanded = `${t(a * d)} + ${a * b} − ${t(c)}`;
    collect = `${a * d} − ${c} = ${a * d - c}`;
    ask = "coef"; answer = a * d - c;
  } else if (variant === 3) {
    // A(x + B) + C(x + E), asking for the free number
    const a = randInt(2, 5, rng), b = randInt(1, 9, rng), c = randInt(2, 5, rng), e = randInt(1, 9, rng);
    expr = `${a}(${v} + ${b}) + ${c}(${v} + ${e})`;
    expanded = `${t(a)} + ${a * b} + ${t(c)} + ${c * e}`;
    collect = `${a * b} + ${c * e} = ${a * b + c * e}`;
    ask = "free"; answer = a * b + c * e;
  } else if (variant === 4) {
    // ½(Dx + B) + Cx, D and B even
    const d = 2 * randInt(1, 5, rng), b = 2 * randInt(1, 6, rng), c = randInt(1, 6, rng);
    expr = `½(${t(d)} + ${b}) + ${t(c)}`;
    expanded = `${t(d / 2)} + ${b / 2} + ${t(c)}`;
    collect = `${d / 2} + ${c} = ${d / 2 + c}`;
    ask = "coef"; answer = d / 2 + c;
  } else {
    // A(Dx + B) − E, asking for the free number, AB > E
    const a = randInt(2, 5, rng), d = randInt(2, 4, rng), b = randInt(2, 9, rng), e = randInt(1, a * b - 1, rng);
    expr = `${a}(${t(d)} + ${b}) − ${e}`;
    expanded = `${t(a * d)} + ${a * b} − ${e}`;
    collect = `${a * b} − ${e} = ${a * b - e}`;
    ask = "free"; answer = a * b - e;
  }
  const what = ask === "coef" ? `המקדם של \`${v}\`` : "המספר החופשי";
  return makeQuestion(
    `פתחו וכנסו: \`${expr}\`. מה ${what}?`,
    answer,
    [
      "קודם פותחים כל סוגריים: כופלים את המספר שבחוץ בכל איבר שבפנים",
      ask === "coef" ? `אחרי הפתיחה אוספים יחד רק את האיברים עם \`${v}\`` : `אחרי הפתיחה אוספים יחד רק את המספרים שאין לידם \`${v}\``,
    ],
    [
      { label: "פותחים סוגריים:", math: expanded },
      { label: ask === "coef" ? `מכנסים את האיברים עם ${v}:` : "מכנסים את המספרים לבד:", math: collect },
    ],
    "כמו הזמנה של כמה ארגזים זהים: כל מה שבתוך הסוגריים נכפל במספר הארגזים",
    rng,
  );
}

export function generateExpressionsQuestion(difficulty: number, rng: Rng = Math.random): Question {
  switch (Math.min(5, Math.max(1, Math.round(difficulty)))) {
    case 1:
      return linearSubstitution(rng);
    case 2:
      return combineLikeTerms(rng);
    case 3:
      return openBrackets(rng);
    case 4:
      return squareSubstitution(rng);
    default:
      // The top level mixes the classic `A(x + B) + Cx` with harder kinds (hardMix), one in four classic.
      return rng() < 0.25 ? openAndCombine(rng) : hardMix(rng);
  }
}

export const EXPRESSIONS_MIN_DIFFICULTY = 1;
export const EXPRESSIONS_MAX_DIFFICULTY = 5;
export const EXPRESSIONS_INITIAL_DIFFICULTY = 1;
export const EXPRESSIONS_QUESTION_COUNT = 20;

export function nextExpressionsDifficulty(
  current: number,
  wasCorrect: boolean,
  streak: number,
  pace: PaceLevel,
): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, EXPRESSIONS_MIN_DIFFICULTY, EXPRESSIONS_MAX_DIFFICULTY, pace);
}

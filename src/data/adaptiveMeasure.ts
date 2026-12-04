import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId, withoutLeakingHints } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";
import { countUpSteps } from "./countUp";

/**
 * "מדידות וכסף" (כיתה ב׳), built at runtime. Every number stays at 100 or below — the
 * user's rule for grade 2 (docs/features/grade2-addsub-to-100).
 *
 * Tier 1 (up to 20): coins of one kind (counting in jumps), and a length on a ruler that
 *         does not start at 0 — so the length is not just the number at the end.
 * Tier 2: a purse of mixed coins, and longer rulers.
 * Tier 3: change from a coin or a note, centimetres missing to a metre, and how much
 *         heavier — all solved by counting up, the method the steps and animation show.
 */

const freshId = makeFreshId("g2-measure");
const TOPIC = "מדידות וכסף";

function makeQuestion(prompt: string, answer: number, hints: [string, string], steps: { label: string; math?: string }[], analogy: string, anim: Question["anim"], rng: Rng): Question {
  return { id: freshId(rng), topic: TOPIC, style: "measure", prompt, answer, hints, steps, analogy, anim };
}

const coinPhrase = (count: number, value: number) =>
  count === 1 ? `מטבע אחד של ${value === 1 ? "שקל אחד" : `${value} שקלים`}` : `${count} מטבעות של ${value === 1 ? "שקל אחד" : `${value} שקלים`}`;

/** "a, b ו-c" — Hebrew joins the last item with ו. A digit after ו takes a hyphen. */
function joinList(items: string[]): string {
  if (items.length === 1) return items[0];
  const last = items[items.length - 1];
  return `${items.slice(0, -1).join(", ")} ${/^\d/.test(last) ? `ו-${last}` : `ו${last}`}`;
}

const THINGS = ["העיפרון", "המחק", "המסרק", "המפתח", "הצבע"];

function ruler(rng: Rng, maxStart: number, minLen: number, maxLen: number, maxEnd: number): Question {
  const from = randInt(1, maxStart, rng);
  const len = randInt(minLen, Math.min(maxLen, maxEnd - from), rng);
  const to = from + len;
  const thing = pick(THINGS, rng);
  return makeQuestion(
    `${thing} מונח על סרגל: מתחיל ב-${from} ונגמר ב-${to}. מה האורך שלו בסנטימטרים?`,
    len,
    ["האורך הוא כמה סנטימטרים יש מההתחלה עד הסוף, לא המספר שבסוף", `סופרים את הסנטימטרים מ-\`${from}\` עד \`${to}\``],
    [{ label: `סופרים סנטימטרים מ-${from} עד ${to}:`, math: `${to} − ${from} = ${len}` }],
    pick([
      "כמו לספור כמה צעדים הלכת מהדלת עד הלוח, ולא איפה עמדת בסוף",
      "גם כשהסרגל שבור בהתחלה, אפשר למדוד: סופרים כמה סנטימטרים יש בין שני הקצוות",
    ], rng),
    { kind: "ruler", from, to },
    rng,
  );
}

function oneKindCoins(rng: Rng): Question {
  // Level 1 stays at 20 or below, like every level 1 of grade 2.
  const value = pick([2, 5, 10], rng);
  const count = randInt(2, Math.floor(20 / value), rng);
  const total = value * count;
  const jumps = Array.from({ length: count }, (_, i) => (i + 1) * value);
  return makeQuestion(
    `בארנק יש ${coinPhrase(count, value)}. כמה שקלים יש בארנק?`,
    total,
    ["סופרים בקפיצות של הערך של המטבע", `סופרים בקפיצות של \`${value}\`, מטבע אחרי מטבע`],
    [
      { label: `סופרים בקפיצות של ${value}:`, math: jumps.join(", ") },
      { label: "בסך הכל:", math: `${count} × ${value} = ${total}` },
    ],
    pick(["כמו לספור זוגות גרביים: לא סופרים כל גרב, קופצים בשתיים", "בקופה בחנות סופרים מטבעות בקפיצות, לא אחד-אחד"], rng),
    { kind: "coins", coins: Array(count).fill(value) },
    rng,
  );
}

function mixedCoins(rng: Rng): Question {
  for (;;) {
    const kinds = pick([[10, 5], [10, 2], [10, 1], [5, 2], [5, 1], [10, 5, 1], [10, 2, 1], [10, 5, 2]], rng);
    const counts = kinds.map(() => randInt(1, 4, rng));
    const total = kinds.reduce((s, v, i) => s + v * counts[i], 0);
    if (total > 50 || total < 8) continue;
    const parts = kinds.map((v, i) => v * counts[i]);
    const coins = kinds.flatMap((v, i) => Array(counts[i]).fill(v) as number[]);
    return makeQuestion(
      `בארנק יש ${joinList(kinds.map((v, i) => coinPhrase(counts[i], v)))}. כמה שקלים יש בארנק?`,
      total,
      ["מתחילים מהמטבעות הגדולים, ומוסיפים את הקטנים", `קודם המטבעות של \`${kinds[0]}\`: כמה שקלים הם?`],
      [
        ...kinds.map((v, i) => ({ label: `${coinPhrase(counts[i], v)}:`, math: counts[i] === 1 ? `${v}` : `${counts[i]} × ${v} = ${parts[i]}` })),
        { label: "מחברים:", math: `${parts.join(" + ")} = ${total}` },
      ],
      pick(["כמו לספור דמי כיס: קודם המטבעות הגדולים, ואז מוסיפים את הקטנים", "בקופה סופרים קודם את המטבעות של 10, כי כך מגיעים מהר יותר"], rng),
      { kind: "coins", coins },
      rng,
    );
  }
}

const ITEMS: [string, string][] = [["מחברת", "f"], ["עט", "m"], ["כדור", "m"], ["ספר", "m"], ["גלידה", "f"], ["משחק", "m"]];

function change(rng: Rng): Question {
  const paid = pick([10, 20, 50, 100], rng);
  const lo = paid === 10 ? 2 : paid === 20 ? 11 : paid === 50 ? 21 : 51;
  const price = randInt(lo, paid - 2, rng);
  const back = paid - price;
  const [item] = pick(ITEMS, rng);
  const how = paid === 10 ? "במטבע של 10 שקלים" : `בשטר של ${paid} שקלים`;
  return makeQuestion(
    `קנית ${item} ב-${price} שקלים ושילמת ${how}. כמה עודף תקבל/י?`,
    back,
    ["העודף הוא כמה חסר מהמחיר עד מה ששילמת. סופרים מהמחיר והלאה", `סופרים מ-\`${price}\` עד \`${paid}\`: קודם עד העשרת הבאה`],
    [
      ...countUpSteps(price, paid),
      { label: "העודף:", math: `${paid} − ${price} = ${back}` },
    ],
    pick(["כך המוכר בחנות סופר עודף: מתחיל מהמחיר ומוסיף מטבעות עד הסכום ששילמת", "כמו לטפס במדרגות מהמחיר עד הסכום ששילמת, ולספור כמה עלית"], rng),
    { kind: "countUp", from: price, to: paid, unit: "שקלים" },
    rng,
  );
}

function toMetre(rng: Rng): Question {
  const have = rng() < 0.5 ? randInt(2, 9, rng) * 10 : randInt(15, 95, rng);
  const missing = 100 - have;
  return makeQuestion(
    `חבל באורך ${have} סנטימטרים. כמה סנטימטרים צריך להוסיף לו כדי שיהיה באורך מטר אחד?`,
    missing,
    ["במטר אחד יש `100` סנטימטרים", `סופרים מ-\`${have}\` עד \`100\``],
    [
      { label: "מטר אחד הוא 100 סנטימטרים." },
      ...countUpSteps(have, 100),
      { label: "חסרים:", math: `100 − ${have} = ${missing}` },
    ],
    pick(["סרגל של מטר הוא כמו מאה סרגלים קטנים של סנטימטר אחד", "דלת בבית גבוהה בערך שני מטרים, כלומר 200 סנטימטרים"], rng),
    { kind: "countUp", from: have, to: 100, unit: "סנטימטרים" },
    rng,
  );
}

function heavier(rng: Rng): Question {
  const a = randInt(6, 20, rng);
  const b = randInt(2, a - 2, rng);
  const d = a - b;
  const [x, y] = pick([["תיק", "תיק"], ["אבטיח", "מלון"], ["כלב", "חתול"]], rng);
  const first = x === y ? `${x} אחד` : x;
  const second = x === y ? `${y} שני` : y;
  return makeQuestion(
    `${first} שוקל ${a} קילוגרם, ו${second} שוקל ${b} קילוגרם. בכמה קילוגרם ה${x === y ? `${x} הראשון` : x} כבד יותר?`,
    d,
    ["כמה יותר = ההפרש. סופרים מהמשקל הקטן עד הגדול", `סופרים מ-\`${b}\` עד \`${a}\``],
    [
      ...countUpSteps(b, a),
      { label: "ההפרש:", math: `${a} − ${b} = ${d}` },
    ],
    pick(["במאזניים, הצד הכבד יותר יורד למטה", "כמו לבדוק כמה שקיות קמח של קילוגרם צריך להוסיף לצד הקל כדי שיהיה שווה"], rng),
    { kind: "countUp", from: b, to: a, unit: "קילוגרם" },
    rng,
  );
}

export function generateMeasureQuestion(difficulty: number, rng: Rng = Math.random): Question {
  return withoutLeakingHints(() => {
    switch (Math.min(3, Math.max(1, Math.round(difficulty)))) {
      case 1: return rng() < 0.55 ? oneKindCoins(rng) : ruler(rng, 5, 2, 6, 12);
      case 2: return rng() < 0.55 ? mixedCoins(rng) : ruler(rng, 10, 3, 10, 20);
      default: {
        const r = rng();
        return r < 0.45 ? change(rng) : r < 0.75 ? toMetre(rng) : heavier(rng);
      }
    }
  });
}

export const MEASURE_MIN_DIFFICULTY = 1;
export const MEASURE_MAX_DIFFICULTY = 3;
export const MEASURE_INITIAL_DIFFICULTY = 1;
export const MEASURE_QUESTION_COUNT = 20;

export function nextMeasureDifficulty(current: number, wasCorrect: boolean, streak: number, pace: PaceLevel): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, MEASURE_MIN_DIFFICULTY, MEASURE_MAX_DIFFICULTY, pace);
}

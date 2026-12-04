import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId, withoutLeakingHints } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";

/**
 * "חצי ורבע" (כיתה ב׳), built at runtime: a first meeting with fractions, as sharing.
 *
 * Tier 1: half of an even number up to 18 — share into two equal groups.
 * Tier 2: a quarter of a number up to 36 — share into four.
 * Tier 3: up to 100 — half of a whole number of tens (rods shared in two; an odd number of
 *         tens breaks one rod into two fives), three quarters of a number, and how many
 *         halves or quarters fit in a whole, in a half, or in a few wholes (a cut-up circle).
 */

const freshId = makeFreshId("g2-halves");
const TOPIC = "חצי ורבע";

function makeQuestion(prompt: string, answer: number, hints: [string, string], steps: { label: string; math?: string }[], analogy: string, anim: Question["anim"], rng: Rng): Question {
  return { id: freshId(rng), topic: TOPIC, style: "halves", prompt, answer, hints, steps, analogy, anim };
}

const THINGS = ["עוגיות", "סוכריות", "גולות", "מדבקות"];

function half(rng: Rng): Question {
  const h = randInt(2, 9, rng);
  const n = 2 * h;
  const prompt = rng() < 0.5 ? `כמה זה חצי מ-${n}?` : `${n} ${pick(THINGS, rng)} מתחלקות חצי-חצי בין שני ילדים. כמה מקבל כל ילד?`;
  return makeQuestion(
    prompt,
    h,
    ["חצי זה לחלק לשתי קבוצות שוות", `מחלקים את \`${n}\` לשתי קבוצות שוות`],
    [
      { label: "מחלקים לשתי קבוצות שוות:", math: `${n} ÷ 2 = ${h}` },
      { label: "בודקים:", math: `${h} + ${h} = ${n}` },
    ],
    pick(["כשחוצים תפוח לשניים בדיוק באמצע, כל חלק הוא חצי", "חצי מהכיתה זה כאילו מחלקים את הילדים לשתי קבוצות באותו גודל"], rng),
    { kind: "share", n, k: 2 },
    rng,
  );
}

function quarter(rng: Rng): Question {
  const m = randInt(2, 9, rng);
  const n = 4 * m;
  const prompt = rng() < 0.5 ? `כמה זה רבע מ-${n}?` : `על פיצה יש ${n} זיתים, והיא חתוכה לארבעה רבעים שווים. כמה זיתים יש ברבע אחד?`;
  return makeQuestion(
    prompt,
    m,
    ["רבע זה לחלק לארבע קבוצות שוות", `מחלקים את \`${n}\` לארבע קבוצות שוות`],
    [
      { label: "מחלקים לארבע קבוצות שוות:", math: `${n} ÷ 4 = ${m}` },
      { label: "בודקים:", math: `${m} + ${m} + ${m} + ${m} = ${n}` },
    ],
    pick(["פיצה חתוכה לארבעה משולשים שווים: כל משולש הוא רבע פיצה", "רבע שעה הוא רבע מסיבוב של המחוג הארוך"], rng),
    { kind: "share", n, k: 4 },
    rng,
  );
}

function threeQuarters(rng: Rng): Question {
  const m = randInt(2, 9, rng);
  const n = 4 * m;
  return makeQuestion(
    `כמה זה שלושה רבעים מ-${n}?`,
    3 * m,
    ["קודם מוצאים רבע אחד, ואז לוקחים שלושה כאלה", `רבע מ-\`${n}\` הוא \`${m}\``],
    [
      { label: "רבע אחד:", math: `${n} ÷ 4 = ${m}` },
      { label: "שלושה רבעים:", math: `${m} + ${m} + ${m} = ${3 * m}` },
    ],
    pick(["אם אכלת שלושה משולשים מפיצה של ארבעה, אכלת שלושה רבעים ממנה", "שלושה רבעים זה כל הפיצה חוץ מרבע אחד"], rng),
    { kind: "fractionOf", n, k: 4, take: 3 },
    rng,
  );
}

const PIECES: { prompt: string; parts: 2 | 4; wholes: number }[] = [
  { prompt: "כמה חצאים יש בשלם אחד?", parts: 2, wholes: 1 },
  { prompt: "כמה רבעים יש בשלם אחד?", parts: 4, wholes: 1 },
  { prompt: "כמה רבעים יש בחצי?", parts: 4, wholes: 0.5 },
  { prompt: "כמה חצאים יש בשני שלמים?", parts: 2, wholes: 2 },
  { prompt: "כמה חצאים יש בשלושה שלמים?", parts: 2, wholes: 3 },
  { prompt: "כמה רבעים יש בשני שלמים?", parts: 4, wholes: 2 },
];

function halfOfTens(rng: Rng): Question {
  const tens = randInt(2, 10, rng);
  const n = tens * 10, h = n / 2;
  const odd = tens % 2 === 1;
  return makeQuestion(
    `כמה זה חצי מ-${n}?`,
    h,
    ["חצי זה לחלק לשתי קבוצות שוות. מחלקים את העשרות", odd ? `\`${tens}\` עשרות לא מתחלקות שווה: עשרת אחת נחצית לשתי חמישיות` : `מחלקים \`${tens}\` עשרות לשתי קבוצות`],
    odd
      ? [
          { label: `${tens - 1} עשרות לשתי קבוצות:`, math: `${(tens - 1) * 10} ÷ 2 = ${((tens - 1) * 10) / 2}` },
          { label: "ועוד 5 מהעשרת שנחצתה:", math: `${((tens - 1) * 10) / 2} + 5 = ${h}` },
        ]
      : [
          { label: `${tens / 2} עשרות בכל צד:`, math: `${n} ÷ 2 = ${h}` },
          { label: "בודקים:", math: `${h} + ${h} = ${n}` },
        ],
    pick(["חצי מ-100 שקלים הוא שטר של 50", "חצי שעה הוא 30 דקות — חצי מ-60"], rng),
    { kind: "halfTens", n },
    rng,
  );
}

function pieces(rng: Rng): Question {
  const p = pick(PIECES, rng);
  const answer = p.parts * p.wholes;
  const name = p.parts === 2 ? "חצאים" : "רבעים";
  return makeQuestion(
    p.prompt,
    answer,
    ["מציירים עיגול שלם ומחלקים אותו לחלקים שווים", `סופרים כמה ${name} נכנסים`],
    [
      { label: p.parts === 2 ? "בשלם אחד יש 2 חצאים." : "בשלם אחד יש 4 רבעים." },
      { label: p.wholes === 1 ? "זה כל מה שיש." : p.wholes === 0.5 ? "בחצי יש רק חצי מהם:" : `ב-${p.wholes} שלמים:`, math: p.wholes === 1 ? undefined : p.wholes === 0.5 ? `4 ÷ 2 = 2` : `${p.wholes} × ${p.parts} = ${answer}` },
    ],
    pick(["פיצה שלמה חתוכה לארבעה: ארבעה רבעים הם פיצה אחת", "שני חצאי תפוח שמחברים יחד הם תפוח שלם"], rng),
    { kind: "pie", parts: p.parts, wholes: p.wholes },
    rng,
  );
}

export function generateHalvesQuestion(difficulty: number, rng: Rng = Math.random): Question {
  return withoutLeakingHints(() => {
    switch (Math.min(3, Math.max(1, Math.round(difficulty)))) {
      case 1: return half(rng);
      case 2: return rng() < 0.7 ? quarter(rng) : half(rng);
      default: {
        const r = rng();
        return r < 0.4 ? halfOfTens(rng) : r < 0.7 ? threeQuarters(rng) : pieces(rng);
      }
    }
  });
}

export const HALVES_MIN_DIFFICULTY = 1;
export const HALVES_MAX_DIFFICULTY = 3;
export const HALVES_INITIAL_DIFFICULTY = 1;
export const HALVES_QUESTION_COUNT = 20;

export function nextHalvesDifficulty(current: number, wasCorrect: boolean, streak: number, pace: PaceLevel): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, HALVES_MIN_DIFFICULTY, HALVES_MAX_DIFFICULTY, pace);
}

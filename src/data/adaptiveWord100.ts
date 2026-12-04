import type { Question } from "./curriculum";
import { type Rng, randInt, pick, makeFreshId, withoutLeakingHints } from "./adaptiveHelpers";
import { nextAdaptiveDifficulty, type PaceLevel } from "./adaptivePace";

/**
 * "בעיות מילוליות עד 100" (כיתה ב׳), built at runtime: short stories, one operation each,
 * every number at 100 or below.
 *
 * Tier 1: adding or taking away, up to 20.
 * Tier 2: adding, taking away and "how many more", up to 100.
 * Tier 3: equal groups (×) and sharing equally (÷), the same sizes as "כפל וחילוק".
 *
 * Each question says which picture explains it (`anim`) — the cube rows of grade 1 up to
 * 20, the place-value table up to 100, groups and sharing for × and ÷ — so the story is
 * explained with the same picture as the bare exercise it hides.
 */

const freshId = makeFreshId("g2-word");
const TOPIC = "בעיות מילוליות עד 100";

function makeQuestion(prompt: string, answer: number, hints: [string, string], steps: { label: string; math?: string }[], analogy: string, anim: Question["anim"], rng: Rng): Question {
  return { id: freshId(rng), topic: TOPIC, style: "word100", prompt, answer, hints, steps, analogy, anim };
}

type Kid = { name: string; f: boolean };
const KIDS: Kid[] = [
  { name: "נועה", f: true }, { name: "יואב", f: false }, { name: "תמר", f: true },
  { name: "איתי", f: false }, { name: "שירה", f: true }, { name: "דניאל", f: false },
];
const v = (k: Kid, m: string, f: string) => (k.f ? f : m);
/** Countable things. Every verb in these stories is plural or about the child, so the gender of the thing never matters. */
const THINGS = ["גולות", "מדבקות", "סוכריות", "קלפים"];

function twoKids(rng: Rng): [Kid, Kid] {
  const a = pick(KIDS, rng);
  let b = pick(KIDS, rng);
  while (b.name === a.name) b = pick(KIDS, rng);
  return [a, b];
}

function addStory(a: number, b: number, rng: Rng): Question {
  const k = pick(KIDS, rng), t = pick(THINGS, rng);
  const s = a + b;
  return makeQuestion(
    `ל${k.name} היו ${a} ${t}. ${v(k, "הוא קיבל", "היא קיבלה")} עוד ${b}. כמה ${t} יש ל${k.name} עכשיו?`,
    s,
    ["קיבלו עוד, אז יש יותר: מחברים", `מחברים \`${a}\` ועוד \`${b}\``],
    [{ label: "היו, וקיבלו עוד — מחברים:", math: `${a} + ${b} = ${s}` }],
    "כשמקבלים עוד, מה שיש גדל — כמו קופה שמכניסים אליה מטבעות",
    s <= 20 ? { kind: "add", a, b } : { kind: "column", op: "add", a, b },
    rng,
  );
}

function subStory(a: number, b: number, rng: Rng): Question {
  const [k, friend] = twoKids(rng);
  const t = pick(THINGS, rng);
  const d = a - b;
  return makeQuestion(
    `ל${k.name} היו ${a} ${t}. ${v(k, "הוא נתן", "היא נתנה")} ${b} ל${friend.name}. כמה ${t} נשארו ל${k.name}?`,
    d,
    ["נתנו, אז נשאר פחות: מחסרים", `מחסרים \`${b}\` מ-\`${a}\``],
    [{ label: "היו, ונתנו — מחסרים:", math: `${a} − ${b} = ${d}` }],
    "כשנותנים חלק ממה שיש, מה שנשאר קטן יותר",
    a <= 20 ? { kind: "sub", a, b } : { kind: "column", op: "sub", a, b },
    rng,
  );
}

function moreStory(a: number, b: number, rng: Rng): Question {
  const [k, friend] = twoKids(rng);
  const t = pick(THINGS, rng);
  const d = a - b;
  return makeQuestion(
    `ל${k.name} יש ${a} ${t}, ול${friend.name} יש ${b}. כמה ${t} יש ל${k.name} יותר מאשר ל${friend.name}?`,
    d,
    ["\"כמה יותר\" זה ההפרש בין שני המספרים: מחסרים את הקטן מהגדול", `מחסרים \`${b}\` מ-\`${a}\``],
    [{ label: "ההפרש — מחסרים את הקטן מהגדול:", math: `${a} − ${b} = ${d}` }],
    "כמו להעמיד שתי שורות אחת ליד השנייה ולספור כמה עודפים יש בשורה הארוכה",
    { kind: "column", op: "sub", a, b },
    rng,
  );
}

const BOXES: [string, string, string][] = [
  ["קופסה", "קופסאות", "עפרונות"], ["שקית", "שקיות", "סוכריות"], ["צלחת", "צלחות", "עוגיות"], ["שורה", "שורות", "כיסאות"],
];

function groupsStory(rng: Rng): Question {
  const a = randInt(2, 9, rng), b = randInt(2, 9, rng);
  const [one, many, what] = pick(BOXES, rng);
  return makeQuestion(
    `יש ${a} ${many}, ובכל ${one} יש ${b} ${what}. כמה ${what} יש בסך הכל?`,
    a * b,
    ["כמה קבוצות שוות — זה כפל", `\`${a}\` קבוצות של \`${b}\``],
    [{ label: `${a} קבוצות של ${b}:`, math: `${a} × ${b} = ${a * b}` }],
    "כמו לספור גלגלים של כמה מכוניות: לכל מכונית אותו מספר גלגלים",
    { kind: "groups", a, b },
    rng,
  );
}

function shareStory(rng: Rng): Question {
  const k = randInt(2, 5, rng), m = randInt(2, 9, rng), n = k * m;
  const t = pick(THINGS, rng);
  return makeQuestion(
    `${n} ${t} מחלקים שווה בשווה בין ${k} ילדים. כמה ${t} מקבל כל ילד?`,
    m,
    ["מחלקים שווה בשווה — זה חילוק", `מחלקים \`${n}\` ל-\`${k}\` קבוצות שוות`],
    [
      { label: `מחלקים ל-${k} קבוצות שוות:`, math: `${n} ÷ ${k} = ${m}` },
      { label: "בודקים:", math: `${k} × ${m} = ${n}` },
    ],
    "כמו לחלק קלפים במשחק: כל אחד מקבל אחד בתורו, עד שהחפיסה נגמרת",
    { kind: "share", n, k },
    rng,
  );
}

export function generateWord100Question(difficulty: number, rng: Rng = Math.random): Question {
  return withoutLeakingHints(() => {
    switch (Math.min(3, Math.max(1, Math.round(difficulty)))) {
      case 1: {
        if (rng() < 0.5) { const a = randInt(3, 12, rng); return addStory(a, randInt(2, 20 - a, rng), rng); }
        const a = randInt(6, 20, rng); return subStory(a, randInt(2, a - 1, rng), rng);
      }
      case 2: {
        const r = rng();
        if (r < 0.4) { const a = randInt(12, 70, rng); return addStory(a, randInt(5, Math.min(29, 99 - a), rng), rng); }
        const a = randInt(25, 99, rng), b = randInt(5, a - 5, rng);
        return r < 0.75 ? subStory(a, b, rng) : moreStory(a, b, rng);
      }
      default: return rng() < 0.55 ? groupsStory(rng) : shareStory(rng);
    }
  });
}

export const WORD100_MIN_DIFFICULTY = 1;
export const WORD100_MAX_DIFFICULTY = 3;
export const WORD100_INITIAL_DIFFICULTY = 1;
export const WORD100_QUESTION_COUNT = 15;

export function nextWord100Difficulty(current: number, wasCorrect: boolean, streak: number, pace: PaceLevel): number {
  return nextAdaptiveDifficulty(current, wasCorrect, streak, WORD100_MIN_DIFFICULTY, WORD100_MAX_DIFFICULTY, pace);
}

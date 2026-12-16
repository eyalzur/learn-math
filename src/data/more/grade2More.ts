import type { ExplainAnimation } from "../explainAnimation";
import { type QDef, type Rng, type TopicDef, bt, ltr, oneOf, pick, randInt } from "./kit";
import { GRADE2_EXTRA } from "./grade2Extra";

/** Grade 2 (ב׳): three new topics, after the existing nine. Numbers up to 100. */

const tensOf = (n: number) => Math.floor(n / 10) * 10;

// ------------------------------------------------------------------ לוח הכפל

const TIMES_ANALOGY = [
  (a: number, b: number) => `${a} חבילות של ${b} מדבקות`,
  (a: number, b: number) => `${a} שורות במטע, ובכל שורה ${b} עצים`,
  (a: number, b: number) => `${a} קופסאות צבעים, ובכל אחת ${b} צבעים`,
  (a: number, b: number) => `${a} ידיים, ובכל יד ${b === 5 ? "5 אצבעות" : `${b} טבעות`}`,
];

/** a × b as a picture: groups of cubes up to 9 × 9, otherwise hops of b on a line. */
function timesAnim(a: number, b: number): ExplainAnimation {
  if (a <= 9 && b <= 9) return { kind: "groups", a, b };
  return { kind: "nline", lo: 0, hi: a * b, tick: b, start: 0, hops: Array.from({ length: a }, (_, i) => ({ to: (i + 1) * b, label: `+${b}` })), ask: "land" };
}

function timesFact(rng: Rng, tables: number[]): QDef {
  const b = pick(tables, rng), a = randInt(2, 10, rng);
  const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
  const easier = b === 10 ? "מוסיפים אפס" : b === 5 ? "חצי מכפול 10" : b === 2 ? "כפול — המספר ועוד פעם אותו מספר" : b === 9 ? `כפול 10, פחות פעם אחת` : `כופלים ב-${b - 1} ומוסיפים עוד ${a}`;
  return {
    prompt: `${x} × ${y}`,
    answer: a * b,
    hints: [`${bt(`${x} × ${y}`)} זה ${bt(x)} פעמים ${bt(y)}`, `דרך קלה: ${easier}`],
    steps: [{ label: `${a} פעמים ${b}:`, math: `${Array(Math.min(a, 5)).fill(b).join(" + ")}${a > 5 ? " + …" : ""}` }, { label: "התוצאה:", math: `${x} × ${y} = ${a * b}` }],
    analogy: pick(TIMES_ANALOGY, rng)(a, b),
    anim: timesAnim(a, b),
  };
}

export const timesTable: TopicDef = {
  id: "g2-times", grade: "2", title: "לוח הכפל", style: "timesTable",
  tierNotes: ["כפול 2, 5 ו-10", "כפול 3 ו-4", "כפול 6, 7, 8 ו-9"],
  tiers: [(rng) => timesFact(rng, [2, 5, 10]), (rng) => timesFact(rng, [3, 4]), (rng) => timesFact(rng, [6, 7, 8, 9])],
};

// ------------------------------------------------------------------ ישר המספרים עד 100

function middleOf(rng: Rng): QDef {
  const lo = 10 * randInt(0, 9, rng);
  return {
    prompt: `איזה מספר נמצא בדיוק באמצע בין ${lo} ל-${lo + 10}?`,
    answer: lo + 5,
    hints: ["באמצע — אותו מרחק משני הצדדים", `מ-${bt(lo)} עד ${bt(lo + 10)} יש ${bt(10)} צעדים. חצי מהם?`],
    steps: [{ label: "חצי מ-10 הוא 5:", math: `${lo} + 5 = ${lo + 5}` }],
    analogy: "כמו לעמוד באמצע הגשר — אותו מרחק לשני הקצוות",
    anim: { kind: "nline", lo, hi: lo + 10, tick: 1, start: lo, hops: [{ to: lo + 5, label: "+5" }], ask: "land" },
  };
}

function lowerTen(rng: Rng): QDef {
  let n = randInt(11, 99, rng);
  if (n % 10 === 0) n += 3;
  const t = tensOf(n);
  return {
    prompt: `${n} נמצא בין שתי עשרות שלמות. מה העשרת הקטנה מביניהן?`,
    answer: t,
    hints: ["עשרת שלמה נגמרת ב-0: 10, 20, 30...", `כמה עשרות שלמות יש ב-${bt(n)}?`],
    steps: [{ label: `${n} בין ${t} ל-${t + 10}.` }, { label: "הקטנה:", math: String(t) }],
    analogy: "כמו לשאול באיזו קומה גרים — הקומה שמתחת, גם אם עלינו כמה מדרגות",
    anim: { kind: "nline", lo: t, hi: t + 10, tick: 1, start: n, hops: [{ to: t, label: `−${n - t}` }], ask: "land" },
  };
}

function nearestTen(rng: Rng): QDef {
  let n = randInt(11, 94, rng);
  if (n % 10 === 0 || n % 10 === 5) n += 1;
  const t = tensOf(n), up = n % 10 > 5;
  const answer = up ? t + 10 : t;
  return {
    prompt: `לאיזו עשרת שלמה ${n} קרוב יותר?`,
    answer,
    hints: ["בודקים כמה צעדים לעשרת שלמעלה, וכמה לעשרת שלמטה", `${bt(n)} בין ${bt(t)} ל-${bt(t + 10)}`],
    steps: [{ label: `עד ${t}: ${n - t} צעדים. עד ${t + 10}: ${t + 10 - n} צעדים.` }, { label: "הקרובה:", math: String(answer) }],
    analogy: "כמו לבחור את התחנה הקרובה יותר כשיורדים מהאוטובוס",
    anim: { kind: "nline", lo: t, hi: t + 10, tick: 1, start: n, hops: [{ to: answer, label: up ? `+${t + 10 - n}` : `−${n - t}` }], ask: "land" },
  };
}

function stepsFrom(rng: Rng): QDef {
  const n = randInt(12, 70, rng), k = randInt(6, 25, rng);
  const back = rng() < 0.4 && n - k >= 0;
  const answer = back ? n - k : n + k;
  const t = back ? answer : n;
  const toTen = back ? n - tensOf(n) : 10 - (n % 10);
  const hops = back ? (n % 10 && k > n % 10 ? [{ to: tensOf(n), label: `−${n % 10}` }, { to: answer, label: `−${k - (n % 10)}` }] : [{ to: answer, label: `−${k}` }]) : toTen < k && n % 10 ? [{ to: n + toTen, label: `+${toTen}` }, { to: answer, label: `+${k - toTen}` }] : [{ to: answer, label: `+${k}` }];
  return {
    prompt: `על ישר המספרים: מתחילים ב-${n} וקופצים ${k} צעדים ${back ? "אחורה" : "קדימה"}. לאיזה מספר מגיעים?`,
    answer,
    hints: [back ? "אחורה — מחסירים. קודם עד העשרת השלמה, ואז השאר" : "קדימה — מחברים. קודם עד העשרת השלמה, ואז השאר", `מ-${bt(n)} עד העשרת השלמה הקרובה — כמה צעדים?`],
    steps: [{ label: back ? "מחסירים:" : "מחברים:", math: `${n} ${back ? "−" : "+"} ${k} = ${answer}` }],
    analogy: "כמו לספור צעדים במשחק לוח — קודם עד המשבצת העגולה, ואז הלאה",
    anim: { kind: "nline", lo: tensOf(Math.min(t, answer)), hi: Math.min(100, tensOf(Math.max(n, answer)) + 10), tick: 1, start: n, hops, ask: "land" },
  };
}

export const numberLine100: TopicDef = {
  id: "g2-line", grade: "2", title: "ישר המספרים עד 100", style: "line100",
  tierNotes: ["מה באמצע בין שתי עשרות", "בין אילו עשרות, ולאיזו עשרת קרוב", "קפיצות קדימה ואחורה על הישר"],
  tiers: [middleOf, (rng) => oneOf(rng, lowerTen, nearestTen), (rng) => oneOf(rng, stepsFrom, nearestTen)],
};

// ------------------------------------------------------------------ בעיות בשני שלבים

/** Two-step stories: something there, more came, some left. `one` names what a single cube stands for. */
const TWO_STEP: { text: (a: number, b: number, c: number) => string; one: string }[] = [
  { text: (a, b, c) => `באלבום היו ${a} מדבקות. קנו עוד ${b}, ואחר כך נתנו ${c} לחברים. כמה מדבקות יש עכשיו?`, one: "מדבקה אחת" },
  { text: (a, b, c) => `בספרייה היו ${a} ספרים על המדף. הוסיפו ${b} ספרים, ואחר כך השאילו ${c}. כמה ספרים על המדף עכשיו?`, one: "ספר אחד" },
  { text: (a, b, c) => `בחווה היו ${a} תרנגולות. נקנו עוד ${b}, ו-${c} עברו ללול אחר. כמה תרנגולות נשארו בחווה?`, one: "תרנגולת אחת" },
  { text: (a, b, c) => `בקופה היו ${a} שקלים. הכניסו עוד ${b}, ואחר כך הוציאו ${c}. כמה שקלים יש בקופה?`, one: "שקל אחד" },
];

function twoStep(rng: Rng, max: number): QDef {
  const a = randInt(Math.floor(max / 5), Math.floor(max / 2), rng), b = randInt(Math.floor(max / 10) + 2, max - a - 1, rng), c = randInt(2, a + b - 2, rng);
  const mid = a + b, answer = mid - c;
  const story = pick(TWO_STEP, rng);
  return {
    prompt: story.text(a, b, c),
    answer,
    hints: ["שני שלבים: קודם מה שנוסף, ואחר כך מה שירד", `שלב ראשון: ${bt(`${a} + ${b}`)}`],
    steps: [{ label: "קודם מוסיפים:", math: `${a} + ${b} = ${mid}` }, { label: "אחר כך מורידים:", math: `${mid} − ${c} = ${answer}` }],
    analogy: "כמו מעלית: עולה כמה קומות, ואז יורדת כמה",
    anim: {
      kind: "cubeStory",
      parts: [{ n: a, tone: 0, beat: 0 }, { n: b, tone: 1, beat: 1 }],
      take: c,
      takeBeat: 2,
      per: 10,
      captions: [
        `כל קובייה היא ${story.one}. בהתחלה: ${ltr(String(a))}.`,
        `נוספו עוד ${ltr(String(b))}: ${ltr(`${a} + ${b} = ${mid}`)}.`,
        `ירדו ${ltr(String(c))} — מוחקים אותן: ${ltr(`${mid} − ${c} = ${answer}`)}.`,
        `נשארו ${ltr(String(answer))}.`,
      ],
    },
  };
}

/** Equal groups and some more: `group` is one group's name (singular), `one` what a cube stands for. */
const GROUP_STEP: { text: (g: number, k: number, extra: number) => string; groups: string; one: string }[] = [
  { text: (g, k, e) => `קנו ${g} חבילות של ${k} עפרונות, ועוד ${e} עפרונות בודדים. כמה עפרונות קנו בסך הכול?`, groups: "חבילות", one: "עיפרון אחד" },
  { text: (g, k, e) => `בגן ${g} שולחנות, וליד כל שולחן ${k} כיסאות. הביאו עוד ${e} כיסאות. כמה כיסאות יש בגן?`, groups: "שולחנות", one: "כיסא אחד" },
  { text: (g, k, e) => `על המדף ${g} צנצנות, ובכל אחת ${k} עוגיות. ליד המדף עוד ${e} עוגיות. כמה עוגיות בסך הכול?`, groups: "צנצנות", one: "עוגייה אחת" },
];

function groupsPlus(rng: Rng): QDef {
  const g = randInt(3, 6, rng), k = randInt(4, 10, rng), e = randInt(3, 9, rng);
  const prod = g * k;
  const story = pick(GROUP_STEP, rng);
  return {
    prompt: story.text(g, k, e),
    answer: prod + e,
    hints: ["קודם הקבוצות השוות — כפל. אחר כך מוסיפים את הבודדים", `שלב ראשון: ${bt(`${g} × ${k}`)}`],
    steps: [{ label: "הקבוצות:", math: `${g} × ${k} = ${prod}` }, { label: "ועוד הבודדים:", math: `${prod} + ${e} = ${prod + e}` }],
    analogy: "כמו לספור ארגזים מלאים, ואחר כך את מה שמונח לידם",
    anim: {
      kind: "cubeStory",
      // One row per group, in alternating colours; the single ones come after, in a third colour.
      parts: [...Array.from({ length: g }, (_, i) => ({ n: k, tone: i % 2, beat: (i * 0.6) / g })), { n: e, tone: 2, beat: 1 }],
      take: 0,
      per: k,
      captions: [
        `כל קובייה היא ${story.one}. ${ltr(String(g))} ${story.groups}, בכל שורה ${ltr(String(k))}: ${ltr(`${g} × ${k} = ${prod}`)}.`,
        `ועוד ${ltr(String(e))} בודדים: ${ltr(`${prod} + ${e} = ${prod + e}`)}.`,
        `בסך הכול ${ltr(String(prod + e))}.`,
      ],
    },
  };
}

export const twoSteps: TopicDef = {
  id: "g2-twostep", grade: "2", title: "בעיות בשני שלבים", style: "twoStep",
  tierNotes: ["קנו ונתנו — עד 20", "קנו ונתנו — עד 100", "קבוצות שוות ועוד בודדים"],
  tiers: [(rng) => twoStep(rng, 20), (rng) => twoStep(rng, 100), (rng) => oneOf(rng, groupsPlus, (r) => twoStep(r, 100))],
};

// docs/features/curriculum-topics-2: ten more, after these.
export const GRADE2_MORE: TopicDef[] = [timesTable, numberLine100, twoSteps, ...GRADE2_EXTRA];

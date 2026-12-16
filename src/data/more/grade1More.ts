import { type QDef, type Rng, type TopicDef, bt, compareOnLine, ltr, oneOf, pick, randInt, shuffle } from "./kit";
import { GRADE1_EXTRA } from "./grade1Extra";

/** Grade 1 (א׳): six new topics, added after the existing five. Numbers up to 100. */

const tensOf = (n: number) => Math.floor(n / 10) * 10;

// ------------------------------------------------------------------ מספרים עד 100

function after(rng: Rng): QDef {
  const before = rng() < 0.4;
  const n = before ? randInt(21, 99, rng) : randInt(20, 98, rng);
  const answer = before ? n - 1 : n + 1;
  const lo = tensOf(Math.min(n, answer));
  const hi = Math.max(n, answer) > lo + 10 ? lo + 20 : lo + 10;
  return {
    prompt: before ? `איזה מספר בא לפני ${n}?` : `איזה מספר בא אחרי ${n}?`,
    answer,
    hints: [before ? "המספר שבא לפני קטן באחד" : "המספר שבא אחרי גדול באחד", `מתחילים ב-${bt(n)} וזזים צעד אחד ${before ? "אחורה" : "קדימה"}`],
    steps: [{ label: before ? "לפני — פחות אחד:" : "אחרי — עוד אחד:", math: `${n} ${before ? "−" : "+"} 1 = ${answer}` }],
    analogy: before ? "כמו לרדת מדרגה אחת" : "כמו לעלות מדרגה אחת",
    anim: { kind: "nline", lo, hi, tick: 1, start: n, hops: [{ to: answer, label: before ? "−1" : "+1" }], ask: "land" },
  };
}

function compare100(rng: Rng): QDef {
  let a = randInt(21, 99, rng), b = randInt(21, 99, rng);
  if (rng() < 0.5) b = (a % 10) * 10 + Math.floor(a / 10); // the same digits swapped: 58 / 85
  if (a === b || b < 10 || b % 10 === 0 && a % 10 === 0) return compare100(rng);
  const bigger = rng() < 0.6;
  const answer = bigger ? Math.max(a, b) : Math.min(a, b);
  return {
    prompt: bigger ? `מה גדול יותר, ${a} או ${b}?` : `מה קטן יותר, ${a} או ${b}?`,
    answer,
    choices: [a, b],
    hints: ["קודם משווים את הספרה השמאלית. אם היא שווה — את הימנית", `כמה מוטות של ${bt(10)} יש ב-${bt(a)}, וכמה ב-${bt(b)}?`],
    steps: [
      Math.floor(a / 10) !== Math.floor(b / 10)
        ? { label: `ב-${a} יש ${Math.floor(a / 10)} מוטות של עשר, וב-${b} יש ${Math.floor(b / 10)}.` }
        : { label: `הספרה השמאלית שווה, אז משווים את הימנית: ${a % 10} ו-${b % 10}.` },
      { label: bigger ? "הגדול יותר:" : "הקטן יותר:", math: `${answer}` },
    ],
    analogy: bigger ? "שתי ערמות של קוביות — זו עם יותר מגדלים של עשר היא הגבוהה" : "שני ארנקים — בזה עם פחות שטרות של עשר יש פחות כסף",
    anim: compareOnLine(a, b, bigger, 0, 100, 10,
      Math.floor(a / 10) !== Math.floor(b / 10)
        ? `ב-${ltr(String(Math.max(a, b)))} יש ${Math.floor(Math.max(a, b) / 10)} מוטות של עשר, וב-${ltr(String(Math.min(a, b)))} רק ${Math.floor(Math.min(a, b) / 10)}.`
        : `אותו מספר מוטות של עשר, אבל ${Math.max(a, b) % 10} קוביות בודדות יותר מ-${Math.min(a, b) % 10}.`),
  };
}

function tensDigit(rng: Rng): QDef {
  const n = randInt(21, 99, rng);
  const tens = rng() < 0.5;
  if (n % 10 === 0 && !tens) return tensDigit(rng);
  return {
    prompt: tens ? `כמה עשרות יש במספר ${n}?` : `כמה יחידות יש במספר ${n}?`,
    answer: tens ? Math.floor(n / 10) : n % 10,
    hints: [`הספרה השמאלית אומרת כמה מוטות של ${bt(10)} יש, הימנית — כמה קוביות בודדות`, `מפרקים את ${bt(n)} למוטות של ${bt(10)} ועוד קוביות בודדות`],
    steps: [{ label: "מפרקים:", math: `${n} = ${tensOf(n)} + ${n % 10}` }, { label: tens ? "כמה מוטות של עשר:" : "כמה קוביות בודדות:", math: String(tens ? Math.floor(n / 10) : n % 10) }],
    analogy: tens ? "חבילות של 10 עפרונות, ועוד עפרונות בודדים" : "מגדלים של 10 קוביות, והקוביות שנשארו לבד",
    anim: { kind: "placeTable", n, exps: [1, 0], ask: { type: "digit", exp: tens ? 1 : 0 } },
  };
}

function between100(rng: Rng): QDef {
  const lo = randInt(20, 97, rng);
  return {
    prompt: `איזה מספר נמצא בין ${lo} ל-${lo + 2}?`,
    answer: lo + 1,
    hints: ["המספר שבאמצע בא אחרי הראשון ולפני השני", `מה בא אחרי ${bt(lo)}?`],
    steps: [{ label: "אחרי הראשון בא:", math: `${lo} + 1 = ${lo + 1}` }],
    analogy: "כמו הילד שעומד באמצע, בין שני חברים בתור",
    anim: { kind: "nline", lo: tensOf(lo), hi: tensOf(lo) + (lo % 10 >= 8 ? 20 : 10), tick: 1, start: lo, hops: [{ to: lo + 1, label: "+1" }], ask: "land" },
  };
}

export const numbers100: TopicDef = {
  id: "g1-n100", grade: "1", title: "מספרים עד 100", style: "n100",
  tierNotes: ["מה בא לפני ואחרי (עד 100)", "מה גדול / קטן יותר — שני כפתורים", "כמה עשרות, כמה יחידות, מה באמצע"],
  tiers: [after, compare100, (rng) => oneOf(rng, tensDigit, between100)],
};

// ------------------------------------------------------------------ עשרות שלמות

function tensAdd(rng: Rng, maxSum: number): QDef {
  const a = 10 * randInt(1, maxSum / 10 - 1, rng), b = 10 * randInt(1, maxSum / 10 - a / 10, rng);
  const hops = Array.from({ length: b / 10 }, (_, i) => ({ to: a + (i + 1) * 10, label: "+10" }));
  return {
    prompt: `${a} + ${b}`,
    answer: a + b,
    hints: ["סופרים עשרות, כמו שסופרים אחדות", `${bt(a)} זה ${bt(a / 10)} עשרות, ו-${bt(b)} זה ${bt(b / 10)} עשרות`],
    steps: [{ label: "בעשרות:", math: `${a / 10} + ${b / 10} = ${(a + b) / 10}` }, { label: "כלומר:", math: `${a} + ${b} = ${a + b}` }],
    analogy: pick(["מטבעות של 10: עוד מטבע ועוד מטבע", "קופסאות של 10 ביצים — מוסיפים קופסאות שלמות"], rng),
    anim: { kind: "nline", lo: 0, hi: 100, tick: 10, start: a, hops, ask: "land" },
  };
}

function tensSub(rng: Rng): QDef {
  const a = 10 * randInt(3, 10, rng), b = 10 * randInt(1, a / 10 - 1, rng);
  const hops = Array.from({ length: b / 10 }, (_, i) => ({ to: a - (i + 1) * 10, label: "−10" }));
  return {
    prompt: `${a} − ${b}`,
    answer: a - b,
    hints: ["מורידים עשרות, כמו שמורידים אחדות", `${bt(a)} זה ${bt(a / 10)} עשרות. כמה עשרות מורידים?`],
    steps: [{ label: "בעשרות:", math: `${a / 10} − ${b / 10} = ${(a - b) / 10}` }, { label: "כלומר:", math: `${a} − ${b} = ${a - b}` }],
    analogy: pick(["שטרות של 10 בארנק — מוציאים כמה שטרות", "מגדלים של 10 קוביות — מורידים מגדלים שלמים"], rng),
    anim: { kind: "nline", lo: 0, hi: 100, tick: 10, start: a, hops, ask: "land" },
  };
}

function tensMissing(rng: Rng): QDef {
  const a = 10 * randInt(1, 7, rng), total = 10 * randInt(a / 10 + 2, 10, rng);
  const hops = Array.from({ length: (total - a) / 10 }, (_, i) => ({ to: a + (i + 1) * 10, label: "+10" }));
  return {
    prompt: `כמה חסר? ${bt(`${a} + ? = ${total}`)}`,
    answer: total - a,
    hints: ["סופרים בקפיצות של עשר מהמספר הראשון עד הסוף", `מ-${bt(a)} עד ${bt(total)} — כמה קפיצות של ${bt(10)}?`],
    steps: [{ label: "קופצים בעשרות וסופרים:", math: `${total} − ${a} = ${total - a}` }],
    analogy: "כמה קופסאות של 10 עוד צריך כדי למלא את המדף",
    anim: { kind: "nline", lo: 0, hi: 100, tick: 10, start: a, hops, ask: "sum" },
  };
}

export const roundTens: TopicDef = {
  id: "g1-tens", grade: "1", title: "עשרות שלמות", style: "roundTens",
  tierNotes: ["חיבור עשרות עד 50", "חיבור וחיסור עשרות עד 100", "כמה חסר: 40 + ? = 90"],
  tiers: [(rng) => tensAdd(rng, 50), (rng) => oneOf(rng, (r) => tensAdd(r, 100), tensSub), (rng) => oneOf(rng, tensMissing, tensSub)],
};

// ------------------------------------------------------------------ בעיות מילוליות עד 20

const ADD_STORIES: ((a: number, b: number) => string)[] = [
  (a, b) => `על העץ ישבו ${a} ציפורים. הגיעו עוד ${b} ציפורים. כמה ציפורים על העץ עכשיו?`,
  (a, b) => `בקופסה ${a} עפרונות. הכניסו עוד ${b} עפרונות. כמה עפרונות בקופסה?`,
  (a, b) => `בגינה פרחו ${a} פרחים אדומים ו-${b} פרחים צהובים. כמה פרחים פרחו בגינה?`,
  (a, b) => `באוטובוס נסעו ${a} נוסעים. בתחנה עלו עוד ${b}. כמה נוסעים באוטובוס עכשיו?`,
  (a, b) => `בצנצנת ${a} סוכריות ירוקות ו-${b} סוכריות כתומות. כמה סוכריות בצנצנת?`,
];
const SUB_STORIES: ((a: number, b: number) => string)[] = [
  (a, b) => `בצלחת היו ${a} עוגיות. אכלו ${b} עוגיות. כמה עוגיות נשארו?`,
  (a, b) => `בבריכה שחו ${a} ברווזים. ${b} ברווזים יצאו מהמים. כמה ברווזים עוד שוחים?`,
  (a, b) => `על המדף עמדו ${a} ספרים. לקחו ${b} ספרים. כמה ספרים נשארו על המדף?`,
  (a, b) => `בחבילה היו ${a} בלונים. ${b} בלונים התפוצצו. כמה בלונים נשארו?`,
];
const MORE_STORIES: ((a: number, b: number) => [string, [string, string]])[] = [
  (a, b) => [`למגדל הכחול ${a} קוביות, ולמגדל האדום ${b} קוביות. בכמה קוביות המגדל הכחול גבוה יותר?`, ["כחול", "אדום"]],
  (a, b) => [`בשורה הראשונה ${a} כיסאות, ובשנייה ${b} כיסאות. כמה כיסאות יותר בשורה הראשונה?`, ["ראשונה", "שנייה"]],
];

function word20Add(rng: Rng, max: number): QDef {
  const a = randInt(2, max - 2, rng), b = randInt(2, Math.max(2, max - a), rng);
  return {
    prompt: pick(ADD_STORIES, rng)(a, b),
    answer: a + b,
    hints: ["היו, ונוספו עוד — אז מחברים", `מתחילים ב-${bt(a)} וסופרים עוד ${bt(b)}`],
    steps: [{ label: "מחברים:", math: `${a} + ${b} = ${a + b}` }],
    analogy: pick(["כמו להוסיף עוד גולות לכיס", "כמו שעוד חברים מצטרפים למשחק"], rng),
    anim: { kind: "add", a, b },
  };
}

function word20Sub(rng: Rng): QDef {
  const a = randInt(6, 20, rng), b = randInt(2, a - 1, rng);
  return {
    prompt: pick(SUB_STORIES, rng)(a, b),
    answer: a - b,
    hints: ["היו, ומשהו הלך — אז מחסירים", `מתחילים ב-${bt(a)} וסופרים ${bt(b)} אחורה`],
    steps: [{ label: "מחסירים:", math: `${a} − ${b} = ${a - b}` }],
    analogy: pick(["כמו כשמישהו לוקח קלפים מהערמה", "כמו כשאוכלים חלק מהפירות בקערה"], rng),
    anim: { kind: "sub", a, b },
  };
}

function word20More(rng: Rng): QDef {
  const b = randInt(3, 10, rng), a = b + randInt(2, 15 - b > 2 ? 15 - b : 3, rng);
  const [prompt, names] = pick(MORE_STORIES, rng)(a, b);
  return {
    prompt,
    answer: a - b,
    hints: ["\"כמה יותר\" — מחפשים מה שבולט", `שמים אחד ליד השני: ${bt(a)} מול ${bt(b)}`],
    steps: [{ label: "כמה יותר:", math: `${a} − ${b} = ${a - b}` }],
    analogy: "שני נחשים של קוביות זה ליד זה — סופרים את הקוביות של הארוך שאין להן זוג",
    anim: { kind: "lengths", a, b, ask: "diff", names },
  };
}

export const word20: TopicDef = {
  id: "g1-word20", grade: "1", title: "בעיות מילוליות עד 20", style: "word20",
  tierNotes: ["סיפור חיבור עד 10", "סיפור חיבור או חיסור עד 20", "כמה יותר — השוואה"],
  tiers: [(rng) => word20Add(rng, 10), (rng) => oneOf(rng, (r) => word20Add(r, 20), word20Sub), (rng) => oneOf(rng, word20More, word20Sub)],
};

// ------------------------------------------------------------------ צורות

const SHAPES1: { name: string; n: number; the: string }[] = [
  { name: "משולש", n: 3, the: "למשולש" },
  { name: "ריבוע", n: 4, the: "לריבוע" },
  { name: "מלבן", n: 4, the: "למלבן" },
  { name: "מחומש", n: 5, the: "למחומש" },
  { name: "משושה", n: 6, the: "למשושה" },
];

function sidesOrCorners(rng: Rng, pool: typeof SHAPES1, what: "sides" | "corners"): QDef {
  const s = pick(pool, rng);
  return {
    prompt: what === "sides" ? `כמה צלעות יש ${s.the}?` : `כמה פינות יש ${s.the}?`,
    answer: s.n,
    hints: [what === "sides" ? "צלע היא קו ישר בשפה של הצורה" : "פינה היא המקום שבו שתי צלעות נפגשות", "סופרים אחת אחת, ומסמנים כל אחת שספרנו"],
    steps: [{ label: `סופרים את ה${what === "sides" ? "צלעות" : "פינות"} של ה${s.name}:`, math: String(s.n) }],
    analogy: what === "sides" ? "ללכת על השפה של הצורה ולספור כל קו ישר" : "לגעת באצבע בכל פינה, אחת אחרי השנייה",
    anim: { kind: "poly", sides: Array(s.n).fill(1), ask: what, name: s.name },
  };
}

function rightCorners(rng: Rng): QDef {
  const shape = pick(["square", "rectangle", "rightTriangle"] as const, rng);
  const name = { square: "לריבוע", rectangle: "למלבן", rightTriangle: "למשולש ישר-זווית" }[shape];
  const n = { square: 4, rectangle: 4, rightTriangle: 1 }[shape];
  return {
    prompt: `כמה פינות ישרות יש ${name}?`,
    answer: n,
    hints: ["פינה ישרה נראית כמו פינה של דף", "בודקים כל פינה: האם פינה של דף נכנסת בה בדיוק?"],
    steps: [{ label: "סופרים את הפינות הישרות:", math: String(n) }],
    analogy: "פינה ישרה — כמו הפינה של שולחן או של ספר",
    anim: { kind: "quad", shape, ask: "right" },
  };
}

export const shapes1: TopicDef = {
  id: "g1-shapes", grade: "1", title: "צורות", style: "shapes1",
  tierNotes: ["כמה צלעות — משולש, ריבוע, מלבן", "כמה צלעות / פינות — גם מחומש ומשושה", "כמה פינות ישרות"],
  tiers: [(rng) => sidesOrCorners(rng, SHAPES1.slice(0, 3), "sides"), (rng) => sidesOrCorners(rng, SHAPES1, rng() < 0.5 ? "sides" : "corners"), (rng) => oneOf(rng, rightCorners, (r) => sidesOrCorners(r, SHAPES1.slice(3), "corners"))],
};

// ------------------------------------------------------------------ השוואת אורכים ומדידה

/**
 * Two things of one kind, measured in a unit that suits them: a train built from cubes is
 * counted in its cubes; pencils and ribbons are measured with paper clips; rugs with steps.
 * Sentences say "באורך N", which needs no gender agreement; `fem` is only for "ארוך/ארוכה יותר".
 */
type Thing = { kind: "train" | "pencil" | "ribbon" | "rug"; noun: string; plural: string; fem: boolean; unit: "cube" | "clip" | "step" };
const THINGS: Thing[] = [
  { kind: "train", noun: "רכבת", plural: "רכבות", fem: true, unit: "cube" },
  { kind: "pencil", noun: "עיפרון", plural: "עפרונות", fem: false, unit: "clip" },
  { kind: "ribbon", noun: "סרט", plural: "סרטים", fem: false, unit: "clip" },
  { kind: "rug", noun: "שטיח", plural: "שטיחים", fem: false, unit: "step" },
];
/** Colour words (masculine, feminine) and the colour they paint. Spelled as they read after
 *  the definite ה- ("הוורוד"), the only way they appear in a sentence. */
const COLORS: { m: string; f: string; hex: string }[] = [
  { m: "אדום", f: "אדומה", hex: "#ff5a5a" },
  { m: "כחול", f: "כחולה", hex: "#5aa9ff" },
  { m: "ירוק", f: "ירוקה", hex: "#4cc3a5" },
  { m: "צהוב", f: "צהובה", hex: "#ffc93c" },
  { m: "סגול", f: "סגולה", hex: "#8b6fe8" },
  { m: "וורוד", f: "וורודה", hex: "#ff6fae" },
];
const UNIT = { cube: { word: "קוביות" }, clip: { word: "מהדקים" }, step: { word: "צעדים" } } as const;

function pairOf(rng: Rng) {
  const T = pick(THINGS, rng);
  const [c1, c2] = shuffle(COLORS, rng);
  const col = (c: (typeof COLORS)[number]) => (T.fem ? c.f : c.m);
  const lead = T.unit === "cube" ? `בנינו שתי ${T.plural} מקוביות` : `מדדנו שני ${T.plural} ב${UNIT[T.unit].word}`;
  return {
    T, u: UNIT[T.unit].word, lead,
    /** "הרכבת האדומה" */
    the: [`ה${T.noun} ה${col(c1)}`, `ה${T.noun} ה${col(c2)}`] as [string, string],
    /** Picture labels stand alone, without ה-: "ורוד", not "וורוד". */
    short: [col(c1).replace(/^וו/, "ו"), col(c2).replace(/^וו/, "ו")] as [string, string],
    colors: [c1.hex, c2.hex] as [string, string],
    long: T.fem ? "ארוכה" : "ארוך",
    longer: T.fem ? "ארוכה יותר" : "ארוך יותר",
  };
}

function longer(rng: Rng): QDef {
  const P = pairOf(rng);
  const a = randInt(3, 12, rng);
  let b = randInt(3, 12, rng);
  if (b === a) b = a + (a < 12 ? 1 : -1);
  const k = a > b ? 0 : 1;
  return {
    prompt: `${P.lead}. ${P.the[0]} באורך ${a} ${P.u}, ו${P.the[1]} באורך ${b} ${P.u}. מה האורך של ה${P.T.noun} ה${P.long} יותר?`,
    answer: Math.max(a, b),
    hints: [`יותר ${P.u} — אורך גדול יותר`, `משווים: ${bt(a)} או ${bt(b)}?`],
    steps: [{ label: `${P.the[k]} ${P.longer}:`, math: String(Math.max(a, b)) }],
    analogy: "שני ילדים עומדים גב אל גב — מי שהראש שלו מגיע גבוה יותר, גבוה יותר",
    anim: {
      kind: "lengths", a, b, ask: "longer", names: P.short, colors: P.colors, unit: P.T.unit, thing: P.T.kind,
      captions: ["מניחים את שניהם אחד מתחת לשני, מאותה התחלה.", `${P.the[k]} ${P.longer}: ${ltr(String(Math.max(a, b)))} ${P.u}.`],
    },
  };
}

function lengthDiff(rng: Rng, max: number): QDef {
  const P = pairOf(rng);
  const b = randInt(2, max - 3, rng), a = randInt(b + 1, max, rng);
  return {
    prompt: `${P.lead}. ${P.the[0]} באורך ${a} ${P.u}, ו${P.the[1]} באורך ${b} ${P.u}. בכמה ${P.u} ${P.the[0]} ${P.longer}?`,
    answer: a - b,
    hints: ["מניחים אחד ליד השני מאותה התחלה, וסופרים כמה בולט", `מ-${bt(b)} עד ${bt(a)} — כמה?`],
    steps: [{ label: "כמה יותר:", math: `${a} − ${b} = ${a - b}` }],
    analogy: "כמו להשוות שני עפרונות על השולחן — רואים כמה אחד בולט",
    anim: {
      kind: "lengths", a, b, ask: "diff", names: P.short, colors: P.colors, unit: P.T.unit, thing: P.T.kind,
      captions: ["מניחים אחד מתחת לשני, מאותה התחלה.", `${P.the[0]}: ${ltr(String(a))} ${P.u}. ${P.the[1]}: ${ltr(String(b))} ${P.u}.`, `החלק שבולט: ${ltr(`${a} − ${b} = ${a - b}`)} ${P.u}.`],
    },
  };
}

function rulerLen(rng: Rng): QDef {
  const from = randInt(1, 8, rng), to = from + randInt(3, 10, rng);
  return {
    prompt: `מדדנו מחק בסרגל: הוא מתחיל ב-${from} ונגמר ב-${to}. כמה סנטימטרים אורכו?`,
    answer: to - from,
    hints: ["סופרים את הקפיצות בסרגל מההתחלה עד הסוף, לא את המספרים", `מ-${bt(from)} עד ${bt(to)} — כמה קפיצות?`],
    steps: [{ label: "מהסוף מורידים את ההתחלה:", math: `${to} − ${from} = ${to - from}` }],
    analogy: "כמו לספור כמה צעדים הלכנו ממשבצת אחת לשנייה",
    anim: { kind: "ruler", from, to },
  };
}

export const lengths1: TopicDef = {
  id: "g1-length", grade: "1", title: "השוואת אורכים ומדידה", style: "lengths1",
  tierNotes: ["מה האורך של הארוך יותר (בקוביות, מהדקים או צעדים)", "בכמה ארוך יותר — עד 10", "בכמה ארוך יותר — עד 15, ומדידה בסרגל"],
  tiers: [longer, (rng) => lengthDiff(rng, 10), (rng) => oneOf(rng, (r) => lengthDiff(r, 15), rulerLen)],
};

// ------------------------------------------------------------------ דפוסים וסדרות

function seqQ(rng: Rng, steps: number[], max: number, gapAny: boolean, down: boolean): QDef {
  const step = pick(steps, rng);
  const start = step === 1 ? randInt(1, max - 5, rng) : step * randInt(0, Math.floor(max / step) - 4, rng) + (step === 2 ? pick([0, 1], rng) : 0);
  let terms = Array.from({ length: 5 }, (_, i) => start + i * step);
  if (terms[0] < 0 || terms[4] > max) return seqQ(rng, steps, max, gapAny, down);
  if (down) terms = terms.reverse();
  const gap = gapAny ? randInt(1, 4, rng) : 4;
  const shown = terms.map((t, i) => (i === gap ? "__" : String(t))).join(", ");
  return {
    prompt: gap === 4 ? `מה בא אחר כך? ${ltr(shown)}` : `איזה מספר חסר? ${ltr(shown)}`,
    answer: terms[gap],
    hints: ["בודקים בכמה עולים (או יורדים) כל פעם", `מ-${bt(terms[0])} ל-${bt(terms[1])} — כמה זה?`],
    steps: [{ label: `כל פעם ${down ? "יורדים" : "עולים"} ב-${step}.` }, { label: "המספר החסר:", math: String(terms[gap]) }],
    analogy: pick(["כמו צעדים שווים על מדרגות", "כמו לספור זוגות של גרביים, שתיים שתיים", "כמו קפיצות של צפרדע — כל קפיצה באותו אורך"], rng),
    anim: { kind: "sequence", terms, gap },
  };
}

export const patterns1: TopicDef = {
  id: "g1-patterns", grade: "1", title: "דפוסים וסדרות", style: "patterns1",
  tierNotes: ["עולים ב-1 או ב-2, עד 20", "עולים ב-2, 5 או 10, עד 50", "מספר חסר באמצע, וסדרות יורדות, עד 100"],
  tiers: [(rng) => seqQ(rng, [1, 2], 20, false, false), (rng) => seqQ(rng, [2, 5, 10], 50, false, false), (rng) => seqQ(rng, [2, 5, 10], 100, true, rng() < 0.4)],
};

// docs/features/curriculum-topics-2: ten more, after these.
export const GRADE1_MORE: TopicDef[] = [numbers100, roundTens, word20, shapes1, lengths1, patterns1, ...GRADE1_EXTRA];

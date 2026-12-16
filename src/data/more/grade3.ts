import { type QDef, type Rng, type TopicDef, bt, frac, ltr, num, oneOf, pick, randInt } from "./kit";
import { GRADE3_EXTRA } from "./grade3Extra";

/** Grade 3 (ג׳) — a new grade, nine topics. Numbers up to 10,000. */

const PLACE: Record<number, string> = { 3: "האלפים", 2: "המאות", 1: "העשרות", 0: "היחידות" };
const PLACE_PL: Record<number, string> = { 3: "אלפים", 2: "מאות", 1: "עשרות", 0: "יחידות" };
const digitAt = (n: number, e: number) => Math.floor(n / 10 ** e) % 10;

// ------------------------------------------------------------------ מספרים עד 10,000

function digitQ(rng: Rng, digits: number, value: boolean): QDef {
  const n = randInt(10 ** (digits - 1), 10 ** digits - 1, rng);
  const e = randInt(0, digits - 1, rng);
  const d = digitAt(n, e);
  if (d === 0 || (value && e === 0)) return digitQ(rng, digits, value);
  const exps = Array.from({ length: digits }, (_, i) => digits - 1 - i);
  return {
    prompt: value ? `מה הערך של הספרה ${d} במספר ${num(n)}?` : `מה ספרת ${PLACE[e]} במספר ${num(n)}?`,
    answer: value ? d * 10 ** e : d,
    hints: ["כותבים את המספר בטבלה: אלפים, מאות, עשרות, יחידות — מימין היחידות", value ? `באיזו עמודה עומדת הספרה ${bt(d)}?` : `סופרים מהימין: יחידות, עשרות, מאות...`],
    steps: value ? [{ label: `הספרה ${d} בעמודת ${PLACE[e]}.` }, { label: "הערך שלה:", math: `${d} × ${10 ** e} = ${d * 10 ** e}` }] : [{ label: `בעמודת ${PLACE[e]}:`, math: String(d) }],
    analogy: pick(["כמו קומות בבניין — אותה ספרה שווה יותר בקומה גבוהה", "שטר של 1,000, של 100, של 10 ומטבע של 1 — הספרה אומרת כמה מכל אחד"], rng),
    anim: { kind: "placeTable", n, exps, ask: { type: value ? "value" : "digit", exp: e } },
  };
}

function buildQ(rng: Rng): QDef {
  const ds = [randInt(1, 9, rng), randInt(0, 9, rng), randInt(0, 9, rng), randInt(0, 9, rng)];
  if (ds.filter((d) => d === 0).length === 0) ds[randInt(1, 3, rng)] = 0;
  const n = ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3];
  const parts = ds.map((d, i) => d * 10 ** (3 - i)).filter((v) => v > 0);
  const shuffled = rng() < 0.5 ? parts : [...parts].reverse();
  return {
    prompt: `איזה מספר הוא ${bt(shuffled.join(" + "))}?`,
    answer: n,
    hints: ["כל חלק נכנס לעמודה שלו: אלפים, מאות, עשרות, יחידות", "עמודה שאין לה חלק — כותבים בה 0"],
    steps: [{ label: "בטבלה:", math: ds.map((d, i) => `${d} ${PLACE_PL[3 - i]}`).join(", ") }, { label: "המספר:", math: String(n) }],
    analogy: "כמו לבנות מגדל מלבנים: אלף, מאה, עשר ואחת — כל אחת במקום שלה",
    anim: { kind: "placeTable", n, exps: [3, 2, 1, 0], ask: { type: "build" } },
  };
}

function neighbors(rng: Rng): QDef {
  const step = pick([10, 100, 1000], rng);
  const n = randInt(1001, 8999, rng);
  const up = rng() < 0.5;
  const answer = up ? n + step : n - step;
  const lo = Math.floor(Math.min(n, answer) / step) * step - step, hi = lo + 4 * step;
  return {
    prompt: `איזה מספר ${up ? "גדול" : "קטן"} ב-${num(step)} מ-${num(n)}?`,
    answer,
    hints: [`${up ? "מוסיפים" : "מורידים"} ${bt(step)} — משתנה רק ספרת ${step === 10 ? "העשרות" : step === 100 ? "המאות" : "האלפים"} (אם אין מעבר)`, `ספרת ${step === 10 ? "העשרות" : step === 100 ? "המאות" : "האלפים"} של ${bt(n)} היא ${bt(digitAt(n, Math.log10(step)))}`],
    steps: [{ label: up ? "מוסיפים:" : "מורידים:", math: `${n} ${up ? "+" : "−"} ${step} = ${answer}` }],
    analogy: "כמו מונה קילומטרים ברכב — רק גלגל אחד מתקדם",
    anim: { kind: "nline", lo, hi, tick: step, start: n, hops: [{ to: answer, label: `${up ? "+" : "−"}${num(step)}` }], ask: "land" },
  };
}

export const numbers10k: TopicDef = {
  id: "g3-n10k", grade: "3", title: "מספרים עד 10,000", style: "n10k",
  tierNotes: ["איזו ספרה בעמודה — מספרים עד 999", "ערך הספרה, ובונים מספר מחלקים — עד 9,999", "גדול / קטן ב-10, 100, 1,000"],
  tiers: [(rng) => digitQ(rng, 3, false), (rng) => oneOf(rng, (r) => digitQ(r, 4, true), buildQ), (rng) => oneOf(rng, neighbors, buildQ, (r) => digitQ(r, 4, true))],
};

// ------------------------------------------------------------------ חיבור וחיסור במאונך

function colQ(rng: Rng, digits: number, op: "add" | "sub", carry: boolean): QDef {
  const lo = 10 ** (digits - 1), hi = 10 ** digits - 1;
  let a = randInt(lo, hi, rng), b = randInt(lo, hi, rng);
  if (op === "add" && a + b > 9999) return colQ(rng, digits, op, carry);
  if (op === "sub" && b > a) [a, b] = [b, a];
  if (a === b) return colQ(rng, digits, op, carry);
  const hasCarry = Array.from({ length: digits }, (_, e) => (op === "add" ? digitAt(a, e) + digitAt(b, e) >= 10 : digitAt(a, e) < digitAt(b, e))).some(Boolean);
  if (hasCarry !== carry) return colQ(rng, digits, op, carry);
  const answer = op === "add" ? a + b : a - b;
  const sign = op === "add" ? "+" : "−";
  return {
    prompt: `${num(a)} ${sign} ${num(b)}`,
    answer,
    hints: [op === "add" ? "כותבים במאונך ומחברים עמודה עמודה, מהיחידות. 10 ומעלה — עובר 1 לעמודה הבאה" : "כותבים במאונך ומחסירים עמודה עמודה, מהיחידות. אם למעלה קטן — פורטים 10 מהעמודה שמשמאל", `מתחילים ביחידות: ${bt(`${digitAt(a, 0)} ${sign} ${digitAt(b, 0)}`)}`],
    steps: [{ label: "במאונך, מהיחידות:", math: `${num(a)} ${sign} ${num(b)} = ${num(answer)}` }],
    analogy: op === "add" ? "כמו להחליף 10 מטבעות של שקל בשטר של 10 — עוברים לעמודה הבאה" : "כמו לפרוט שטר של 10 לעשרה מטבעות כשחסר כסף קטן",
    anim: { kind: "colArith", op, a, b },
  };
}

export const column10k: TopicDef = {
  id: "g3-col", grade: "3", title: "חיבור וחיסור במאונך", style: "col10k",
  tierNotes: ["תלת-ספרתי, בלי המרה ועם המרה", "חיסור תלת-ספרתי עם פריטה", "ארבע ספרות — חיבור וחיסור עם המרה"],
  tiers: [(rng) => colQ(rng, 3, "add", rng() < 0.6), (rng) => colQ(rng, 3, "sub", true), (rng) => colQ(rng, 4, rng() < 0.5 ? "add" : "sub", true)],
};

// ------------------------------------------------------------------ לוח הכפל וחילוק

function divFact(rng: Rng, tables: number[]): QDef {
  const k = pick(tables, rng), q = randInt(2, 10, rng), n = k * q;
  return {
    prompt: `${n} ÷ ${k}`,
    answer: q,
    hints: ["חילוק הוא כפל הפוך: איזה מספר כפול המחלק נותן את המחולק?", `${bt(`${k} × ? = ${n}`)}`],
    steps: [{ label: "מחפשים בלוח הכפל:", math: `${k} × ${q} = ${n}` }, { label: "לכן:", math: `${n} ÷ ${k} = ${q}` }],
    analogy: pick([`${n} תלמידים מתחלקים לקבוצות של ${k}`, `${n} קלפים מסדרים בשורות של ${k}`, `${n} ביצים באריזות של ${k}`], rng),
    anim: { kind: "array", total: n, cols: k, ask: "rows" },
  };
}

function missingFactor(rng: Rng): QDef {
  const a = randInt(3, 9, rng), b = randInt(3, 10, rng), n = a * b;
  return {
    prompt: `השלימו: ${bt(`${a} × ? = ${n}`)}`,
    answer: b,
    hints: ["המספר החסר הוא כמה פעמים נכנס הגורם הידוע", `${bt(`${n} ÷ ${a}`)}`],
    steps: [{ label: "חילוק:", math: `${n} ÷ ${a} = ${b}` }, { label: "בדיקה:", math: `${a} × ${b} = ${n}` }],
    analogy: `${n} שתילים שותלים בשורות של ${a} — כמה שורות יוצאות?`,
    anim: { kind: "array", total: n, cols: a, ask: "rows" },
  };
}

function family(rng: Rng): QDef {
  const a = randInt(6, 9, rng), b = randInt(4, 9, rng), n = a * b;
  return {
    prompt: `ידוע ש-${bt(`${a} × ${b} = ${n}`)}. כמה זה ${bt(`${n} ÷ ${a}`)}?`,
    answer: b,
    hints: ["כפל וחילוק הם משפחה אחת: אותם שלושה מספרים", `ב-${bt(`${a} × ${b} = ${n}`)} — מה כופלים ב-${bt(a)}?`],
    steps: [{ label: "מאותה משפחה:", math: `${n} ÷ ${a} = ${b}` }],
    analogy: "כמו לצעוד קדימה ואחר כך לחזור באותו שביל אחורה",
    anim: { kind: "array", total: n, cols: a, ask: "rows" },
  };
}

export const timesDiv3: TopicDef = {
  id: "g3-timesdiv", grade: "3", title: "לוח הכפל וחילוק", style: "timesDiv",
  tierNotes: ["חילוק ב-2, 5, 10", "חילוק ב-3 עד 9, ומספר חסר בכפל", "משפחת כפל-חילוק"],
  tiers: [(rng) => divFact(rng, [2, 5, 10]), (rng) => oneOf(rng, (r) => divFact(r, [3, 4, 6, 7, 8, 9]), missingFactor), (rng) => oneOf(rng, family, missingFactor)],
};

// ------------------------------------------------------------------ כפל וחילוק במספר חד-ספרתי

function mul1(rng: Rng, digits: 2 | 3): QDef {
  const a = digits === 2 ? randInt(12, 49, rng) : randInt(102, 249, rng), b = randInt(2, digits === 2 ? 6 : 4, rng);
  if (a % 10 === 0) return mul1(rng, digits);
  const parts = digits === 2 ? [Math.floor(a / 10) * 10, a % 10] : [Math.floor(a / 100) * 100, Math.floor((a % 100) / 10) * 10, a % 10].filter((v) => v > 0);
  return {
    prompt: `${a} × ${b}`,
    answer: a * b,
    hints: [`מפרקים את ${bt(a)} לחלקים נוחים, כופלים כל חלק, ומחברים`, `${bt(`${a} = ${parts.join(" + ")}`)}`],
    steps: [...parts.map((p) => ({ label: "כופלים חלק:", math: `${p} × ${b} = ${p * b}` })), { label: "מחברים:", math: `${parts.map((p) => p * b).join(" + ")} = ${a * b}` }],
    analogy: pick([`${b} שקיות, ובכל אחת ${a} גולות`, `${b} שורות באולם, ובכל שורה ${a} מושבים`, `${b} ימים, ובכל יום קוראים ${a} עמודים`], rng),
    anim: { kind: "areaModel", partsA: parts, partsB: [b] },
  };
}

function div1(rng: Rng, digits: 2 | 3): QDef {
  const d = randInt(2, digits === 2 ? 5 : 8, rng), q = digits === 2 ? randInt(11, Math.floor(99 / d), rng) : randInt(Math.ceil(100 / d) + 1, Math.floor(999 / d), rng);
  const n = d * q;
  return {
    prompt: `${n} ÷ ${d}`,
    answer: q,
    hints: ["מחלקים ספרה אחרי ספרה, משמאל. מה שנשאר עובר לספרה הבאה", `מתחילים: כמה פעמים ${bt(d)} נכנס ב-${bt(Math.floor(n / 10 ** (String(n).length - 1)) >= d ? Math.floor(n / 10 ** (String(n).length - 1)) : Math.floor(n / 10 ** (String(n).length - 2)))}?`],
    steps: [{ label: "חילוק ארוך:", math: `${n} ÷ ${d} = ${q}` }, { label: "בדיקה:", math: `${d} × ${q} = ${n}` }],
    analogy: pick([`${n} מדבקות מחלקים שווה בשווה בין ${d} ילדים`, `${n} דפים כורכים ל-${d} מחברות שוות`], rng),
    anim: { kind: "longDiv", n, d, ask: "q" },
  };
}

export const mulDiv1: TopicDef = {
  id: "g3-mul1", grade: "3", title: "כפל וחילוק במספר חד-ספרתי", style: "mulDiv1",
  tierNotes: ["דו-ספרתי × חד-ספרתי (פירוק)", "דו-ספרתי ÷ חד-ספרתי (חילוק ארוך)", "תלת-ספרתי × ÷ חד-ספרתי"],
  tiers: [(rng) => mul1(rng, 2), (rng) => div1(rng, 2), (rng) => (rng() < 0.5 ? mul1(rng, 3) : div1(rng, 3))],
};

// ------------------------------------------------------------------ חילוק עם שארית

function remQ(rng: Rng, maxN: number): QDef {
  const k = randInt(3, 9, rng), q = randInt(2, Math.floor(maxN / k) - 1, rng), r = randInt(1, k - 1, rng);
  const n = k * q + r;
  return {
    prompt: `${n} ÷ ${k} — כמה נשאר (השארית)?`,
    answer: r,
    hints: [`מחפשים את הכפולה הכי גדולה של ${bt(k)} שלא עוברת את ${bt(n)}`, `${bt(`${k} × ${q} = ${k * q}`)}`],
    steps: [{ label: "הכפולה הקרובה:", math: `${k} × ${q} = ${k * q}` }, { label: "השארית:", math: `${n} − ${k * q} = ${r}` }],
    analogy: pick([`${n} כדורים בשורות של ${k} — מה נשאר בצד?`, `${n} סוכריות לשקיות של ${k} — כמה לא נכנסות לשקית?`], rng),
    anim: { kind: "array", total: n, cols: k, ask: "rem" },
  };
}

const BOX_STORIES: ((n: number, k: number) => string)[] = [
  (n, k) => `יש ${n} עוגיות, ובכל קופסה נכנסות ${k}. כמה קופסאות מלאות אפשר לסגור?`,
  (n, k) => `${n} תלמידים עולים לסירות, ${k} בכל סירה. כמה סירות יוצאות מלאות?`,
  (n, k) => `יש ${n} ביצים, ובכל תבנית ${k}. כמה תבניות מלאות יש?`,
];

function fullBoxes(rng: Rng): QDef {
  const k = randInt(3, 8, rng), q = randInt(3, 9, rng), r = randInt(1, k - 1, rng), n = k * q + r;
  return {
    prompt: pick(BOX_STORIES, rng)(n, k),
    answer: q,
    hints: ["רק המלאות נחשבות — מה שנשאר בצד לא ממלא עוד אחת", `${bt(`${n} ÷ ${k}`)}, ושמים לב לשארית`],
    steps: [{ label: "חילוק עם שארית:", math: `${n} ÷ ${k} = ${q} (שארית ${r})` }, { label: "מלאות:", math: String(q) }],
    analogy: "כמו למלא ארגזים — הארגז האחרון שחסר בו עוד לא נספר",
    anim: { kind: "array", total: n, cols: k, ask: "rows" },
  };
}

export const remainder3: TopicDef = {
  id: "g3-rem", grade: "3", title: "חילוק עם שארית", style: "remainder",
  tierNotes: ["השארית — עד 40", "כמה קבוצות מלאות (סיפור)", "השארית — עד 90"],
  tiers: [(rng) => remQ(rng, 40), fullBoxes, (rng) => oneOf(rng, (r) => remQ(r, 90), fullBoxes)],
};

// ------------------------------------------------------------------ שברים ראשונים

const FRAC_NAMES: Record<number, string> = { 2: "חצי", 3: "שליש", 4: "רבע", 5: "חמישית" };
const FRAC_STORY: ((n: number) => string)[] = [
  (n) => `${n} תפוחים בסל`,
  (n) => `${n} דפים בחבילה`,
  (n) => `${n} בלונים במסיבה`,
];

function unitOf(rng: Rng): QDef {
  const d = pick([2, 3, 4, 5], rng), per = randInt(2, 6, rng), n = d * per;
  return {
    prompt: `כמה זה ${FRAC_NAMES[d]} (${bt(frac(1, d))}) מ-${n}?`,
    answer: per,
    hints: [`${FRAC_NAMES[d]} — מחלקים ל-${bt(d)} חלקים שווים ולוקחים אחד`, `${bt(`${n} ÷ ${d}`)}`],
    steps: [{ label: `מחלקים ל-${d}:`, math: `${n} ÷ ${d} = ${per}` }],
    analogy: `${pick(FRAC_STORY, rng)(n)}, ומחלקים ל-${d} חברים שווה בשווה`,
    anim: { kind: "fracOf", n, f: [1, d] },
  };
}

function nonUnitOf(rng: Rng): QDef {
  const d = pick([3, 4, 5], rng), k = randInt(2, d - 1, rng), per = randInt(2, 6, rng), n = d * per;
  return {
    prompt: `כמה זה ${bt(frac(k, d))} מ-${n}?`,
    answer: k * per,
    hints: [`קודם ${bt(frac(1, d))} מ-${bt(n)}, ואז כופלים ב-${bt(k)}`, `${bt(`${n} ÷ ${d}`)}`],
    steps: [{ label: `${frac(1, d)} מ-${n}:`, math: `${n} ÷ ${d} = ${per}` }, { label: `${k} חלקים:`, math: `${k} × ${per} = ${k * per}` }],
    analogy: `${pick(FRAC_STORY, rng)(n)} — לוקחים ${k} מתוך ${d} חלקים שווים`,
    anim: { kind: "fracOf", n, f: [k, d] },
  };
}

function piecesIn(rng: Rng): QDef {
  const d = pick([2, 3, 4, 5], rng), w = randInt(2, 4, rng);
  return {
    prompt: `כמה ${d === 2 ? "חצאים" : d === 3 ? "שלישים" : d === 4 ? "רבעים" : "חמישיות"} יש ב-${w} שלמים?`,
    answer: w * d,
    hints: [`בכל שלם יש ${bt(d)} חלקים כאלה`, `${bt(w)} שלמים — ${bt(w)} פעמים ${bt(d)}`],
    steps: [{ label: "כופלים:", math: `${w} × ${d} = ${w * d}` }],
    analogy: `${w} פיצות, וכל פיצה חתוכה ל-${d} משולשים`,
    anim: { kind: "fracDiv", n: w, f: [1, d] },
  };
}

export const fractions3: TopicDef = {
  id: "g3-frac", grade: "3", title: "שברים ראשונים", style: "fractions3",
  tierNotes: ["חצי, שליש, רבע, חמישית מכמות", "כמה חלקים בכמה שלמים", "שבר שאינו יחידה מכמות (2/3 מ-12)"],
  tiers: [unitOf, (rng) => oneOf(rng, piecesIn, unitOf), (rng) => oneOf(rng, nonUnitOf, piecesIn)],
};

// ------------------------------------------------------------------ מידות

const UNITS: { from: string; to: string; factor: number; fromQ: string; toQ: string }[] = [
  { from: "מ׳", to: "ס״מ", factor: 100, fromQ: "מטרים", toQ: "סנטימטרים" },
  { from: "ס״מ", to: "מ״מ", factor: 10, fromQ: "סנטימטרים", toQ: "מילימטרים" },
  { from: "ק״ג", to: "גרם", factor: 1000, fromQ: "קילוגרמים", toQ: "גרם" },
  { from: "ליטר", to: "מ״ל", factor: 1000, fromQ: "ליטרים", toQ: "מיליליטרים" },
  { from: "שעות", to: "דקות", factor: 60, fromQ: "שעות", toQ: "דקות" },
];

function convQ(rng: Rng, down: boolean): QDef {
  const u = pick(UNITS, rng), v = randInt(2, u.factor === 60 ? 5 : 9, rng);
  const big = down ? v : v, small = v * u.factor;
  return down
    ? {
      prompt: `כמה ${u.toQ} יש ב-${big} ${u.fromQ}?`,
      answer: small,
      hints: [`ב-1 ${u.from} יש ${bt(u.factor)} ${u.to}`, `${bt(big)} פעמים ${bt(u.factor)}`],
      steps: [{ label: `בכל ${u.from} יש ${u.factor} ${u.to}.` }, { label: "כופלים:", math: `${big} × ${u.factor} = ${small}` }],
      analogy: u.factor === 60 ? "כל שעה בשעון היא סיבוב שלם של מחוג הדקות — 60 דקות" : "כמו להחליף שטרות גדולים בכסף קטן — יש הרבה יותר מטבעות",
      anim: { kind: "convert", value: big, factor: u.factor, from: u.from, to: u.to, dir: "down" },
    }
    : {
      prompt: `${num(small)} ${u.toQ} — כמה ${u.fromQ} זה?`,
      answer: big,
      hints: [`כל ${bt(u.factor)} ${u.to} הם ${u.from === "שעות" ? "שעה" : `1 ${u.from}`}`, `כמה פעמים ${bt(u.factor)} נכנס ב-${bt(small)}?`],
      steps: [{ label: `בכל ${u.from} יש ${u.factor} ${u.to}.` }, { label: "מחלקים:", math: `${small} ÷ ${u.factor} = ${big}` }],
      analogy: "כמו לאסוף מטבעות קטנים לשטרות גדולים — יוצאים מעט שטרות",
      anim: { kind: "convert", value: small, factor: u.factor, from: u.to, to: u.from, dir: "up" },
    };
}

function mixedUnits(rng: Rng): QDef {
  const m = randInt(1, 4, rng), cm = randInt(5, 95, rng);
  return {
    prompt: `${m} מטר ו-${cm} סנטימטר — כמה סנטימטרים זה בסך הכול?`,
    answer: m * 100 + cm,
    hints: [`כל מטר הוא ${bt(100)} סנטימטר`, `${bt(`${m} × 100`)}, ואחר כך מוסיפים את ${bt(cm)}`],
    steps: [{ label: "המטרים בסנטימטרים:", math: `${m} × 100 = ${m * 100}` }, { label: "ועוד:", math: `${m * 100} + ${cm} = ${m * 100 + cm}` }],
    analogy: "כמו גובה של ילד: מטר ועוד קצת — הכול בסנטימטרים",
    anim: { kind: "steps", lines: [`${m} × 100 + ${cm}`, `${m * 100} + ${cm}`, `${m * 100 + cm}`], notes: [`${m} מטר ועוד ${cm} ס״מ. כל מטר הוא ${ltr("100")} ס״מ.`, `${ltr(`${m} × 100 = ${m * 100}`)} ס״מ.`, `${ltr(`${m * 100} + ${cm} = ${m * 100 + cm}`)} ס״מ.`] },
  };
}

export const measures3: TopicDef = {
  id: "g3-measure", grade: "3", title: "מידות", style: "measures3",
  tierNotes: ["מיחידה גדולה לקטנה: מטר, ק״ג, ליטר, שעה", "מיחידה קטנה לגדולה", "מטרים וסנטימטרים יחד"],
  tiers: [(rng) => convQ(rng, true), (rng) => convQ(rng, false), (rng) => oneOf(rng, mixedUnits, (r) => convQ(r, rng() < 0.5))],
};

// ------------------------------------------------------------------ מצולעים וזוויות

const POLY_NAMES = ["משולש", "מרובע", "מחומש", "משושה"];

function perimeterQ(rng: Rng): QDef {
  const n = randInt(3, 5, rng);
  const sides = Array.from({ length: n }, () => randInt(2, 12, rng));
  const sum = sides.reduce((a, b) => a + b, 0);
  return {
    prompt: `ל${POLY_NAMES[n - 3]} צלעות באורך ${sides.join(", ")} ס״מ. מה ההיקף שלו?`,
    answer: sum,
    hints: ["היקף — מחברים את כל הצלעות מסביב", `${bt(sides.slice(0, 2).join(" + "))} + ...`],
    steps: [{ label: "מחברים את הצלעות:", math: `${sides.join(" + ")} = ${sum}` }],
    analogy: "כמו לצעוד מסביב לגינה ולספור את כל הצעדים עד שחוזרים להתחלה",
    anim: { kind: "poly", sides, ask: "perimeter", name: POLY_NAMES[n - 3] },
  };
}

function missingSide(rng: Rng): QDef {
  const sides = [randInt(3, 12, rng), randInt(3, 12, rng)];
  const last = randInt(3, 12, rng);
  const P = sides[0] + sides[1] + last;
  return {
    prompt: `היקף המשולש ${P} ס״מ. שתי צלעות שלו: ${sides[0]} ס״מ ו-${sides[1]} ס״מ. מה אורך הצלע השלישית?`,
    answer: last,
    hints: ["ההיקף הוא כל הצלעות יחד. מורידים ממנו את הצלעות הידועות", `${bt(`${sides[0]} + ${sides[1]}`)}`],
    steps: [{ label: "הצלעות הידועות:", math: `${sides[0]} + ${sides[1]} = ${sides[0] + sides[1]}` }, { label: "החסרה:", math: `${P} − ${sides[0] + sides[1]} = ${last}` }],
    analogy: "חבל באורך ידוע שמקיף גינה — חסר רק קטע אחד, וכמה חבל נשאר לו?",
    anim: { kind: "poly", sides, ask: "missing", perimeter: P, name: "משולש" },
  };
}

function angleKindQ(rng: Rng): QDef {
  const shape = pick(["square", "rectangle", "rightTriangle", "parallelogram", "rhombus"] as const, rng);
  const name = { square: "לריבוע", rectangle: "למלבן", rightTriangle: "למשולש ישר-זווית", parallelogram: "למקבילית (שאינה מלבן)", rhombus: "למעוין (שאינו ריבוע)" }[shape];
  const n = { square: 4, rectangle: 4, rightTriangle: 1, parallelogram: 0, rhombus: 0 }[shape];
  return {
    prompt: `כמה זוויות ישרות יש ${name}?`,
    answer: n,
    hints: ["זווית ישרה היא בדיוק כמו פינה של דף. קטנה ממנה — חדה, גדולה ממנה — קהה", "בודקים כל פינה בנפרד"],
    steps: [{ label: "זוויות ישרות:", math: String(n) }],
    analogy: "מניחים פינה של דף בכל זווית — נכנסת בדיוק? זווית ישרה",
    anim: { kind: "quad", shape, ask: "right" },
  };
}

export const polygons3: TopicDef = {
  id: "g3-poly", grade: "3", title: "מצולעים וזוויות", style: "polygons3",
  tierNotes: ["היקף של מצולע", "כמה זוויות ישרות", "צלע חסרה לפי ההיקף"],
  tiers: [perimeterQ, (rng) => oneOf(rng, angleKindQ, perimeterQ), (rng) => oneOf(rng, missingSide, angleKindQ)],
};

// ------------------------------------------------------------------ טבלאות ודיאגרמות

const CHART_SETS: { title: string; labels: string[]; unit: string; of: (l: string) => string }[] = [
  { title: "פירות שנמכרו בדוכן", labels: ["תפוח", "בננה", "אגס", "ענבים", "מנגו"], unit: "פירות", of: (l) => `מסוג ${l}` },
  { title: "ספרים שקראה כל כיתה", labels: ["א׳", "ב׳", "ג׳", "ד׳", "ה׳"], unit: "ספרים", of: (l) => `בכיתה ${l}` },
  { title: "ציפורים שנספרו בחצר", labels: ["יונה", "דרור", "עורב", "בולבול"], unit: "ציפורים", of: (l) => `מסוג ${l}` },
  { title: "נקודות של כל קבוצה במשחק", labels: ["אדומים", "כחולים", "ירוקים", "צהובים"], unit: "נקודות", of: (l) => `לקבוצת ה${l}` },
];

function chartQ(rng: Rng, ask: "value" | "diff" | "sum" | "max", big: boolean): QDef {
  const set = pick(CHART_SETS, rng);
  const n = Math.min(set.labels.length, ask === "sum" ? 3 : 4 + (rng() < 0.5 ? 1 : 0));
  const step = big ? 5 : 1;
  const values = Array.from({ length: n }, () => step * randInt(1, big ? 10 : 10, rng));
  const labels = set.labels.slice(0, n);
  const i = randInt(0, n - 1, rng);
  let j = randInt(0, n - 1, rng);
  if (j === i) j = (i + 1) % n;
  if (ask === "diff" && values[i] === values[j]) values[j] += step;
  if (ask === "max" && values.filter((v) => v === Math.max(...values)).length > 1) values[values.indexOf(Math.max(...values))] += step;
  const answer = ask === "value" ? values[i] : ask === "diff" ? Math.abs(values[i] - values[j]) : ask === "sum" ? values.reduce((a, b) => a + b, 0) : Math.max(...values);
  const table = labels.map((l, k) => `${l} ${values[k]}`).join(" · ");
  const [hi, lo] = values[i] >= values[j] ? [i, j] : [j, i];
  const head = `בטבלה "${set.title}": ${table}.`;
  const prompt =
    ask === "value" ? `${head} כמה ${set.unit} ${set.of(labels[i])}?`
      : ask === "diff" ? `${head} בכמה ${set.unit} יותר ${set.of(labels[hi])} מאשר ${set.of(labels[lo])}?`
        : ask === "sum" ? `${head} כמה ${set.unit} בסך הכול?`
          : `${head} כמה ${set.unit} בעמודה הגבוהה ביותר בדיאגרמה?`;
  return {
    prompt,
    answer,
    hints: ["כל עמודה — כמה יש מכל סוג. קוראים את הגובה שלה על הציר", ask === "diff" ? "קוראים את שתי העמודות, ומחסירים" : ask === "sum" ? "קוראים כל עמודה, ומחברים" : "מוצאים את העמודה, וזזים ממנה שמאלה אל הציר"],
    steps: [{ label: ask === "diff" ? "מחסירים:" : ask === "sum" ? "מחברים:" : "קוראים:", math: ask === "diff" ? `${Math.max(values[i], values[j])} − ${Math.min(values[i], values[j])} = ${answer}` : ask === "sum" ? `${values.join(" + ")} = ${answer}` : String(answer) }],
    analogy: "דיאגרמה היא כמו מגדלים של קוביות — כמה גבוה, כך כמה הרבה",
    anim: { kind: "chart", labels, values, ask, i: ask === "value" ? i : hi, j: lo },
  };
}

export const charts3: TopicDef = {
  id: "g3-charts", grade: "3", title: "טבלאות ודיאגרמות", style: "charts3",
  tierNotes: ["קוראים עמודה אחת", "בכמה יותר — שתי עמודות", "סך הכול, והגבוהה ביותר (בקפיצות של 5)"],
  tiers: [(rng) => chartQ(rng, "value", false), (rng) => chartQ(rng, "diff", false), (rng) => chartQ(rng, rng() < 0.5 ? "sum" : "max", true)],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE3: TopicDef[] = [numbers10k, column10k, timesDiv3, mulDiv1, remainder3, fractions3, measures3, polygons3, charts3, ...GRADE3_EXTRA];

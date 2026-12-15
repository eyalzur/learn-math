import type { QuadShape } from "../moreAnim";
import { QUAD_FACTS } from "../moreAnim";
import { type QDef, type Rng, type TopicDef, bt, frac, gcd, ltr, num, oneOf, pick, randInt } from "./kit";
import { GRADE4_EXTRA } from "./grade4Extra";

/** Grade 4 (ד׳) — a new grade, nine topics. Numbers up to a million. */

const digitAt = (n: number, e: number) => Math.floor(n / 10 ** e) % 10;
const PLACE: Record<number, string> = { 5: "מאות האלפים", 4: "עשרות האלפים", 3: "האלפים", 2: "המאות", 1: "העשרות", 0: "היחידות" };

// ------------------------------------------------------------------ מספרים עד מיליון

function valueQ(rng: Rng): QDef {
  const digits = randInt(5, 6, rng);
  const n = randInt(10 ** (digits - 1), 10 ** digits - 1, rng);
  const e = randInt(2, digits - 1, rng), d = digitAt(n, e);
  if (d === 0) return valueQ(rng);
  return {
    prompt: `מה הערך של הספרה ${d} במספר ${num(n)}?`,
    answer: d * 10 ** e,
    hints: ["מימין לשמאל: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים", `באיזו עמודה עומדת הספרה ${bt(d)}?`],
    steps: [{ label: `הספרה ${d} בעמודת ${PLACE[e]}.` }, { label: "הערך:", math: `${d} × ${num(10 ** e)} = ${num(d * 10 ** e)}` }],
    analogy: "כמו מספר תושבים בעיר: כל ספרה סופרת קבוצות בגודל אחר",
    anim: { kind: "placeTable", n, exps: Array.from({ length: digits }, (_, i) => digits - 1 - i), ask: { type: "value", exp: e } },
  };
}

function buildBig(rng: Rng): QDef {
  const th = randInt(10, 999, rng), rest = randInt(1, 999, rng);
  const n = th * 1000 + rest;
  return {
    prompt: `${th} אלף ו-${rest} — כתבו במספרים.`,
    answer: n,
    hints: [`${bt(th)} אלף זה ${bt(`${th} × 1,000`)}`, `ה-${bt(rest)} נכנס לשלוש העמודות הימניות — עם אפסים אם צריך`],
    steps: [{ label: "האלפים:", math: `${th} × 1000 = ${num(th * 1000)}` }, { label: "ועוד:", math: `${num(th * 1000)} + ${rest} = ${num(n)}` }],
    analogy: "כמו לכתוב מחיר של דירה: קודם כמה אלפים, ואחר כך השאר",
    anim: { kind: "placeTable", n, exps: [5, 4, 3, 2, 1, 0].filter((e) => e <= Math.floor(Math.log10(n))), ask: { type: "build" } },
  };
}

function roundQ(rng: Rng): QDef {
  const k = randInt(12, 98, rng), off = randInt(100, 900, rng);
  if (off === 500) return roundQ(rng);
  const n = k * 1000 + off;
  const up = off > 500;
  const answer = up ? (k + 1) * 1000 : k * 1000;
  return {
    prompt: `עגלו את ${num(n)} לאלפים.`,
    answer,
    hints: ["מסתכלים על ספרת המאות: 5 ומעלה — עולים, פחות מ-5 — נשארים", `ספרת המאות של ${bt(n)} היא ${bt(digitAt(n, 2))}`],
    steps: [{ label: `${num(n)} בין ${num(k * 1000)} ל-${num((k + 1) * 1000)}.` }, { label: "הקרוב:", math: num(answer) }],
    analogy: "כמו לומר \"בערך\" כמה אנשים היו במשחק — לאלף הקרוב",
    anim: { kind: "nline", lo: k * 1000, hi: (k + 1) * 1000, tick: 100, start: n, hops: [{ to: answer, label: up ? `+${(k + 1) * 1000 - n}` : `−${off}` }], ask: "land" },
  };
}

export const numbersMillion: TopicDef = {
  id: "g4-n1m", grade: "4", title: "מספרים עד מיליון", style: "n1m",
  tierNotes: ["ערך ספרה במספר בן 5–6 ספרות", "כותבים מספר: 345 אלף ו-27", "עיגול לאלפים"],
  tiers: [valueQ, buildBig, (rng) => oneOf(rng, roundQ, valueQ)],
};

// ------------------------------------------------------------------ כפל במספר דו-ספרתי

const split = (n: number) => (n >= 100 ? [Math.floor(n / 100) * 100, Math.floor((n % 100) / 10) * 10, n % 10] : [Math.floor(n / 10) * 10, n % 10]).filter((v) => v > 0);

function mul2(rng: Rng, kind: 1 | 2 | 3): QDef {
  const a = kind === 3 ? randInt(102, 349, rng) : randInt(12, 49, rng);
  const b = kind === 1 ? 10 * randInt(2, 6, rng) : randInt(11, 39, rng);
  if (a % 10 === 0 || (kind > 1 && b % 10 === 0)) return mul2(rng, kind);
  const pa = split(a), pb = split(b);
  const prods = pb.flatMap((y) => pa.map((x) => x * y));
  return {
    prompt: `${a} × ${b}`,
    answer: a * b,
    hints: ["מפרקים את שני המספרים לעשרות ויחידות, כופלים כל חלק בכל חלק, ומחברים", `${bt(`${a} = ${pa.join(" + ")}`)}${pb.length > 1 ? `, ${bt(`${b} = ${pb.join(" + ")}`)}` : ""}`],
    steps: [{ label: "כל חלק בכל חלק:", math: prods.join(" + ") }, { label: "מחברים:", math: `${prods.join(" + ")} = ${num(a * b)}` }],
    analogy: pick([`אולם עם ${b} שורות ו-${a} כיסאות בכל שורה`, `שטח של גינה מלבנית, ${a} על ${b} מטרים`, `${b} ארגזים, ובכל ארגז ${a} בקבוקים`], rng),
    anim: { kind: "areaModel", partsA: pa, partsB: pb },
  };
}

export const mulTwoDigit: TopicDef = {
  id: "g4-mul2", grade: "4", title: "כפל במספר דו-ספרתי", style: "mul2",
  tierNotes: ["דו-ספרתי × עשרות שלמות (23 × 40)", "דו-ספרתי × דו-ספרתי", "תלת-ספרתי × דו-ספרתי"],
  tiers: [(rng) => mul2(rng, 1), (rng) => mul2(rng, 2), (rng) => mul2(rng, 3)],
};

// ------------------------------------------------------------------ חילוק ארוך

function longDiv(rng: Rng, digits: number, withRem: boolean): QDef {
  const d = randInt(3, 9, rng);
  const q = randInt(Math.ceil(10 ** (digits - 1) / d) + 1, Math.floor((10 ** digits - 1) / d) - 1, rng);
  const r = withRem ? randInt(1, d - 1, rng) : 0;
  const n = d * q + r;
  const askRem = withRem && rng() < 0.5;
  return {
    prompt: askRem ? `${num(n)} ÷ ${d} — מה השארית?` : withRem ? `${num(n)} ÷ ${d} — מה המנה (בלי השארית)?` : `${num(n)} ÷ ${d}`,
    answer: askRem ? r : q,
    hints: ["חילוק ארוך: מחלקים, כופלים, מחסירים, מורידים את הספרה הבאה", `מתחילים מהספרה השמאלית: כמה פעמים ${bt(d)} נכנס?`],
    steps: [{ label: "חילוק ארוך:", math: `${num(n)} ÷ ${d} = ${num(q)}${r ? ` (שארית ${r})` : ""}` }, { label: "בדיקה:", math: `${d} × ${num(q)}${r ? ` + ${r}` : ""} = ${num(n)}` }],
    analogy: pick([`${num(n)} שקלים מחלקים בין ${d} שותפים`, `${num(n)} מושבים באצטדיון מחולקים ל-${d} יציעים שווים`], rng),
    anim: { kind: "longDiv", n, d, ask: askRem ? "r" : "q" },
  };
}

export const longDivision: TopicDef = {
  id: "g4-longdiv", grade: "4", title: "חילוק ארוך", style: "longDiv",
  tierNotes: ["תלת-ספרתי ÷ חד-ספרתי, בלי שארית", "ארבע ספרות ÷ חד-ספרתי", "עם שארית — המנה או השארית"],
  tiers: [(rng) => longDiv(rng, 3, false), (rng) => longDiv(rng, 4, false), (rng) => longDiv(rng, rng() < 0.5 ? 3 : 4, true)],
};

// ------------------------------------------------------------------ מחלקים, כפולות וסימני התחלקות

function multipleQ(rng: Rng): QDef {
  const k = randInt(3, 9, rng), i = randInt(4, 8, rng);
  return {
    prompt: `מה הכפולה ה-${i} של ${k}? (הכפולות: ${ltr(`${k}, ${2 * k}, ${3 * k}, …`)})`,
    answer: i * k,
    hints: [`כפולות של ${bt(k)} — קופצים בקפיצות של ${bt(k)}`, `הכפולה ה-${bt(i)} היא ${bt(`${i} × ${k}`)}`],
    steps: [{ label: "כופלים:", math: `${i} × ${k} = ${i * k}` }],
    analogy: `כמו לספור בקפיצות של ${k} על חבל קפיצה`,
    anim: { kind: "nline", lo: 0, hi: i * k, tick: k, start: 0, hops: Array.from({ length: i }, (_, t) => ({ to: (t + 1) * k, label: `+${k}` })), ask: "land" },
  };
}

function smallestDivisor(rng: Rng): QDef {
  const p = pick([3, 5, 7], rng), q = pick([7, 11, 13], rng);
  const n = p * q;
  if (n > 100) return smallestDivisor(rng);
  return {
    prompt: `מה המחלק הקטן ביותר של ${n}, שגדול מ-1?`,
    answer: Math.min(p, q),
    hints: ["בודקים לפי הסדר: מתחלק ב-2? ב-3? ב-5? ב-7?", `${bt(n)} אי-זוגי, אז לא מתחלק ב-${bt(2)}`],
    steps: [{ label: "בודקים מחלקים לפי הסדר.", math: `${n} = ${Math.min(p, q)} × ${Math.max(p, q)}` }],
    analogy: `${n} ילדים — מה הקבוצות הכי קטנות (יותר מילד אחד) שאפשר לחלק אותם בלי שאף אחד יישאר לבד?`,
    anim: { kind: "array", total: n, cols: n, ask: "smallest" },
  };
}

function digitSumQ(rng: Rng): QDef {
  const by = pick([3, 9] as const, rng);
  const n = randInt(1000, 9999, rng);
  const r = n % by;
  return {
    prompt: `מה השארית של ${num(n)} בחלוקה ב-${by}?`,
    answer: r,
    hints: [`סימן ההתחלקות ב-${bt(by)}: סכום הספרות. השארית של המספר — כמו השארית של סכום הספרות`, `${bt(String(n).split("").join(" + "))}`],
    steps: [{ label: "סכום הספרות:", math: `${String(n).split("").join(" + ")} = ${String(n).split("").reduce((a, b) => a + Number(b), 0)}` }, { label: `השארית בחלוקה ב-${by}:`, math: String(r) }],
    analogy: by === 9 ? "כמו לאסוף מטבעות לערמות של 9 — סכום הספרות מגלה מה נשאר בחוץ" : "כמו לחלק ממתקים לשלושה — סכום הספרות מגלה אם יישאר עודף",
    anim: { kind: "digitSum", n, by, ask: "rem" },
  };
}

function divisorsCount(rng: Rng): QDef {
  const n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 45, 48, 60], rng);
  const divs = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  return {
    prompt: `כמה מחלקים יש ל-${n}? סופרים גם את 1 וגם את ${n}.`,
    answer: divs.length,
    hints: ["מחפשים זוגות שמכפלתם המספר: 1 × ..., 2 × ..., 3 × ...", `מתחילים: ${bt(`1 × ${n}`)}, ${bt(`2 × ${n / 2}`)}${n % 3 === 0 ? `, ${bt(`3 × ${n / 3}`)}` : ""}...`],
    steps: [{ label: "כל הזוגות:", math: divs.filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`).join(", ") }, { label: "המחלקים:", math: divs.join(", ") }],
    analogy: `${n} כיסאות — בכמה דרכים אפשר לסדר אותם בשורות שוות?`,
    anim: { kind: "array", total: n, cols: n, ask: "divisors" },
  };
}

export const divisibility: TopicDef = {
  id: "g4-div", grade: "4", title: "מחלקים, כפולות וסימני התחלקות", style: "divisibility",
  tierNotes: ["הכפולה ה-n של מספר", "סימני התחלקות ב-3 וב-9 (שארית)", "המחלק הקטן ביותר, וכמה מחלקים"],
  tiers: [multipleQ, digitSumQ, (rng) => oneOf(rng, divisorsCount, smallestDivisor)],
};

// ------------------------------------------------------------------ שברים: השוואה, הרחבה וצמצום

function expandQ(rng: Rng): QDef {
  const d = pick([2, 3, 4, 5, 6], rng), n = randInt(1, d - 1, rng), k = randInt(2, d <= 3 ? 4 : 3, rng);
  if (gcd(n, d) > 1) return expandQ(rng);
  return {
    prompt: `הרחיבו: ${bt(`${n}/${d} = ?/${d * k}`)}`,
    answer: n * k,
    hints: ["מרחיבים — כופלים את המונה ואת המכנה באותו מספר", `המכנה גדל פי ${bt(k)}: ${bt(`${d} × ${k} = ${d * k}`)}`],
    steps: [{ label: `כופלים ב-${k}:`, math: `${n}/${d} = ${n * k}/${d * k}` }],
    analogy: "פיצה שחותכים כל משולש לשניים — יותר חתיכות, אבל אותה כמות פיצה",
    anim: { kind: "fracEquiv", f: [n, d], toDen: d * k },
  };
}

function reduceQ(rng: Rng): QDef {
  const d = pick([2, 3, 4, 5], rng), n = randInt(1, d - 1, rng), k = randInt(2, 4, rng);
  if (gcd(n, d) > 1) return reduceQ(rng);
  return {
    prompt: `צמצמו עד הסוף: ${bt(`${n * k}/${d * k}`)}`,
    answer: n / d,
    frac: [n, d],
    simplest: true,
    hints: ["מצמצמים — מחלקים את המונה ואת המכנה באותו מספר", `המכנה קטן פי ${bt(k)}: ${bt(`${d * k} ÷ ${k} = ${d}`)}`],
    steps: [{ label: `מחלקים ב-${k}:`, math: `${n * k}/${d * k} = ${n}/${d}` }],
    analogy: "כמו לאסוף כמה פרוסות קטנות לפרוסה אחת גדולה — הכמות לא משתנה",
    anim: { kind: "fracEquiv", f: [n * k, d * k], toDen: d },
  };
}

function compareQ(rng: Rng): QDef {
  const pairs: [[number, number], [number, number]][] = [[[2, 3], [3, 4]], [[3, 5], [1, 2]], [[2, 3], [5, 6]], [[3, 4], [5, 8]], [[1, 3], [2, 5]], [[4, 5], [3, 4]], [[5, 6], [7, 9]]];
  const [a, b] = pick(pairs, rng);
  const den = (a[1] * b[1]) / gcd(a[1], b[1]);
  const A = (a[0] * den) / a[1], B = (b[0] * den) / b[1];
  return {
    prompt: `מה גדול יותר: ${bt(frac(a[0], a[1]))} או ${bt(frac(b[0], b[1]))}? כתבו את השבר הגדול.`,
    answer: A > B ? a[0] / a[1] : b[0] / b[1],
    frac: A > B ? a : b,
    hints: ["באותו מכנה — השבר עם המונה הגדול יותר גדול יותר", `${bt(`${a[0]}/${a[1]} = ?/${den}`)}`],
    steps: [{ label: `מרחיבים למכנה ${den}:`, math: `${a[0]}/${a[1]} = ${A}/${den},  ${b[0]}/${b[1]} = ${B}/${den}` }, { label: "הגדול:", math: A > B ? `${a[0]}/${a[1]}` : `${b[0]}/${b[1]}` }],
    analogy: "להשוות פרוסות מעוגות שונות — קודם חותכים את שתיהן לפרוסות באותו גודל",
    anim: { kind: "fracCompare", a, b, den },
  };
}

export const fracEquivalent: TopicDef = {
  id: "g4-fraceq", grade: "4", title: "שברים: השוואה, הרחבה וצמצום", style: "fracEquiv", pad: "fraction",
  tierNotes: ["הרחבה: 2/3 = ?/12", "צמצום עד הסוף: 6/8", "השוואה — כותבים את השבר הגדול"],
  tiers: [expandQ, (rng) => oneOf(rng, reduceQ, expandQ), (rng) => oneOf(rng, compareQ, reduceQ)],
};

// ------------------------------------------------------------------ שברים מעורבים, וחיבור וחיסור במכנה זהה

function sameDen(rng: Rng, op: "+" | "-"): QDef {
  const d = randInt(5, 12, rng);
  let a = randInt(1, d - 1, rng), b = randInt(1, d - 1, rng);
  if (op === "+" && a + b > d) b = randInt(1, d - a, rng) || 1;
  if (op === "-" && b >= a) [a, b] = [Math.max(a, b) + (a === b ? 1 : 0), Math.min(a, b)];
  if (a > d || (op === "+" && a + b >= d) || a === b) return sameDen(rng, op);
  const r = op === "+" ? a + b : a - b;
  const sign = op === "+" ? "+" : "−";
  return {
    prompt: `${bt(`${a}/${d} ${sign} ${b}/${d} = ?`)}`,
    answer: r / d,
    frac: [r, d],
    hints: [`כשהמכנה זהה — החלקים באותו גודל. ${op === "+" ? "מחברים" : "מחסירים"} רק את המונים`, `${bt(`${a} ${sign} ${b}`)}`],
    steps: [{ label: "המונים:", math: `${a} ${sign} ${b} = ${r}` }, { label: "התשובה:", math: `${r}/${d}` }],
    analogy: op === "+" ? `${a} פרוסות ועוד ${b} פרוסות מאותה עוגה — כמה פרוסות?` : `היו ${a} פרוסות ואכלו ${b} — כמה פרוסות נשארו?`,
    anim: { kind: "fracAdd", a: [a, d], b: [b, d], op, den: d },
  };
}

function mixedToImproper(rng: Rng): QDef {
  const d = randInt(2, 8, rng), w = randInt(1, 4, rng), n = randInt(1, d - 1, rng);
  return {
    prompt: `כתבו כשבר אחד: ${bt(`${w} ${n}/${d}`)}`,
    answer: (w * d + n) / d,
    frac: [w * d + n, d],
    hints: [`בכל שלם יש ${bt(d)} חלקים`, `${bt(`${w} × ${d}`)}, ועוד ${bt(n)}`],
    steps: [{ label: "השלמים בחלקים:", math: `${w} × ${d} = ${w * d}` }, { label: "ועוד:", math: `${w * d} + ${n} = ${w * d + n}` }],
    analogy: `${w} חפיסות שוקולד שלמות של ${d} ריבועים, ועוד ${n} ריבועים`,
    anim: { kind: "fracMixed", whole: w, f: [n, d], ask: "num" },
  };
}

function improperToWhole(rng: Rng): QDef {
  const d = randInt(2, 6, rng), w = randInt(2, 4, rng), n = randInt(1, d - 1, rng), total = w * d + n;
  return {
    prompt: `${bt(`${total}/${d}`)} — כמה שלמים יש בו? (בלי מה שנשאר)`,
    answer: w,
    hints: [`כל ${bt(d)} חלקים הם שלם אחד`, `${bt(`${total} ÷ ${d}`)}`],
    steps: [{ label: "מחלקים:", math: `${total} ÷ ${d} = ${w} (שארית ${n})` }, { label: "כלומר:", math: `${w} ${n}/${d}` }],
    analogy: `${total} ביצים — כמה תבניות של ${d} מתמלאות?`,
    anim: { kind: "fracMixed", whole: w, f: [n, d], ask: "whole" },
  };
}

export const mixedFractions: TopicDef = {
  id: "g4-mixed", grade: "4", title: "שברים מעורבים, וחיבור וחיסור במכנה זהה", style: "fracMixed", pad: "fraction",
  tierNotes: ["חיבור במכנה זהה — כותבים את השבר", "חיסור במכנה זהה, ומעורב → שבר אחד", "מדומה → כמה שלמים"],
  tiers: [(rng) => sameDen(rng, "+"), (rng) => oneOf(rng, (r) => sameDen(r, "-"), mixedToImproper), (rng) => oneOf(rng, improperToWhole, mixedToImproper, (r) => sameDen(r, "-"))],
};

// ------------------------------------------------------------------ ישרים מקבילים ומאונכים — משולשים

function propQ(rng: Rng, shapes: QuadShape[], asks: ("parallel" | "right" | "equal")[], quads = false): QDef {
  const shape = pick(shapes, rng);
  let ask = pick(asks, rng);
  if (QUAD_FACTS[shape].sides === 3 && ask === "parallel") ask = "equal";
  const F = QUAD_FACTS[shape];
  const q = { parallel: "כמה זוגות של צלעות מקבילות יש", right: "כמה זוויות ישרות יש", equal: "כמה צלעות שוות זו לזו יש (הכי הרבה)" }[ask];
  return {
    prompt: `${q} ב${F.name}?`,
    answer: F[ask],
    hints: [ask === "parallel" ? "מקבילים — ישרים שלעולם לא נפגשים, כמו פסי רכבת" : ask === "right" ? "ישרים מאונכים יוצרים זווית ישרה — כמו פינה של דף" : "משווים את אורכי הצלעות: אילו שוות?", `מציירים ${F.name} ובודקים כל ${ask === "right" ? "פינה" : "צלע"}`],
    steps: [{ label: `${F.name}:`, math: String(F[ask]) }],
    analogy: quads
      ? ask === "parallel" ? "שני צדדים של מסגרת תמונה — זה מול זה, ולא נפגשים" : ask === "right" ? "הפינה של דלת — זווית ישרה בדיוק" : "אריח ריצוף — מודדים כל צלע בסרגל ומשווים"
      : ask === "parallel" ? "פסי רכבת — הולכים יחד לנצח ולא נפגשים" : ask === "right" ? "הפינה של מגרש כדורסל" : "שתי רגליים של סולם באורך שווה",
    anim: { kind: "quad", shape, ask },
  };
}

function rightTriangleAngle(rng: Rng): QDef {
  const a = randInt(20, 70, rng);
  return {
    prompt: `במשולש ישר-זווית, אחת הזוויות החדות היא ${a}°. מה הזווית החדה השנייה?`,
    answer: 90 - a,
    hints: ["סכום הזוויות במשולש הוא 180°, ואחת מהן ישרה — 90°", `לשתי החדות נשארו ${bt("90°")}`],
    steps: [{ label: "שתי החדות יחד:", math: "180 − 90 = 90" }, { label: "השנייה:", math: `90 − ${a} = ${90 - a}` }],
    analogy: "פינה של דף שגוזרים באלכסון — שתי הזוויות החדות משלימות זו את זו",
    anim: { kind: "angle", mode: "third", a: 90, b: a },
  };
}

export const linesTriangles: TopicDef = {
  id: "g4-lines", grade: "4", title: "ישרים מקבילים ומאונכים — משולשים", style: "linesTriangles",
  tierNotes: ["זוגות מקבילים וזוויות ישרות (ריבוע, מלבן, טרפז)", "סוגי משולשים לפי צלעות וזוויות", "הזווית השנייה במשולש ישר-זווית"],
  tiers: [(rng) => propQ(rng, ["square", "rectangle", "trapezoid"], ["parallel", "right"]), (rng) => propQ(rng, ["equilateral", "isosceles", "scalene", "rightTriangle"], ["equal", "right"]), (rng) => oneOf(rng, rightTriangleAngle, (r) => propQ(r, ["equilateral", "isosceles", "rightTriangle"], ["equal", "right"]))],
};

// ------------------------------------------------------------------ מרובעים

export const quadrilaterals: TopicDef = {
  id: "g4-quads", grade: "4", title: "מרובעים", style: "quads",
  tierNotes: ["ריבוע ומלבן: צלעות שוות, זוויות ישרות", "מקבילית ומעוין: צלעות מקבילות ושוות", "טרפז, וכל המרובעים יחד"],
  tiers: [
    (rng) => propQ(rng, ["square", "rectangle"], ["equal", "right", "parallel"], true),
    (rng) => propQ(rng, ["parallelogram", "rhombus"], ["equal", "parallel", "right"], true),
    (rng) => propQ(rng, ["trapezoid", "rhombus", "parallelogram", "square", "rectangle"], ["parallel", "equal", "right"], true),
  ],
};

// ------------------------------------------------------------------ שטח והיקף של מלבן

function rectQ(rng: Rng, ask: "area" | "perimeter" | "side"): QDef {
  const w = randInt(3, 12, rng), h = randInt(2, 9, rng);
  if (w === h) return rectQ(rng, ask);
  const thing = pick([["גינה", "מ׳"], ["שטיח", "מ׳"], ["דף", "ס״מ"], ["חדר", "מ׳"]], rng);
  const unit = thing[1];
  return ask === "area"
    ? { prompt: `${thing[0]} מלבני באורך ${w} ${unit} וברוחב ${h} ${unit}. מה השטח (ביחידות ריבועיות)?`, answer: w * h, hints: ["שטח מלבן — כמה ריבועים מכסים אותו: אורך × רוחב", `שורה אחת של ${bt(w)} ריבועים, ויש ${bt(h)} שורות`], steps: [{ label: "אורך × רוחב:", math: `${w} × ${h} = ${w * h}` }], analogy: "כמה אריחים צריך כדי לרצף את כל הרצפה", anim: { kind: "rect", w, h, ask: "area" } }
    : ask === "perimeter"
      ? { prompt: `${thing[0]} מלבני באורך ${w} ${unit} וברוחב ${h} ${unit}. מה ההיקף?`, answer: 2 * (w + h), hints: ["היקף — הדרך מסביב: שתי צלעות ארוכות ושתיים קצרות", `${bt(`${w} + ${w} + ${h} + ${h}`)}`], steps: [{ label: "מסביב:", math: `${w} + ${w} + ${h} + ${h} = ${2 * (w + h)}` }], analogy: "כמה גדר צריך כדי להקיף את כל הגינה", anim: { kind: "rect", w, h, ask: "perimeter" } }
      : { prompt: `שטח מלבן ${w * h} יחידות ריבועיות, והאורך שלו ${w}. מה הרוחב?`, answer: h, hints: ["שטח = אורך × רוחב, אז רוחב = שטח ÷ אורך", `${bt(`${w * h} ÷ ${w}`)}`], steps: [{ label: "מחלקים:", math: `${w * h} ÷ ${w} = ${h}` }], analogy: `${w * h} אריחים בשורות של ${w} — כמה שורות?`, anim: { kind: "rect", w, h, ask: "side" } };
}

export const rectAreaPerimeter: TopicDef = {
  id: "g4-rect", grade: "4", title: "שטח והיקף של מלבן", style: "rect4",
  tierNotes: ["שטח מלבן", "היקף מלבן", "צלע חסרה לפי השטח"],
  tiers: [(rng) => rectQ(rng, "area"), (rng) => rectQ(rng, rng() < 0.6 ? "perimeter" : "area"), (rng) => rectQ(rng, rng() < 0.6 ? "side" : "perimeter")],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE4: TopicDef[] = [numbersMillion, mulTwoDigit, longDivision, divisibility, fracEquivalent, mixedFractions, linesTriangles, quadrilaterals, rectAreaPerimeter, ...GRADE4_EXTRA];

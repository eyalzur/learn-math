import { type QDef, type Rng, type TopicDef, bt, ltr, num, oneOf, pick, randInt } from "./kit";
import { signQ } from "./grade2Extra";

/** Grade 3 (ג׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). Numbers up to 10,000. */

// ------------------------------------------------------------------ עיגול מספרים

export function roundQ(rng: Rng, to: number, max: number, analogy = "כמו לומר \"השעה בערך שלוש\" כשהיא שלוש ושתי דקות"): QDef {
  const n = randInt(to + 1, max - 1, rng);
  if (n % to === 0 || n % to === to / 2) return roundQ(rng, to, max, analogy);
  const lo = Math.floor(n / to) * to, hi = lo + to;
  const answer = n - lo < hi - n ? lo : hi;
  const word = to === 10 ? "לעשרות" : to === 100 ? "למאות" : "לאלפים";
  return {
    prompt: `עגלו את ${num(n)} ${word}.`,
    answer,
    hints: [`בין אילו שני מספרים עגולים נמצא ${bt(n)}?`, to === 10 ? "מסתכלים על ספרת היחידות: 5 ומעלה — מעגלים למעלה" : to === 100 ? "מסתכלים על ספרת העשרות: 5 ומעלה — מעגלים למעלה" : "מסתכלים על ספרת המאות: 5 ומעלה — מעגלים למעלה"],
    steps: [{ label: `${num(n)} נמצא בין ${num(lo)} ל-${num(hi)}.` }, { label: "הקרוב יותר:", math: num(answer) }],
    analogy,
    anim: { kind: "nline", lo, hi, tick: to / 10, start: n, hops: [{ to: answer, label: "הכי קרוב" }], ask: "land" },
  };
}

export const round3: TopicDef = {
  id: "g3-round", grade: "3", title: "עיגול מספרים", style: "round3",
  tierNotes: ["לעשרות", "למאות", "לאלפים"],
  tiers: [(rng) => roundQ(rng, 10, 1000), (rng) => roundQ(rng, 100, 10000), (rng) => roundQ(rng, 1000, 10000)],
};

// ------------------------------------------------------------------ סדר פעולות וסוגריים

function orderQ(rng: Rng, brackets: boolean): QDef {
  const a = randInt(2, 20, rng), b = randInt(2, 9, rng), c = randInt(2, 9, rng);
  if (brackets) {
    const plus = rng() < 0.5;
    const inner = plus ? a + b : Math.max(a, b) - Math.min(a, b);
    const [x, y] = plus ? [a, b] : [Math.max(a, b), Math.min(a, b)];
    if (inner === 0) return orderQ(rng, brackets);
    const ex = `(${x} ${plus ? "+" : "−"} ${y}) × ${c}`;
    return {
      prompt: ex,
      answer: inner * c,
      hints: ["מה שבתוך הסוגריים — קודם", `כמה זה ${bt(`${x} ${plus ? "+" : "−"} ${y}`)}?`],
      steps: [{ label: "קודם הסוגריים:", math: `${x} ${plus ? "+" : "−"} ${y} = ${inner}` }, { label: "ואז הכפל:", math: `${inner} × ${c} = ${inner * c}` }],
      analogy: "סוגריים הם כמו \"קודם תסדר את החדר\" — עושים אותם לפני הכל",
      anim: { kind: "steps", lines: [ex, `${inner} × ${c}`, String(inner * c)] },
    };
  }
  const plus = rng() < 0.6;
  const ex = plus ? `${a} + ${b} × ${c}` : `${a + b * c} − ${b} × ${c}`;
  const answer = plus ? a + b * c : a;
  return {
    prompt: ex,
    answer,
    hints: ["כפל וחילוק לפני חיבור וחיסור", `כמה זה ${bt(`${b} × ${c}`)}?`],
    steps: [{ label: "קודם הכפל:", math: `${b} × ${c} = ${b * c}` }, { label: plus ? "ואז החיבור:" : "ואז החיסור:", math: plus ? `${a} + ${b * c} = ${answer}` : `${a + b * c} − ${b * c} = ${answer}` }],
    analogy: "כמו לנעול קודם גרביים ורק אז נעליים — יש סדר",
    anim: { kind: "steps", lines: [ex, plus ? `${a} + ${b * c}` : `${a + b * c} − ${b * c}`, String(answer)] },
  };
}

function bracketSignQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(2, 9, rng), c = randInt(2, 9, rng);
  return signQ(`${a} + ${b} × ${c}`, a + b * c, `(${a} + ${b}) × ${c}`, (a + b) * c, "סוגריים משנים מה עושים קודם — ולכן גם את התוצאה");
}

export const order3: TopicDef = {
  id: "g3-order", grade: "3", title: "סדר פעולות וסוגריים", style: "order3",
  tierNotes: ["כפל לפני חיבור", "סוגריים קודם", "עם סוגריים ובלי — < = >"],
  tiers: [(rng) => orderQ(rng, false), (rng) => orderQ(rng, true), (rng) => oneOf(rng, (r) => orderQ(r, rng() < 0.5), bracketSignQ)],
};

// ------------------------------------------------------------------ כפל ב-10, 100 ו-1,000

function times10Q(rng: Rng): QDef {
  const by = randInt(1, 3, rng);
  const n = by === 3 ? randInt(2, 9, rng) : randInt(2, by === 2 ? 99 : 999, rng);
  const f = 10 ** by;
  return {
    prompt: `${n} × ${num(f)}`,
    answer: n * f,
    hints: [`כפל ב-${bt(f)}: כל ספרה זזה ${by === 1 ? "עמודה אחת" : `${by} עמודות`} שמאלה`, `מוסיפים ${by === 1 ? "אפס אחד" : `${by} אפסים`} מימין ל-${bt(n)}`],
    steps: [{ label: "כל ספרה זזה שמאלה:", math: `${n} × ${f} = ${n * f}` }],
    analogy: "כמו להחליף כל מטבע של 1 בשטר של 10 — כל דבר שווה פי 10",
    anim: { kind: "placeTable", n, exps: [3, 2, 1, 0].slice(0, Math.max(String(n * f).length, String(n).length)).reverse().reverse().slice(-Math.max(String(n * f).length, 1)), ask: { type: "shift", by } },
  };
}

function tensTimesQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), z = pick([10, 100], rng), b = randInt(2, 9, rng);
  const big = a * z;
  return {
    prompt: `${big} × ${b}`,
    answer: big * b,
    hints: [`${bt(big)} זה ${bt(a)} פעמים ${bt(z)}`, `קודם ${bt(`${a} × ${b}`)}, ואז כפול ${bt(z)}`],
    steps: [{ label: "בלי האפסים:", math: `${a} × ${b} = ${a * b}` }, { label: "מחזירים את האפסים:", math: `${a * b} × ${z} = ${big * b}` }],
    analogy: `${b} שקיות, ובכל אחת ${big} גרם — סופרים קודם בשקיות של ${z}`,
    anim: { kind: "steps", lines: [`${big} × ${b}`, `${a} × ${b} × ${z}`, `${a * b} × ${z}`, String(big * b)] },
  };
}

function divTensQ(rng: Rng): QDef {
  const q = randInt(2, 9, rng), d = randInt(2, 9, rng), z = pick([10, 100], rng);
  const n = q * d * z;
  return {
    prompt: `${num(n)} : ${d}`,
    answer: q * z,
    hints: [`${bt(n)} זה ${bt(q * d)} פעמים ${bt(z)}`, `קודם ${bt(`${q * d} : ${d}`)}, ואז כפול ${bt(z)}`],
    steps: [{ label: "בלי האפסים:", math: `${q * d} ÷ ${d} = ${q}` }, { label: "מחזירים את האפסים:", math: `${q} × ${z} = ${q * z}` }],
    analogy: `מחלקים ${num(n)} שקלים בשטרות של ${z} — מחלקים את השטרות`,
    anim: { kind: "steps", lines: [`${n} ÷ ${d}`, `${q * d} × ${z} ÷ ${d}`, `${q} × ${z}`, String(q * z)] },
  };
}

export const times10g3: TopicDef = {
  id: "g3-x10", grade: "3", title: "כפל וחילוק בעשרות ובמאות", style: "x10g3",
  tierNotes: ["כפל ב-10, 100 ו-1,000", "300 × 4", "חילוק עשרות ומאות: 2,400 : 6"],
  tiers: [times10Q, tensTimesQ, (rng) => oneOf(rng, tensTimesQ, divTensQ)],
};

// ------------------------------------------------------------------ סוגי זוויות

const ANGLE_NAMES = ["חדה", "ישרה", "קהה", "שטוחה"];
const angleKind = (a: number) => (a < 90 ? 0 : a === 90 ? 1 : a < 180 ? 2 : 3);

function angleTypeQ(rng: Rng): QDef {
  const k = randInt(0, 3, rng);
  const a = k === 0 ? 5 * randInt(3, 17, rng) : k === 1 ? 90 : k === 2 ? 5 * randInt(19, 35, rng) : 180;
  return {
    prompt: `זווית של ${a}° היא זווית:`,
    options: ANGLE_NAMES,
    answer: angleKind(a),
    animValue: a,
    hints: ["משווים לזווית ישרה, כמו פינה של דף", `האם ${bt(`${a}°`)} פחות מ-${bt("90°")}, בדיוק ${bt("90°")}, או יותר?`],
    steps: [{ label: a < 90 ? "פחות מזווית ישרה — חדה." : a === 90 ? "בדיוק פינה של דף — ישרה." : a < 180 ? "יותר מישרה, פחות מקו ישר — קהה." : "קו ישר — שטוחה." }],
    analogy: "פה של תנין: קצת פתוח — חדה, כמו פינה — ישרה, פתוח מאוד — קהה",
    anim: { kind: "angle", mode: "type", a },
  };
}

function triAngleTypeQ(rng: Rng): QDef {
  const k = randInt(0, 2, rng);
  const c = k === 0 ? 5 * randInt(10, 17, rng) : k === 1 ? 90 : 5 * randInt(20, 26, rng);
  const a = 5 * randInt(4, Math.floor((180 - c) / 5) - 4, rng), b = 180 - c - a;
  if (b < 20 || (k === 0 && (a >= 90 || b >= 90))) return triAngleTypeQ(rng);
  return {
    prompt: `במשולש שתי זוויות: ${a}° ו-${b}°. איזה משולש זה?`,
    options: ["חד זווית", "ישר זווית", "קהה זווית"],
    answer: k,
    animValue: c,
    hints: [`סכום הזוויות במשולש הוא ${bt("180°")}`, `מוצאים את הזווית השלישית: ${bt(`180° − ${a}° − ${b}°`)}`],
    steps: [{ label: "הזווית השלישית:", math: `180 − ${a} − ${b} = ${c}` }, { label: k === 0 ? "כל הזוויות חדות — חד זווית." : k === 1 ? "יש זווית ישרה — ישר זווית." : "יש זווית קהה — קהה זווית." }],
    analogy: "המשולש מקבל את השם שלו מהזווית הכי גדולה שלו",
    anim: { kind: "angle", mode: "third", a, b },
  };
}

export const angleTypes3: TopicDef = {
  id: "g3-angletypes", grade: "3", title: "סוגי זוויות ומשולשים", style: "angletypes3",
  tierNotes: ["חדה, ישרה, קהה או שטוחה", "משולש לפי הזוויות", "שניהם"],
  tiers: [angleTypeQ, triAngleTypeQ, (rng) => oneOf(rng, angleTypeQ, triAngleTypeQ)],
};

// ------------------------------------------------------------------ שטח במשבצות

function gridAreaQ(rng: Rng): QDef {
  const w = randInt(2, 9, rng), h = randInt(2, 6, rng);
  return {
    prompt: `מלבן על דף משבצות: ${h} שורות, ובכל שורה ${w} משבצות. מה השטח שלו במשבצות?`,
    answer: w * h,
    hints: ["שטח — כמה משבצות מכסות את הצורה", `${bt(h)} שורות של ${bt(w)}: אפשר לכפול`],
    steps: [{ label: "שורות כפול משבצות בשורה:", math: `${h} × ${w} = ${w * h}` }],
    analogy: "כמו לספור אריחים ברצפה — שורה אחרי שורה",
    anim: { kind: "rect", w, h, ask: "area" },
  };
}

function sideFromAreaQ(rng: Rng): QDef {
  const w = randInt(2, 9, rng), h = randInt(2, 9, rng);
  return {
    prompt: `שטח מלבן הוא ${w * h} סמ"ר, ואורך צלע אחת ${w} ס"מ. מה אורך הצלע השנייה?`,
    answer: h,
    hints: ["שטח מלבן הוא צלע כפול צלע", `איזה מספר כפול ${bt(w)} נותן ${bt(w * h)}?`],
    steps: [{ label: "מחלקים את השטח בצלע:", math: `${w * h} ÷ ${w} = ${h}` }],
    analogy: "כמו לסדר כיסאות באולם: יודעים כמה כיסאות וכמה בשורה — כמה שורות?",
    anim: { kind: "rect", w, h, ask: "side" },
  };
}

function lShapeQ(rng: Rng): QDef {
  const a: [number, number] = [randInt(3, 7, rng), randInt(2, 4, rng)], b: [number, number] = [randInt(2, 4, rng), randInt(2, 5, rng)];
  return {
    prompt: `צורה בנויה משני מלבנים: אחד ${a[0]} על ${a[1]} משבצות, והשני ${b[0]} על ${b[1]} משבצות. מה השטח של הצורה?`,
    answer: a[0] * a[1] + b[0] * b[1],
    hints: ["מחשבים את השטח של כל מלבן לבד", "ואז מחברים את שני השטחים"],
    steps: [{ label: "המלבן הראשון:", math: `${a[0]} × ${a[1]} = ${a[0] * a[1]}` }, { label: "המלבן השני:", math: `${b[0]} × ${b[1]} = ${b[0] * b[1]}` }, { label: "ביחד:", math: `${a[0] * a[1]} + ${b[0] * b[1]} = ${a[0] * a[1] + b[0] * b[1]}` }],
    analogy: "כמו שטיח שתפרו משני חלקים",
    anim: { kind: "composite", a, b, op: "+" },
  };
}

export const gridArea3: TopicDef = {
  id: "g3-area", grade: "3", title: "שטח במשבצות, סמ\"ר ומ\"ר", style: "area3",
  tierNotes: ["שטח מלבן במשבצות", "צלע חסרה לפי השטח", "צורה משני מלבנים"],
  tiers: [gridAreaQ, sideFromAreaQ, lShapeQ],
};

// ------------------------------------------------------------------ תיבות וקוביות

function cubesInBoxQ(rng: Rng): QDef {
  const l = randInt(2, 5, rng), w = randInt(2, 4, rng), h = randInt(2, 4, rng);
  return {
    prompt: `תיבה בנויה מקוביות קטנות: ${l} באורך, ${w} ברוחב ו-${h} שכבות. כמה קוביות יש בה?`,
    answer: l * w * h,
    hints: ["סופרים קודם כמה קוביות בשכבה אחת", `בשכבה: ${bt(`${l} × ${w}`)}. וכמה שכבות?`],
    steps: [{ label: "שכבה אחת:", math: `${l} × ${w} = ${l * w}` }, { label: "כל השכבות:", math: `${l * w} × ${h} = ${l * w * h}` }],
    analogy: "כמו קרטון של ביצים, שכבה על שכבה",
    anim: { kind: "box", l, w, h, ask: "volume" },
  };
}

function cubePartsQ(rng: Rng): QDef {
  const attr = pick(["פאות", "קדקודים", "מקצועות"] as const, rng);
  const answer = { פאות: 6, קדקודים: 8, מקצועות: 12 }[attr];
  const count = rng() < 0.3 ? 2 : 1;
  return {
    prompt: count === 2 ? `כמה ${attr} יש לשתי קוביות יחד?` : `כמה ${attr} יש לקובייה?`,
    answer: answer * count,
    hints: [attr === "פאות" ? "פאה היא כל אחד מהצדדים השטוחים" : attr === "קדקודים" ? "קדקוד הוא פינה שבה נפגשים מקצועות" : "מקצוע הוא קו שבו נפגשות שתי פאות", "סופרים למעלה, למטה ובצדדים"],
    steps: [{ label: `לקובייה יש ${answer} ${attr}.` }, ...(count === 2 ? [{ label: "לשתיים:", math: `${answer} × 2 = ${answer * 2}` }] : [])],
    analogy: "קובייה של משחק: שש פאות, ובכל פינה נפגשות שלוש",
    anim: { kind: "shapes", q: { items: [{ shape: "קוביה", count }], attr, op: count === 2 ? "sum" : "count" } },
  };
}

export const boxes3: TopicDef = {
  id: "g3-boxes", grade: "3", title: "תיבות וקוביות", style: "boxes3",
  tierNotes: ["פאות, קדקודים ומקצועות", "כמה קוביות בתיבה", "שניהם"],
  tiers: [cubePartsQ, cubesInBoxQ, (rng) => oneOf(rng, cubePartsQ, cubesInBoxQ)],
};

// ------------------------------------------------------------------ שעות ודקות

const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

function elapsedQ(rng: Rng): QDef {
  const start = 60 * randInt(7, 16, rng) + pick([0, 30], rng), len = 30 * randInt(1, 6, rng);
  const end = start + len;
  const thing = pick(["הסרט", "המשחק", "השיעור", "הטיול"], rng);
  return {
    prompt: `${thing} התחיל ב-${hm(start)} ונגמר ב-${hm(end)}. כמה דקות זה נמשך?`,
    answer: len,
    hints: [`בשעה יש ${bt(60)} דקות, בחצי שעה ${bt(30)}`, "סופרים בחצאי שעה מההתחלה עד הסוף"],
    steps: [{ label: `מ-${hm(start)} עד ${hm(end)}: ${len / 30} חצאי שעה.` }, { label: "בדקות:", math: `${len / 30} × 30 = ${len}` }],
    analogy: "כמו לספור כמה פרקים של חצי שעה ראית בטלוויזיה",
    anim: { kind: "elapsed", start: { hour: Math.floor(start / 60), minute: start % 60 }, end: { hour: Math.floor(end / 60), minute: end % 60 } },
  };
}

function minutesQ(rng: Rng): QDef {
  const h = randInt(1, 3, rng), half = rng() < 0.5;
  const total = 60 * h + (half ? 30 : 0);
  return {
    prompt: `כמה דקות יש ב-${h === 1 ? "שעה" : h === 2 ? "שעתיים" : "3 שעות"}${half ? " וחצי" : ""}?`,
    answer: total,
    hints: [`בשעה יש ${bt(60)} דקות`, half ? `וחצי שעה — עוד ${bt(30)}` : "כופלים במספר השעות"],
    steps: [{ label: "השעות:", math: `${h} × 60 = ${60 * h}` }, ...(half ? [{ label: "ועוד חצי שעה:", math: `${60 * h} + 30 = ${total}` }] : [])],
    analogy: "המחוג הגדול מסתובב סיבוב שלם בכל שעה — 60 דקות",
    anim: { kind: "steps", lines: half ? [`${h} × 60 + 30`, `${60 * h} + 30`, String(total)] : [`${h} × 60`, String(total)] },
  };
}

export const minutes3: TopicDef = {
  id: "g3-minutes", grade: "3", title: "שעות ודקות", style: "minutes3",
  tierNotes: ["כמה דקות בשעה וחצי", "כמה זמן עבר", "שניהם"],
  tiers: [minutesQ, elapsedQ, (rng) => oneOf(rng, minutesQ, elapsedQ)],
};

// ------------------------------------------------------------------ סדרות בקפיצות של 25 ו-250

function bigSeqQ(rng: Rng): QDef {
  const step = pick([25, 50, 250, 500], rng), down = rng() < 0.3;
  const start = step * randInt(down ? 6 : 1, Math.floor(9000 / step) - 6, rng);
  const terms = Array.from({ length: 5 }, (_, i) => (down ? start - i * step : start + i * step));
  const gap = randInt(2, 4, rng);
  const shown = terms.map((t, i) => (i === gap ? "__" : num(t))).join(", ");
  return {
    prompt: `איזה מספר חסר? ${ltr(shown)}`,
    answer: terms[gap],
    hints: ["בודקים בכמה משתנים כל פעם", `מ-${bt(terms[0])} ל-${bt(terms[1])} — בכמה?`],
    steps: [{ label: `כל פעם ${down ? "יורדים" : "עולים"} ב-${step}.` }, { label: "המספר החסר:", math: `${terms[gap - 1]} ${down ? "−" : "+"} ${step} = ${terms[gap]}` }],
    analogy: step === 25 ? "כמו רבעי שעה בשעון — 25, 50, 75 ומאה" : "כמו לספור שטרות גדולים בקופה",
    anim: { kind: "nline", lo: Math.min(terms[gap - 1], terms[gap]) - step, hi: Math.max(terms[gap - 1], terms[gap]) + step, tick: step, start: terms[gap - 1], hops: [{ to: terms[gap], label: `${down ? "−" : "+"}${step}` }], ask: "land" },
  };
}

export const bigSeq3: TopicDef = {
  id: "g3-seq", grade: "3", title: "סדרות בקפיצות של 25, 50 ו-250", style: "seq3",
  tierNotes: ["עולות", "עולות ויורדות", "קפיצות גדולות"],
  tiers: [bigSeqQ, bigSeqQ, bigSeqQ],
};

// ------------------------------------------------------------------ משוואות ואי-שוויונות עד 10,000

function bigMissingQ(rng: Rng): QDef {
  const step = pick([50, 100, 250], rng);
  const t = step * randInt(6, 40, rng), a = step * randInt(1, t / step - 1, rng);
  return {
    prompt: `${num(a)} + __ = ${num(t)}`,
    answer: t - a,
    hints: [`כמה חסר מ-${bt(a)} עד ${bt(t)}?`, "חיסור הוא הפעולה ההפוכה לחיבור"],
    steps: [{ label: "מחסרים:", math: `${t} − ${a} = ${t - a}` }, { label: "בודקים:", math: `${a} + ${t - a} = ${t}` }],
    analogy: "כמו לבדוק כמה עוד צריך לחסוך כדי להגיע למחיר",
    anim: { kind: "nline", lo: 0, hi: t, tick: t / 10, start: a, hops: [{ to: t, label: "?" }], ask: "sum" },
  };
}

function bigSignQ(rng: Rng): QDef {
  const a = 10 * randInt(50, 800, rng), b = 10 * randInt(5, 150, rng), s = a + b;
  const other = s + pick([-1, 0, 1], rng) * 10 * randInt(1, 30, rng);
  return signQ(`${num(a)} + ${num(b)}`, s, num(other), other, "כמו להשוות שני סכומי כסף בארנקים");
}

export const eq3: TopicDef = {
  id: "g3-eq", grade: "3", title: "מה חסר ומי גדול — עד 10,000", style: "eq3",
  tierNotes: ["מספר חסר בחיבור", "< = > עם תרגיל", "שניהם"],
  tiers: [bigMissingQ, bigSignQ, (rng) => oneOf(rng, bigMissingQ, bigSignQ)],
};

export const GRADE3_EXTRA: TopicDef[] = [round3, order3, times10g3, angleTypes3, gridArea3, boxes3, minutes3, bigSeq3, eq3];

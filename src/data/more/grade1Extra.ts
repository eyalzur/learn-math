import { type QDef, type Rng, type TopicDef, bt, ltr, oneOf, pick, randInt } from "./kit";

/**
 * Grade 1 (א׳): ten more topics from the Ministry of Education's new curriculum
 * (docs/features/curriculum-topics-2). Numbers up to 100; first-grader Hebrew — no
 * "עשרות", "יחידות", "סכום" or "הפרש" in hints and steps (tests/e2e/content.spec.ts).
 */

const SIGNS = ["<", "=", ">"] as const;
const signOf = (l: number, r: number) => (l < r ? 0 : l === r ? 1 : 2);

// ------------------------------------------------------------------ ספירה בדילוגים

function skipQ(rng: Rng, step: number, down: boolean): QDef {
  const max = step === 2 ? 40 : step === 5 ? 60 : 100;
  const start = step * randInt(down ? 4 : 0, Math.floor(max / step) - (down ? 0 : 4), rng);
  let terms = Array.from({ length: 5 }, (_, i) => start + i * step);
  if (down) terms = terms.map((_, i) => start - i * step);
  if (terms.some((t) => t < 0 || t > 100)) return skipQ(rng, step, down);
  const gap = randInt(2, 4, rng);
  const shown = terms.map((t, i) => (i === gap ? "__" : String(t))).slice(0, Math.max(gap + 1, 4)).join(", ");
  const things = step === 10 ? "חבילות של 10 עפרונות" : step === 5 ? "כפות ידיים, 5 אצבעות בכל אחת" : "זוגות של גרביים";
  return {
    prompt: `סופרים ${down ? "אחורה " : ""}בקפיצות של ${step}. איזה מספר חסר? ${ltr(shown)}`,
    answer: terms[gap],
    hints: [`כל קפיצה ${down ? "מורידה" : "מוסיפה"} ${bt(step)}`, `מה בא ${down ? "אחרי" : "אחרי"} ${bt(terms[gap - 1])} כש${down ? "יורדים" : "עולים"} ב-${bt(step)}?`],
    steps: [{ label: `כל פעם ${down ? "יורדים" : "עולים"} ב-${step}.` }, { label: "המספר החסר:", math: `${terms[gap - 1]} ${down ? "−" : "+"} ${step} = ${terms[gap]}` }],
    analogy: `כמו לספור ${things}`,
    anim: { kind: "sequence", terms, gap },
  };
}

export const skipCount1: TopicDef = {
  id: "g1-skip", grade: "1", title: "ספירה בדילוגים", style: "skip1",
  tierNotes: ["קפיצות של 10", "קפיצות של 5 ושל 2", "סופרים אחורה"],
  tiers: [(rng) => skipQ(rng, 10, false), (rng) => skipQ(rng, pick([5, 2], rng), false), (rng) => skipQ(rng, pick([10, 5, 2], rng), true)],
};

// ------------------------------------------------------------------ גדול, קטן, שווה

function signQ(lhs: () => [string, number], rhs: () => [string, number]): QDef {
  const [ls, l] = lhs(), [rs, r] = rhs();
  const answer = signOf(l, r);
  return {
    prompt: `השלימו את הסימן: ${bt(`${ls} __ ${rs}`)}`,
    options: SIGNS,
    answer,
    animValue: Math.max(l, r),
    hints: ["הפה הפתוח של הסימן פונה אל המספר הגדול", ls.includes(" ") || rs.includes(" ") ? "קודם מחשבים, ואז משווים" : `מי מגיע מאוחר יותר כשסופרים, ${bt(l)} או ${bt(r)}?`],
    steps: [
      ...(ls.includes(" ") ? [{ label: "צד שמאל:", math: `${ls} = ${l}` }] : []),
      ...(rs.includes(" ") ? [{ label: "צד ימין:", math: `${rs} = ${r}` }] : []),
      { label: l === r ? "שני הצדדים שווים:" : "הסימן:", math: `${ls} ${SIGNS[answer]} ${rs}` },
    ],
    analogy: "התנין פותח את הפה אל הצד שיש בו יותר אוכל",
    anim: { kind: "chart", labels: [ls, rs], values: [l, r], ask: "max" },
  };
}

const n = (lo: number, hi: number, rng: Rng) => () => { const v = randInt(lo, hi, rng); return [String(v), v] as [string, number]; };

export const signs1: TopicDef = {
  id: "g1-signs", grade: "1", title: "גדול, קטן או שווה", style: "signs1",
  tierNotes: ["שני מספרים עד 20 — לוחצים על < = >", "מספרים עד 100", "תרגיל מול מספר"],
  tiers: [
    (rng) => (rng() < 0.15 ? (() => { const v = randInt(1, 20, rng); return signQ(() => [String(v), v], () => [String(v), v]); })() : signQ(n(1, 20, rng), n(1, 20, rng))),
    (rng) => signQ(n(10, 99, rng), n(10, 99, rng)),
    (rng) => { const a = randInt(2, 10, rng), b = randInt(1, 9, rng), s = a + b, other = s + pick([-1, 0, 1], rng); return signQ(() => [`${a} + ${b}`, s], () => [String(other), other]); },
  ],
};

// ------------------------------------------------------------------ ראשון, שני, שלישי

const KIDS = ["נועה", "יואב", "מאיה", "איתי", "שירה", "דניאל", "תמר", "עומרי"];
const ORD = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי", "שמיני", "תשיעי", "עשירי"];
const ORD_F = ["ראשונה", "שנייה", "שלישית", "רביעית", "חמישית", "שישית", "שביעית", "שמינית", "תשיעית", "עשירית"];
const hopsTo = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => ({ to: from + i + 1, label: "ילד" }));

function beforeQ(rng: Rng): QDef {
  const p = randInt(2, 9, rng);
  return {
    prompt: `בתור לגלישה, הכלב רקסי עומד ${ORD[p - 1]}. כמה עומדים לפניו?`,
    answer: p - 1,
    hints: ["מי שעומד ראשון — אין אף אחד לפניו", `סופרים את המקומות שלפני המקום ה${ORD[p - 1]}`],
    steps: [{ label: `לפני המקום ה${ORD[p - 1]} יש את כל המקומות שלפניו:`, math: `${p} − 1 = ${p - 1}` }],
    analogy: "כמו לספור את הקרונות שלפני הקרון שלך ברכבת",
    anim: { kind: "nline", lo: 0, hi: 10, tick: 1, start: 0, hops: hopsTo(0, p - 1), ask: "count" },
  };
}

function afterQ(rng: Rng): QDef {
  const total = randInt(5, 10, rng), p = randInt(1, total - 1, rng);
  return {
    prompt: `בתור יש ${total} ילדים. נועה ${ORD_F[p - 1]}. כמה ילדים עומדים אחריה?`,
    answer: total - p,
    hints: ["מי שעומד אחרון — אין אף אחד אחריו", `סופרים מהמקום של נועה עד המקום האחרון, ה-${bt(total)}`],
    steps: [{ label: "מורידים את נועה ואת מי שלפניה:", math: `${total} − ${p} = ${total - p}` }],
    analogy: "כמו לספור כמה תחנות נשארו עד סוף הקו",
    anim: { kind: "nline", lo: 0, hi: 10, tick: 1, start: p, hops: hopsTo(p, total), ask: "count" },
  };
}

function whoQ(rng: Rng): QDef {
  const order = [...KIDS].sort(() => rng() - 0.5).slice(0, 4);
  const p = randInt(1, 4, rng);
  return {
    prompt: `בתור עומדים: ${order.join(", ")}. מי ${ORD[p - 1]} בתור?`,
    options: order,
    answer: p - 1,
    animValue: p,
    hints: ["הראשון בתור הוא מי שנאמר ראשון", `סופרים את השמות: ראשון, שני... עד המקום ה${ORD[p - 1]}`],
    steps: [{ label: `סופרים ${p} שמות מההתחלה.` }, { label: `ה${ORD[p - 1]} הוא ${order[p - 1]}.` }],
    analogy: "כמו מירוץ — מי שמגיע אחרי הראשון הוא השני",
    anim: { kind: "nline", lo: 0, hi: 10, tick: 1, start: 0, hops: hopsTo(0, p), ask: "count" },
  };
}

export const ordinal1: TopicDef = {
  id: "g1-ordinal", grade: "1", title: "ראשון, שני, שלישי", style: "ordinal1",
  tierNotes: ["כמה לפני", "כמה אחרי", "מי במקום מסוים — בוחרים שם"],
  tiers: [beforeQ, afterQ, whoQ],
};

// ------------------------------------------------------------------ ישר המספרים עד 100

function jumpsQ(rng: Rng): QDef {
  const a = 10 * randInt(0, 5, rng), k = randInt(2, 5, rng), b = a + 10 * k;
  return {
    prompt: `על ישר המספרים קופצים מ-${a} ל-${b} בקפיצות של 10. כמה קפיצות?`,
    answer: k,
    hints: [`כל קפיצה מוסיפה ${bt(10)}`, `סופרים: ${bt(a + 10)}, ${bt(a + 20)}... עד ${bt(b)}`],
    steps: [{ label: "סופרים קפיצות של 10:", math: Array.from({ length: k + 1 }, (_, i) => a + 10 * i).join(", ") }, { label: "מספר הקפיצות:", math: String(k) }],
    analogy: "כמו לעלות במדרגות, כל מדרגה היא 10",
    anim: { kind: "nline", lo: 0, hi: 100, tick: 10, start: a, hops: Array.from({ length: k }, (_, i) => ({ to: a + 10 * (i + 1), label: "+10" })), ask: "count" },
  };
}

function landQ(rng: Rng): QDef {
  const a = randInt(11, 59, rng), k = randInt(2, 4, rng), up = rng() < 0.6;
  const end = up ? a + 10 * k : a - 10 * k;
  if (end < 0 || end > 100) return landQ(rng);
  return {
    prompt: `מתחילים ב-${a} וקופצים ${k} קפיצות של 10 ${up ? "קדימה" : "אחורה"}. לאן מגיעים?`,
    answer: end,
    hints: [`כל קפיצה של ${bt(10)} משנה רק את הספרה השמאלית`, `${up ? "אחרי" : "לפני"} ${bt(a)} בקפיצה של ${bt(10)} בא ${bt(up ? a + 10 : a - 10)}`],
    steps: [{ label: `${k} קפיצות של 10:`, math: `${a} ${up ? "+" : "−"} ${10 * k} = ${end}` }],
    analogy: "כמו מעלית שעולה כל פעם 10 קומות",
    anim: { kind: "nline", lo: Math.min(a, end) - (Math.min(a, end) % 10), hi: Math.min(100, Math.max(a, end) - (Math.max(a, end) % 10) + 10), tick: 10, start: a, hops: Array.from({ length: k }, (_, i) => ({ to: up ? a + 10 * (i + 1) : a - 10 * (i + 1), label: up ? "+10" : "−10" })), ask: "land" },
  };
}

function middleQ(rng: Rng): QDef {
  const lo = 10 * randInt(1, 8, rng);
  return {
    prompt: `איזה מספר נמצא בדיוק באמצע בין ${lo} ל-${lo + 10}?`,
    answer: lo + 5,
    hints: ["האמצע רחוק באותה מידה משני הקצוות", `מ-${bt(lo)} ל-${bt(lo + 10)} יש ${bt(10)} צעדים. חצי מהם?`],
    steps: [{ label: "חצי מהדרך:", math: `${lo} + 5 = ${lo + 5}` }],
    analogy: "כמו לעמוד באמצע הגשר — אותו מרחק לשני הצדדים",
    anim: { kind: "nline", lo, hi: lo + 10, tick: 1, start: lo, hops: [{ to: lo + 5, label: "+5" }], ask: "land" },
  };
}

export const line1: TopicDef = {
  id: "g1-line", grade: "1", title: "קפיצות על ישר המספרים", style: "line1",
  tierNotes: ["כמה קפיצות של 10", "לאן מגיעים בקפיצות של 10", "מה באמצע"],
  tiers: [jumpsQ, landQ, (rng) => oneOf(rng, middleQ, landQ)],
};

// ------------------------------------------------------------------ השלמה לעשר ומה חסר

function toTenQ(rng: Rng): QDef {
  const a = randInt(1, 9, rng);
  return {
    prompt: `${a} + __ = 10`,
    answer: 10 - a,
    hints: [`כמה חסר מ-${bt(a)} עד ${bt(10)}?`, `סופרים מ-${bt(a)} עד ${bt(10)} על האצבעות`],
    steps: [{ label: `מ-${a} עד 10:`, math: `10 − ${a} = ${10 - a}` }],
    analogy: "כמו למלא קרטון של 10 ביצים — כמה ביצים עוד אפשר להכניס?",
    anim: { kind: "toTarget", start: a, target: 10 },
  };
}

function missingQ(rng: Rng, max: number): QDef {
  const t = randInt(6, max, rng), a = randInt(1, t - 1, rng);
  const front = rng() < 0.4;
  return {
    prompt: front ? `__ + ${a} = ${t}` : `${a} + __ = ${t}`,
    answer: t - a,
    hints: [`מתחילים ב-${bt(a)} וסופרים עד ${bt(t)}`, "כמה צעדים עשיתם? זה המספר שחסר"],
    steps: [{ label: `מ-${a} עד ${t}:`, math: `${t} − ${a} = ${t - a}` }, { label: "בודקים:", math: `${a} + ${t - a} = ${t}` }],
    analogy: "כמו כשיש לך מדבקות ואת רוצה להגיע לאלבום מלא — סופרים כמה עוד",
    anim: { kind: "toTarget", start: a, target: t },
  };
}

export const missing1: TopicDef = {
  id: "g1-missing", grade: "1", title: "השלמה לעשר ומה חסר", style: "missing1",
  tierNotes: ["השלמה ל-10", "מספר חסר עד 10", "מספר חסר עד 20"],
  tiers: [toTenQ, (rng) => missingQ(rng, 10), (rng) => missingQ(rng, 20)],
};

// ------------------------------------------------------------------ שעון — שעות שלמות

function laterQ(rng: Rng): QDef {
  const h = randInt(1, 9, rng), k = randInt(1, 3, rng);
  return {
    prompt: `השעה עכשיו ${h}. מה תהיה השעה בעוד ${k} שעות?`,
    answer: h + k,
    hints: ["המחוג הקטן מראה את השעה", `סופרים ${bt(k)} מספרים קדימה על השעון מ-${bt(h)}`],
    steps: [{ label: `${k} שעות אחרי ${h}:`, math: `${h} + ${k} = ${h + k}` }],
    analogy: "כמו לחכות לאוטובוס: כל שעה המחוג הקטן זז מספר אחד",
    anim: { kind: "clock", hour: h + k, minute: 0 },
  };
}

function howLongQ(rng: Rng): QDef {
  const a = randInt(6, 9, rng), b = a + randInt(2, 12 - a > 4 ? 4 : 12 - a, rng);
  const event = pick([["הגן נפתח", "נסגר"], ["הטיול התחיל", "נגמר"], ["המסיבה התחילה", "נגמרה"]], rng);
  return {
    prompt: `${event[0]} בשעה ${a} ו${event[1]} בשעה ${b}. כמה שעות זה?`,
    answer: b - a,
    hints: ["סופרים כמה פעמים המחוג הקטן זז ממספר למספר", `מ-${bt(a)} עד ${bt(b)}: ${bt(a + 1)}, ...`],
    steps: [{ label: `מ-${a} עד ${b}:`, math: `${b} − ${a} = ${b - a}` }],
    analogy: "כמו לספור צלצולים של שעון — כל צלצול הוא שעה",
    anim: { kind: "nline", lo: 0, hi: 12, tick: 1, start: a, hops: Array.from({ length: b - a }, (_, i) => ({ to: a + i + 1, label: "שעה" })), ask: "count" },
  };
}

export const clock1: TopicDef = {
  id: "g1-clock", grade: "1", title: "שעון — שעות שלמות", style: "clock1",
  tierNotes: ["מה השעה בעוד כמה שעות", "כמה שעות עברו", "שניהם"],
  tiers: [laterQ, howLongQ, (rng) => oneOf(rng, laterQ, howLongQ)],
};

// ------------------------------------------------------------------ דיאגרמת עמודות

const FRUIT = ["תפוח", "בננה", "ענבים", "תות", "אגס"];

function chartData(rng: Rng, k: number) {
  const labels = [...FRUIT].sort(() => rng() - 0.5).slice(0, k);
  const values = labels.map(() => randInt(1, 9, rng));
  return { labels, values, list: labels.map((l, i) => `${l} — ${values[i]}`).join(", ") };
}

function chartValueQ(rng: Rng): QDef {
  const d = chartData(rng, 3);
  const ask = rng() < 0.5 ? "sum" : "diff";
  const [i, j] = [0, 1];
  if (ask === "diff" && d.values[0] === d.values[1]) return chartValueQ(rng);
  const big = d.values[i] > d.values[j] ? i : j, small = big === i ? j : i;
  return {
    prompt: ask === "sum" ? `בכיתה בחרו פרי אהוב: ${d.list}. כמה ילדים בחרו בסך הכל?` : `בכיתה בחרו פרי אהוב: ${d.list}. בכמה יותר ילדים בחרו ${d.labels[big]} מאשר ${d.labels[small]}?`,
    answer: ask === "sum" ? d.values.reduce((a, b) => a + b, 0) : d.values[big] - d.values[small],
    hints: ask === "sum" ? ["מחברים את כל העמודות", `מתחילים ב-${bt(d.values[0])} ומוסיפים`] : ["משווים את שתי העמודות", `מ-${bt(d.values[small])} עד ${bt(d.values[big])} — כמה צעדים?`],
    steps: ask === "sum" ? [{ label: "מחברים הכל:", math: `${d.values.join(" + ")} = ${d.values.reduce((a, b) => a + b, 0)}` }] : [{ label: "הגדולה פחות הקטנה:", math: `${d.values[big]} − ${d.values[small]} = ${d.values[big] - d.values[small]}` }],
    analogy: "כל עמודה היא כמו מגדל קוביות — אחת לכל ילד",
    anim: ask === "sum" ? { kind: "chart", labels: d.labels, values: d.values, ask: "sum" } : { kind: "chart", labels: d.labels, values: d.values, ask: "diff", i: big, j: small },
  };
}

function chartMaxQ(rng: Rng): QDef {
  const d = chartData(rng, 4);
  const max = Math.max(...d.values);
  if (d.values.filter((v) => v === max).length > 1) return chartMaxQ(rng);
  return {
    prompt: `בכיתה בחרו פרי אהוב: ${d.list}. איזה פרי בחרו הכי הרבה ילדים?`,
    options: d.labels,
    answer: d.values.indexOf(max),
    animValue: max,
    hints: ["מחפשים את העמודה הגבוהה ביותר", "משווים את המספרים — מי הכי גדול?"],
    steps: [{ label: `הכי הרבה: ${max} ילדים.` }, { label: `הפרי: ${d.labels[d.values.indexOf(max)]}.` }],
    analogy: "כמו לבדוק איזה מגדל קוביות הכי גבוה",
    anim: { kind: "chart", labels: d.labels, values: d.values, ask: "max" },
  };
}

export const charts1: TopicDef = {
  id: "g1-charts", grade: "1", title: "דיאגרמת עמודות", style: "charts1",
  tierNotes: ["כמה בסך הכל", "בכמה יותר", "מה הכי הרבה — בוחרים פרי"],
  tiers: [chartValueQ, chartValueQ, chartMaxQ],
};

// ------------------------------------------------------------------ כפולים וכמעט כפולים

function doubleQ(rng: Rng): QDef {
  const a = randInt(2, 10, rng);
  return {
    prompt: `${a} + ${a}`,
    answer: 2 * a,
    hints: ["שני מספרים זהים — כמו שתי ידיים", `אם ${bt(a)} ועוד ${bt(a)}... סופרים מ-${bt(a)} עוד ${bt(a)}`],
    steps: [{ label: "כפול:", math: `${a} + ${a} = ${2 * a}` }],
    analogy: "כמו שתי ידיים עם אותו מספר אצבעות",
    anim: { kind: "add", a, b: a },
  };
}

function nearDoubleQ(rng: Rng): QDef {
  const a = randInt(3, 9, rng), b = a + 1;
  const flip = rng() < 0.5;
  return {
    prompt: flip ? `${b} + ${a}` : `${a} + ${b}`,
    answer: a + b,
    hints: [`זה כמעט ${bt(`${a} + ${a}`)} — רק עוד אחד`, `כמה זה ${bt(`${a} + ${a}`)}?`],
    steps: [{ label: "קודם הכפול:", math: `${a} + ${a} = ${2 * a}` }, { label: "ועוד אחד:", math: `${2 * a} + 1 = ${a + b}` }],
    analogy: "כמו שני מגדלי קוביות — אחד גבוה רק בקובייה אחת",
    anim: { kind: "add", a: flip ? b : a, b: flip ? a : b },
  };
}

function halfQ(rng: Rng): QDef {
  const a = randInt(2, 10, rng);
  return {
    prompt: `__ + __ = ${2 * a}`,
    answer: a,
    hints: ["שני המספרים החסרים שווים", `איזה מספר ועוד הוא עצמו נותן ${bt(2 * a)}?`],
    steps: [{ label: "מחלקים לשניים שווים:", math: `${a} + ${a} = ${2 * a}` }],
    analogy: "כמו לחלק סוכריות שווה בשווה בין שני חברים",
    anim: { kind: "add", a, b: a },
  };
}

export const doubles1: TopicDef = {
  id: "g1-doubles", grade: "1", title: "כפולים וכמעט כפולים", style: "doubles1",
  tierNotes: ["4 + 4", "4 + 5 — כפול ועוד אחד", "__ + __ = 12"],
  tiers: [doubleQ, nearDoubleQ, (rng) => oneOf(rng, nearDoubleQ, halfQ)],
};

// ------------------------------------------------------------------ חיבור וחיסור עד 100

function add100Q(rng: Rng, sub: boolean, tens: boolean): QDef {
  const a = randInt(21, 89, rng);
  const b = tens ? 10 * randInt(1, sub ? Math.floor(a / 10) - 1 : Math.floor((99 - a) / 10), rng) : randInt(1, sub ? a % 10 : 9 - (a % 10), rng);
  if (b <= 0) return add100Q(rng, sub, tens);
  const answer = sub ? a - b : a + b;
  const step = tens ? 10 : 1;
  return {
    prompt: `${a} ${sub ? "−" : "+"} ${b}`,
    answer,
    hints: [tens ? `${sub ? "מורידים" : "מוסיפים"} מוטות של ${bt(10)} — רק הספרה השמאלית משתנה` : "רק הספרה הימנית משתנה", `${bt(a)} ${sub ? "פחות" : "ועוד"} ${bt(b)}: ${tens ? "כמה קפיצות של עשר?" : "סופרים צעד אחר צעד"}`],
    steps: [{ label: sub ? "מורידים:" : "מוסיפים:", math: `${a} ${sub ? "−" : "+"} ${b} = ${answer}` }],
    analogy: tens ? "כמו להוסיף חבילות של 10 עפרונות — הבודדים לא זזים" : "כמו להוסיף כמה גולות בודדות לשקית",
    anim: { kind: "nline", lo: Math.floor(Math.min(a, answer) / 10) * 10, hi: Math.min(100, Math.floor(Math.max(a, answer) / 10) * 10 + 10), tick: step, start: a, hops: Array.from({ length: b / step }, (_, i) => ({ to: sub ? a - step * (i + 1) : a + step * (i + 1), label: `${sub ? "−" : "+"}${step}` })), ask: "land" },
  };
}

export const add100g1: TopicDef = {
  id: "g1-add100", grade: "1", title: "חיבור וחיסור עד 100", style: "add100g1",
  tierNotes: ["מוסיפים מספר קטן בלי מעבר: 34 + 5", "מוסיפים ומורידים 10, 20, 30", "שניהם, חיבור וחיסור"],
  tiers: [(rng) => add100Q(rng, false, false), (rng) => add100Q(rng, rng() < 0.5, true), (rng) => add100Q(rng, rng() < 0.5, rng() < 0.5)],
};

// ------------------------------------------------------------------ נכון או לא נכון?

function trueFalseQ(rng: Rng, max: number): QDef {
  const sub = rng() < 0.4;
  const a = randInt(sub ? 5 : 2, max - (sub ? 0 : 2), rng);
  const b = randInt(1, sub ? a - 1 : Math.min(9, max - a), rng);
  const real = sub ? a - b : a + b;
  const right = rng() < 0.5;
  const shown = right ? real : real + pick([-1, 1, 2], rng);
  if (shown < 0) return trueFalseQ(rng, max);
  const ex = `${a} ${sub ? "−" : "+"} ${b} = ${shown}`;
  return {
    prompt: `נכון או לא נכון? ${bt(ex)}`,
    options: ["נכון", "לא נכון"],
    answer: right ? 0 : 1,
    animValue: real,
    hints: ["פותרים את התרגיל לבד, ואז משווים", `כמה באמת יוצא ${bt(`${a} ${sub ? "−" : "+"} ${b}`)}?`],
    steps: [{ label: "פותרים:", math: `${a} ${sub ? "−" : "+"} ${b} = ${real}` }, { label: right ? "יצא אותו מספר — נכון." : `כתוב ${shown}, אבל יוצא ${real} — לא נכון.` }],
    analogy: "כמו בלש שבודק אם מישהו אמר אמת",
    anim: sub ? { kind: "sub", a, b } : { kind: "add", a, b },
  };
}

export const trueFalse1: TopicDef = {
  id: "g1-truefalse", grade: "1", title: "נכון או לא נכון?", style: "truefalse1",
  tierNotes: ["תרגילים עד 10", "תרגילים עד 20", "עד 20, חיבור וחיסור"],
  tiers: [(rng) => trueFalseQ(rng, 10), (rng) => trueFalseQ(rng, 20), (rng) => trueFalseQ(rng, 20)],
};

export const GRADE1_EXTRA: TopicDef[] = [skipCount1, signs1, ordinal1, line1, missing1, clock1, charts1, doubles1, add100g1, trueFalse1];

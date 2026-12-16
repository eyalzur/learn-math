import { type QDef, type Rng, type TopicDef, bt, ltr, num, oneOf, pick, r2, randInt } from "./kit";
import { GRADE8_EXTRA } from "./grade8Extra";

/** Grade 8 (ח׳): five new topics, after the existing seven. */

const line = (m: number, b: number) => `y = ${m === 1 ? "" : m === -1 ? "−" : num(m)}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` − ${-b}`}`;

// ------------------------------------------------------------------ מערכת של שתי משוואות

function systemLines(rng: Rng, askY: boolean): QDef {
  const x = randInt(-3, 4, rng), y = randInt(-3, 5, rng);
  const m1 = pick([1, 2, 3, -1], rng);
  let m2 = pick([1, -1, -2, 2, 0.5], rng);
  if (m2 === m1) m2 = -m1 || 1;
  const b1 = y - m1 * x, b2 = r2(y - m2 * x);
  if (!Number.isInteger(b2) || Math.abs(b1) > 8 || Math.abs(b2) > 8) return systemLines(rng, askY);
  const coord = askY ? "y" : "x";
  return {
    prompt: `פתרו את המערכת ${bt(line(m1, b1))}, ${bt(line(m2, b2))}. מה ה-${coord} של הפתרון?`,
    answer: askY ? y : x,
    hints: ["שני הצדדים שווים ל-y — אז משווים אותם זה לזה", `${bt(`${line(m1, b1).slice(4)} = ${line(m2, b2).slice(4)}`)}`],
    steps: [{ label: "משווים:", math: `${line(m1, b1).slice(4)} = ${line(m2, b2).slice(4)}` }, { label: "פותרים:", math: `x = ${num(x)}` }, { label: "מציבים:", math: `y = ${num(y)}` }],
    analogy: "שתי מכוניות על שני כבישים — הפתרון הוא הצומת שבו הן נפגשות",
    anim: { kind: "plane", points: [], ask: { type: "meet", coord }, lines: [[m1, b1], [m2, b2]] },
  };
}

function systemElim(rng: Rng): QDef {
  const x = randInt(2, 9, rng), y = randInt(1, x - 1, rng);
  const s = x + y, d = x - y;
  return {
    prompt: `${bt(`x + y = ${s}`)} ו-${bt(`x − y = ${d}`)}. מה x?`,
    answer: x,
    hints: ["מחברים את שתי המשוואות — ה-y מתבטל", `${bt(`2x = ${s} + ${d}`)}`],
    steps: [{ label: "מחברים:", math: `2x = ${s + d}` }, { label: "מחלקים ב-2:", math: `x = ${x}` }],
    analogy: `שני מספרים: הסכום ${s} וההפרש ${d}. הגדול הוא חצי מסכום שניהם`,
    anim: { kind: "steps", lines: [`x + y + (x − y) = ${s} + ${d}`, `2x = ${s + d}`, `x = ${x}`], x, y, notes: [`מחברים את שתי המשוואות: ה-${ltr("y")} מתבטל.`, `${ltr(`2x = ${s + d}`)}`, `מחלקים ב-${ltr("2")}: ${ltr(`x = ${x}`)}.`] },
  };
}

export const systems8: TopicDef = {
  id: "g8-system", grade: "8", title: "מערכת של שתי משוואות", style: "systems", pad: "minus",
  tierNotes: ["שני ישרים — x של נקודת המפגש", "y של נקודת המפגש", "שיטת החיבור: x + y ו-x − y"],
  tiers: [(rng) => systemLines(rng, false), (rng) => systemLines(rng, true), (rng) => oneOf(rng, systemElim, (r) => systemLines(r, rng() < 0.5))],
};

// ------------------------------------------------------------------ אי-שוויונות

const REL_WORDS = { "<": "הגדול ביותר", "≤": "הגדול ביותר", ">": "הקטן ביותר", "≥": "הקטן ביותר" } as const;

function ineqQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  const rel = pick(["<", ">", "≤", "≥"] as const, rng);
  const bound = randInt(-5, 9, rng);
  const ans = rel === "<" ? bound - 1 : rel === ">" ? bound + 1 : bound;
  if (kind === 1) {
    return {
      prompt: `מה המספר השלם ${REL_WORDS[rel]} שמקיים ${bt(`x ${rel} ${num(bound)}`)}?`,
      answer: ans,
      hints: [rel === "<" || rel === ">" ? `${bt(num(bound))} עצמו לא נכלל (אין שוויון)` : `${bt(num(bound))} עצמו נכלל (יש שוויון)`, rel === "<" || rel === "≤" ? "מחפשים בצד שמאל של הישר — הקרוב ביותר לגבול" : "מחפשים בצד ימין של הישר — הקרוב ביותר לגבול"],
      steps: [{ label: "על ישר המספרים:", math: `x = ${num(ans)}` }],
      analogy: rel === "<" || rel === "≤" ? "\"מתחת לגיל 12\" — הכי גדול שאפשר: 11" : "\"מעל גיל 12\" — הכי קטן שאפשר: 13",
      anim: { kind: "ray", bound, rel },
    };
  }
  const a = kind === 2 ? 1 : randInt(2, 5, rng), b = randInt(1, 12, rng);
  const c = a * bound + b;
  const lhs = `${a === 1 ? "" : a}x + ${b}`;
  return {
    prompt: `מה המספר השלם ${REL_WORDS[rel]} שמקיים ${bt(`${lhs} ${rel} ${num(c)}`)}?`,
    answer: ans,
    hints: ["פותרים כמו משוואה: מורידים ומחלקים (במספר חיובי הסימן לא מתהפך)", `מורידים ${bt(b)} משני הצדדים${a > 1 ? `, ואחר כך מחלקים ב-${bt(a)}` : ""}`],
    steps: [{ label: `מורידים ${b}:`, math: `${a === 1 ? "" : a}x ${rel} ${num(c - b)}` }, ...(a > 1 ? [{ label: `מחלקים ב-${a}:`, math: `x ${rel} ${num(bound)}` }] : []), { label: "השלם המבוקש:", math: num(ans) }],
    analogy: "אי-שוויון הוא מאזניים שנוטים לצד אחד — מורידים אותו משקל משני הצדדים והם נוטים באותו כיוון",
    anim: { kind: "ray", bound, rel },
  };
}

export const inequalities8: TopicDef = {
  id: "g8-ineq", grade: "8", title: "אי-שוויונות", style: "inequalities", pad: "minus",
  tierNotes: ["x < 5 — השלם הגדול ביותר", "x + 3 < 10", "2x + 1 ≥ 9"],
  tiers: [(rng) => ineqQ(rng, 1), (rng) => ineqQ(rng, 2), (rng) => ineqQ(rng, 3)],
};

// ------------------------------------------------------------------ נוסחאות הכפל המקוצר

function squarePlus(rng: Rng): QDef {
  const a = 10 * randInt(1, 9, rng), b = randInt(1, 5, rng), n = a + b;
  return {
    prompt: `חשבו בעזרת ${bt("(a + b)² = a² + 2ab + b²")}: ${bt(`${n}²`)}`,
    answer: n * n,
    hints: [`${bt(`${n} = ${a} + ${b}`)}`, `${bt(`${a}² + 2 × ${a} × ${b} + ${b}²`)}`],
    steps: [{ label: "מפרקים:", math: `(${a} + ${b})²` }, { label: "בנוסחה:", math: `${a * a} + ${2 * a * b} + ${b * b} = ${n * n}` }],
    analogy: "ריבוע גדול שבנוי מריבוע, עוד ריבוע קטן, ושני מלבנים זהים",
    anim: { kind: "areaModel", partsA: [a, b], partsB: [a, b] },
  };
}

function squareMinus(rng: Rng): QDef {
  const a = 10 * randInt(2, 9, rng), b = randInt(1, 3, rng), n = a - b;
  return {
    prompt: `חשבו בעזרת ${bt("(a − b)² = a² − 2ab + b²")}: ${bt(`${n}²`)}`,
    answer: n * n,
    hints: [`${bt(`${n} = ${a} − ${b}`)}`, `${bt(`${a}² − 2 × ${a} × ${b} + ${b}²`)}`],
    steps: [{ label: "מפרקים:", math: `(${a} − ${b})²` }, { label: "בנוסחה:", math: `${a * a} − ${2 * a * b} + ${b * b} = ${n * n}` }],
    analogy: "מהריבוע הגדול מורידים שני פסים — ומחזירים את הפינה שהורדה פעמיים",
    anim: { kind: "steps", lines: [`(${a} − ${b})²`, `${a}² − 2 × ${a} × ${b} + ${b}²`, `${a * a} − ${2 * a * b} + ${b * b}`, `${n * n}`], notes: [`${ltr(`${n} = ${a} − ${b}`)}`, `בנוסחה: ${ltr("a² − 2ab + b²")}.`, `${ltr(`${a}² = ${a * a}`)}, ${ltr(`2 × ${a} × ${b} = ${2 * a * b}`)}, ${ltr(`${b}² = ${b * b}`)}.`, `${ltr(`${a * a} − ${2 * a * b} + ${b * b} = ${n * n}`)}`] },
  };
}

function diffSquares(rng: Rng): QDef {
  const a = 10 * randInt(2, 9, rng), b = randInt(1, 6, rng);
  return {
    prompt: `חשבו בעזרת ${bt("(a + b)(a − b) = a² − b²")}: ${bt(`${a + b} × ${a - b}`)}`,
    answer: (a + b) * (a - b),
    hints: [`${bt(`${a + b} = ${a} + ${b}`)}, ${bt(`${a - b} = ${a} − ${b}`)}`, `${bt(`${a}² − ${b}²`)}`],
    steps: [{ label: "בנוסחה:", math: `${a}² − ${b}²` }, { label: "=", math: `${a * a} − ${b * b} = ${(a + b) * (a - b)}` }],
    analogy: "שני מספרים במרחק שווה מעשרת עגולה — המכפלה שלהם היא הריבוע שלה פחות קצת",
    anim: { kind: "steps", lines: [`(${a} + ${b})(${a} − ${b})`, `${a}² − ${b}²`, `${a * a} − ${b * b}`, `${(a + b) * (a - b)}`], notes: [`${ltr(`${a + b} × ${a - b}`)}: שניהם במרחק ${ltr(String(b))} מ-${ltr(String(a))}.`, `בנוסחה: ${ltr(`${a}² − ${b}²`)}.`, `${ltr(`${a * a} − ${b * b}`)}`, `${ltr(`= ${(a + b) * (a - b)}`)}`] },
  };
}

export const shortMul8: TopicDef = {
  id: "g8-shortmul", grade: "8", title: "נוסחאות הכפל המקוצר", style: "shortMul",
  tierNotes: ["(a + b)² — חישוב 41²", "(a − b)² — חישוב 39²", "(a + b)(a − b) — חישוב 23 × 17"],
  tiers: [squarePlus, (rng) => oneOf(rng, squareMinus, squarePlus), (rng) => oneOf(rng, diffSquares, squareMinus)],
};

// ------------------------------------------------------------------ דמיון משולשים

function similarQ(rng: Rng, askK: boolean): QDef {
  const s = [randInt(2, 6, rng), randInt(3, 7, rng), randInt(4, 8, rng)] as [number, number, number];
  if (s[2] >= s[0] + s[1] || s[1] >= s[0] + s[2]) return similarQ(rng, askK);
  const k = pick([2, 3, 1.5, 2.5], rng);
  const big = s.map((v) => r2(v * k));
  if (askK) {
    return {
      prompt: `משולש קטן עם צלע ${s[0]}, ומשולש דומה לו שבו הצלע המתאימה ${num(big[0])}. מה יחס הדמיון (פי כמה גדול)?`,
      answer: k,
      hints: ["יחס הדמיון = צלע במשולש הגדול ÷ הצלע המתאימה בקטן", `${bt(`${num(big[0])} ÷ ${s[0]}`)}`],
      steps: [{ label: "מחלקים:", math: `${num(big[0])} ÷ ${s[0]} = ${num(k)}` }],
      analogy: "צילום שהוגדל — כל אורך גדל פי אותו מספר",
      anim: { kind: "similar", small: s, k, ask: "k" },
    };
  }
  const i = randInt(1, 2, rng);
  return {
    prompt: `שני משולשים דומים. בקטן הצלעות ${s.join(", ")}. בגדול, הצלע שמתאימה ל-${s[0]} היא ${num(big[0])}. מה הצלע שמתאימה ל-${s[i]}?`,
    answer: big[i],
    hints: ["קודם מוצאים את יחס הדמיון מזוג הצלעות הידוע", `${bt(`${num(big[0])} ÷ ${s[0]}`)}, ואז כופלים ב-${bt(s[i])}`],
    steps: [{ label: "יחס דמיון:", math: `${num(big[0])} ÷ ${s[0]} = ${num(k)}` }, { label: "הצלע:", math: `${s[i]} × ${num(k)} = ${num(big[i])}` }],
    analogy: "מפה ומציאות — כל המרחקים מוגדלים פי אותו מספר",
    anim: { kind: "similar", small: s, k, ask: i },
  };
}

function shadowQ(rng: Rng): QDef {
  const h = randInt(1, 2, rng), sh = randInt(2, 4, rng), k = randInt(3, 8, rng);
  const tree = h * k, treeSh = sh * k;
  return {
    prompt: `מקל באורך ${h} מ׳ מטיל צל של ${sh} מ׳. באותה שעה, לעץ יש צל של ${treeSh} מ׳. מה גובה העץ?`,
    answer: tree,
    hints: ["המקל והעץ עם הצללים שלהם יוצרים משולשים דומים", `הצל של העץ גדול פי ${bt(`${treeSh} ÷ ${sh}`)}`],
    steps: [{ label: "יחס דמיון:", math: `${treeSh} ÷ ${sh} = ${k}` }, { label: "גובה העץ:", math: `${h} × ${k} = ${tree}` }],
    analogy: "כך מדדו את גובה הפירמידות לפני אלפי שנים — בעזרת צל",
    anim: { kind: "similar", small: [sh, r2(Math.sqrt(h * h + sh * sh)), h], k, ask: 2 },
  };
}

export const similarity8: TopicDef = {
  id: "g8-similar", grade: "8", title: "דמיון משולשים", style: "similarity",
  tierNotes: ["יחס הדמיון", "צלע חסרה במשולש דומה", "בעיית צל"],
  tiers: [(rng) => similarQ(rng, true), (rng) => similarQ(rng, false), (rng) => oneOf(rng, shadowQ, (r) => similarQ(r, false))],
};

// ------------------------------------------------------------------ הסתברות וסטטיסטיקה

const STAT_SETS: { title: string; labels: string[] }[] = [
  { title: "ציונים במבחנים", labels: ["1", "2", "3", "4", "5"] },
  { title: "מעלות ביום", labels: ["א׳", "ב׳", "ג׳", "ד׳", "ה׳"] },
  { title: "שערים במשחק", labels: ["1", "2", "3", "4", "5", "6", "7"] },
];

function statQ(rng: Rng, ask: "mean" | "median" | "range"): QDef {
  const set = pick(STAT_SETS, rng);
  const n = ask === "median" ? pick([5, 7], rng) : 5;
  const labels = (set.labels.length >= n ? set.labels : ["1", "2", "3", "4", "5", "6", "7"]).slice(0, n);
  const values = Array.from({ length: n }, () => randInt(2, set.title.includes("מעלות") ? 30 : 10, rng));
  const sum = values.reduce((a, b) => a + b, 0);
  if (ask === "mean" && sum % n) { values[0] += n - (sum % n); }
  const sorted = [...values].sort((a, b) => a - b);
  const total = values.reduce((a, b) => a + b, 0);
  const answer = ask === "mean" ? total / n : ask === "median" ? sorted[(n - 1) / 2] : sorted[n - 1] - sorted[0];
  const word = { mean: "הממוצע", median: "החציון", range: "הטווח" }[ask];
  return {
    prompt: `${set.title}: ${ltr(values.join(", "))}. מה ${word}?`,
    answer,
    hints: ask === "mean" ? ["ממוצע = סכום כל הערכים ÷ מספר הערכים", `הסכום: ${bt(values.join(" + "))}`] : ask === "median" ? ["חציון = הערך האמצעי, אחרי שמסדרים מהקטן לגדול", `מסדרים: ${bt(sorted.slice(0, 2).join(", "))}, ...`] : ["טווח = הגדול פחות הקטן", "מוצאים את הערך הכי גדול ואת הכי קטן"],
    steps: ask === "mean" ? [{ label: "סכום:", math: `${values.join(" + ")} = ${total}` }, { label: "חלקי " + n + ":", math: `${total} ÷ ${n} = ${answer}` }] : ask === "median" ? [{ label: "מסודר:", math: sorted.join(", ") }, { label: "האמצעי:", math: String(answer) }] : [{ label: "הגדול פחות הקטן:", math: `${sorted[n - 1]} − ${sorted[0]} = ${answer}` }],
    analogy: ask === "mean" ? "כאילו מחלקים את הכול מחדש שווה בשווה" : ask === "median" ? "הילד שעומד באמצע כשכולם מסודרים לפי גובה" : "המרחק בין הנמוך ביותר לגבוה ביותר בתור",
    anim: { kind: "chart", labels, values, ask },
  };
}

function probPercent(rng: Rng): QDef {
  const total = pick([10, 20, 25, 50], rng);
  const red = randInt(1, total - 1, rng);
  const pct = (red / total) * 100;
  if (!Number.isInteger(pct) || total > 30) return probPercent(rng);
  return {
    prompt: `בכד ${red} כדורים אדומים ו-${total - red} כחולים. מה ההסתברות להוציא כדור כחול, באחוזים?`,
    answer: 100 - pct,
    hints: ["הסתברות = מתאימים ÷ כולם, ואז כפול 100", `כחולים: ${bt(total - red)}, כולם: ${bt(total)}`],
    steps: [{ label: "כחולים מכולם:", math: `${total - red}/${total}` }, { label: "באחוזים:", math: `${100 - pct}%` }],
    analogy: "כמו לנחש בהגרלה — כמה כרטיסים זוכים מתוך כל הכרטיסים",
    anim: { kind: "prob", groups: [{ label: "אדום", count: red, tone: 0 }, { label: "כחול", count: total - red, tone: 4 }], want: [1], ask: "percent" },
  };
}

export const statistics8: TopicDef = {
  id: "g8-stats", grade: "8", title: "הסתברות וסטטיסטיקה", style: "statistics",
  tierNotes: ["טווח וממוצע", "חציון", "הסתברות באחוזים"],
  tiers: [(rng) => statQ(rng, rng() < 0.5 ? "range" : "mean"), (rng) => statQ(rng, rng() < 0.6 ? "median" : "mean"), (rng) => oneOf(rng, probPercent, (r) => statQ(r, "median"))],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE8_MORE: TopicDef[] = [systems8, inequalities8, shortMul8, similarity8, statistics8, ...GRADE8_EXTRA];


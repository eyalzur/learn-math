import { type QDef, type Rng, type TopicDef, bt, frac, gcd, lcm, num, oneOf, pick, r2, randInt } from "./kit";
import { GRADE5_EXTRA } from "./grade5Extra";

/** Grade 5 (ה׳) — a new grade, nine topics. Fractions, decimals, primes, area and angles. */

// ------------------------------------------------------------------ חיבור וחיסור שברים במכנים שונים

function unlike(rng: Rng, op: "+" | "-", level: 1 | 2 | 3): QDef {
  const dens = level === 3 ? [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [3, 8]] : level === 2 ? [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 6], [3, 9]] : [[2, 4], [2, 6], [3, 6], [4, 8], [2, 8], [5, 10]];
  const [d1, d2] = pick(dens, rng);
  const den = lcm(d1, d2);
  const a = randInt(1, d1 - 1, rng), b = randInt(1, d2 - 1, rng);
  const A = (a * den) / d1, B = (b * den) / d2;
  if (op === "+" && A + B > den) return unlike(rng, op, level);
  if (op === "-" && A <= B) return unlike(rng, op, level);
  if (gcd(a, d1) > 1 || gcd(b, d2) > 1) return unlike(rng, op, level);
  const r = op === "+" ? A + B : A - B;
  const sign = op === "+" ? "+" : "−";
  return {
    prompt: `${bt(`${a}/${d1} ${sign} ${b}/${d2} = ?`)}`,
    answer: r / den,
    frac: [r, den],
    hints: [`קודם מכנה משותף: מרחיבים את שני השברים למכנה ${bt(den)}`, `${bt(`${a}/${d1} = ?/${den}`)}`],
    steps: [{ label: "מרחיבים:", math: `${a}/${d1} = ${A}/${den},  ${b}/${d2} = ${B}/${den}` }, { label: op === "+" ? "מחברים מונים:" : "מחסירים מונים:", math: `${A} ${sign} ${B} = ${r}` }],
    analogy: pick(["אי אפשר לחבר חצאים ושלישים כמו שהם — קודם חותכים לחתיכות באותו גודל", "כמו לחבר שקלים ואגורות — קודם הופכים הכול לאגורות"], rng),
    anim: { kind: "fracAdd", a: [a, d1], b: [b, d2], op, den },
  };
}

export const fracUnlike: TopicDef = {
  id: "g5-unlike", grade: "5", title: "חיבור וחיסור שברים במכנים שונים", style: "fracUnlike", pad: "fraction",
  tierNotes: ["חיבור, מכנה אחד כפולה של השני (1/2 + 1/4)", "חיסור, ומכנים זרים (1/2 + 1/3)", "מכנים שצריך לחשב להם מכנה משותף (5/6 − 3/8)"],
  tiers: [(rng) => unlike(rng, "+", 1), (rng) => unlike(rng, rng() < 0.5 ? "-" : "+", 2), (rng) => unlike(rng, rng() < 0.5 ? "-" : "+", 3)],
};

// ------------------------------------------------------------------ כפל שברים

function wholeTimes(rng: Rng): QDef {
  const d = randInt(3, 9, rng), n = randInt(1, d - 1, rng), k = randInt(2, 5, rng);
  return {
    prompt: `${bt(`${k} × ${n}/${d} = ?`)}`,
    answer: (k * n) / d,
    frac: [k * n, d],
    hints: [`${bt(k)} פעמים ${bt(frac(n, d))} — כופלים רק את המונה`, `${bt(`${k} × ${n}`)}`],
    steps: [{ label: "המונה:", math: `${k} × ${n} = ${k * n}` }, { label: "התשובה:", math: `${k * n}/${d}` }],
    analogy: `${k} ילדים, וכל אחד אוכל ${frac(n, d)} פיצה — כמה חלקים נאכלו?`,
    anim: { kind: "fracMul", a: [k, 1], b: [n, d] },
  };
}

function fracOfNum(rng: Rng): QDef {
  const d = pick([3, 4, 5, 6, 8], rng), n = randInt(2, d - 1, rng), per = randInt(3, 7, rng), N = d * per;
  if (gcd(n, d) > 1) return fracOfNum(rng);
  return {
    prompt: `${bt(`${n}/${d} × ${N}`)}`,
    answer: n * per,
    hints: [`${bt(frac(n, d))} מ-${bt(N)}: מחלקים ל-${bt(d)}, ולוקחים ${bt(n)} חלקים`, `${bt(`${N} ÷ ${d}`)}`],
    steps: [{ label: "חלק אחד:", math: `${N} ÷ ${d} = ${per}` }, { label: `${n} חלקים:`, math: `${n} × ${per} = ${n * per}` }],
    analogy: `${N} קילומטר של טיול, ועברנו ${frac(n, d)} מהדרך`,
    anim: { kind: "fracOf", n: N, f: [n, d] },
  };
}

function fracTimesFrac(rng: Rng): QDef {
  const d1 = randInt(2, 5, rng), d2 = randInt(2, 6, rng), n1 = randInt(1, d1 - 1, rng), n2 = randInt(1, d2 - 1, rng);
  return {
    prompt: `${bt(`${n1}/${d1} × ${n2}/${d2} = ?`)}`,
    answer: (n1 * n2) / (d1 * d2),
    frac: [n1 * n2, d1 * d2],
    hints: ["כפל שברים: מונה כפול מונה, מכנה כפול מכנה", `${bt(`${n1} × ${n2}`)}`],
    steps: [{ label: "מונים:", math: `${n1} × ${n2} = ${n1 * n2}` }, { label: "מכנים:", math: `${d1} × ${d2} = ${d1 * d2}` }],
    analogy: `${frac(n1, d1)} מתוך ${frac(n2, d2)} עוגה — חלק של חלק`,
    anim: { kind: "fracMul", a: [n1, d1], b: [n2, d2] },
  };
}

export const fracMul5: TopicDef = {
  id: "g5-fracmul", grade: "5", title: "כפל שברים", style: "fracMul", pad: "fraction",
  tierNotes: ["מספר שלם × שבר (3 × 2/5)", "שבר × מספר — שבר מכמות", "שבר × שבר"],
  tiers: [wholeTimes, (rng) => oneOf(rng, fracOfNum, wholeTimes), (rng) => oneOf(rng, fracTimesFrac, fracOfNum)],
};

// ------------------------------------------------------------------ שברים עשרוניים: קריאה והשוואה

function decDigit(rng: Rng): QDef {
  const whole = randInt(0, 30, rng), t = randInt(1, 9, rng), h = randInt(1, 9, rng);
  const n = r2(whole + t / 10 + h / 100);
  const askT = rng() < 0.5;
  return {
    prompt: `מה ספרת ה${askT ? "עשיריות" : "מאיות"} במספר ${num(n)}?`,
    answer: askT ? t : h,
    hints: ["אחרי הנקודה: הספרה הראשונה עשיריות, השנייה מאיות", `מסתכלים מימין לנקודה של ${bt(n)}`],
    steps: [{ label: "מפרקים לפי מקום:", math: `${num(n)} = ${whole} + ${num(t / 10)} + ${num(h / 100)}` }, { label: askT ? "עשיריות:" : "מאיות:", math: String(askT ? t : h) }],
    analogy: "כמו מחיר בשקלים ואגורות: 10 אגורות ואגורה",
    anim: { kind: "placeTable", n, exps: [1, 0, -1, -2], ask: { type: "digit", exp: askT ? -1 : -2 } },
  };
}

function decCompare(rng: Rng): QDef {
  const w = randInt(0, 5, rng);
  const a = r2(w + randInt(1, 9, rng) / 10), b = r2(w + randInt(10, 99, rng) / 100);
  if (a === b || Math.abs(a - b) < 0.02) return decCompare(rng);
  const bigger = rng() < 0.6;
  const answer = bigger ? Math.max(a, b) : Math.min(a, b);
  const lo = Math.floor(Math.min(a, b) * 10) / 10, hi = Math.ceil(Math.max(a, b) * 10) / 10;
  const other = answer === a ? b : a;
  return {
    prompt: `מה ${bigger ? "גדול" : "קטן"} יותר: ${num(a)} או ${num(b)}?`,
    answer,
    choices: [a, b],
    hints: ["משווים ספרה אחרי ספרה משמאל: קודם השלמים, אחר כך העשיריות", `כותבים את שניהם עם שתי ספרות אחרי הנקודה: ${bt(a.toFixed(2))} ו-${bt(b.toFixed(2))}`],
    steps: [{ label: "עם אותו מספר ספרות:", math: `${a.toFixed(2)}, ${b.toFixed(2)}` }, { label: bigger ? "הגדול:" : "הקטן:", math: num(answer) }],
    analogy: "מי מהיר יותר בריצה — 12.5 שניות או 12.45? מספר ספרות ארוך יותר לא אומר גדול יותר",
    anim: { kind: "nline", lo, hi: hi === lo ? lo + 0.1 : hi, tick: hi - lo > 0.2 ? 0.1 : 0.01, start: other, hops: [{ to: answer, label: bigger ? "ימינה" : "שמאלה" }], ask: "land" },
  };
}

function decMiddle(rng: Rng): QDef {
  const w = randInt(0, 9, rng), t = randInt(1, 7, rng);
  const a = r2(w + t / 10), b = r2(w + (t + 2) / 10);
  return {
    prompt: `איזה מספר נמצא בדיוק באמצע בין ${num(a)} ל-${num(b)}?`,
    answer: r2(w + (t + 1) / 10),
    hints: ["סופרים בעשיריות: מה בא אחרי הראשון?", `${bt(a)} ועוד עשירית אחת`],
    steps: [{ label: "עשירית אחת קדימה:", math: `${num(a)} + 0.1 = ${num(r2(a + 0.1))}` }],
    analogy: "כמו סרגל: בין 2.4 ל-2.6 ס״מ יש עוד שנתה באמצע",
    anim: { kind: "nline", lo: w, hi: w + 1, tick: 0.1, start: a, hops: [{ to: r2(a + 0.1), label: "+0.1" }], ask: "land" },
  };
}

export const decimalsRead: TopicDef = {
  id: "g5-decread", grade: "5", title: "שברים עשרוניים: קריאה והשוואה", style: "decRead",
  tierNotes: ["ספרת העשיריות / המאיות", "מה גדול יותר — שני כפתורים", "מה באמצע בין שני עשרוניים"],
  tiers: [decDigit, decCompare, (rng) => oneOf(rng, decMiddle, decCompare)],
};

// ------------------------------------------------------------------ חיבור וחיסור של שברים עשרוניים

function decAdd(rng: Rng, places: 1 | 2, op: "add" | "sub"): QDef {
  const k = 10 ** places;
  let a = r2(randInt(10, 99 * (places === 1 ? 1 : 10), rng) / k), b = r2(randInt(10, 99 * (places === 1 ? 1 : 10), rng) / k);
  if (places === 2 && rng() < 0.4) b = r2(randInt(1, 9, rng) / 10 + randInt(0, 9, rng));
  if (op === "sub" && b > a) [a, b] = [b, a];
  if (a === b) return decAdd(rng, places, op);
  const res = op === "add" ? r2(a + b) : r2(a - b);
  const sign = op === "add" ? "+" : "−";
  return {
    prompt: `${num(a)} ${sign} ${num(b)}`,
    answer: res,
    hints: ["כותבים במאונך: נקודה מתחת לנקודה. משלימים אפס אם חסרה ספרה", `${bt(a.toFixed(places))} ${sign} ${bt(b.toFixed(places))}`],
    steps: [{ label: "במאונך, נקודה מתחת לנקודה:", math: `${a.toFixed(places)} ${sign} ${b.toFixed(places)} = ${res.toFixed(places)}` }],
    analogy: op === "add" ? "כמו לחבר מחירים: שקלים עם שקלים, אגורות עם אגורות" : "כמו לחשב עודף בקופה",
    anim: { kind: "colArith", op, a, b },
  };
}

export const decimalsAdd: TopicDef = {
  id: "g5-decadd", grade: "5", title: "חיבור וחיסור של שברים עשרוניים", style: "decAdd",
  tierNotes: ["ספרה אחת אחרי הנקודה", "שתי ספרות אחרי הנקודה", "מספר ספרות שונה (4.5 − 1.27)"],
  tiers: [(rng) => decAdd(rng, 1, rng() < 0.6 ? "add" : "sub"), (rng) => decAdd(rng, 2, rng() < 0.5 ? "add" : "sub"), (rng) => decAdd(rng, 2, "sub")],
};

// ------------------------------------------------------------------ כפל וחילוק ב-10, 100 ו-1000

function shiftQ(rng: Rng, mult: boolean, dec: boolean): QDef {
  const by = pick([1, 2, 3], rng);
  const n = dec ? r2(randInt(11, 999, rng) / 100) : randInt(3, 99, rng);
  const p = 10 ** by;
  const res = mult ? Math.round(n * p * 1e6) / 1e6 : Math.round((n / p) * 1e6) / 1e6;
  if (!mult && String(res).split(".")[1]?.length > 4) return shiftQ(rng, mult, dec);
  const exps = [4, 3, 2, 1, 0, -1, -2, -3, -4].filter((e) => e <= Math.max(Math.floor(Math.log10(Math.max(n, res))), 0) && e >= -Math.max(String(n).split(".")[1]?.length ?? 0, String(res).split(".")[1]?.length ?? 0));
  return {
    prompt: `${num(n)} ${mult ? "×" : "÷"} ${num(p)}`,
    answer: res,
    hints: [mult ? `כפול ${bt(p)}: כל ספרה זזה ${bt(by)} מקומות שמאלה (הנקודה זזה ימינה)` : `חלקי ${bt(p)}: כל ספרה זזה ${bt(by)} מקומות ימינה (הנקודה זזה שמאלה)`, `מספר האפסים ב-${bt(p)} הוא מספר המקומות`],
    steps: [{ label: `הנקודה זזה ${by} מקומות ${mult ? "ימינה" : "שמאלה"}:`, math: `${num(n)} ${mult ? "×" : "÷"} ${num(p)} = ${num(res)}` }],
    analogy: mult ? "כמו להחליף מטבעות של 10 אגורות בשקלים — הכול מתקדם עמודה" : "כמו לחלק חבילה של 1000 דפים ל-1000 תלמידים",
    anim: { kind: "placeTable", n, exps, ask: { type: "shift", by: mult ? by : -by } },
  };
}

export const shiftByTens: TopicDef = {
  id: "g5-shift", grade: "5", title: "כפל וחילוק ב-10, 100 ו-1000", style: "shift10",
  tierNotes: ["מספר שלם × 10, 100, 1000", "שבר עשרוני × 10, 100, 1000", "חילוק ב-10, 100, 1000"],
  tiers: [(rng) => shiftQ(rng, true, false), (rng) => shiftQ(rng, true, true), (rng) => shiftQ(rng, false, rng() < 0.5)],
};

// ------------------------------------------------------------------ מספרים ראשוניים ופריקים

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

function divCount(rng: Rng, prime: boolean): QDef {
  const n = prime ? pick(PRIMES.slice(4), rng) : pick([15, 21, 25, 27, 33, 35, 39, 49, 51, 55, 57, 65, 77, 91], rng);
  const divs = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  return {
    prompt: `כמה מחלקים יש ל-${n}? (אם רק 2 — הוא ראשוני)`,
    answer: divs.length,
    hints: ["מספר ראשוני מתחלק רק ב-1 ובעצמו. מחפשים עוד מחלק: 2? 3? 5? 7?", `${bt(`${n} ÷ 3`)} — יוצא שלם? ${bt(`${n} ÷ 7`)}?`],
    steps: [{ label: "המחלקים:", math: divs.join(", ") }, { label: divs.length === 2 ? "רק 2 — ראשוני." : "יותר מ-2 — פריק." }],
    analogy: `${n} חיילים במסדר — אפשר לסדר אותם במלבן, או רק בשורה אחת ארוכה?`,
    anim: { kind: "array", total: n, cols: n, ask: "divisors" },
  };
}

function smallestFactor(rng: Rng): QDef {
  const [p, q] = pick([[3, 13], [7, 7], [7, 11], [7, 13], [3, 29], [3, 31], [11, 7], [5, 17], [5, 19], [3, 23]], rng);
  const n = p * q;
  return {
    prompt: `${n} הוא מספר פריק. מה המחלק הקטן ביותר שלו, חוץ מ-1?`,
    answer: Math.min(p, q),
    hints: ["בודקים מחלקים ראשוניים לפי הסדר, מהקטן לגדול, עד שאחד מחלק בלי שארית", `${bt(n)} אי-זוגי — אז ${bt(2)} לא מחלק אותו. ממשיכים לראשוני הבא`],
    steps: [{ label: "פירוק:", math: `${n} = ${Math.min(p, q)} × ${Math.max(p, q)}` }],
    analogy: "כמו לבדוק איזה מפתח פותח את הדלת — מתחילים מהקטן",
    anim: { kind: "array", total: n, cols: n, ask: "smallest" },
  };
}

export const primes5: TopicDef = {
  id: "g5-primes", grade: "5", title: "מספרים ראשוניים ופריקים", style: "primes",
  tierNotes: ["כמה מחלקים — מספר פריק", "ראשוני או פריק (כמה מחלקים)", "המחלק הקטן ביותר של מספר פריק"],
  tiers: [(rng) => divCount(rng, false), (rng) => divCount(rng, rng() < 0.5), smallestFactor],
};

// ------------------------------------------------------------------ שטח משולש ומקבילית

function shapeAreaQ(rng: Rng, shape: "triangle" | "parallelogram"): QDef {
  const base = randInt(3, 14, rng), h = randInt(2, 10, rng);
  if (shape === "triangle" && (base * h) % 2) return shapeAreaQ(rng, shape);
  const area = shape === "triangle" ? (base * h) / 2 : base * h;
  return {
    prompt: `${shape === "triangle" ? "משולש" : "מקבילית"} עם בסיס ${base} ס״מ וגובה ${h} ס״מ. מה השטח (בסמ״ר)?`,
    answer: area,
    hints: shape === "triangle" ? ["משולש הוא חצי ממלבן עם אותו בסיס ואותו גובה", `${bt(`${base} × ${h}`)}, ואז חצי`] : ["מקבילית הופכת למלבן: חותכים משולש מצד אחד ומזיזים לצד השני", `${bt(`${base} × ${h}`)}`],
    steps: shape === "triangle" ? [{ label: "המלבן:", math: `${base} × ${h} = ${base * h}` }, { label: "חצי:", math: `${base * h} ÷ 2 = ${area}` }] : [{ label: "בסיס × גובה:", math: `${base} × ${h} = ${area}` }],
    analogy: shape === "triangle" ? "מפית מרובעת שמקפלים באלכסון — כל חצי הוא משולש" : "חפיסת קלפים שדוחפים הצידה — השטח לא משתנה",
    anim: { kind: "shapeArea", shape, base, h },
  };
}

function missingHeight(rng: Rng): QDef {
  const base = randInt(4, 12, rng), h = randInt(2, 9, rng);
  return {
    prompt: `שטח מקבילית ${base * h} סמ״ר, והבסיס שלה ${base} ס״מ. מה הגובה?`,
    answer: h,
    hints: ["שטח = בסיס × גובה, אז גובה = שטח ÷ בסיס", `${bt(`${base * h} ÷ ${base}`)}`],
    steps: [{ label: "מחלקים:", math: `${base * h} ÷ ${base} = ${h}` }],
    analogy: "יודעים כמה אריחים יש ומה האורך — מוצאים כמה שורות",
    anim: { kind: "rect", w: base, h, ask: "side" },
  };
}

export const triangleArea: TopicDef = {
  id: "g5-triarea", grade: "5", title: "שטח משולש ומקבילית", style: "triArea",
  tierNotes: ["שטח מקבילית", "שטח משולש", "גובה חסר לפי השטח"],
  tiers: [(rng) => shapeAreaQ(rng, "parallelogram"), (rng) => shapeAreaQ(rng, "triangle"), (rng) => oneOf(rng, missingHeight, (r) => shapeAreaQ(r, "triangle"))],
};

// ------------------------------------------------------------------ זוויות — מדידה וסכום הזוויות במשולש

function measureQ(rng: Rng): QDef {
  const a = 10 * randInt(2, 15, rng), from = rng() < 0.5 ? 0 : 10 * randInt(1, Math.min(6, 17 - a / 10), rng);
  const to = from + a;
  return {
    prompt: from === 0 ? `במד-זווית: קרן אחת עוברת ב-0, והשנייה בסימון ${to}. כמה מעלות הזווית?` : `במד-זווית: קרן אחת עוברת בסימון ${from}, והשנייה בסימון ${to}. כמה מעלות הזווית?`,
    answer: a,
    hints: ["הזווית היא המרחק בין שני הסימונים על מד-הזווית", from === 0 ? "כשקרן אחת על 0 — קוראים ישר את הסימון של השנייה" : `${bt(`${to} − ${from}`)}`],
    steps: [{ label: "בין הסימונים:", math: `${to} − ${from} = ${a}` }, { label: a < 90 ? "פחות מ-90° — זווית חדה." : a === 90 ? "בדיוק 90° — זווית ישרה." : "יותר מ-90° — זווית קהה." }],
    analogy: "כמו לקרוא כמה זמן עבר בשעון: מאיפה המחוג התחיל ולאן הגיע",
    anim: { kind: "angle", mode: "measure", a },
  };
}

function straightQ(rng: Rng): QDef {
  const right = rng() < 0.4;
  const a = right ? randInt(15, 75, rng) : randInt(25, 155, rng);
  return {
    prompt: right ? `זווית ישרה מחולקת לשתי זוויות. אחת היא ${a}°. מה השנייה?` : `שתי זוויות יחד יוצרות קו ישר. אחת היא ${a}°. מה השנייה?`,
    answer: (right ? 90 : 180) - a,
    hints: [right ? "זווית ישרה היא 90°" : "קו ישר (זווית שטוחה) הוא 180°", `${bt(`${right ? 90 : 180} − ${a}`)}`],
    steps: [{ label: "משלימים:", math: `${right ? 90 : 180} − ${a} = ${(right ? 90 : 180) - a}` }],
    analogy: right ? "כמו לחתוך פינה של דף לשני חלקים" : "כמו מספריים פתוחים על שולחן — שתי הזוויות יחד הן קו ישר",
    anim: { kind: "angle", mode: right ? "right" : "straight", a },
  };
}

function thirdQ(rng: Rng): QDef {
  const a = randInt(30, 90, rng), b = randInt(20, 150 - a, rng);
  return {
    prompt: `במשולש שתי זוויות: ${a}° ו-${b}°. מה הזווית השלישית?`,
    answer: 180 - a - b,
    hints: ["סכום הזוויות במשולש הוא תמיד 180°", `${bt(`${a} + ${b}`)}, ואת זה מורידים מ-${bt(180)}`],
    steps: [{ label: "שתיים יחד:", math: `${a} + ${b} = ${a + b}` }, { label: "השלישית:", math: `180 − ${a + b} = ${180 - a - b}` }],
    analogy: "קורעים את שלוש הפינות של משולש מנייר ומצמידים — יוצא קו ישר",
    anim: { kind: "angle", mode: "third", a, b },
  };
}

export const angles5: TopicDef = {
  id: "g5-angles", grade: "5", title: "זוויות — מדידה, וסכום הזוויות במשולש", style: "angles5",
  tierNotes: ["קריאת מד-זווית", "משלימים לזווית ישרה / שטוחה", "הזווית השלישית במשולש"],
  tiers: [measureQ, straightQ, (rng) => oneOf(rng, thirdQ, straightQ)],
};

// ------------------------------------------------------------------ בעיות מילוליות בשברים

const OF_STORIES: ((n: number, f: string, what: string) => string)[] = [
  (n, f) => `בכיתה ${n} תלמידים. ${f} מהם הגיעו באופניים. כמה תלמידים הגיעו באופניים?`,
  (n, f) => `לספר ${n} עמודים. קראו ${f} ממנו. כמה עמודים קראו?`,
  (n, f) => `בחנות ${n} כדורים. ${f} מהם כחולים. כמה כדורים כחולים?`,
  (n, f) => `טיול של ${n} ק״מ. עד הצהריים עברו ${f} מהדרך. כמה ק״מ עברו?`,
];

function ofStory(rng: Rng): QDef {
  const d = pick([3, 4, 5, 6, 8, 10], rng), k = randInt(1, d - 1, rng), per = randInt(2, Math.min(8, Math.floor(60 / d)), rng), n = d * per;
  if (gcd(k, d) > 1) return ofStory(rng);
  return {
    prompt: pick(OF_STORIES, rng)(n, bt(frac(k, d)), ""),
    answer: k * per,
    hints: [`${bt(frac(k, d))} מתוך ${bt(n)}: מחלקים ל-${bt(d)} חלקים שווים, ולוקחים ${bt(k)}`, `חלק אחד: ${bt(`${n} ÷ ${d}`)}`],
    steps: [{ label: "חלק אחד:", math: `${n} ÷ ${d} = ${per}` }, { label: `${k} חלקים:`, math: `${k} × ${per} = ${k * per}` }],
    analogy: "שבר מכמות — כמו לחלק חבורה לקבוצות שוות ולספור חלק מהקבוצות",
    anim: { kind: "fracOf", n, f: [k, d] },
  };
}

function remainStory(rng: Rng): QDef {
  const d = pick([4, 5, 6, 8], rng), k = randInt(1, d - 2, rng), per = randInt(3, 7, rng), n = d * per;
  if (gcd(k, d) > 1) return remainStory(rng);
  return {
    prompt: `בקופסה ${n} עוגיות. אכלו ${bt(frac(k, d))} מהן. כמה עוגיות נשארו?`,
    answer: (d - k) * per,
    hints: [`אם אכלו ${bt(frac(k, d))}, נשארו ${bt(frac(d - k, d))}`, `חלק אחד: ${bt(`${n} ÷ ${d}`)}`],
    steps: [{ label: "נשאר:", math: `1 − ${k}/${d} = ${d - k}/${d}` }, { label: "מהכמות:", math: `${n} ÷ ${d} × ${d - k} = ${(d - k) * per}` }],
    analogy: "אם יודעים כמה מהעוגה אכלו — יודעים גם כמה ממנה נשאר על הצלחת",
    anim: { kind: "fracOf", n, f: [d - k, d] },
  };
}

function sumStory(rng: Rng): QDef {
  const [d1, d2] = pick([[2, 4], [3, 6], [4, 8], [2, 6], [2, 8], [3, 9]], rng);
  const a = 1, b = randInt(1, d2 / d1, rng);
  const den = d2;
  const A = (a * den) / d1;
  if (A + b >= den) return sumStory(rng);
  return {
    prompt: `ביום ראשון צבעו ${bt(frac(a, d1))} מהגדר, וביום שני עוד ${bt(frac(b, d2))}. איזה חלק מהגדר נצבע?`,
    answer: (A + b) / den,
    frac: [A + b, den],
    hints: ["מחברים את שני החלקים — קודם מכנה משותף", `${bt(`${a}/${d1} = ?/${den}`)}`],
    steps: [{ label: "מכנה משותף:", math: `${a}/${d1} = ${A}/${den}` }, { label: "מחברים:", math: `${A}/${den} + ${b}/${den} = ${A + b}/${den}` }],
    analogy: "שני ימי עבודה על אותה גדר — מחברים את החלקים",
    anim: { kind: "fracAdd", a: [a, d1], b: [b, d2], op: "+", den },
  };
}

export const fracWord: TopicDef = {
  id: "g5-fracword", grade: "5", title: "בעיות מילוליות בשברים", style: "fracWord", pad: "fraction",
  tierNotes: ["שבר מכמות — סיפור", "כמה נשאר אחרי שלקחו חלק", "מחברים שני חלקים של שלם"],
  tiers: [ofStory, (rng) => oneOf(rng, remainStory, ofStory), (rng) => oneOf(rng, sumStory, remainStory)],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE5: TopicDef[] = [fracUnlike, fracMul5, decimalsRead, decimalsAdd, shiftByTens, primes5, triangleArea, angles5, fracWord, ...GRADE5_EXTRA];

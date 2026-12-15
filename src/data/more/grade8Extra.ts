import { type QDef, type Rng, type TopicDef, bt, oneOf, pick, randInt } from "./kit";

/** Grade 8 (ח׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). */

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const dec = (x: number) => String(r6(x));
const sg = (n: number) => (n < 0 ? `−${-n}` : String(n));

// ------------------------------------------------------------------ אחוזים במשוואות

function percentEqQ(rng: Rng): QDef {
  const p = pick([10, 20, 25, 50, 15, 30, 40], rng), x = pick([40, 60, 80, 100, 120, 200, 300], rng);
  const up = rng() < 0.5;
  const after = up ? x * (1 + p / 100) : x * (1 - p / 100);
  if (!Number.isInteger(after)) return percentEqQ(rng);
  const k = dec(up ? 1 + p / 100 : 1 - p / 100);
  return {
    prompt: `אחרי ${up ? "התייקרות" : "הנחה"} של ${p}%, המחיר הוא ${after} ש"ח. מה היה המחיר המקורי?`,
    answer: x,
    hints: [`המחיר החדש הוא ${bt(`${up ? 100 + p : 100 - p}%`)} מהמקורי`, `משוואה: ${bt(`${k}x = ${after}`)}`],
    steps: [{ label: "המשוואה:", math: `${k}x = ${after}` }, { label: "מחלקים:", math: `x = ${after} ÷ ${k} = ${x}` }],
    analogy: "כמו לגלות את המחיר שהיה על התווית לפני המבצע",
    anim: { kind: "steps", lines: [`${k}x = ${after}`, `x = ${after} ÷ ${k}`, `x = ${x}`], x },
  };
}

function percentChangeQ(rng: Rng): QDef {
  const a = pick([20, 40, 50, 80, 100, 200, 250], rng), p = pick([10, 20, 25, 50, 60, 75], rng), up = rng() < 0.5;
  const b = up ? a * (1 + p / 100) : a * (1 - p / 100);
  if (!Number.isInteger(b)) return percentChangeQ(rng);
  return {
    prompt: `מחיר ${up ? "עלה" : "ירד"} מ-${a} ל-${b} ש"ח. בכמה אחוזים ${up ? "עלה" : "ירד"}?`,
    answer: p,
    hints: [`השינוי: ${bt(Math.abs(b - a))} ש"ח`, `כמה אחוזים זה מתוך ${bt(a)} — המחיר המקורי`],
    steps: [{ label: "השינוי:", math: `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(b - a)}` }, { label: "באחוזים מהמקורי:", math: `${Math.abs(b - a)} ÷ ${a} × 100 = ${p}` }],
    analogy: "כמו לבדוק בכמה גדלת השנה — יחסית לגובה של שנה שעברה",
    anim: { kind: "steps", lines: [`${Math.abs(b - a)} ÷ ${a} × 100`, String(p)] },
  };
}

export const percentEq8: TopicDef = {
  id: "g8-pcteq", grade: "8", title: "אחוזים: שינוי ומחיר מקורי", style: "pcteq8",
  tierNotes: ["בכמה אחוזים השתנה", "המחיר המקורי", "מעורב"],
  tiers: [percentChangeQ, percentEqQ, (rng) => oneOf(rng, percentChangeQ, percentEqQ)],
};

// ------------------------------------------------------------------ גליל וחרוט

function cylinderQ(rng: Rng): QDef {
  const r = pick([1, 2, 3, 5, 10], rng), h = randInt(2, 10, rng);
  const cone = rng() < 0.4;
  const base = r6(3.14 * r * r), v = r6(cone ? (base * h) / 3 : base * h);
  if (cone && h % 3) return cylinderQ(rng);
  return {
    prompt: `מה נפח ${cone ? "חרוט" : "גליל"} שהרדיוס שלו ${r} ס"מ והגובה ${h} ס"מ? (${bt("π = 3.14")})`,
    answer: v,
    hints: [`שטח הבסיס: ${bt("π × r²")}`, cone ? "חרוט — שליש מגליל עם אותו בסיס וגובה" : "כופלים את שטח הבסיס בגובה"],
    steps: [{ label: "שטח הבסיס:", math: `3.14 × ${r}² = ${dec(base)}` }, { label: cone ? "שליש מבסיס × גובה:" : "בסיס × גובה:", math: `${dec(base)} × ${h}${cone ? " ÷ 3" : ""} = ${dec(v)}` }],
    analogy: cone ? "גביע גלידה מכיל שליש מכוס באותו רוחב וגובה" : "כמו פחית שתייה — ערימה של עיגולים זה על זה",
    anim: { kind: "steps", lines: [`3.14 × ${r} × ${r} × ${h}${cone ? " ÷ 3" : ""}`, `${dec(base)} × ${h}${cone ? " ÷ 3" : ""}`, dec(v)] },
  };
}

function cylinderAreaQ(rng: Rng): QDef {
  const r = pick([1, 2, 5, 10], rng), h = randInt(2, 10, rng);
  const side = r6(2 * 3.14 * r * h);
  return {
    prompt: `מה שטח המעטפת של גליל שהרדיוס שלו ${r} ס"מ והגובה ${h} ס"מ? (${bt("π = 3.14")})`,
    answer: side,
    hints: ["פורשים את המעטפת — יוצא מלבן", "אורך המלבן הוא היקף הבסיס, והרוחב הוא הגובה"],
    steps: [{ label: "היקף הבסיס:", math: `2 × 3.14 × ${r} = ${dec(2 * 3.14 * r)}` }, { label: "כפול הגובה:", math: `${dec(2 * 3.14 * r)} × ${h} = ${dec(side)}` }],
    analogy: "כמו התווית של פחית — מורידים אותה ויוצא מלבן",
    anim: { kind: "steps", lines: [`2 × 3.14 × ${r} × ${h}`, `${dec(2 * 3.14 * r)} × ${h}`, dec(side)] },
  };
}

export const cylinder8: TopicDef = {
  id: "g8-cylinder", grade: "8", title: "גליל וחרוט", style: "cylinder8",
  tierNotes: ["נפח גליל", "נפח חרוט", "שטח מעטפת"],
  tiers: [cylinderQ, cylinderQ, (rng) => oneOf(rng, cylinderQ, cylinderAreaQ)],
};

// ------------------------------------------------------------------ פונקציות: ערך ונקודה

function funcValueQ(rng: Rng): QDef {
  const a = randInt(-4, 4, rng) || 2, b = randInt(-9, 9, rng), x = randInt(-5, 5, rng);
  const y = a * x + b;
  const f = `f(x) = ${a === 1 ? "" : a === -1 ? "−" : sg(a)}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`;
  return {
    prompt: `${bt(f)}. מה ${bt(`f(${x})`)}?`,
    answer: y,
    hints: [`מציבים ${bt(x)} במקום x`, "זהירות עם הסימנים"],
    steps: [{ label: "מציבים:", math: `${sg(a)} × ${x < 0 ? `(${sg(x)})` : x} ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${sg(y)}` }],
    analogy: "פונקציה היא מכונה: מכניסים x, יוצא y",
    anim: { kind: "steps", lines: [`${sg(a)} × ${x < 0 ? `(${sg(x)})` : x} ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`, `${sg(a * x)} ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`, sg(y)] },
  };
}

function onGraphQ(rng: Rng): QDef {
  const a = randInt(1, 4, rng), b = randInt(-6, 6, rng), x = randInt(-3, 4, rng);
  const real = a * x + b, ok = rng() < 0.5, y = ok ? real : real + pick([-2, -1, 1, 2], rng);
  return {
    prompt: `האם הנקודה ${bt(`(${x}, ${y})`)} נמצאת על הגרף של ${bt(`y = ${a === 1 ? "" : a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`)}?`,
    options: ["כן", "לא"],
    answer: ok ? 0 : 1,
    animValue: real,
    hints: [`מציבים ${bt(`x = ${x}`)} ובודקים מה יוצא`, `אם יוצא ${bt(y)} — הנקודה על הגרף`],
    steps: [{ label: "מציבים:", math: `${a} × ${x < 0 ? `(${sg(x)})` : x} ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${sg(real)}` }, { label: ok ? "יצא אותו y — כן." : "יצא y אחר — לא.", math: ok ? undefined : `${sg(real)} ≠ ${sg(y)}` }],
    analogy: "כמו לבדוק אם כתובת נמצאת על רחוב מסוים",
    anim: { kind: "steps", lines: [`${a} × ${x < 0 ? `(${sg(x)})` : x} ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`, sg(real)] },
  };
}

export const funcs8: TopicDef = {
  id: "g8-funcs", grade: "8", title: "פונקציות: הצבה ונקודות על הגרף", style: "funcs8", pad: "minus",
  tierNotes: ["מה f של מספר", "נקודה על הגרף? כן או לא", "מעורב"],
  tiers: [funcValueQ, onGraphQ, (rng) => oneOf(rng, funcValueQ, onGraphQ)],
};

// ------------------------------------------------------------------ שיפוע וקצב שינוי

function slopeQ(rng: Rng): QDef {
  const m = randInt(-5, 5, rng) || 3, b = randInt(-5, 5, rng);
  const x1 = randInt(-4, 1, rng), x2 = x1 + randInt(1, 4, rng);
  const y1 = m * x1 + b, y2 = m * x2 + b;
  if (Math.abs(y1) > 10 || Math.abs(y2) > 10) return slopeQ(rng);
  return {
    prompt: `מה השיפוע של הישר שעובר דרך ${bt(`(${x1}, ${y1})`)} ו-${bt(`(${x2}, ${y2})`)}?`,
    answer: m,
    hints: ["שיפוע: כמה y משתנה כש-x גדל ב-1", `${bt("(y₂ − y₁) ÷ (x₂ − x₁)")}`],
    steps: [{ label: "השינוי ב-y:", math: `${y2} − ${y1 < 0 ? `(${sg(y1)})` : y1} = ${y2 - y1}` }, { label: "השינוי ב-x:", math: `${x2} − ${x1 < 0 ? `(${sg(x1)})` : x1} = ${x2 - x1}` }, { label: "השיפוע:", math: `${sg(y2 - y1)} ÷ ${x2 - x1} = ${sg(m)}` }],
    analogy: "כמו תלילות של מגלשה — כמה יורדים בכל צעד קדימה",
    anim: { kind: "steps", lines: [`(${y2} − ${y1 < 0 ? `(${sg(y1)})` : y1}) ÷ (${x2} − ${x1 < 0 ? `(${sg(x1)})` : x1})`, `${sg(y2 - y1)} ÷ ${x2 - x1}`, sg(m)] },
  };
}

function rateQ(rng: Rng): QDef {
  const rate = randInt(2, 15, rng), start = randInt(0, 50, rng), t1 = randInt(1, 4, rng), t2 = t1 + randInt(2, 5, rng);
  const ctx = pick([["מיכל מים", "ליטר", "דקות"], ["חיסכון", "שקלים", "שבועות"], ["צמח", "ס\"מ", "ימים"]], rng);
  return {
    prompt: `ב${ctx[0]}: אחרי ${t1} ${ctx[2]} — ${start + rate * t1} ${ctx[1]}, ואחרי ${t2} ${ctx[2]} — ${start + rate * t2} ${ctx[1]}. כמה ${ctx[1]} נוספים בכל יחידת זמן?`,
    answer: rate,
    hints: ["קצב שינוי — כמה נוסף, חלקי כמה זמן עבר", `נוספו ${bt(rate * (t2 - t1))} ב-${bt(t2 - t1)} יחידות זמן`],
    steps: [{ label: "כמה נוסף:", math: `${start + rate * t2} − ${start + rate * t1} = ${rate * (t2 - t1)}` }, { label: "לכל יחידה:", math: `${rate * (t2 - t1)} ÷ ${t2 - t1} = ${rate}` }],
    analogy: "כמו מהירות: כמה מטרים בכל שנייה",
    anim: { kind: "steps", lines: [`(${start + rate * t2} − ${start + rate * t1}) ÷ ${t2 - t1}`, `${rate * (t2 - t1)} ÷ ${t2 - t1}`, String(rate)] },
  };
}

export const slope8: TopicDef = {
  id: "g8-slope", grade: "8", title: "שיפוע וקצב שינוי", style: "slope8", pad: "minus",
  tierNotes: ["קצב שינוי בסיפור", "שיפוע משתי נקודות", "מעורב"],
  tiers: [rateQ, slopeQ, (rng) => oneOf(rng, rateQ, slopeQ)],
};

// ------------------------------------------------------------------ מדדי מרכז

function centerQ(rng: Rng): QDef {
  const k = pick([5, 7], rng);
  const vals = Array.from({ length: k }, () => randInt(1, 20, rng));
  const ask = pick(["median", "range", "mean"] as const, rng);
  const sorted = [...vals].sort((a, b) => a - b), sum = vals.reduce((a, b) => a + b, 0);
  if (ask === "mean" && sum % k) return centerQ(rng);
  const ans = ask === "median" ? sorted[(k - 1) / 2] : ask === "range" ? sorted[k - 1] - sorted[0] : sum / k;
  const word = { median: "החציון", range: "הטווח", mean: "הממוצע" }[ask];
  return {
    prompt: `הנתונים: ${vals.join(", ")}. מה ${word}?`,
    answer: ans,
    hints: [ask === "median" ? "מסדרים מהקטן לגדול" : ask === "range" ? "הגדול ביותר פחות הקטן ביותר" : "מחברים הכל ומחלקים במספר הנתונים", ask === "median" ? "החציון — הנתון שבאמצע" : ask === "range" ? "מוצאים את הקצוות" : `יש ${bt(k)} נתונים`],
    steps: ask === "median" ? [{ label: "מסודר:", math: sorted.join(", ") }, { label: "באמצע:", math: String(ans) }] : ask === "range" ? [{ label: "הגדול פחות הקטן:", math: `${sorted[k - 1]} − ${sorted[0]} = ${ans}` }] : [{ label: "הסכום:", math: `${vals.join(" + ")} = ${sum}` }, { label: "מחלקים:", math: `${sum} ÷ ${k} = ${ans}` }],
    analogy: ask === "median" ? "כמו הילד שעומד באמצע כשמסדרים לפי גובה" : ask === "range" ? "כמו הפער בין הנמוך לגבוה בכיתה" : "כמו לחלק את כל הסוכריות שווה בשווה",
    anim: { kind: "chart", labels: vals.map((_, i) => String(i + 1)), values: vals, ask },
  };
}

function whichMeasureQ(rng: Rng): QDef {
  const base = randInt(5, 9, rng);
  const vals = [base, base + 1, base, base + 2, base + 1, 60 + randInt(0, 30, rng)];
  const sorted = [...vals].sort((a, b) => a - b), mean = vals.reduce((a, b) => a + b, 0) / 6, median = (sorted[2] + sorted[3]) / 2;
  return {
    prompt: `זמני הגעה לבית הספר (דקות): ${vals.join(", ")}. איזה מדד מתאר טוב יותר זמן הגעה טיפוסי?`,
    options: ["הממוצע", "החציון"],
    answer: 1,
    animValue: Math.max(...vals),
    hints: ["יש נתון אחד חריג — הרבה יותר גדול מהשאר", "איזה מדד מושפע פחות מנתון חריג?"],
    steps: [{ label: "הממוצע:", math: dec(Math.round(mean * 10) / 10) }, { label: "החציון:", math: dec(median) }, { label: "הנתון החריג מושך את הממוצע למעלה — החציון מתאר טוב יותר." }],
    analogy: "אם מיליונר נכנס לחדר — הממוצע של הכסף קופץ, אבל אף אחד אחר לא התעשר",
    anim: { kind: "chart", labels: vals.map((_, i) => String(i + 1)), values: vals, ask: "max" },
  };
}

export const center8: TopicDef = {
  id: "g8-center", grade: "8", title: "ממוצע, חציון וטווח", style: "center8",
  tierNotes: ["חציון, טווח וממוצע", "חציון, טווח וממוצע", "איזה מדד מתאים — בוחרים"],
  tiers: [centerQ, centerQ, (rng) => oneOf(rng, centerQ, whichMeasureQ)],
};

// ------------------------------------------------------------------ השלמת טבלה של פונקציה קווית

function tableQ(rng: Rng): QDef {
  const m = randInt(2, 6, rng), b = randInt(-5, 10, rng);
  const xs = [0, 1, 2, 3, 4];
  const gap = randInt(1, 4, rng), far = randInt(8, 15, rng);
  const ask = rng() < 0.5 ? xs[gap] : far;
  const shown = xs.map((x) => (x === ask ? `${x} → ?` : `${x} → ${m * x + b}`)).join(", ");
  return {
    prompt: ask === far ? `בטבלה: ${bt(xs.map((x) => `${x} → ${m * x + b}`).join(", "))}. מה יהיה הערך כש-${bt(`x = ${far}`)}?` : `השלימו את הטבלה: ${bt(shown)}`,
    answer: m * ask + b,
    hints: [`כל צעד ב-x מוסיף ${bt(m)}`, `הכלל: ${bt(`y = ${m}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`)}`],
    steps: [{ label: "הכלל:", math: `y = ${m}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}` }, { label: "מציבים:", math: `${m} × ${ask} ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${m * ask + b}` }],
    analogy: "כמו מונית: מחיר התחלתי ועוד אותו סכום לכל קילומטר",
    anim: { kind: "steps", lines: [`${m} × ${ask} ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`, `${m * ask} ${b >= 0 ? "+" : "−"} ${Math.abs(b)}`, String(m * ask + b)] },
  };
}

export const table8: TopicDef = {
  id: "g8-table", grade: "8", title: "טבלה של פונקציה — השלמה וחיזוי", style: "table8", pad: "minus",
  tierNotes: ["ערך חסר באמצע", "חיזוי רחוק", "מעורב"],
  tiers: [tableQ, tableQ, tableQ],
};

// ------------------------------------------------------------------ זווית חיצונית

function exteriorQ(rng: Rng): QDef {
  const a = randInt(25, 80, rng), b = randInt(25, 80, rng);
  if (a + b >= 170) return exteriorQ(rng);
  const back = rng() < 0.4;
  return back
    ? {
        prompt: `זווית חיצונית במשולש היא ${a + b}°. אחת הזוויות הפנימיות שאינן צמודות לה ${a}°. מה הזווית הפנימית השנייה שאינה צמודה לה?`,
        answer: b,
        hints: ["זווית חיצונית שווה לסכום שתי הפנימיות שלא צמודות לה", `${bt(`${a + b}° − ${a}°`)}`],
        steps: [{ label: "החיצונית פחות הידועה:", math: `${a + b} − ${a} = ${b}` }],
        analogy: "כמו לגלות כמה פרוסות חסרות כשיודעים כמה היו",
        anim: { kind: "steps", lines: [`${a + b} − ${a}`, String(b)] },
      }
    : {
        prompt: `במשולש שתי זוויות: ${a}° ו-${b}°. מה הזווית החיצונית ליד הזווית השלישית?`,
        answer: a + b,
        hints: ["זווית חיצונית שווה לסכום שתי הפנימיות שלא צמודות לה", "או: 180° פחות הזווית השלישית"],
        steps: [{ label: "סכום שתי הזוויות:", math: `${a} + ${b} = ${a + b}` }],
        analogy: "הזווית החיצונית \"אוספת\" את שתי הזוויות הרחוקות ממנה",
        anim: { kind: "angle", mode: "straight", a: 180 - a - b },
      };
}

function exteriorSumQ(rng: Rng): QDef {
  const n = pick([3, 4, 5, 6, 8, 9, 10, 12], rng);
  return {
    prompt: `מה גודל כל זווית חיצונית במצולע משוכלל עם ${n} צלעות?`,
    answer: 360 / n,
    hints: [`סכום הזוויות החיצוניות בכל מצולע ${bt("360°")}`, `במשוכלל — מחלקים ל-${bt(n)}`],
    steps: [{ label: "מחלקים:", math: `360 ÷ ${n} = ${360 / n}` }],
    analogy: "כמו להקיף את המגרש: בסוף הסתובבת סיבוב שלם, 360°",
    anim: { kind: "steps", lines: [`360 ÷ ${n}`, String(360 / n)] },
  };
}

export const exterior8: TopicDef = {
  id: "g8-exterior", grade: "8", title: "זווית חיצונית", style: "exterior8",
  tierNotes: ["זווית חיצונית במשולש", "פנימית חסרה", "זווית חיצונית במצולע משוכלל"],
  tiers: [exteriorQ, exteriorQ, (rng) => oneOf(rng, exteriorQ, exteriorSumQ)],
};

// ------------------------------------------------------------------ פיתגורס במרחב

const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];

function boxDiagQ(rng: Rng): QDef {
  // a box whose floor diagonal and height form a second right triangle
  const pairs: [number, number, number, number][] = [[3, 4, 12, 13], [6, 8, 24, 26], [2, 3, 6, 7], [1, 2, 2, 3], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]];
  const [a, b, c, d] = pick(pairs, rng);
  return {
    prompt: `תיבה ${a} על ${b} על ${c} ס"מ. מה אורך האלכסון של התיבה (מפינה לפינה הרחוקה)?`,
    answer: d,
    hints: [`קודם אלכסון הרצפה: ${bt(`${a}² + ${b}²`)}`, `ואז עם הגובה: ${bt(`(אלכסון רצפה)² + ${c}²`)}`],
    steps: [{ label: "אלכסון הרצפה בריבוע:", math: `${a}² + ${b}² = ${a * a + b * b}` }, { label: "עם הגובה:", math: `${a * a + b * b} + ${c}² = ${d * d}` }, { label: "שורש:", math: `√${d * d} = ${d}` }],
    analogy: "כמו מקל הכי ארוך שנכנס לקופסה — באלכסון, מפינה תחתונה לעליונה",
    anim: { kind: "steps", lines: [`${d * d} ÷ ${d}`, String(d)], title: `${a}² + ${b}² + ${c}² = ${d * d}` },
  };
}

function ladderQ(rng: Rng): QDef {
  const [a, b, c] = pick(TRIPLES, rng);
  return {
    prompt: `סולם באורך ${c} מ' נשען על קיר. תחתית הסולם במרחק ${a} מ' מהקיר. לאיזה גובה הסולם מגיע?`,
    answer: b,
    hints: ["הקיר, הרצפה והסולם יוצרים משולש ישר זווית", `${bt(`${c}² − ${a}²`)}`],
    steps: [{ label: "פיתגורס:", math: `${c}² − ${a}² = ${c * c - a * a}` }, { label: "שורש:", math: `√${b * b} = ${b}` }],
    analogy: "הסולם הוא היתר — הצלע הארוכה, מול הזווית הישרה",
    anim: { kind: "steps", lines: [`${b * b} ÷ ${b}`, String(b)], title: `${c}² − ${a}² = ${b * b}` },
  };
}

export const pyth3d8: TopicDef = {
  id: "g8-pyth3d", grade: "8", title: "פיתגורס בעולם ובמרחב", style: "pyth3d8",
  tierNotes: ["סולם על קיר", "אלכסון של תיבה", "מעורב"],
  tiers: [ladderQ, boxDiagQ, (rng) => oneOf(rng, ladderQ, boxDiagQ)],
};

// ------------------------------------------------------------------ חפיפת משולשים

const CONG: { given: string; rule: string | null }[] = [
  { given: "שלוש צלעות שוות", rule: "צ.צ.צ" },
  { given: "שתי צלעות והזווית שביניהן שוות", rule: "צ.ז.צ" },
  { given: "צלע ושתי הזוויות שלידה שוות", rule: "ז.צ.ז" },
  { given: "שלוש זוויות שוות", rule: null },
  { given: "שתי צלעות וזווית שלא ביניהן שוות", rule: null },
];

function congruentQ(rng: Rng): QDef {
  const c = pick(CONG, rng);
  const opts = ["צ.צ.צ", "צ.ז.צ", "ז.צ.ז", "לא בהכרח חופפים"];
  const answer = c.rule ? opts.indexOf(c.rule) : 3;
  return {
    prompt: `בשני משולשים יש ${c.given}. לפי איזה משפט הם חופפים?`,
    options: opts,
    answer,
    animValue: 3,
    hints: ["צ = צלע, ז = זווית — לפי הסדר במשולש", c.rule ? "בודקים מה בדיוק שווה, ובאיזה סדר" : "האם משולש קטן ומשולש גדול יכולים לקיים את זה?"],
    steps: [{ label: c.rule ? `משפט החפיפה: ${c.rule}.` : "זה לא מספיק: אפשר לבנות שני משולשים שונים." }],
    analogy: c.rule ? "כמו מתכון: אם יש בדיוק את המצרכים האלה — יוצאת אותה עוגה" : "שלוש זוויות שוות — כמו תמונה ועותק מוגדל שלה: אותה צורה, גודל אחר",
    anim: { kind: "steps", lines: ["3"], title: c.given },
  };
}

function isoProps8Q(rng: Rng): QDef {
  const base = randInt(4, 20, rng) * 2, h = randInt(3, 15, rng);
  return {
    prompt: `במשולש שווה שוקיים, הבסיס ${base} ס"מ. מורידים גובה לבסיס. מה אורך כל אחד מהקטעים שהגובה מחלק בהם את הבסיס?`,
    answer: base / 2,
    hints: ["במשולש שווה שוקיים, הגובה לבסיס הוא גם תיכון", "תיכון מחלק את הצלע לשני חצאים"],
    steps: [{ label: "חצי בסיס:", math: `${base} ÷ 2 = ${base / 2}` }],
    analogy: "כמו לתלות תמונה בדיוק באמצע — המסמר מחלק את הקיר לשניים",
    anim: { kind: "steps", lines: [`${base} ÷ 2`, String(base / 2)], title: `h = ${h}` },
  };
}

export const congruence8: TopicDef = {
  id: "g8-congruence", grade: "8", title: "משפטי חפיפה ומשולש שווה שוקיים", style: "congruence8",
  tierNotes: ["גובה במשולש שווה שוקיים", "איזה משפט חפיפה — בוחרים", "מעורב"],
  tiers: [isoProps8Q, congruentQ, (rng) => oneOf(rng, isoProps8Q, congruentQ)],
};

export const GRADE8_EXTRA: TopicDef[] = [percentEq8, cylinder8, funcs8, slope8, center8, table8, exterior8, pyth3d8, congruence8];

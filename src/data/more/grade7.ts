import { solveEquation } from "../equationSteps";
import { type QDef, type Rng, type TopicDef, bt, compareOnLine, ltr, num, oneOf, pick, r2, randInt, sn } from "./kit";
import { GRADE7_EXTRA } from "./grade7Extra";

/** Grade 7 (ז׳) — a new grade, nine topics. Signed numbers, first algebra, geometry. */

const nz = (lo: number, hi: number, rng: Rng) => { let v = 0; while (v === 0) v = randInt(lo, hi, rng); return v; };

// ------------------------------------------------------------------ מספרים שליליים

function negNext(rng: Rng): QDef {
  const n = randInt(-9, 2, rng), back = rng() < 0.5, answer = back ? n - 1 : n + 1;
  return {
    prompt: `איזה מספר בא ${back ? "לפני" : "אחרי"} ${num(n)} על ישר המספרים?`,
    answer,
    hints: [back ? "לפני — צעד אחד שמאלה, לכיוון הקטנים" : "אחרי — צעד אחד ימינה, לכיוון הגדולים", "מתחת לאפס: ככל שהמספר אחרי המינוס גדול יותר — המספר קטן יותר"],
    steps: [{ label: back ? "פחות אחד:" : "ועוד אחד:", math: `${sn(n)} ${back ? "−" : "+"} 1 = ${num(answer)}` }],
    analogy: "כמו קומות חניון מתחת לקרקע: מינוס 3 נמוכה ממינוס 2",
    anim: { kind: "nline", lo: -10, hi: 5, tick: 1, start: n, hops: [{ to: answer, label: back ? "−1" : "+1" }], ask: "land" },
  };
}

function negCompare(rng: Rng): QDef {
  const a = randInt(-12, 6, rng);
  let b = randInt(-12, 6, rng);
  if (a === b || (a >= 0 && b >= 0)) b = -Math.abs(a) - randInt(1, 4, rng);
  const bigger = rng() < 0.5;
  const answer = bigger ? Math.max(a, b) : Math.min(a, b);
  const lo = Math.min(a, b, 0) - 1, hi = Math.max(a, b, 0) + 1;
  return {
    prompt: `מה ${bigger ? "גדול" : "קטן"} יותר: ${num(a)} או ${num(b)}?`,
    answer,
    choices: [a, b],
    hints: ["על ישר המספרים: ימינה — גדול יותר, שמאלה — קטן יותר", "כל מספר שלילי קטן מאפס, וקטן מכל מספר חיובי"],
    steps: [{ label: bigger ? "ימינה יותר על הישר:" : "שמאלה יותר על הישר:", math: num(answer) }],
    analogy: "טמפרטורה: מינוס 8 מעלות קר יותר ממינוס 2",
    anim: compareOnLine(a, b, bigger, lo, hi, 1),
  };
}

function negDistance(rng: Rng): QDef {
  const a = randInt(-9, -1, rng), b = randInt(1, 9, rng);
  return {
    prompt: `כמה צעדים יש על ישר המספרים מ-${num(a)} עד ${b}?`,
    answer: b - a,
    hints: ["סופרים בשני חלקים: עד האפס, ומהאפס הלאה", `מ-${bt(a)} עד ${bt(0)}: ${bt(-a)} צעדים`],
    steps: [{ label: "עד האפס:", math: String(-a) }, { label: "ועוד:", math: `${-a} + ${b} = ${b - a}` }],
    analogy: "מהקומה מינוס 3 בחניון לקומה 4 — כמה קומות עולה המעלית?",
    anim: { kind: "nline", lo: -10, hi: 10, tick: 1, start: a, hops: [{ to: 0, label: `+${-a}` }, { to: b, label: `+${b}` }], ask: "sum" },
  };
}

export const negatives: TopicDef = {
  id: "g7-neg", grade: "7", title: "מספרים שליליים", style: "negatives", pad: "minus",
  tierNotes: ["מה בא לפני / אחרי, מתחת לאפס", "מה גדול יותר — שני כפתורים", "מרחק משלילי לחיובי"],
  tiers: [negNext, negCompare, (rng) => oneOf(rng, negDistance, negCompare)],
};

// ------------------------------------------------------------------ ארבע הפעולות במספרים מכוונים

function signedAdd(rng: Rng): QDef {
  const a = nz(-9, 9, rng), b = nz(-9, 9, rng);
  const sub = rng() < 0.4;
  const res = sub ? a - b : a + b;
  if (Math.abs(res) > 15 || (a > 0 && b > 0 && !sub)) return signedAdd(rng);
  const move = sub ? -b : b;
  const lo = Math.min(-10, a, res) - 1, hi = Math.max(5, a, res) + 1;
  if (hi - lo > 30) return signedAdd(rng);
  return {
    prompt: `${num(a)} ${sub ? "−" : "+"} ${sn(b)}`,
    answer: res,
    hints: [sub ? "חיסור של מספר = חיבור של הנגדי שלו" : "חיבור של מספר שלילי — הולכים שמאלה על הישר", `מתחילים ב-${bt(a)} וזזים ${bt(Math.abs(move))} ${move > 0 ? "ימינה" : "שמאלה"}`],
    steps: [...(sub ? [{ label: "חיסור = חיבור הנגדי:", math: `${num(a)} + ${sn(-b)}` }] : []), { label: "התוצאה:", math: num(res) }],
    analogy: "מעלית: קומה מינוס 2, עולים 5 קומות — מגיעים לקומה 3",
    anim: { kind: "nline", lo, hi, tick: 1, start: a, hops: [{ to: res, label: `${move > 0 ? "+" : "−"}${Math.abs(move)}` }], ask: "land" },
  };
}

function signedMul(rng: Rng): QDef {
  const a = nz(-9, 9, rng), b = nz(-9, 9, rng);
  if (a > 0 && b > 0) return signedMul(rng);
  const div = rng() < 0.4;
  const prod = a * b;
  const [x, y, res] = div ? [prod, b, a] : [a, b, prod];
  const neg = res < 0;
  const expr = `${sn(x)} ${div ? "÷" : "×"} ${sn(y)}`;
  return {
    prompt: expr.replace(/^\((−\d+)\)/, "$1"),
    answer: res,
    hints: ["כפל וחילוק: סימנים שווים — חיובי, סימנים שונים — שלילי", `קודם בלי סימנים: ${bt(`${Math.abs(x)} ${div ? "÷" : "×"} ${Math.abs(y)}`)}`],
    steps: [{ label: "בלי סימנים:", math: `${Math.abs(x)} ${div ? "÷" : "×"} ${Math.abs(y)} = ${Math.abs(res)}` }, { label: neg ? "סימנים שונים — שלילי:" : "סימנים שווים — חיובי:", math: num(res) }],
    analogy: "\"האויב של האויב שלי הוא חבר\" — מינוס כפול מינוס זה פלוס",
    anim: { kind: "steps", lines: [expr, `${neg ? "-" : ""}${Math.abs(x)} ${div ? "÷" : "×"} ${Math.abs(y)}`.replace(/^-/, "−(") + (neg ? ")" : ""), num(res)].map((l) => l.replace(/^−\((\d+) ([×÷]) (\d+)\)$/, "−($1 $2 $3)")), notes: [`${ltr(expr)}: קובעים סימן, ומחשבים בלי סימנים.`, neg ? "סימנים שונים — התוצאה שלילית." : "סימנים שווים — התוצאה חיובית.", `${ltr(`${expr} = ${num(res)}`)}`] },
  };
}

function signedMix(rng: Rng): QDef {
  const a = nz(-6, 6, rng), b = nz(-6, 6, rng), c = nz(-9, 9, rng);
  const prod = a * b, res = prod + c;
  const expr = `${sn(a)} × ${sn(b)} + ${sn(c)}`;
  return {
    prompt: expr,
    answer: res,
    hints: ["קודם הכפל (עם הסימן), ואחר כך החיבור", `${bt(`${sn(a)} × ${sn(b)}`)}`],
    steps: [{ label: "הכפל:", math: `${sn(a)} × ${sn(b)} = ${num(prod)}` }, { label: "החיבור:", math: `${sn(prod)} + ${sn(c)} = ${num(res)}` }],
    analogy: "כמו חשבון בנק: חובות (מינוס) והפקדות (פלוס) — סוכמים בסוף",
    anim: { kind: "steps", lines: [expr, `${sn(prod)} + ${sn(c)}`, num(res)], notes: [`${ltr(expr)}: קודם כפל.`, `${ltr(`${sn(a)} × ${sn(b)} = ${num(prod)}`)}`, `${ltr(`${sn(prod)} + ${sn(c)} = ${num(res)}`)}`] },
  };
}

export const signedOps: TopicDef = {
  id: "g7-signed", grade: "7", title: "ארבע הפעולות במספרים מכוונים", style: "signedOps", pad: "minus",
  tierNotes: ["חיבור וחיסור על ישר המספרים", "כפל וחילוק — כלל הסימנים", "כפל וחיבור יחד"],
  tiers: [signedAdd, (rng) => oneOf(rng, signedMul, signedAdd), (rng) => oneOf(rng, signedMix, signedMul)],
};

// ------------------------------------------------------------------ ביטויים אלגבריים ראשונים

function substQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(1, 12, rng), x = randInt(2, 9, rng);
  const expr = `${a}x + ${b}`;
  return {
    prompt: `מה הערך של ${bt(expr)} כש-${bt(`x = ${x}`)}?`,
    answer: a * x + b,
    hints: ["מציבים — כותבים את המספר במקום x", `${bt(`${a} × ${x} + ${b}`)}`],
    steps: [{ label: "מציבים:", math: `${a} × ${x} + ${b}` }, { label: "=", math: `${a * x} + ${b} = ${a * x + b}` }],
    analogy: "כמו מכונה: מכניסים מספר במקום x, והיא מוציאה תוצאה",
    anim: { kind: "steps", lines: [expr, `${a} × ${x} + ${b}`, `${a * x} + ${b}`, `${a * x + b}`], x, notes: [`${ltr(expr)}, ו-${ltr(`x = ${x}`)}.`, `מציבים ${ltr(String(x))} במקום ${ltr("x")}.`, `קודם כפל: ${ltr(`${a} × ${x} = ${a * x}`)}.`, `${ltr(`${a * x} + ${b} = ${a * x + b}`)}`] },
  };
}

function collectQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(2, 9, rng), x = randInt(2, 6, rng);
  const sub = rng() < 0.4 && a > b;
  const k = sub ? a - b : a + b;
  const expr = `${a}x ${sub ? "−" : "+"} ${b}x`;
  return {
    prompt: `כנסו איברים ומצאו את הערך: ${bt(expr)} כש-${bt(`x = ${x}`)}`,
    answer: k * x,
    hints: ["איברים עם אותו משתנה מכנסים: מחברים את המספרים שלפני ה-x", `${bt(`${a} ${sub ? "−" : "+"} ${b}`)} — כמה x יש?`],
    steps: [{ label: "כינוס:", math: `${expr} = ${k}x` }, { label: "הצבה:", math: `${k} × ${x} = ${k * x}` }],
    analogy: `${a} תפוחים ${sub ? "פחות" : "ועוד"} ${b} תפוחים — תפוחים עם תפוחים`,
    anim: { kind: "steps", lines: [expr, `${k}x`, `${k} × ${x}`, `${k * x}`], x, notes: [`${ltr(expr)}: שני איברים עם ${ltr("x")}.`, `מכנסים: ${ltr(`${a} ${sub ? "−" : "+"} ${b} = ${k}`)}, כלומר ${ltr(`${k}x`)}.`, `מציבים ${ltr(`x = ${x}`)}.`, `${ltr(`${k} × ${x} = ${k * x}`)}`] },
  };
}

function distribQ(rng: Rng): QDef {
  const a = randInt(2, 6, rng), b = randInt(1, 9, rng), x = randInt(2, 8, rng);
  const expr = `${a}(x + ${b})`;
  return {
    prompt: `מה הערך של ${bt(expr)} כש-${bt(`x = ${x}`)}?`,
    answer: a * (x + b),
    hints: ["אפשר לפתוח סוגריים (חוק הפילוג), או להציב ולחשב קודם את הסוגריים", `${bt(`${a}x + ${a * b}`)}`],
    steps: [{ label: "פותחים סוגריים:", math: `${a}x + ${a * b}` }, { label: "מציבים:", math: `${a * x} + ${a * b} = ${a * (x + b)}` }],
    analogy: `${a} שקיות, ובכל אחת x תפוחים ועוד ${b} אגסים`,
    anim: { kind: "areaModel", partsA: [x, b], partsB: [a], as: [`x + ${b}`, String(a)] },
  };
}

export const expressions7: TopicDef = {
  id: "g7-expr", grade: "7", title: "ביטויים אלגבריים ראשונים", style: "expr7",
  tierNotes: ["הצבה: 3x + 2 כש-x = 4", "כינוס איברים, ואז הצבה", "פתיחת סוגריים — חוק הפילוג"],
  tiers: [substQ, collectQ, (rng) => oneOf(rng, distribQ, collectQ)],
};

// ------------------------------------------------------------------ משוואות ממעלה ראשונה

function eqQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  const x = randInt(2, 9, rng);
  const a = kind === 1 ? 1 : randInt(2, kind === 2 ? 5 : 6, rng);
  const b = kind === 2 && rng() < 0.3 ? 0 : randInt(1, 15, rng);
  const c = a * x + b;
  const lhs = `${a === 1 ? "" : a}x${b ? ` + ${b}` : ""}`;
  return {
    prompt: `פתרו: ${bt(`${lhs} = ${c}`)}`,
    answer: x,
    hints: ["משוואה כמו מאזניים: מה שעושים בצד אחד — עושים גם בשני", b ? `קודם מורידים ${bt(b)} משני הצדדים` : `מחלקים את שני הצדדים ב-${bt(a)}`],
    steps: [...(b ? [{ label: `מורידים ${b}:`, math: `${a === 1 ? "" : a}x = ${c - b}` }] : []), ...(a > 1 ? [{ label: `מחלקים ב-${a}:`, math: `x = ${x}` }] : [{ label: "", math: `x = ${x}` }])],
    analogy: "מאזניים: מורידים אותו משקל משני הצדדים — הם נשארים מאוזנים",
    anim: { kind: "balance", a, b, c },
  };
}

/** The animation of docs/features/equations-both-sides: one operation per step, written on both sides. */
function bothSidesAnim(eq: string, x: number): QDef["anim"] {
  const lines = solveEquation(eq)!;
  return { kind: "steps", lines: lines.map((l) => l.math), x, notes: lines.map((l, i) => (i === 0 ? "x בשני הצדדים. נשאיר אותו רק בצד אחד." : l.label ? `${l.label}.` : i === lines.length - 1 ? ltr(l.math) : `מחשבים כל צד: ${ltr(l.math)}`)) };
}

function eqBothSides(rng: Rng): QDef {
  const x = randInt(2, 9, rng), a = randInt(3, 7, rng), c = randInt(1, a - 1, rng), b = randInt(1, 10, rng);
  const d = a * x + b - c * x;
  return {
    prompt: `פתרו: ${bt(`${a}x + ${b} = ${c === 1 ? "" : c}x + ${d}`)}`,
    answer: x,
    hints: ["עושים אותו דבר בשני הצדדים, עד שה-x לבד בצד אחד", `מורידים ${bt(`${c === 1 ? "" : c}x`)} משני הצדדים`],
    steps: [{ label: `מורידים ${c === 1 ? "" : c}x:`, math: `${a - c === 1 ? "" : a - c}x + ${b} = ${d}` }, { label: `מורידים ${b}:`, math: `${a - c === 1 ? "" : a - c}x = ${d - b}` }, { label: "", math: `x = ${x}` }],
    analogy: "כמו לסדר מאזניים: קודם מורידים קופסאות זהות משני הצדדים",
    anim: bothSidesAnim(`${a}x + ${b} = ${c === 1 ? "" : c}x + ${d}`, x),
  };
}

export const equations7: TopicDef = {
  id: "g7-eq", grade: "7", title: "משוואות ממעלה ראשונה", style: "eq7",
  tierNotes: ["x + 7 = 12", "3x = 12 ו-3x + 2 = 14", "x בשני הצדדים"],
  tiers: [(rng) => eqQ(rng, 1), (rng) => eqQ(rng, 2), (rng) => oneOf(rng, eqBothSides, (r) => eqQ(r, 3))],
};

// ------------------------------------------------------------------ חזקות

function powQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  if (kind === 3) {
    const base = randInt(2, 3, rng), m = randInt(1, 3, rng), n = randInt(1, 3, rng);
    const e = m + n;
    return {
      prompt: `${bt(`${base}^${m} × ${base}^${n}`)} — כמה זה?`,
      answer: base ** e,
      hints: ["כפל חזקות עם אותו בסיס: מחברים את המעריכים", `${bt(`${base}^${m + n}`)}`],
      steps: [{ label: "מחברים מעריכים:", math: `${base}^${m} × ${base}^${n} = ${base}^${e}` }, { label: "=", math: String(base ** e) }],
      analogy: `${m} פעמים ${base} ועוד ${n} פעמים ${base} — סך הכול ${e} פעמים`,
      anim: { kind: "power", base, exp: e },
    };
  }
  const base = kind === 1 ? randInt(2, 10, rng) : randInt(2, 5, rng), exp = kind === 1 ? 2 : randInt(0, base === 2 ? 6 : base === 3 ? 4 : 3, rng);
  return {
    prompt: `${bt(`${base}^${exp}`)}`,
    answer: base ** exp,
    hints: [exp === 0 ? "כל מספר (חוץ מ-0) בחזקת 0 שווה 1" : "החזקה אומרת כמה פעמים כופלים את הבסיס בעצמו", exp === 0 ? `${bt(`${base}^1 ÷ ${base}^1`)}` : `${bt(Array(exp).fill(base).join(" × "))}`],
    steps: exp === 0 ? [{ label: "חזקת 0:", math: "1" }] : [{ label: "כפל חוזר:", math: Array(exp).fill(base).join(" × ") }, { label: "=", math: String(base ** exp) }],
    analogy: exp === 2 ? "ריבוע של משבצות: צלע כפול צלע" : "כמו שמועה שכל אחד מספר לכמה חברים — וכל אחד מהם שוב",
    anim: { kind: "power", base, exp },
  };
}

export const powers7: TopicDef = {
  id: "g7-pow", grade: "7", title: "חזקות", style: "powers7",
  tierNotes: ["ריבוע של מספר", "בסיס ומעריך — גם חזקת 0", "כפל חזקות עם אותו בסיס"],
  tiers: [(rng) => powQ(rng, 1), (rng) => powQ(rng, 2), (rng) => (rng() < 0.6 ? powQ(rng, 3) : powQ(rng, 2))],
};

// ------------------------------------------------------------------ זוויות בין ישרים מקבילים

function parallelQ(rng: Rng, rels: ("corresponding" | "alternate" | "cointerior")[]): QDef {
  const rel = pick(rels, rng), a = 5 * randInt(7, 30, rng);
  if (a === 90) return parallelQ(rng, rels);
  const name = { corresponding: "מתאימה", alternate: "מתחלפת", cointerior: "חד-צדדית" }[rel];
  const res = rel === "cointerior" ? 180 - a : a;
  return {
    prompt: `שני ישרים מקבילים נחתכים בישר שלישי. זווית אחת היא ${a}°. מה הזווית ה${name} לה?`,
    answer: res,
    hints: [rel === "cointerior" ? "זוויות חד-צדדיות בין מקבילים משלימות ל-180°" : `זוויות ${rel === "corresponding" ? "מתאימות" : "מתחלפות"} בין מקבילים שוות`, rel === "cointerior" ? `${bt(`180 − ${a}`)}` : "מזיזים את הצומת העליון על הישר החותך — הוא נופל בדיוק על התחתון"],
    steps: [{ label: rel === "cointerior" ? "משלימות ל-180:" : "שוות:", math: rel === "cointerior" ? `180 − ${a} = ${res}` : `${res}°` }],
    analogy: "פסי רכבת ודרך שחוצה אותם — בשני הפסים הזוויות זהות",
    anim: { kind: "angle", mode: "parallel", a, rel },
  };
}

function verticalQ(rng: Rng): QDef {
  const a = 5 * randInt(5, 31, rng);
  const adj = rng() < 0.5;
  return {
    prompt: adj ? `שני ישרים נחתכים. זווית אחת ${a}°. מה הזווית הצמודה לה?` : `שני ישרים נחתכים, וזווית אחת ${a}°. מה הזווית הקודקודית לה?`,
    answer: adj ? 180 - a : a,
    hints: [adj ? "זוויות צמודות יוצרות יחד קו ישר — 180°" : "זוויות קודקודיות (מול זו את זו) שוות", adj ? `${bt(`180 − ${a}`)}` : "מה מול מה?"],
    steps: [{ label: adj ? "צמודות — 180:" : "קודקודיות — שוות:", math: adj ? `180 − ${a} = ${180 - a}` : `${a}°` }],
    analogy: "מספריים: כשהלהבים נפתחים, הזוויות מולן נפתחות באותה מידה",
    anim: { kind: "angle", mode: "straight", a: adj ? a : 180 - a },
  };
}

export const parallelAngles: TopicDef = {
  id: "g7-parallel", grade: "7", title: "זוויות בין ישרים מקבילים", style: "parallelAngles",
  tierNotes: ["זוויות צמודות וקודקודיות", "זוויות מתאימות ומתחלפות", "זוויות חד-צדדיות"],
  tiers: [verticalQ, (rng) => parallelQ(rng, ["corresponding", "alternate"]), (rng) => parallelQ(rng, ["cointerior", "alternate", "corresponding"])],
};

// ------------------------------------------------------------------ שטחים — טרפז, מעגל, צורות מורכבות

function trapQ(rng: Rng): QDef {
  const a = randInt(4, 14, rng), b = randInt(2, a - 1, rng), h = randInt(2, 10, rng);
  if (((a + b) * h) % 2) return trapQ(rng);
  return {
    prompt: `טרפז: בסיסים ${a} ו-${b} ס״מ, גובה ${h} ס״מ. מה השטח?`,
    answer: ((a + b) * h) / 2,
    hints: ["שטח טרפז = (בסיס + בסיס) × גובה ÷ 2", `${bt(`(${a} + ${b}) × ${h}`)}`],
    steps: [{ label: "סכום הבסיסים:", math: `${a} + ${b} = ${a + b}` }, { label: "כפול גובה, חלקי 2:", math: `${a + b} × ${h} ÷ 2 = ${((a + b) * h) / 2}` }],
    analogy: "שני טרפזים זהים, אחד הפוך — יחד הם מקבילית",
    anim: { kind: "shapeArea", shape: "trapezoid", base: a, h, top: b },
  };
}

function circleArea(rng: Rng): QDef {
  const r = randInt(2, 10, rng);
  return {
    prompt: `מה שטח עיגול ברדיוס ${r} ס״מ? (${bt("π = 3.14")})`,
    answer: r2(3.14 * r * r),
    hints: ["שטח עיגול = π × r × r", `${bt(`${r} × ${r}`)}, ואז כפול ${bt("3.14")}`],
    steps: [{ label: "r²:", math: `${r} × ${r} = ${r * r}` }, { label: "כפול π:", math: `3.14 × ${r * r} = ${num(r2(3.14 * r * r))}` }],
    analogy: "פיצה עגולה — כמה בצק היא מכסה",
    anim: { kind: "circle", r, ask: "area" },
  };
}

function lShape(rng: Rng): QDef {
  const w1 = randInt(2, 6, rng), h1 = randInt(4, 8, rng), w2 = randInt(2, 6, rng), h2 = randInt(2, h1 - 1, rng);
  const minus = rng() < 0.4;
  if (minus) {
    const W = w1 + w2, H = h1, cw = w2, ch = h1 - h2;
    return {
      prompt: `מלבן ${W} על ${H} ס״מ, ובפינה חסר ממנו מלבן קטן ${cw} על ${ch}. מה השטח של מה שנשאר?`,
      answer: W * H - cw * ch,
      hints: ["השלם פחות החסר", `${bt(`${W} × ${H}`)} − ${bt(`${cw} × ${ch}`)}`],
      steps: [{ label: "המלבן השלם:", math: `${W} × ${H} = ${W * H}` }, { label: "פחות החסר:", math: `${W * H} − ${cw * ch} = ${W * H - cw * ch}` }],
      analogy: "רצפה של חדר, פחות הפינה שבה עומד ארון קבוע",
      anim: { kind: "composite", a: [W, H], b: [cw, ch], op: "-" },
    };
  }
  return {
    prompt: `צורה בנויה משני מלבנים צמודים: ${w1} על ${h1} ס״מ, ו-${w2} על ${h2} ס״מ. מה השטח של כל הצורה?`,
    answer: w1 * h1 + w2 * h2,
    hints: ["מחלקים את הצורה למלבנים, ומחברים את השטחים", `${bt(`${w1} × ${h1}`)} + ${bt(`${w2} × ${h2}`)}`],
    steps: [{ label: "ראשון:", math: `${w1} × ${h1} = ${w1 * h1}` }, { label: "שני:", math: `${w2} × ${h2} = ${w2 * h2}` }, { label: "יחד:", math: `${w1 * h1 + w2 * h2}` }],
    analogy: "דירה בצורת ר׳ — מודדים כל חדר לבד ומחברים",
    anim: { kind: "composite", a: [w1, h1], b: [w2, h2], op: "+" },
  };
}

export const areas7: TopicDef = {
  id: "g7-areas", grade: "7", title: "שטחים — טרפז, מעגל, צורות מורכבות", style: "areas7",
  tierNotes: ["שטח טרפז", "שטח עיגול (π = 3.14)", "צורות מורכבות — חיבור וחיסור שטחים"],
  tiers: [trapQ, (rng) => oneOf(rng, circleArea, trapQ), (rng) => oneOf(rng, lShape, circleArea)],
};

// ------------------------------------------------------------------ מנסרות ונפח

function prismQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  if (kind === 1) {
    const l = randInt(2, 8, rng), w = randInt(2, 6, rng), h = randInt(2, 6, rng);
    return {
      prompt: `מה הנפח של תיבה ${l} × ${w} × ${h}?`,
      answer: l * w * h,
      hints: ["נפח מנסרה = שטח הבסיס × הגובה", `שטח הבסיס: ${bt(`${l} × ${w}`)}`],
      steps: [{ label: "בסיס:", math: `${l} × ${w} = ${l * w}` }, { label: "× גובה:", math: `${l * w} × ${h} = ${l * w * h}` }],
      analogy: "ערמה של דפים זהים — שטח דף כפול כמה דפים",
      anim: { kind: "prism", base: { type: "rect", w: l, h: w }, len: h },
    };
  }
  const b = randInt(2, 10, rng), hb = randInt(2, 8, rng), L = randInt(3, 12, rng);
  if ((b * hb) % 2) return prismQ(rng, kind);
  const base = (b * hb) / 2;
  if (kind === 3) {
    return {
      prompt: `נפח מנסרה משולשת ${base * L} סמ״ק. הבסיס משולש עם צלע ${b} וגובה ${hb}. מה אורך המנסרה?`,
      answer: L,
      hints: ["אורך = נפח ÷ שטח הבסיס", `שטח הבסיס: ${bt(`${b} × ${hb} ÷ 2`)}`],
      steps: [{ label: "שטח הבסיס:", math: `${b} × ${hb} ÷ 2 = ${base}` }, { label: "אורך:", math: `${base * L} ÷ ${base} = ${L}` }],
      analogy: "יודעים כמה גבינה יש בכל פרוסה ובכל הגוש — כמה פרוסות?",
      anim: { kind: "steps", lines: [`${base * L} ÷ (${b} × ${hb} ÷ 2)`, `${base * L} ÷ ${base}`, `${L}`], notes: [`נפח ÷ שטח בסיס = אורך.`, `שטח הבסיס: ${ltr(`${b} × ${hb} ÷ 2 = ${base}`)}.`, `${ltr(`${base * L} ÷ ${base} = ${L}`)}`] },
    };
  }
  return {
    prompt: `מנסרה משולשת: הבסיס משולש עם צלע ${b} ס״מ וגובה ${hb} ס״מ, ואורך המנסרה ${L} ס״מ. מה הנפח?`,
    answer: base * L,
    hints: ["נפח מנסרה = שטח הבסיס × האורך", `שטח המשולש: ${bt(`${b} × ${hb} ÷ 2`)}`],
    steps: [{ label: "שטח הבסיס:", math: `${b} × ${hb} ÷ 2 = ${base}` }, { label: "× אורך:", math: `${base} × ${L} = ${base * L}` }],
    analogy: "כמו טובלרון: משולש שנמתח לאורך כל החפיסה",
    anim: { kind: "prism", base: { type: "triangle", b, h: hb }, len: L },
  };
}

export const prisms7: TopicDef = {
  id: "g7-prism", grade: "7", title: "מנסרות ונפח", style: "prisms",
  tierNotes: ["נפח תיבה — בסיס × גובה", "נפח מנסרה משולשת", "אורך חסר לפי הנפח"],
  tiers: [(rng) => prismQ(rng, 1), (rng) => prismQ(rng, 2), (rng) => prismQ(rng, rng() < 0.6 ? 3 : 2)],
};

// ------------------------------------------------------------------ מערכת צירים

const NAMES = ["A", "B", "C", "D"];

function coordQ(rng: Rng, quadrants: boolean): QDef {
  const x = quadrants ? nz(-6, 6, rng) : randInt(1, 6, rng), y = quadrants ? nz(-6, 6, rng) : randInt(1, 6, rng);
  const ask = rng() < 0.5 ? "x" : "y";
  return {
    prompt: `הנקודה A נמצאת ${Math.abs(x)} ${x > 0 ? "ימינה" : "שמאלה"} מראשית הצירים ו-${Math.abs(y)} ${y > 0 ? "למעלה" : "למטה"}. מה שיעור ה-${ask} שלה?`,
    answer: ask === "x" ? x : y,
    hints: ["x — כמה ימינה (חיובי) או שמאלה (שלילי). y — כמה למעלה או למטה", ask === "x" ? "מה כתוב על הציר האופקי מתחת לנקודה?" : "מה כתוב על הציר האנכי מול הנקודה?"],
    steps: [{ label: "הנקודה:", math: `A(${num(x)}, ${num(y)})` }, { label: `${ask} =`, math: num(ask === "x" ? x : y) }],
    analogy: "כמו במשחק צוללות: קודם הטור, אחר כך השורה",
    anim: { kind: "plane", points: [{ x, y, name: "A" }], ask: { type: ask, i: 0 } },
  };
}

function distQ(rng: Rng): QDef {
  const horiz = rng() < 0.5;
  const x1 = nz(-6, 6, rng), y1 = nz(-6, 6, rng);
  let d = randInt(2, 8, rng);
  if (horiz && Math.abs(x1 + d) > 8) d = -d;
  if (!horiz && Math.abs(y1 + d) > 8) d = -d;
  const B = horiz ? { x: x1 + d, y: y1 } : { x: x1, y: y1 + d };
  return {
    prompt: `מה המרחק בין ${bt(`A(${num(x1)}, ${num(y1)})`)} ל-${bt(`B(${num(B.x)}, ${num(B.y)})`)}?`,
    answer: Math.abs(d),
    hints: [horiz ? "אותו y — הנקודות על קו אופקי. מחסירים את ה-x" : "אותו x — הנקודות על קו אנכי. מחסירים את ה-y", horiz ? `${bt(`${sn(B.x)} − ${sn(x1)}`)}` : `${bt(`${sn(B.y)} − ${sn(y1)}`)}`],
    steps: [{ label: "ההפרש:", math: horiz ? `|${num(B.x)} − ${sn(x1)}| = ${Math.abs(d)}` : `|${num(B.y)} − ${sn(y1)}| = ${Math.abs(d)}` }],
    analogy: "כמו לספור משבצות בדף משבצות בין שתי נקודות באותה שורה",
    anim: { kind: "plane", points: [{ x: x1, y: y1, name: NAMES[0] }, { ...B, name: NAMES[1] }], ask: { type: "dist", i: 0, j: 1 } },
  };
}

export const coordinates7: TopicDef = {
  id: "g7-coord", grade: "7", title: "מערכת צירים — נקודות ומרחקים", style: "coordinates", pad: "minus",
  tierNotes: ["שיעורי נקודה ברביע הראשון", "שיעורים בכל הרביעים (גם שליליים)", "מרחק בין שתי נקודות על קו ישר"],
  tiers: [(rng) => coordQ(rng, false), (rng) => coordQ(rng, true), (rng) => oneOf(rng, distQ, (r) => coordQ(r, true))],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE7: TopicDef[] = [negatives, signedOps, expressions7, equations7, powers7, parallelAngles, areas7, prisms7, coordinates7, ...GRADE7_EXTRA];

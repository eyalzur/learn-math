import { type QDef, type Rng, type TopicDef, bt, num, oneOf, pick, randInt, shuffle } from "./kit";

/** Grade 6 (ו׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). */

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const dec = (x: number) => String(r6(x));

// ------------------------------------------------------------------ כפל וחילוק עשרוניים

function decMulQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(2, 9, rng);
  const [ea, eb] = pick([[1, 0], [1, 1], [2, 0], [0, 1]] as const, rng);
  const x = r6(a / 10 ** ea), y = r6(b / 10 ** eb), r = r6(x * y);
  return {
    prompt: `${dec(x)} × ${dec(y)}`,
    answer: r,
    hints: ["כופלים כאילו אין נקודה", `סופרים כמה ספרות אחרי הנקודה בשני המספרים יחד: ${bt(ea + eb)}`],
    steps: [{ label: "בלי נקודה:", math: `${a} × ${b} = ${a * b}` }, { label: `${ea + eb} ספרות אחרי הנקודה:`, math: `${dec(x)} × ${dec(y)} = ${dec(r)}` }],
    analogy: "כמו לקנות 0.5 ק\"ג תפוחים ב-6 ש\"ח לקילו — חצי מהמחיר",
    anim: { kind: "steps", lines: [`${dec(x)} × ${dec(y)}`, dec(r)] },
  };
}

function decDivQ(rng: Rng): QDef {
  const q = randInt(2, 30, rng), d = randInt(2, 9, rng);
  const tenths = rng() < 0.5;
  const n = r6((q * d) / (tenths ? 10 : 1)), ans = r6(q / (tenths ? 10 : 1));
  const byDec = !tenths && rng() < 0.5;
  if (byDec) {
    // 12 : 0.4  →  120 : 4
    const dd = r6(d / 10), nn = r6(q * d / 10);
    return {
      prompt: `${dec(nn)} : ${dec(dd)}`,
      answer: q,
      hints: ["מזיזים את הנקודה בשני המספרים, אותו מספר צעדים", `${bt(`${dec(nn)} : ${dec(dd)}`)} כמו ${bt(`${q * d} : ${d}`)}`],
      steps: [{ label: "כופלים את שניהם ב-10:", math: `${dec(nn)} ÷ ${dec(dd)} = ${q * d} ÷ ${d}` }, { label: "מחלקים:", math: `${q * d} ÷ ${d} = ${q}` }],
      analogy: "כמה חצאי עוגה יש ב-3 עוגות? — חילוק במספר קטן נותן הרבה",
      anim: { kind: "steps", lines: [`${dec(nn)} ÷ ${dec(dd)}`, `${q * d} ÷ ${d}`, String(q)] },
    };
  }
  return {
    prompt: `${dec(n)} : ${d}`,
    answer: ans,
    hints: ["מחלקים כרגיל, והנקודה נשארת במקום", `${bt(`${q * d} : ${d}`)} — ואז מחזירים את הנקודה`],
    steps: [{ label: "מחלקים:", math: `${dec(n)} ÷ ${d} = ${dec(ans)}` }],
    analogy: "כמו לחלק חשבון במסעדה בין כמה חברים",
    anim: { kind: "steps", lines: [`${dec(n)} ÷ ${d}`, dec(ans)] },
  };
}

export const decOps6: TopicDef = {
  id: "g6-decops", grade: "6", title: "כפל וחילוק של עשרוניים", style: "decops6",
  tierNotes: ["עשרוני כפול שלם ועשרוני", "חילוק עשרוני בשלם", "חילוק במספר עשרוני"],
  tiers: [decMulQ, decDivQ, (rng) => oneOf(rng, decMulQ, decDivQ)],
};

// ------------------------------------------------------------------ מכונת מספרים

function machineQ(rng: Rng, back: boolean): QDef {
  const m = randInt(2, 6, rng), c = randInt(1, 12, rng), plus = rng() < 0.6;
  const f = (x: number) => (plus ? m * x + c : m * x - c);
  const xs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, 3).sort((a, b) => a - b);
  const target = randInt(11, 20, rng);
  if (!plus && m - c <= 0) return machineQ(rng, back);
  const pairs = xs.map((x) => `${x} → ${f(x)}`).join(", ");
  const rule = `${m} × x ${plus ? "+" : "−"} ${c}`;
  if (back) {
    const x = randInt(2, 12, rng);
    return {
      prompt: `מכונת מספרים: ${bt(pairs)}. איזה מספר נכנס אם יצא ${f(x)}?`,
      answer: x,
      hints: ["קודם מגלים את הכלל של המכונה", `הולכים אחורה: מבטלים את ${plus ? "החיבור" : "החיסור"} ואז את הכפל`],
      steps: [{ label: "הכלל:", math: `y = ${rule}` }, { label: "אחורה:", math: `${m}x ${plus ? "+" : "−"} ${c} = ${f(x)}` }, { label: "המספר שנכנס:", math: `x = ${x}` }],
      analogy: "כמו לגלות מה הכניסו למטחנה לפי מה שיצא",
      anim: { kind: "steps", lines: [`${m}x ${plus ? "+" : "−"} ${c} = ${f(x)}`, `${m}x = ${plus ? f(x) - c : f(x) + c}`, `x = ${x}`], x },
    };
  }
  return {
    prompt: `מכונת מספרים: ${bt(pairs)}. מה יֵצא אם יכניסו ${target}?`,
    answer: f(target),
    hints: ["בודקים: בכמה גדל הפלט כשהקלט גדל ב-1?", `הכלל: כופלים ב-${bt(m)} ואז ${plus ? "מוסיפים" : "מורידים"} משהו`],
    steps: [{ label: "הכלל:", math: `y = ${rule}` }, { label: `מכניסים ${target}:`, math: `${m} × ${target} ${plus ? "+" : "−"} ${c} = ${f(target)}` }],
    analogy: "כמו מכונת מיץ: אותו כלל לכל פרי שנכנס",
    anim: { kind: "steps", lines: [`${m} × ${target} ${plus ? "+" : "−"} ${c}`, `${m * target} ${plus ? "+" : "−"} ${c}`, String(f(target))] },
  };
}

export const machine6: TopicDef = {
  id: "g6-machine", grade: "6", title: "מכונת מספרים — מגלים את הכלל", style: "machine6",
  tierNotes: ["מה יוצא", "מה נכנס", "מעורב"],
  tiers: [(rng) => machineQ(rng, false), (rng) => machineQ(rng, true), (rng) => machineQ(rng, rng() < 0.5)],
};

// ------------------------------------------------------------------ הנחה והתייקרות

function discountQ(rng: Rng, up: boolean): QDef {
  const p = pick([10, 20, 25, 50, 5, 15, 30, 40], rng), price = pick([40, 60, 80, 100, 120, 200, 240, 300, 400], rng);
  const amt = (price * p) / 100;
  if (!Number.isInteger(amt)) return discountQ(rng, up);
  const after = up ? price + amt : price - amt;
  const thing = pick(["חולצה", "משחק", "אופניים", "תיק"], rng);
  return {
    prompt: up ? `${thing} עלה ${price} ש"ח, והמחיר עלה ב-${p}%. מה המחיר החדש?` : `${thing} עולה ${price} ש"ח, ויש הנחה של ${p}%. כמה משלמים?`,
    answer: after,
    hints: [`קודם מחשבים ${bt(`${p}%`)} מ-${bt(price)}`, up ? "ואז מוסיפים למחיר" : "ואז מורידים מהמחיר"],
    steps: [{ label: `${p}% מ-${price}:`, math: `${price} × ${p} ÷ 100 = ${amt}` }, { label: up ? "מוסיפים:" : "מורידים:", math: `${price} ${up ? "+" : "−"} ${amt} = ${after}` }],
    analogy: up ? "כמו כשהמחיר במכולת עולה — מוסיפים חלק מהמחיר הישן" : "כמו מבצע בחנות — מורידים חלק מהמחיר",
    anim: { kind: "steps", lines: [`${price} ${up ? "+" : "−"} ${price} × ${p} ÷ 100`, `${price} ${up ? "+" : "−"} ${amt}`, String(after)] },
  };
}

function whichCheaperQ(rng: Rng): QDef {
  const a = pick([100, 120, 150, 200], rng), pa = pick([10, 20, 25, 30], rng);
  const b = a + pick([-20, -10, 10, 20], rng), pb = pick([10, 20, 25, 30], rng);
  const fa = a - (a * pa) / 100, fb = b - (b * pb) / 100;
  if (!Number.isInteger(fa) || !Number.isInteger(fb)) return whichCheaperQ(rng);
  const answer = fa < fb ? 0 : fa > fb ? 1 : 2;
  return {
    prompt: `בחנות א׳: ${a} ש"ח בהנחה של ${pa}%. בחנות ב׳: ${b} ש"ח בהנחה של ${pb}%. איפה זול יותר?`,
    options: ["חנות א׳", "חנות ב׳", "אותו מחיר"],
    answer,
    animValue: Math.max(fa, fb),
    hints: ["מחשבים את המחיר הסופי בכל חנות", "הנחה גדולה יותר לא תמיד אומרת מחיר נמוך יותר"],
    steps: [{ label: "חנות א׳:", math: `${a} − ${(a * pa) / 100} = ${fa}` }, { label: "חנות ב׳:", math: `${b} − ${(b * pb) / 100} = ${fb}` }],
    analogy: "כמו להשוות מבצעים בשני סופרים",
    anim: { kind: "chart", labels: ["חנות א׳", "חנות ב׳"], values: [fa, fb], ask: "max" },
  };
}

export const discount6: TopicDef = {
  id: "g6-discount", grade: "6", title: "הנחה והתייקרות", style: "discount6",
  tierNotes: ["מחיר אחרי הנחה", "מחיר אחרי התייקרות", "איפה זול יותר — בוחרים"],
  tiers: [(rng) => discountQ(rng, false), (rng) => discountQ(rng, true), (rng) => oneOf(rng, whichCheaperQ, (r) => discountQ(r, rng() < 0.5))],
};

// ------------------------------------------------------------------ מציאת השלם באחוזים

function percentWholeQ(rng: Rng): QDef {
  const p = pick([10, 20, 25, 50, 5, 40, 75], rng), whole = pick([20, 40, 60, 80, 100, 120, 200, 400], rng);
  const part = (whole * p) / 100;
  if (!Number.isInteger(part)) return percentWholeQ(rng);
  const ctx = pick([["מהתלמידים", "תלמידים", "בבית הספר"], ["מהדרך", "ק\"מ", "בכל הדרך"], ["מהכסף", "שקלים", "בקופה"]], rng);
  return {
    prompt: `${p}% ${ctx[0]} הם ${part} ${ctx[1]}. כמה ${ctx[1]} ${ctx[2]}?`,
    answer: whole,
    hints: [`כמה פעמים ${bt(`${p}%`)} נכנס ב-${bt("100%")}?`, `כופלים את ${bt(part)} באותו מספר`],
    steps: [{ label: "כמה פעמים נכנס:", math: `100 ÷ ${p} = ${100 / p}` }, { label: "השלם:", math: `${part} × 100 ÷ ${p} = ${whole}` }],
    analogy: "כמו לדעת כמה עולה כל העוגה לפי המחיר של פרוסה",
    anim: { kind: "steps", lines: [`${part} × 100 ÷ ${p}`, `${part * 100} ÷ ${p}`, String(whole)] },
  };
}

function percentOfWhatQ(rng: Rng): QDef {
  const whole = pick([20, 25, 40, 50, 80, 200], rng), part = whole * pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.75], rng);
  if (!Number.isInteger(part)) return percentOfWhatQ(rng);
  const p = (part / whole) * 100;
  return {
    prompt: `${part} מתוך ${whole} — כמה אחוזים זה?`,
    answer: p,
    hints: [`השבר הוא ${bt(`${part}/${whole}`)}`, "מרחיבים למכנה 100"],
    steps: [{ label: "כשבר:", math: `${part}/${whole} = ${p}/100` }, { label: "באחוזים:", math: `${p}%` }],
    analogy: "כמו ציון במבחן: כמה נקודות קיבלת מתוך כמה אפשר",
    anim: { kind: "steps", lines: [`${part} ÷ ${whole} × 100`, String(p)] },
  };
}

export const percentWhole6: TopicDef = {
  id: "g6-pctwhole", grade: "6", title: "אחוזים: החלק, השלם, והאחוז", style: "pctwhole6",
  tierNotes: ["כמה אחוזים", "מוצאים את השלם", "מעורב"],
  tiers: [percentOfWhatQ, percentWholeQ, (rng) => oneOf(rng, percentOfWhatQ, percentWholeQ)],
};

// ------------------------------------------------------------------ מעגל: רדיוס, קוטר ומיתר

function radiusQ(rng: Rng): QDef {
  const r = randInt(2, 15, rng), toD = rng() < 0.5;
  return toD
    ? {
        prompt: `רדיוס המעגל ${r} ס"מ. מה הקוטר?`,
        answer: 2 * r,
        hints: ["הקוטר עובר דרך המרכז, מצד לצד", "הקוטר הוא שני רדיוסים"],
        steps: [{ label: "שני רדיוסים:", math: `${r} × 2 = ${2 * r}` }],
        analogy: "רדיוס — מהמרכז של הפיצה לקצה. קוטר — חיתוך שלם מצד לצד",
        anim: { kind: "circle", r, ask: "diameter" },
      }
    : {
        prompt: `קוטר המעגל ${2 * r} ס"מ. מה הרדיוס?`,
        answer: r,
        hints: ["הרדיוס הוא חצי מהקוטר", `חצי מ-${bt(2 * r)}`],
        steps: [{ label: "חצי:", math: `${2 * r} ÷ 2 = ${r}` }],
        analogy: "רדיוס הוא כמו מחוג של שעון — מהמרכז לקצה",
        anim: { kind: "steps", lines: [`${2 * r} ÷ 2`, String(r)] },
      };
}

function chordTFQ(rng: Rng): QDef {
  const r = randInt(3, 12, rng);
  const claims: [string, boolean, number][] = [
    [`במעגל שהרדיוס שלו ${r}, יש מיתר באורך ${2 * r + randInt(1, 5, rng)}`, false, 2 * r],
    [`במעגל שהרדיוס שלו ${r}, יש מיתר באורך ${randInt(1, 2 * r - 1, rng)}`, true, 2 * r],
    [`במעגל שהרדיוס שלו ${r}, הקוטר הוא המיתר הארוך ביותר`, true, 2 * r],
    [`במעגל שהרדיוס שלו ${r}, הקוטר באורך ${r}`, false, 2 * r],
  ];
  const [text, ok, v] = pick(claims, rng);
  return {
    prompt: `נכון או לא נכון? ${text}.`,
    options: ["נכון", "לא נכון"],
    answer: ok ? 0 : 1,
    animValue: v,
    hints: ["מיתר מחבר שתי נקודות על המעגל", `המיתר הכי ארוך הוא הקוטר: ${bt(`2 × ${r}`)}`],
    steps: [{ label: "הקוטר:", math: `2 × ${r} = ${2 * r}` }, { label: ok ? "הטענה מתאימה — נכון." : "הטענה לא מתאימה — לא נכון." }],
    analogy: "מיתר הוא כמו מיתר בגיטרה עגולה — הכי ארוך עובר במרכז",
    anim: { kind: "circle", r, ask: "diameter" },
  };
}

export const radius6: TopicDef = {
  id: "g6-radius", grade: "6", title: "מעגל: רדיוס, קוטר ומיתר", style: "radius6",
  tierNotes: ["רדיוס וקוטר", "נכון או לא: מיתרים", "מעורב"],
  tiers: [radiusQ, chordTFQ, (rng) => oneOf(rng, radiusQ, chordTFQ)],
};

// ------------------------------------------------------------------ שטח צורות מורכבות

function compositeQ(rng: Rng, minus: boolean): QDef {
  const A: [number, number] = [randInt(6, 12, rng), randInt(5, 10, rng)];
  const B: [number, number] = [randInt(2, A[0] - 2, rng), randInt(2, A[1] - 2, rng)];
  const r = minus ? A[0] * A[1] - B[0] * B[1] : A[0] * A[1] + B[0] * B[1];
  return {
    prompt: minus ? `מגרש מלבני ${A[0]} על ${A[1]} מ'. בתוכו בריכה מלבנית ${B[0]} על ${B[1]} מ'. מה שטח הדשא מסביב?` : `חדר בצורת L: מלבן ${A[0]} על ${A[1]} מ', ועוד מלבן ${B[0]} על ${B[1]} מ'. מה שטח החדר?`,
    answer: r,
    hints: ["מחלקים לצורות פשוטות", minus ? "שטח גדול פחות השטח שנחתך" : "מחברים את שני השטחים"],
    steps: [{ label: "המלבן הגדול:", math: `${A[0]} × ${A[1]} = ${A[0] * A[1]}` }, { label: minus ? "הבריכה:" : "המלבן השני:", math: `${B[0]} × ${B[1]} = ${B[0] * B[1]}` }, { label: minus ? "מורידים:" : "מחברים:", math: `${A[0] * A[1]} ${minus ? "−" : "+"} ${B[0] * B[1]} = ${r}` }],
    analogy: minus ? "כמו לצבוע קיר עם חלון — לא צובעים את החלון" : "כמו שטיח משני חלקים",
    anim: { kind: "composite", a: A, b: B, op: minus ? "-" : "+" },
  };
}

function halfCircleQ(rng: Rng): QDef {
  const r = pick([2, 4, 10], rng);
  const a = r6((3.14 * r * r) / 2);
  return {
    prompt: `מה שטח חצי עיגול שהרדיוס שלו ${r} ס"מ? (${bt("π = 3.14")})`,
    answer: a,
    hints: [`שטח עיגול: ${bt("π × r × r")}`, "ואז חצי"],
    steps: [{ label: "העיגול כולו:", math: `3.14 × ${r} × ${r} = ${r6(3.14 * r * r)}` }, { label: "חצי:", math: `${r6(3.14 * r * r)} ÷ 2 = ${a}` }],
    analogy: "כמו חצי פיצה — חצי מהשטח של כולה",
    anim: { kind: "steps", lines: [`3.14 × ${r} × ${r} ÷ 2`, `${r6(3.14 * r * r)} ÷ 2`, dec(a)] },
  };
}

export const composite6: TopicDef = {
  id: "g6-composite", grade: "6", title: "שטח של צורות מורכבות", style: "composite6",
  tierNotes: ["מחברים שני מלבנים", "מורידים חלק", "חצי עיגול"],
  tiers: [(rng) => compositeQ(rng, false), (rng) => compositeQ(rng, true), (rng) => oneOf(rng, halfCircleQ, (r) => compositeQ(r, true))],
};

// ------------------------------------------------------------------ יחידות נפח

function volUnitsQ(rng: Rng): QDef {
  const kind = randInt(0, 2, rng);
  if (kind === 0) {
    const l = randInt(2, 9, rng);
    return {
      prompt: `כמה סמ"ק הם ${l} ליטר?`,
      answer: 1000 * l,
      hints: [`ליטר אחד הוא ${bt(1000)} סמ"ק — קובייה של 10 על 10 על 10`, `כופלים ב-${bt(1000)}`],
      steps: [{ label: "כופלים:", math: `${l} × 1000 = ${1000 * l}` }],
      analogy: "בקבוק של ליטר ממלא קובייה של 10 ס\"מ על 10 על 10",
      anim: { kind: "convert", value: l, factor: 1000, from: "ליטר", to: "סמ\"ק", dir: "down" },
    };
  }
  if (kind === 1) {
    const l = randInt(2, 6, rng), w = randInt(2, 5, rng), h = randInt(2, 5, rng);
    return {
      prompt: `קופסה ${l * 10} על ${w * 10} על ${h * 10} ס"מ. כמה ליטר היא מכילה?`,
      answer: l * w * h,
      hints: ["בכל 10 ס\"מ נכנס צד של קובייה של ליטר", `כמה קוביות של ליטר: ${bt(l)} על ${bt(w)} על ${bt(h)}`],
      steps: [{ label: "בקוביות של 10 ס\"מ:", math: `${l} × ${w} × ${h} = ${l * w * h}` }],
      analogy: "כמו לסדר קרטוני חלב של ליטר בתוך ארגז",
      anim: { kind: "box", l, w, h, ask: "volume" },
    };
  }
  const m = randInt(2, 9, rng);
  return {
    prompt: `כמה ליטר הם ${m} מ"ק?`,
    answer: 1000 * m,
    hints: [`מטר מעוקב — קובייה של מטר על מטר על מטר`, `בתוכה ${bt(1000)} קוביות של ליטר`],
    steps: [{ label: "כופלים:", math: `${m} × 1000 = ${1000 * m}` }],
    analogy: "בריכה קטנה של מטר על מטר על מטר — אלף בקבוקים של ליטר",
    anim: { kind: "convert", value: m, factor: 1000, from: "מ\"ק", to: "ליטר", dir: "down" },
  };
}

export const volUnits6: TopicDef = {
  id: "g6-volunits", grade: "6", title: "יחידות נפח: סמ\"ק, ליטר ומ\"ק", style: "volunits6",
  tierNotes: ["ליטר לסמ\"ק", "כמה ליטר בקופסה", "מעורב"],
  tiers: [volUnitsQ, volUnitsQ, volUnitsQ],
};

// ------------------------------------------------------------------ תכונות הממוצע

function missingForMeanQ(rng: Rng): QDef {
  const k = randInt(3, 5, rng), mean = randInt(70, 90, rng);
  const known = Array.from({ length: k - 1 }, () => mean + randInt(-12, 12, rng));
  const last = mean * k - known.reduce((a, b) => a + b, 0);
  if (last < 50 || last > 100) return missingForMeanQ(rng);
  return {
    prompt: `ציונים: ${known.join(", ")}. איזה ציון צריך במבחן הבא כדי שהממוצע של ${k} המבחנים יהיה ${mean}?`,
    answer: last,
    hints: [`הסכום של כל ${bt(k)} הציונים צריך להיות ${bt(`${mean} × ${k}`)}`, "מורידים את מה שכבר יש"],
    steps: [{ label: "הסכום הדרוש:", math: `${mean} × ${k} = ${mean * k}` }, { label: "יש כבר:", math: `${known.join(" + ")} = ${mean * k - last}` }, { label: "חסר:", math: `${mean * k} − ${mean * k - last} = ${last}` }],
    analogy: "כמו לאסוף נקודות למטרה — יודעים כמה צריך בסך הכל",
    anim: { kind: "steps", lines: [`${mean} × ${k} − (${known.join(" + ")})`, `${mean * k} − ${mean * k - last}`, String(last)] },
  };
}

function addToAllQ(rng: Rng): QDef {
  const vals = Array.from({ length: 4 }, () => randInt(4, 20, rng));
  const s = vals.reduce((a, b) => a + b, 0);
  if (s % 4) return addToAllQ(rng);
  const add = randInt(2, 10, rng);
  return {
    prompt: `הממוצע של ${vals.join(", ")} הוא ${s / 4}. מוסיפים ${add} לכל אחד מהמספרים. מה הממוצע החדש?`,
    answer: s / 4 + add,
    hints: ["כל מספר גדל באותה כמות", "גם הממוצע גדל באותה כמות"],
    steps: [{ label: "הממוצע גדל ב-" + add + ":", math: `${s / 4} + ${add} = ${s / 4 + add}` }],
    analogy: "אם כל הילדים בכיתה גדלים ב-2 ס\"מ — גם הגובה הממוצע גדל ב-2",
    anim: { kind: "chart", labels: vals.map((_, i) => `${i + 1}`), values: vals.map((v) => v + add), ask: "mean" },
  };
}

export const meanProps6: TopicDef = {
  id: "g6-meanprops", grade: "6", title: "ממוצע: מה חסר ומה משתנה", style: "meanprops6",
  tierNotes: ["מוסיפים לכולם", "הציון החסר לממוצע", "מעורב"],
  tiers: [addToAllQ, missingForMeanQ, (rng) => oneOf(rng, addToAllQ, missingForMeanQ)],
};

// ------------------------------------------------------------------ חידות מספרים

function riddleQ(rng: Rng): QDef {
  const x = randInt(3, 30, rng), m = randInt(2, 5, rng), c = randInt(1, 20, rng), plus = rng() < 0.5;
  const y = plus ? m * x + c : m * x - c;
  if (y <= 0) return riddleQ(rng);
  return {
    prompt: `חשבתי על מספר, כפלתי אותו ב-${m} ו${plus ? "הוספתי" : "הורדתי"} ${c}. יצא ${y}. על איזה מספר חשבתי?`,
    answer: x,
    hints: ["הולכים אחורה מהסוף", `קודם מבטלים את ה${plus ? "חיבור" : "חיסור"}, ואז מחלקים ב-${bt(m)}`],
    steps: [{ label: "מבטלים:", math: `${y} ${plus ? "−" : "+"} ${c} = ${m * x}` }, { label: "מחלקים:", math: `${m * x} ÷ ${m} = ${x}` }],
    analogy: "כמו ללכת בחזרה באותו שביל — כל צעד הפוך",
    anim: { kind: "steps", lines: [`${m}x ${plus ? "+" : "−"} ${c} = ${y}`, `${m}x = ${m * x}`, `x = ${x}`], x },
  };
}

function consecutiveQ(rng: Rng): QDef {
  const k = pick([2, 3], rng), a = randInt(5, 40, rng);
  const s = k === 2 ? 2 * a + 1 : 3 * a + 3;
  return {
    prompt: `סכום של ${k === 2 ? "שני" : "שלושה"} מספרים עוקבים הוא ${s}. מה הקטן מביניהם?`,
    answer: a,
    hints: [k === 2 ? "שני עוקבים: המספר והבא אחריו" : "שלושה עוקבים: האמצעי הוא הממוצע", k === 2 ? `מורידים ${bt(1)} ומחלקים ב-${bt(2)}` : `מחלקים ב-${bt(3)} ומורידים ${bt(1)}`],
    steps: k === 2 ? [{ label: "מורידים 1:", math: `${s} − 1 = ${2 * a}` }, { label: "חצי:", math: `${2 * a} ÷ 2 = ${a}` }] : [{ label: "האמצעי:", math: `${s} ÷ 3 = ${a + 1}` }, { label: "הקטן:", math: `${a + 1} − 1 = ${a}` }],
    analogy: "כמו מדרגות צמודות — כל אחת גבוהה באחד מהקודמת",
    anim: { kind: "steps", lines: k === 2 ? [`x + x + 1 = ${s}`, `2x = ${2 * a}`, `x = ${a}`] : [`x + x + 1 + x + 2 = ${s}`, `3x = ${3 * a}`, `x = ${a}`], x: a },
  };
}

export const riddles6: TopicDef = {
  id: "g6-riddles", grade: "6", title: "חידות מספרים", style: "riddles6",
  tierNotes: ["חשבתי על מספר", "מספרים עוקבים", "מעורב"],
  tiers: [riddleQ, consecutiveQ, (rng) => oneOf(rng, riddleQ, consecutiveQ)],
};

// ------------------------------------------------------------------ מידות עשרוניות

function decMeasureQ(rng: Rng): QDef {
  const u = pick([
    { big: "מ'", small: "ס\"מ", f: 100 },
    { big: "ק\"מ", small: "מ'", f: 1000 },
    { big: "ק\"ג", small: "גרם", f: 1000 },
    { big: "ליטר", small: "מ\"ל", f: 1000 },
  ], rng);
  const v = r6(randInt(11, 99, rng) / (rng() < 0.5 ? 10 : 100));
  const down = rng() < 0.5;
  const small = r6(v * u.f);
  return down
    ? {
        prompt: `כמה ${u.small} הם ${dec(v)} ${u.big}?`,
        answer: small,
        hints: [`ב-1 ${u.big} יש ${bt(u.f)} ${u.small}`, `מזיזים את הנקודה ${u.f === 100 ? "שני" : "שלושה"} מקומות ימינה`],
        steps: [{ label: "כופלים:", math: `${dec(v)} × ${num(u.f)} = ${num(small)}` }],
        analogy: "כמו להפוך 1.5 מטר לגובה בסנטימטרים, כמו אצל הרופא",
        anim: { kind: "convert", value: v, factor: u.f, from: u.big, to: u.small, dir: "down" },
      }
    : {
        prompt: `כמה ${u.big} הם ${num(small)} ${u.small}?`,
        answer: v,
        hints: [`ב-1 ${u.big} יש ${bt(u.f)} ${u.small}`, `מזיזים את הנקודה ${u.f === 100 ? "שני" : "שלושה"} מקומות שמאלה`],
        steps: [{ label: "מחלקים:", math: `${num(small)} ÷ ${num(u.f)} = ${dec(v)}` }],
        analogy: "כמו לכתוב מרחק ריצה בקילומטרים במקום במטרים",
        anim: { kind: "convert", value: small, factor: u.f, from: u.small, to: u.big, dir: "up" },
      };
}

export const decMeasure6: TopicDef = {
  id: "g6-decmeasure", grade: "6", title: "מידות עם עשרוניים", style: "decmeasure6",
  tierNotes: ["ליחידה הקטנה", "ליחידה הגדולה", "מעורב"],
  tiers: [decMeasureQ, decMeasureQ, decMeasureQ],
};

export const GRADE6_EXTRA: TopicDef[] = [decOps6, machine6, discount6, percentWhole6, radius6, composite6, volUnits6, meanProps6, riddles6, decMeasure6];

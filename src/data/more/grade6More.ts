import { type QDef, type Rng, type TopicDef, bt, frac, gcd, ltr, num, oneOf, pick, r2, randInt } from "./kit";
import { GRADE6_EXTRA } from "./grade6Extra";

/** Grade 6 (ו׳): seven new topics, after the existing six. */

// ------------------------------------------------------------------ סדר פעולות חשבון

function orderQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  const a = randInt(2, 20, rng), b = randInt(2, 9, rng), c = randInt(2, 9, rng), d = randInt(2, 6, rng);
  let expr: string, lines: string[], notes: string[], hint2: string;
  if (kind === 1) {
    // a + b × c  or  a × b − c (c small)
    if (rng() < 0.5) {
      expr = `${a} + ${b} × ${c}`;
      lines = [expr, `${a} + ${b * c}`, `${a + b * c}`];
      notes = [`${ltr(expr)}: קודם כפל, אחר כך חיבור.`, `${ltr(`${b} × ${c} = ${b * c}`)}`, `${ltr(`${a} + ${b * c} = ${a + b * c}`)}`];
      hint2 = `${bt(`${b} × ${c}`)} קודם`;
    } else {
      const x = randInt(1, b * c - 1, rng);
      expr = `${b} × ${c} − ${x}`;
      lines = [expr, `${b * c} − ${x}`, `${b * c - x}`];
      notes = [`${ltr(expr)}: קודם כפל, אחר כך חיסור.`, `${ltr(`${b} × ${c} = ${b * c}`)}`, `${ltr(`${b * c} − ${x} = ${b * c - x}`)}`];
      hint2 = `${bt(`${b} × ${c}`)} קודם`;
    }
  } else if (kind === 2) {
    expr = `(${a} + ${b}) × ${c}`;
    lines = [expr, `${a + b} × ${c}`, `${(a + b) * c}`];
    notes = [`${ltr(expr)}: סוגריים לפני הכול.`, `${ltr(`${a} + ${b} = ${a + b}`)}`, `${ltr(`${a + b} × ${c} = ${(a + b) * c}`)}`];
    hint2 = `${bt(`${a} + ${b}`)} — מה שבסוגריים`;
  } else {
    const q = b * d;
    expr = `${a} + ${q} ÷ ${d} × ${c}`;
    lines = [expr, `${a} + ${b} × ${c}`, `${a} + ${b * c}`, `${a + b * c}`];
    notes = [`${ltr(expr)}: כפל וחילוק לפני חיבור, ומשמאל לימין.`, `${ltr(`${q} ÷ ${d} = ${b}`)}`, `${ltr(`${b} × ${c} = ${b * c}`)}`, `${ltr(`${a} + ${b * c} = ${a + b * c}`)}`];
    hint2 = `משמאל לימין: קודם ${bt(`${q} ÷ ${d}`)}`;
  }
  const answer = Number(lines[lines.length - 1]);
  return {
    prompt: expr,
    answer,
    hints: ["סדר: סוגריים, אחר כך כפל וחילוק (משמאל לימין), ובסוף חיבור וחיסור", hint2],
    steps: lines.slice(1).map((l) => ({ label: "=", math: l })),
    analogy: pick(["כמו מתכון: קודם מכינים את הבצק, ורק אחר כך אופים", "כמו להתלבש: קודם גרביים, אחר כך נעליים — הסדר משנה"], rng),
    anim: { kind: "steps", lines, notes },
  };
}

export const orderOfOps: TopicDef = {
  id: "g6-order", grade: "6", title: "סדר פעולות חשבון", style: "orderOps",
  tierNotes: ["כפל לפני חיבור / חיסור", "סוגריים", "חילוק וכפל משמאל לימין, ואז חיבור"],
  tiers: [(rng) => orderQ(rng, 1), (rng) => orderQ(rng, 2), (rng) => orderQ(rng, 3)],
};

// ------------------------------------------------------------------ חילוק שברים

function wholeByUnit(rng: Rng): QDef {
  const n = randInt(2, 5, rng), d = randInt(2, 6, rng);
  return {
    prompt: `${bt(`${n} ÷ 1/${d}`)}`,
    answer: n * d,
    hints: [`${bt(`${n} ÷ 1/${d}`)}: כמה פעמים ${bt(`1/${d}`)} נכנס ב-${bt(n)}?`, `בכל שלם יש ${bt(d)} חלקים כאלה`],
    steps: [{ label: "בכל שלם:", math: `${d} חלקים` }, { label: "ב-" + n + " שלמים:", math: `${n} × ${d} = ${n * d}` }],
    analogy: `${n} פיצות, וכל ילד מקבל ${frac(1, d)} — כמה ילדים יאכלו?`,
    anim: { kind: "fracDiv", n, f: [1, d] },
  };
}

function wholeByFrac(rng: Rng): QDef {
  const d = randInt(3, 6, rng), k = randInt(2, d - 1, rng);
  const n = pick([1, 2, 3, 4, 5, 6].filter((x) => (x * d) % k === 0 && x <= 6), rng);
  if (n === undefined || gcd(k, d) > 1) return wholeByFrac(rng);
  return {
    prompt: `${bt(`${n} ÷ ${k}/${d}`)}`,
    answer: (n * d) / k,
    hints: ["חילוק בשבר = כפל בשבר ההפוך", `${bt(`${n} × ${d}/${k}`)}`],
    steps: [{ label: "בהפוך:", math: `${n} × ${d}/${k} = ${n * d}/${k}` }, { label: "=", math: String((n * d) / k) }],
    analogy: `${n} ליטר מיץ, ממלאים בקבוקים של ${frac(k, d)} ליטר — כמה בקבוקים?`,
    anim: { kind: "fracDiv", n, f: [k, d] },
  };
}

function fracByFrac(rng: Rng): QDef {
  const d = pick([4, 6, 8, 10, 12], rng), small = pick([2, 3, 4].filter((x) => d % x === 0), rng);
  const big = randInt(1, small - 1, rng) || 1;
  // big/small ÷ 1/d  =  (big × d / small)
  if (big >= small || (big * d) % small) return fracByFrac(rng);
  const res = (big * d) / small;
  return {
    prompt: `${bt(`${big}/${small} ÷ 1/${d}`)}`,
    answer: res,
    hints: [`כמה פעמים ${bt(`1/${d}`)} נכנס ב-${bt(`${big}/${small}`)}?`, `${bt(`${big}/${small} = ?/${d}`)}`],
    steps: [{ label: "באותו מכנה:", math: `${big}/${small} = ${res}/${d}` }, { label: `כמה פעמים 1/${d}:`, math: String(res) }],
    analogy: `${frac(big, small)} מגש עוגה, ופרוסה היא ${frac(1, d)} — כמה פרוסות?`,
    anim: { kind: "fracEquiv", f: [big, small], toDen: d },
  };
}

export const fracDivide: TopicDef = {
  id: "g6-fracdiv", grade: "6", title: "חילוק שברים", style: "fracDivide",
  tierNotes: ["שלם ÷ שבר יחידה (3 ÷ 1/4)", "שלם ÷ שבר (4 ÷ 2/3)", "שבר ÷ שבר יחידה (3/4 ÷ 1/8)"],
  tiers: [wholeByUnit, (rng) => oneOf(rng, wholeByFrac, wholeByUnit), (rng) => oneOf(rng, fracByFrac, wholeByFrac)],
};

// ------------------------------------------------------------------ מעגל — היקף ושטח

function circleQ(rng: Rng, ask: "diameter" | "circumference" | "area"): QDef {
  const r = randInt(1, 10, rng);
  const thing = pick(["גלגל", "שעון קיר", "צלחת", "בריכה עגולה"], rng);
  const res = ask === "diameter" ? 2 * r : ask === "circumference" ? r2(2 * 3.14 * r) : r2(3.14 * r * r);
  return {
    prompt: ask === "diameter" ? `ל${thing} רדיוס של ${r} ס״מ. מה הקוטר?` : ask === "circumference" ? `ל${thing} רדיוס ${r} ס״מ. מה ההיקף? (${bt("π = 3.14")})` : `ל${thing} רדיוס ${r} ס״מ. מה השטח? (${bt("π = 3.14")})`,
    answer: res,
    hints:
      ask === "diameter" ? ["קוטר — מקצה לקצה דרך המרכז: שני רדיוסים", `${bt(`2 × ${r}`)}`]
        : ask === "circumference" ? ["היקף = π × קוטר (בערך פי 3.14 מהקוטר)", `הקוטר: ${bt(2 * r)}`]
          : ["שטח = π × רדיוס × רדיוס", `${bt(`${r} × ${r}`)}, ואז כפול ${bt("3.14")}`],
    steps:
      ask === "diameter" ? [{ label: "שני רדיוסים:", math: `2 × ${r} = ${2 * r}` }]
        : ask === "circumference" ? [{ label: "הקוטר:", math: `2 × ${r} = ${2 * r}` }, { label: "כפול π:", math: `3.14 × ${2 * r} = ${num(res)}` }]
          : [{ label: "רדיוס בריבוע:", math: `${r} × ${r} = ${r * r}` }, { label: "כפול π:", math: `3.14 × ${r * r} = ${num(res)}` }],
    analogy: ask === "area" ? "כמה צבע צריך כדי לצבוע את כל העיגול" : ask === "circumference" ? "כמה חוט צריך כדי להקיף את העיגול פעם אחת" : "מקל שעובר מצד לצד דרך האמצע",
    anim: { kind: "circle", r, ask },
  };
}

export const circle6: TopicDef = {
  id: "g6-circle", grade: "6", title: "מעגל — היקף ושטח", style: "circle",
  tierNotes: ["רדיוס וקוטר", "היקף (π = 3.14)", "שטח (π = 3.14)"],
  tiers: [(rng) => circleQ(rng, "diameter"), (rng) => circleQ(rng, "circumference"), (rng) => circleQ(rng, rng() < 0.7 ? "area" : "circumference")],
};

// ------------------------------------------------------------------ נפח של תיבה וקובייה

function boxQ(rng: Rng, kind: 1 | 2 | 3): QDef {
  const l = randInt(2, 7, rng), w = randInt(2, 5, rng), h = randInt(2, 5, rng);
  if (kind === 1) {
    return {
      prompt: `תיבה בנויה מקוביות: ${l} לאורך, ${w} לרוחב ו-${h} לגובה. כמה קוביות יש בשכבה התחתונה?`,
      answer: l * w,
      hints: ["השכבה התחתונה היא מלבן של קוביות: אורך × רוחב", `${bt(`${l} × ${w}`)}`],
      steps: [{ label: "שכבה:", math: `${l} × ${w} = ${l * w}` }],
      analogy: "כמו הקומה הראשונה בבניין של לגו",
      anim: { kind: "box", l, w, h, ask: "layer" },
    };
  }
  if (kind === 2) {
    const s = randInt(2, 6, rng);
    const cube = rng() < 0.4;
    const [L, Wd, Hh] = cube ? [s, s, s] : [l, w, h];
    return {
      prompt: cube ? `מה הנפח של קובייה שצלעה ${s} ס״מ (בסמ״ק)?` : `מה הנפח של תיבה ${L} × ${Wd} × ${Hh} ס״מ (בסמ״ק)?`,
      answer: L * Wd * Hh,
      hints: ["נפח = כמה קוביות של 1 ממלאות: שכבה × מספר השכבות", `שכבה: ${bt(`${L} × ${Wd}`)}`],
      steps: [{ label: "שכבה:", math: `${L} × ${Wd} = ${L * Wd}` }, { label: "כפול הגובה:", math: `${L * Wd} × ${Hh} = ${L * Wd * Hh}` }],
      analogy: cube ? "קוביית סוכר גדולה שבנויה מקוביות סוכר קטנות" : "כמה קופסאות גפרורים ממלאות ארגז",
      anim: { kind: "box", l: L, w: Wd, h: Hh, ask: "volume" },
    };
  }
  const V = l * w * h;
  return {
    prompt: `נפח של תיבה ${V} סמ״ק. האורך ${l} ס״מ והרוחב ${w} ס״מ. מה הגובה?`,
    answer: h,
    hints: ["נפח = אורך × רוחב × גובה, אז גובה = נפח ÷ (אורך × רוחב)", `השכבה: ${bt(`${l} × ${w}`)}`],
    steps: [{ label: "שכבה:", math: `${l} × ${w} = ${l * w}` }, { label: "כמה שכבות:", math: `${V} ÷ ${l * w} = ${h}` }],
    analogy: "יודעים כמה קוביות יש בסך הכול וכמה בכל קומה — כמה קומות?",
    anim: { kind: "box", l, w, h, ask: "height" },
  };
}

export const boxVolume: TopicDef = {
  id: "g6-box", grade: "6", title: "נפח של תיבה וקובייה", style: "boxVolume",
  tierNotes: ["כמה קוביות בשכבה", "נפח תיבה וקובייה", "גובה חסר לפי הנפח"],
  tiers: [(rng) => boxQ(rng, 1), (rng) => boxQ(rng, 2), (rng) => (rng() < 0.6 ? boxQ(rng, 3) : boxQ(rng, 2))],
};

// ------------------------------------------------------------------ קנה מידה

function mapQ(rng: Rng, reverse: boolean, cm: boolean): QDef {
  const k = pick(cm ? [2, 5, 10, 20, 50] : [2, 3, 5, 10], rng), d = randInt(2, 8, rng);
  const unit = cm ? "מ׳" : "ק״מ";
  const real = d * k;
  const hops = Array.from({ length: d }, (_, i) => ({ to: (i + 1) * k, label: "1 ס״מ" }));
  return reverse
    ? {
      prompt: `במפה, כל 1 ס״מ הוא ${k} ${unit} במציאות. המרחק האמיתי ${real} ${unit}. כמה ס״מ זה במפה?`,
      answer: d,
      hints: [`כל ${bt(k)} ${unit} במציאות — ס״מ אחד במפה`, `${bt(`${real} ÷ ${k}`)}`],
      steps: [{ label: "מחלקים:", math: `${real} ÷ ${k} = ${d}` }],
      analogy: "כמו לספור כמה צעדים גדולים יש בדרך ארוכה",
      anim: { kind: "nline", lo: 0, hi: real, tick: k, start: 0, hops, ask: "count", captions: [`במציאות ${ltr(`${real}`)} ${unit}.`, ...hops.map((h, i) => `${ltr(`${(i + 1)}`)} ס״מ במפה = ${ltr(`${h.to}`)} ${unit}.`), `${ltr(String(d))} ס״מ במפה.`] },
    }
    : {
      prompt: `במפה, כל 1 ס״מ הוא ${k} ${unit} במציאות. שני בתים רחוקים ${d} ס״מ במפה. כמה ${unit} ביניהם במציאות?`,
      answer: real,
      hints: [`כל ס״מ במפה שווה ${bt(k)} ${unit}`, `${bt(`${d} × ${k}`)}`],
      steps: [{ label: "כופלים:", math: `${d} × ${k} = ${real}` }],
      analogy: "מפה היא תמונה מוקטנת — כל ס״מ בה מחליף קטע גדול של דרך",
      anim: { kind: "nline", lo: 0, hi: real, tick: k, start: 0, hops, ask: "land", captions: [`${ltr(String(d))} ס״מ במפה. כל ס״מ — ${ltr(String(k))} ${unit}.`, ...hops.map((h, i) => `${ltr(`${i + 1}`)} ס״מ = ${ltr(`${h.to}`)} ${unit}.`), `במציאות: ${ltr(String(real))} ${unit}.`] },
    };
}

function ratioScale(rng: Rng): QDef {
  const k = pick([100, 200, 500, 1000], rng), d = randInt(2, 9, rng);
  const realCm = d * k;
  return {
    prompt: `קנה מידה ${bt(`1:${k}`)}. קיר באורך ${d} ס״מ בתוכנית. כמה מטרים אורכו באמת?`,
    answer: realCm / 100,
    hints: [`${bt(`1:${k}`)} — כל ס״מ בתוכנית הוא ${bt(k)} ס״מ באמת`, `${bt(`${d} × ${k}`)} ס״מ, ואז הופכים למטרים`],
    steps: [{ label: "בסנטימטרים:", math: `${d} × ${k} = ${realCm}` }, { label: "במטרים:", math: `${realCm} ÷ 100 = ${realCm / 100}` }],
    analogy: "כמו דגם של בניין: כל סנטימטר בדגם הוא הרבה סנטימטרים בבניין האמיתי",
    anim: { kind: "convert", value: realCm, factor: 100, from: "ס״מ", to: "מ׳", dir: "up" },
  };
}

export const mapScale: TopicDef = {
  id: "g6-scale", grade: "6", title: "קנה מידה — מפות ותוכניות", style: "mapScale",
  tierNotes: ["מהמפה למציאות (1 ס״מ = 5 ק״מ)", "מהמציאות למפה", "קנה מידה 1:100 בתוכנית"],
  tiers: [(rng) => mapQ(rng, false, false), (rng) => mapQ(rng, true, rng() < 0.5), (rng) => oneOf(rng, ratioScale, (r) => mapQ(r, true, false))],
};

// ------------------------------------------------------------------ דרך, מהירות וזמן

function tripQ(rng: Rng, ask: "dist" | "time" | "speed"): QDef {
  const v = pick([40, 50, 60, 70, 80, 90, 100], rng), t = randInt(2, 5, rng), dist = v * t;
  const who = pick(["רכבת", "מכונית", "משאית"], rng);
  const hops = Array.from({ length: t }, (_, i) => ({ to: (i + 1) * v, label: "שעה" }));
  if (ask === "dist") {
    return {
      prompt: `${who} נוסעת ${v} קמ״ש במשך ${t} שעות. כמה ק״מ עברה?`,
      answer: dist,
      hints: ["דרך = מהירות × זמן", `בכל שעה ${bt(v)} ק״מ, ויש ${bt(t)} שעות`],
      steps: [{ label: "דרך = מהירות × זמן:", math: `${v} × ${t} = ${dist}` }],
      analogy: "כמו לספור עמודי חשמל לאורך הכביש — בכל שעה עוד מקטע שווה",
      anim: { kind: "nline", lo: 0, hi: dist, tick: v, start: 0, hops, ask: "land", unit: "ק״מ" },
    };
  }
  if (ask === "time") {
    return {
      prompt: `${who} נוסעת ${v} קמ״ש. כמה שעות ייקח לה לעבור ${dist} ק״מ?`,
      answer: t,
      hints: ["זמן = דרך ÷ מהירות", `${bt(`${dist} ÷ ${v}`)}`],
      steps: [{ label: "זמן = דרך ÷ מהירות:", math: `${dist} ÷ ${v} = ${t}` }],
      analogy: "כמה קפיצות שוות צריך כדי לחצות את כל המגרש",
      anim: { kind: "nline", lo: 0, hi: dist, tick: v, start: 0, hops, ask: "count", unit: "ק״מ", captions: [`${ltr(String(dist))} ק״מ, ובכל שעה ${ltr(String(v))} ק״מ.`, ...hops.map((h, i) => `שעה ${i + 1}: ${ltr(String(h.to))} ק״מ.`), `${ltr(String(t))} שעות.`] },
    };
  }
  return {
    prompt: `${who} עברה ${dist} ק״מ ב-${t} שעות, באותה מהירות כל הזמן. מה המהירות בקמ״ש?`,
    answer: v,
    hints: ["מהירות = דרך ÷ זמן — כמה ק״מ בכל שעה", `${bt(`${dist} ÷ ${t}`)}`],
    steps: [{ label: "מהירות = דרך ÷ זמן:", math: `${dist} ÷ ${t} = ${v}` }],
    analogy: "מחלקים את כל הדרך לקטעים של שעה — כמה ק״מ בכל קטע?",
    anim: { kind: "steps", lines: [`${dist} ÷ ${t}`, `${v}`], notes: [`${ltr(String(dist))} ק״מ ב-${ltr(String(t))} שעות. מחלקים את הדרך לשעות.`, `${ltr(`${dist} ÷ ${t} = ${v}`)} ק״מ בכל שעה.`] },
  };
}

export const speed6: TopicDef = {
  id: "g6-speed", grade: "6", title: "דרך, מהירות וזמן", style: "speed",
  tierNotes: ["דרך = מהירות × זמן", "זמן = דרך ÷ מהירות", "מהירות = דרך ÷ זמן"],
  tiers: [(rng) => tripQ(rng, "dist"), (rng) => tripQ(rng, rng() < 0.6 ? "time" : "dist"), (rng) => tripQ(rng, rng() < 0.6 ? "speed" : "time")],
};

// ------------------------------------------------------------------ הסתברות פשוטה

const COLORS = [{ label: "אדום", tone: 0 }, { label: "סגול", tone: 1 }, { label: "צהוב", tone: 2 }, { label: "ירוק", tone: 3 }, { label: "כחול", tone: 4 }];

function diceQ(rng: Rng): QDef {
  const kinds: [string, number[]][] = [["זוגי", [1, 3, 5]], ["אי-זוגי", [0, 2, 4]], ["גדול מ-4", [4, 5]], ["קטן מ-3", [0, 1]], ["6", [5]], ["3 או 4", [2, 3]]];
  const [name, want] = pick(kinds, rng);
  const groups = [1, 2, 3, 4, 5, 6].map((f) => ({ label: String(f), count: 1, tone: 0 }));
  return {
    prompt: `מטילים קובייה. ההסתברות לקבל ${name} היא ${bt("?/6")}. מה המונה?`,
    answer: want.length,
    hints: ["הסתברות = כמה תוצאות מתאימות מתוך כל התוצאות האפשריות", "לקובייה 6 פאות. אילו מהן מתאימות?"],
    steps: [{ label: "מתאימות:", math: want.map((i) => i + 1).join(", ") }, { label: "ההסתברות:", math: `${want.length}/6` }],
    analogy: "כמו לנחש איזה מספר יצא כשכל הפאות שוות בסיכוי",
    anim: { kind: "prob", groups, want, ask: "num", den: 6, dice: true },
  };
}

function bagQ(rng: Rng, percent: boolean): QDef {
  const n = randInt(2, 3, rng);
  const totalOpts = percent ? [10, 20, 4, 5] : [6, 8, 10, 12];
  const total = pick(totalOpts, rng);
  const counts: number[] = [];
  let left = total;
  for (let i = 0; i < n - 1; i++) { const c = randInt(1, left - (n - 1 - i), rng); counts.push(c); left -= c; }
  counts.push(left);
  const groups = counts.map((c, i) => ({ ...COLORS[i], count: c }));
  const w = randInt(0, n - 1, rng);
  const pct = (counts[w] / total) * 100;
  if (percent && !Number.isInteger(pct)) return bagQ(rng, percent);
  const list = groups.map((g) => `${g.count} ${g.label === "אדום" ? "אדומים" : g.label === "סגול" ? "סגולים" : g.label === "צהוב" ? "צהובים" : g.label === "ירוק" ? "ירוקים" : "כחולים"}`).join(", ");
  return {
    prompt: percent ? `בשקית ${list}. מוציאים כדור אחד בלי להסתכל. מה ההסתברות לכדור ${groups[w].label}, באחוזים?` : `בשקית ${list}. מוציאים כדור אחד בלי להסתכל. ההסתברות לכדור ${groups[w].label} היא ${bt(`?/${total}`)}. מה המונה?`,
    answer: percent ? pct : counts[w],
    hints: ["הסתברות = כדורים מתאימים מתוך כל הכדורים", `כל הכדורים: ${bt(counts.join(" + "))}`],
    steps: [{ label: "כל הכדורים:", math: `${counts.join(" + ")} = ${total}` }, { label: "ההסתברות:", math: percent ? `${counts[w]}/${total} = ${pct}%` : `${counts[w]}/${total}` }],
    analogy: "יותר כדורים מצבע מסוים — יותר סיכוי לשלוף אותו",
    anim: { kind: "prob", groups, want: [w], ask: percent ? "percent" : "num", den: total },
  };
}

export const probability6: TopicDef = {
  id: "g6-prob", grade: "6", title: "הסתברות פשוטה", style: "prob6",
  tierNotes: ["קובייה: ?/6", "שקית כדורים: ?/סך הכול", "שקית כדורים — באחוזים"],
  tiers: [diceQ, (rng) => oneOf(rng, (r) => bagQ(r, false), diceQ), (rng) => bagQ(rng, true)],
};

// docs/features/curriculum-topics-2: more, after these.
export const GRADE6_MORE: TopicDef[] = [orderOfOps, fracDivide, circle6, boxVolume, mapScale, speed6, probability6, ...GRADE6_EXTRA];

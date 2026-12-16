import { type QDef, type Rng, type TopicDef, bt, lcm, num, oneOf, pick, randInt } from "./kit";
import { roundQ } from "./grade3Extra";

/** Grade 4 (ד׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). */

const SIGNS = ["<", "=", ">"] as const;

// ------------------------------------------------------------------ עיגול ואומדן

function estimateQ(rng: Rng): QDef {
  const near = (k: number) => 1000 * k + pick([-1, 1], rng) * randInt(5, 60, rng);
  const ka = randInt(2, 9, rng), kb = randInt(1, 9, rng), sub = rng() < 0.4 && ka > kb;
  const a = near(ka), b = near(kb);
  const est = sub ? 1000 * (ka - kb) : 1000 * (ka + kb);
  return {
    prompt: `בערך כמה זה ${num(a)} ${sub ? "−" : "+"} ${num(b)}? עגלו כל מספר לאלפים, ואז חשבו.`,
    answer: est,
    hints: ["כל מספר קרוב מאוד לאלפים שלמים", `לאיזה אלף שלם קרוב ${bt(a)}?`],
    steps: [{ label: "מעגלים:", math: `${num(a)} ≈ ${num(1000 * ka)}, ${num(b)} ≈ ${num(1000 * kb)}` }, { label: "מחשבים בערך:", math: `${num(1000 * ka)} ${sub ? "−" : "+"} ${num(1000 * kb)} = ${num(est)}` }],
    analogy: "כמו לבדוק מהר בסופר אם הכסף בארנק מספיק — בלי לחשב כל אגורה",
    anim: { kind: "steps", lines: [`${1000 * ka} ${sub ? "−" : "+"} ${1000 * kb}`, String(est)] },
  };
}

export const estimate4: TopicDef = {
  id: "g4-estimate", grade: "4", title: "עיגול ואומדן", style: "estimate4",
  tierNotes: ["עיגול לאלפים", "עיגול לעשרות אלפים", "אומדן של חיבור וחיסור"],
  tiers: [(rng) => roundQ(rng, 1000, 100000, "כמו כשאומרים שבאו \"בערך אלף איש\" להופעה — לא סופרים כל אחד"), (rng) => roundQ(rng, 10000, 1000000, "כמו כשאומרים שבאו \"בערך אלף איש\" להופעה — לא סופרים כל אחד"), estimateQ],
};

// ------------------------------------------------------------------ שבר מכמות

const FRACS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [5, 6], [1, 8], [3, 8], [1, 10], [3, 10]];

function fracOfQ(rng: Rng, unit: boolean): QDef {
  const f = pick(FRACS.filter(([a]) => (unit ? a === 1 : a > 1)), rng);
  const n = f[1] * randInt(2, Math.floor(60 / f[1]), rng);
  const part = n / f[1];
  const thing = pick([["בכיתה", "ילדים", "הם בנות"], ["בשקית", "סוכריות", "בטעם תות"], ["בספרייה", "ספרים", "ספרי הרפתקאות"]], rng);
  return {
    prompt: `${thing[0]} ${n} ${thing[1]}. ${f[0]}/${f[1]} מהם ${thing[2]}. כמה זה?`,
    answer: part * f[0],
    hints: [`קודם מחלקים את ${bt(n)} ל-${bt(f[1])} חלקים שווים`, f[0] === 1 ? "חלק אחד — זו התשובה" : `ואז לוקחים ${bt(f[0])} חלקים כאלה`],
    steps: [{ label: "חלק אחד:", math: `${n} ÷ ${f[1]} = ${part}` }, ...(f[0] > 1 ? [{ label: `${f[0]} חלקים:`, math: `${part} × ${f[0]} = ${part * f[0]}` }] : [])],
    analogy: "כמו לחתוך פיצה לחלקים שווים ולספור כמה משולשים לקחת",
    anim: { kind: "fracOf", n, f },
  };
}

function wholeTimesFracQ(rng: Rng): QDef {
  const f = pick(FRACS.filter(([a]) => a > 1), rng);
  const k = randInt(2, 6, rng), n = f[1] * k;
  return {
    prompt: `${n} × ${f[0]}/${f[1]}`,
    answer: k * f[0],
    hints: [`כפל בשבר הוא כמו ${bt(`${f[0]}/${f[1]}`)} מ-${bt(n)}`, `מחלקים את ${bt(n)} ב-${bt(f[1])}, ואז כופלים ב-${bt(f[0])}`],
    steps: [{ label: "מחלקים במכנה:", math: `${n} ÷ ${f[1]} = ${k}` }, { label: "כופלים במונה:", math: `${k} × ${f[0]} = ${k * f[0]}` }],
    analogy: `${n} עוגיות, ולוקחים ${f[0]} מכל ${f[1]}`,
    anim: { kind: "fracOf", n, f },
  };
}

export const fracOf4: TopicDef = {
  id: "g4-fracof", grade: "4", title: "שבר מכמות וכפל בשבר", style: "fracof4",
  tierNotes: ["חצי, שליש, רבע מכמות", "3/4 מכמות", "מספר שלם כפול שבר"],
  tiers: [(rng) => fracOfQ(rng, true), (rng) => fracOfQ(rng, false), (rng) => oneOf(rng, (r) => fracOfQ(r, false), wholeTimesFracQ)],
};

// ------------------------------------------------------------------ השוואת שברים: < = >

function fracSignQ(rng: Rng, sameNum: boolean): QDef {
  let a: [number, number], b: [number, number];
  if (sameNum) {
    const n = randInt(1, 3, rng), d1 = randInt(n + 1, 10, rng), d2 = randInt(n + 1, 10, rng);
    a = [n, d1]; b = [n, d2];
  } else {
    a = pick(FRACS, rng); b = pick(FRACS, rng);
  }
  const den = lcm(a[1], b[1]);
  if (den > 24) return fracSignQ(rng, sameNum);
  const x = (a[0] * den) / a[1], y = (b[0] * den) / b[1];
  const answer = x < y ? 0 : x === y ? 1 : 2;
  return {
    prompt: `השלימו את הסימן: ${bt(`${a[0]}/${a[1]} __ ${b[0]}/${b[1]}`)}`,
    options: SIGNS,
    answer,
    animValue: Math.max(x, y),
    hints: sameNum ? ["אותו מונה: כמה שיותר חלקים — כל חלק קטן יותר", `מה גדול יותר, חלק אחד מתוך ${bt(a[1])} או מתוך ${bt(b[1])}?`] : [`מביאים למכנה משותף ${bt(den)}`, "אחר כך משווים רק את המונים"],
    steps: [
      { label: `במכנה ${den}:`, math: `${a[0]}/${a[1]} = ${x}/${den}, ${b[0]}/${b[1]} = ${y}/${den}` },
      { label: "הסימן:", math: `${a[0]}/${a[1]} ${SIGNS[answer]} ${b[0]}/${b[1]}` },
    ],
    analogy: "כמו להשוות שתי חתיכות עוגה — חותכים את שתי העוגות לאותו מספר חלקים",
    anim: { kind: "fracCompare", a, b, den },
  };
}

function fracOnLineQ(rng: Rng): QDef {
  const d = pick([2, 3, 4, 5, 6, 8, 10], rng), n = randInt(1, d - 1, rng);
  return {
    prompt: `ישר המספרים מ-0 עד 1 מחולק ל-${d} חלקים שווים. נקודה עומדת על השנת ה-${n}. מה המונה של השבר שלה, במכנה ${d}?`,
    answer: n,
    hints: [`כל קפיצה היא ${bt(`1/${d}`)}`, "סופרים את הקפיצות מ-0"],
    steps: [{ label: `${n} קפיצות של 1/${d}:`, math: `${n}/${d}` }],
    analogy: "כמו סרגל: כל שנתה קטנה היא חלק מהמטר",
    anim: { kind: "nline", lo: 0, hi: d, tick: 1, start: 0, hops: Array.from({ length: n }, (_, i) => ({ to: i + 1, label: `1/${d}` })), ask: "count" },
  };
}

export const fracCompare4: TopicDef = {
  id: "g4-fraccmp", grade: "4", title: "שברים על ישר המספרים: < = >", style: "fraccmp4",
  tierNotes: ["איפה השבר על הישר", "אותו מונה — < = >", "מכנים שונים — < = >"],
  tiers: [fracOnLineQ, (rng) => fracSignQ(rng, true), (rng) => fracSignQ(rng, false)],
};

// ------------------------------------------------------------------ סימטריה ואלכסונים

const SYM: { name: string; axes: number; diag: number }[] = [
  { name: "ריבוע", axes: 4, diag: 2 },
  { name: "מלבן (שאינו ריבוע)", axes: 2, diag: 2 },
  { name: "מעוין (שאינו ריבוע)", axes: 2, diag: 2 },
  { name: "משולש שווה צלעות", axes: 3, diag: 0 },
  { name: "משולש שווה שוקיים", axes: 1, diag: 0 },
  { name: "מקבילית (שאינה מלבן)", axes: 0, diag: 2 },
  { name: "מחומש משוכלל", axes: 5, diag: 5 },
  { name: "משושה משוכלל", axes: 6, diag: 9 },
];

function axesQ(rng: Rng): QDef {
  const s = pick(SYM.slice(0, 6), rng);
  return {
    prompt: `כמה צירי סימטריה יש ל${s.name}?`,
    answer: s.axes,
    hints: ["ציר סימטריה מקפל את הצורה לשני חצאים שמתלכדים", "מנסים לקפל: לאורך, לרוחב ובאלכסון"],
    steps: [{ label: s.axes ? `סופרים את הקיפולים שבהם החצאים מתלכדים: ${s.axes}.` : "אין קיפול שבו החצאים מתלכדים." }],
    analogy: "כמו פרפר — הכנף הימנית היא תמונת מראה של השמאלית",
    anim: { kind: "steps", lines: [String(s.axes)], title: s.name },
  };
}

function diagQ(rng: Rng): QDef {
  const n = randInt(4, 8, rng);
  const d = (n * (n - 3)) / 2;
  const name = { 4: "מרובע", 5: "מחומש", 6: "משושה", 7: "משובע", 8: "מתומן" }[n];
  return {
    prompt: `כמה אלכסונים יש ל${name}?`,
    answer: d,
    hints: ["אלכסון מחבר שני קדקודים שאינם שכנים", `מכל קדקוד יוצאים ${bt(n - 3)} אלכסונים — אבל כל אלכסון נספר פעמיים`],
    steps: [{ label: `מכל קדקוד יוצאים ${n - 3} אלכסונים:`, math: `${n} × ${n - 3} = ${n * (n - 3)}` }, { label: "כל אלכסון נספר פעמיים:", math: `${n * (n - 3)} ÷ 2 = ${d}` }],
    analogy: "כמו לחבר בחוטים כל שתי פינות בחדר שאינן קיר משותף",
    anim: { kind: "steps", lines: [`${n} × ${n - 3} ÷ 2`, `${n * (n - 3)} ÷ 2`, String(d)] },
  };
}

function whichSymQ(rng: Rng): QDef {
  const pool = [...SYM.slice(0, 6)].sort(() => rng() - 0.5).slice(0, 4);
  const best = pool.reduce((m, s) => (s.axes > m.axes ? s : m), pool[0]);
  if (pool.filter((s) => s.axes === best.axes).length > 1) return whichSymQ(rng);
  return {
    prompt: "לאיזו צורה יש הכי הרבה צירי סימטריה?",
    options: pool.map((s) => s.name),
    answer: pool.indexOf(best),
    animValue: best.axes,
    hints: ["סופרים צירי סימטריה לכל צורה", "ככל שהצורה \"מסודרת\" יותר — יש לה יותר צירים"],
    steps: pool.map((s) => ({ label: `${s.name}: ${s.axes} צירים.` })),
    analogy: "כמו לבדוק כמה דרכים יש לקפל מפית כך שהחצאים ייפגשו",
    anim: { kind: "chart", labels: pool.map((s) => s.name), values: pool.map((s) => s.axes), ask: "max" },
  };
}

export const symmetry4: TopicDef = {
  id: "g4-symmetry", grade: "4", title: "סימטריה ואלכסונים", style: "symmetry4",
  tierNotes: ["כמה צירי סימטריה", "למי הכי הרבה — בוחרים", "כמה אלכסונים במצולע"],
  tiers: [axesQ, whichSymQ, (rng) => oneOf(rng, diagQ, axesQ)],
};

// ------------------------------------------------------------------ יחידות אורך ומשקל

const UNITS: { from: string; to: string; factor: number }[] = [
  { from: "מ'", to: "ס\"מ", factor: 100 },
  { from: "ס\"מ", to: "מ\"מ", factor: 10 },
  { from: "ק\"מ", to: "מ'", factor: 1000 },
  { from: "ק\"ג", to: "גרם", factor: 1000 },
  { from: "ליטר", to: "מ\"ל", factor: 1000 },
];

function convertQ(rng: Rng, up: boolean): QDef {
  const u = pick(UNITS, rng), v = randInt(2, 9, rng) * (rng() < 0.5 ? 1 : randInt(2, 5, rng));
  const big = v, small = v * u.factor;
  return up
    ? {
        prompt: `כמה ${u.from} הם ${num(small)} ${u.to}?`,
        answer: big,
        hints: [`ב-1 ${u.from} יש ${bt(u.factor)} ${u.to}`, `כמה פעמים ${bt(u.factor)} נכנס ב-${bt(small)}?`],
        steps: [{ label: "מחלקים:", math: `${small} ÷ ${u.factor} = ${big}` }],
        analogy: "יחידה גדולה — צריך פחות ממנה. כמו שטרות במקום מטבעות",
        anim: { kind: "convert", value: small, factor: u.factor, from: u.to, to: u.from, dir: "up" },
      }
    : {
        prompt: `כמה ${u.to} הם ${big} ${u.from}?`,
        answer: small,
        hints: [`ב-1 ${u.from} יש ${bt(u.factor)} ${u.to}`, `כופלים את ${bt(big)} ב-${bt(u.factor)}`],
        steps: [{ label: "כופלים:", math: `${big} × ${u.factor} = ${small}` }],
        analogy: "יחידה קטנה — צריך הרבה ממנה. כמו לפרוט שטר למטבעות",
        anim: { kind: "convert", value: big, factor: u.factor, from: u.from, to: u.to, dir: "down" },
      };
}

function unitSignQ(rng: Rng): QDef {
  const u = pick(UNITS, rng), a = randInt(2, 9, rng);
  const b = a * u.factor + pick([-1, 0, 1], rng) * (u.factor / 10) * randInt(1, 5, rng);
  const big = a * u.factor, answer = big > b ? 0 : big < b ? 1 : 2;
  const labels = [`${a} ${u.from}`, `${num(b)} ${u.to}`];
  return {
    prompt: `מה יותר: ${labels[0]} או ${labels[1]}?`,
    options: [...labels, "שווים"],
    answer,
    animValue: Math.max(big, b),
    hints: ["קודם הופכים לאותה יחידה", `${bt(a)} ${u.from} הם כמה ${u.to}?`],
    steps: [{ label: `הופכים ל${u.to}:`, math: `${a} × ${u.factor} = ${big}` }, { label: big === b ? "יצא אותו דבר — שווים." : `${num(Math.max(big, b))} יותר מ-${num(Math.min(big, b))}.` }],
    analogy: "קודם הופכים לאותה יחידה, ורק אז משווים",
    anim: { kind: "chart", labels, values: [big, b], ask: "max" },
  };
}

export const units4: TopicDef = {
  id: "g4-units", grade: "4", title: "יחידות מידה: אורך, משקל ונפח", style: "units4",
  tierNotes: ["מיחידה גדולה לקטנה", "מיחידה קטנה לגדולה", "< = > ביחידות שונות"],
  tiers: [(rng) => convertQ(rng, false), (rng) => convertQ(rng, true), (rng) => oneOf(rng, unitSignQ, (r) => convertQ(r, rng() < 0.5))],
};

// ------------------------------------------------------------------ לוח שנה וזמן

const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

function weekdayQ(rng: Rng): QDef {
  const d = randInt(0, 6, rng), k = randInt(8, 20, rng), end = (d + k) % 7;
  const opts = [end, (end + 1) % 7, (end + 6) % 7, (end + 3) % 7].sort((a, b) => a - b);
  return {
    prompt: `היום יום ${DAYS[d]}. איזה יום יהיה בעוד ${k} ימים?`,
    options: opts.map((i) => `יום ${DAYS[i]}`),
    answer: opts.indexOf(end),
    animValue: k % 7,
    hints: [`בעוד ${bt(7)} ימים — שוב אותו יום בשבוע`, `כמה נשאר אחרי שמורידים שבועות שלמים מ-${bt(k)}?`],
    steps: [{ label: "מורידים שבועות שלמים:", math: `${k} − ${7 * Math.floor(k / 7)} = ${k % 7}` }, { label: `${k % 7} ימים אחרי יום ${DAYS[d]}: יום ${DAYS[end]}.` }],
    analogy: "השבוע הוא כמו גלגל ענק — אחרי שבת חוזרים לראשון",
    anim: { kind: "steps", lines: [`${k} − ${7 * Math.floor(k / 7)}`, String(k % 7)] },
  };
}

function daysQ(rng: Rng): QDef {
  const w = randInt(2, 8, rng), extra = randInt(0, 6, rng);
  return {
    prompt: `כמה ימים יש ב-${w} שבועות${extra ? ` ועוד ${extra} ימים` : ""}?`,
    answer: 7 * w + extra,
    hints: [`בשבוע יש ${bt(7)} ימים`, `כופלים ב-${bt(w)}${extra ? " ומוסיפים את הימים" : ""}`],
    steps: [{ label: "השבועות:", math: `${w} × 7 = ${7 * w}` }, ...(extra ? [{ label: "ועוד הימים:", math: `${7 * w} + ${extra} = ${7 * w + extra}` }] : [])],
    analogy: "כמו לספור דפים בלוח שנה, שבוע אחרי שבוע",
    anim: { kind: "steps", lines: extra ? [`${w} × 7 + ${extra}`, `${7 * w} + ${extra}`, String(7 * w + extra)] : [`${w} × 7`, String(7 * w)] },
  };
}

function monthsQ(rng: Rng): QDef {
  const y = randInt(1, 4, rng), m = randInt(0, 11, rng);
  return {
    prompt: `כמה חודשים יש ב-${y === 1 ? "שנה" : `${y} שנים`}${m ? ` ו-${m} חודשים` : ""}?`,
    answer: 12 * y + m,
    hints: [`בשנה יש ${bt(12)} חודשים`, `כופלים ב-${bt(y)}${m ? " ומוסיפים" : ""}`],
    steps: [{ label: "השנים:", math: `${y} × 12 = ${12 * y}` }, ...(m ? [{ label: "ועוד:", math: `${12 * y} + ${m} = ${12 * y + m}` }] : [])],
    analogy: "כמו לספור יומולדות של חודשים",
    anim: { kind: "steps", lines: m ? [`${y} × 12 + ${m}`, `${12 * y} + ${m}`, String(12 * y + m)] : [`${y} × 12`, String(12 * y)] },
  };
}

export const calendar4: TopicDef = {
  id: "g4-calendar", grade: "4", title: "לוח שנה: ימים, שבועות וחודשים", style: "calendar4",
  tierNotes: ["ימים בשבועות", "חודשים בשנים", "איזה יום יהיה — בוחרים"],
  tiers: [(rng) => oneOf(rng, daysQ, monthsQ), monthsQ, weekdayQ],
};

// ------------------------------------------------------------------ דיאגרמת עוגה

function pieQ(rng: Rng): QDef {
  const total = pick([20, 24, 40, 60, 12, 36], rng);
  const parts: [string, [number, number]][] = pick([
    [["כדורגל", [1, 2]], ["כדורסל", [1, 4]], ["שחייה", [1, 4]]],
    [["כלב", [1, 3]], ["חתול", [1, 3]], ["דג", [1, 3]]],
    [["תפוז", [1, 2]], ["ענבים", [1, 3]], ["אבטיח", [1, 6]]],
    [["אדום", [1, 4]], ["כחול", [1, 2]], ["ירוק", [1, 4]]],
  ] as [string, [number, number]][][], rng);
  const i = randInt(0, 2, rng), [name, f] = parts[i];
  if (total % f[1]) return pieQ(rng);
  const desc = parts.map(([l, [a, b]]) => `${l} — ${a === 1 && b === 2 ? "חצי" : a === 1 && b === 4 ? "רבע" : a === 1 && b === 3 ? "שליש" : `${a}/${b}`}`).join(", ");
  return {
    prompt: `${total} ילדים בחרו. בדיאגרמת העוגה: ${desc}. כמה ילדים בחרו ${name}?`,
    answer: total / f[1],
    hints: ["כל העוגה היא כל הילדים", `${f[1] === 2 ? "חצי" : f[1] === 4 ? "רבע" : f[1] === 3 ? "שליש" : `חלק מתוך ${f[1]}`} מ-${bt(total)} — מחלקים`],
    steps: [{ label: "החלק מתוך כולם:", math: `${total} ÷ ${f[1]} = ${total / f[1]}` }],
    analogy: "כמו עוגה שחותכים לפי כמה כל אחד אוהב",
    anim: { kind: "fracOf", n: total, f },
  };
}

export const pie4: TopicDef = {
  id: "g4-pie", grade: "4", title: "דיאגרמת עוגה", style: "pie4",
  tierNotes: ["חצי ורבע מהעוגה", "שליש ושישית", "מעורב"],
  tiers: [pieQ, pieQ, pieQ],
};

// ------------------------------------------------------------------ חידות ספרות

function digitRiddleQ(rng: Rng): QDef {
  const t = randInt(2, 9, rng), u = randInt(0, 9, rng);
  if (t === u) return digitRiddleQ(rng);
  const n = 10 * t + u, diff = t - u;
  return {
    prompt: `מספר דו-ספרתי: סכום הספרות שלו ${t + u}, וספרת העשרות ${diff > 0 ? `גדולה ב-${diff}` : `קטנה ב-${-diff}`} מספרת היחידות. מהו?`,
    answer: n,
    hints: ["מנסים זוגות ספרות שהסכום שלהן מתאים", `מבין הזוגות — באיזה ההפרש בין הספרות הוא ${bt(Math.abs(diff))}?`],
    steps: [{ label: `העשרות ${t}, היחידות ${u}:`, math: `${t} + ${u} = ${t + u}` }, { label: "המספר:", math: `${t} × 10 + ${u} = ${n}` }],
    analogy: "כמו בלש שמצמצם חשודים, רמז אחרי רמז",
    anim: { kind: "steps", lines: [`${t} × 10 + ${u}`, `${10 * t} + ${u}`, String(n)] },
  };
}

function biggestQ(rng: Rng): QDef {
  const ds = Array.from({ length: 4 }, () => randInt(0, 9, rng));
  if (new Set(ds).size < 4 || ds.every((d) => d === 0)) return biggestQ(rng);
  const small = rng() < 0.4;
  const sorted = [...ds].sort((a, b) => (small ? a - b : b - a));
  if (small && sorted[0] === 0) { const k = sorted.findIndex((d) => d > 0); [sorted[0], sorted[k]] = [sorted[k], sorted[0]]; }
  const n = Number(sorted.join(""));
  return {
    prompt: `מהספרות ${ds.join(", ")} (כל אחת פעם אחת) — מה המספר ה${small ? "קטן" : "גדול"} ביותר בן 4 ספרות?`,
    answer: n,
    hints: [small ? "שמים את הספרה הקטנה בעמודה הגבוהה" : "שמים את הספרה הגדולה בעמודה הגבוהה", small ? "אבל אי אפשר להתחיל ב-0" : "ממשיכים בסדר יורד"],
    steps: [{ label: "מסדרים את הספרות:", math: sorted.join(" ") }, { label: "המספר:", math: num(n) }],
    analogy: "כמו לסדר שחקנים לפי גובה — הגבוה עומד ראשון",
    anim: { kind: "placeTable", n, exps: [3, 2, 1, 0], ask: { type: "build" } },
  };
}

function divisibleQ(rng: Rng): QDef {
  const by = pick([3, 9] as const, rng);
  const n = randInt(100, 9999, rng);
  const s = String(n).split("").reduce((a, d) => a + Number(d), 0);
  return {
    prompt: `האם ${num(n)} מתחלק ב-${by}?`,
    options: ["כן", "לא"],
    answer: n % by === 0 ? 0 : 1,
    animValue: s,
    hints: [`מחברים את הספרות של ${bt(n)}`, `אם הסכום מתחלק ב-${bt(by)} — גם המספר`],
    steps: [{ label: "סכום הספרות:", math: `${String(n).split("").join(" + ")} = ${s}` }, { label: s % by === 0 ? `${s} מתחלק ב-${by} — כן.` : `${s} לא מתחלק ב-${by} — לא.` }],
    analogy: "כמו טריק קסמים: הספרות מגלות את הסוד של המספר",
    anim: { kind: "digitSum", n, by, ask: "sum" },
  };
}

export const riddles4: TopicDef = {
  id: "g4-riddles", grade: "4", title: "חידות ספרות", style: "riddles4",
  tierNotes: ["הכי גדול והכי קטן מספרות", "מתחלק ב-3 או ב-9? כן או לא", "חידת ספרות"],
  tiers: [biggestQ, divisibleQ, digitRiddleQ],
};

// ------------------------------------------------------------------ שארית בבעיות

function remainderStoryQ(rng: Rng): QDef {
  const per = randInt(3, 9, rng), groups = randInt(3, 12, rng), rem = randInt(1, per - 1, rng);
  const total = per * groups + rem, up = rng() < 0.5;
  return {
    prompt: up ? `${total} ילדים יוצאים לטיול. בכל רכב ${per} מקומות. כמה רכבים צריך?` : `יש ${total} עוגיות. אורזים ${per} בכל קופסה. כמה קופסאות מלאות יהיו?`,
    answer: up ? groups + 1 : groups,
    hints: [`מחלקים ${bt(total)} ב-${bt(per)}`, up ? "מה עושים עם הילדים שנשארו? לא משאירים אף אחד!" : "קופסה שלא התמלאה — לא נחשבת"],
    steps: [{ label: "מחלקים:", math: `${total} = ${per} × ${groups} + ${rem}` }, { label: up ? "השארית צריכה עוד רכב:" : "רק הקופסאות המלאות:", math: up ? `${groups} + 1 = ${groups + 1}` : String(groups) }],
    analogy: up ? "גם נוסע אחרון שנשאר בתחנה צריך מקום ברכב" : "עוגיות שנשארו בחוץ — הן לא קופסה",
    anim: { kind: "steps", lines: up ? [`${groups} + 1`, String(groups + 1)] : [`(${total} − ${rem}) ÷ ${per}`, String(groups)] },
  };
}

function multiStepQ(rng: Rng): QDef {
  const price = randInt(12, 45, rng), k = randInt(3, 8, rng), pay = 50 * Math.ceil((price * k + 1) / 50);
  return {
    prompt: `${k} כרטיסים לסרט, כל אחד ${price} ש"ח. משלמים ${pay} ש"ח. כמה עודף?`,
    answer: pay - price * k,
    hints: ["קודם המחיר של כל הכרטיסים", `ואז מה שנשאר מ-${bt(pay)}`],
    steps: [{ label: "כל הכרטיסים:", math: `${k} × ${price} = ${k * price}` }, { label: "העודף:", math: `${pay} − ${k * price} = ${pay - k * price}` }],
    analogy: "כמו בקופה: קודם סוכמים את הקנייה, אחר כך מחזירים עודף",
    anim: { kind: "steps", lines: [`${pay} − ${k} × ${price}`, `${pay} − ${k * price}`, String(pay - k * price)] },
  };
}

export const stories4: TopicDef = {
  id: "g4-stories", grade: "4", title: "בעיות בכמה שלבים ושארית", style: "stories4",
  tierNotes: ["כפל ואז חיסור", "מה עושים עם השארית", "מעורב"],
  tiers: [multiStepQ, remainderStoryQ, (rng) => oneOf(rng, multiStepQ, remainderStoryQ)],
};

export const GRADE4_EXTRA: TopicDef[] = [estimate4, fracOf4, fracCompare4, symmetry4, units4, calendar4, pie4, riddles4, stories4];

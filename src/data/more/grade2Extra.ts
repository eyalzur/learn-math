import type { QuadShape } from "../moreAnim";
import { type QDef, type Rng, type TopicDef, bt, ltr, num, oneOf, pick, randInt } from "./kit";

/** Grade 2 (ב׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). Numbers up to 1,000. */

const SIGNS = ["<", "=", ">"] as const;
const signOf = (l: number, r: number) => (l < r ? 0 : l === r ? 1 : 2);
const PLACE: Record<number, string> = { 2: "המאות", 1: "העשרות", 0: "היחידות" };

/** "__ < __" with a bar picture of both sides. */
export function signQ(ls: string, l: number, rs: string, r: number, analogy: string): QDef {
  const answer = signOf(l, r);
  const calc = (s: string) => /[+−×÷]/.test(s);
  return {
    prompt: `השלימו את הסימן: ${bt(`${ls} __ ${rs}`)}`,
    options: SIGNS,
    answer,
    animValue: Math.max(l, r),
    hints: ["הצד הפתוח של הסימן פונה אל הגדול", calc(ls) || calc(rs) ? "קודם מחשבים כל צד לבד, ואז משווים" : "משווים קודם את הספרה השמאלית"],
    steps: [
      ...(calc(ls) ? [{ label: "צד שמאל:", math: `${ls} = ${num(l)}` }] : []),
      ...(calc(rs) ? [{ label: "צד ימין:", math: `${rs} = ${num(r)}` }] : []),
      { label: l === r ? "שני הצדדים שווים:" : "הסימן:", math: `${ls} ${SIGNS[answer]} ${rs}` },
    ],
    analogy,
    anim: { kind: "chart", labels: [ls, rs], values: [l, r], ask: "max" },
  };
}

// ------------------------------------------------------------------ מספרים עד 1,000

function digitQ(rng: Rng): QDef {
  const n = randInt(101, 999, rng), e = randInt(0, 2, rng), d = Math.floor(n / 10 ** e) % 10;
  if (d === 0) return digitQ(rng);
  const value = e > 0 && rng() < 0.5;
  return {
    prompt: value ? `מה הערך של הספרה ${d} במספר ${n}?` : `מה ספרת ${PLACE[e]} במספר ${n}?`,
    answer: value ? d * 10 ** e : d,
    hints: ["מימין: יחידות, אחר כך עשרות, ואז מאות", value ? `באיזו עמודה עומדת הספרה ${bt(d)}?` : `סופרים עמודות מימין במספר ${bt(n)}`],
    steps: value ? [{ label: `הספרה ${d} בעמודת ${PLACE[e]}.` }, { label: "הערך שלה:", math: `${d} × ${10 ** e} = ${d * 10 ** e}` }] : [{ label: `בעמודת ${PLACE[e]}:`, math: String(d) }],
    analogy: "כמו שטרות של 100, מטבעות של 10 ומטבעות של 1 — הספרה אומרת כמה מכל אחד",
    anim: { kind: "placeTable", n, exps: [2, 1, 0], ask: { type: value ? "value" : "digit", exp: e } },
  };
}

function buildQ(rng: Rng): QDef {
  const h = randInt(1, 9, rng), t = randInt(0, 9, rng), u = randInt(0, 9, rng);
  const n = 100 * h + 10 * t + u;
  const parts = [`${h} מאות`, ...(t ? [`${t} עשרות`] : []), ...(u ? [`${u} יחידות`] : [])];
  return {
    prompt: `איזה מספר יש בו ${parts.join(", ")}?`,
    answer: n,
    hints: ["כל חלק נכנס לעמודה שלו: מאות, עשרות, יחידות", "עמודה שאין לה כלום — כותבים בה 0"],
    steps: [{ label: "מחברים:", math: `${100 * h} + ${10 * t} + ${u} = ${n}` }],
    analogy: "כמו לבנות מגדל: קופסאות של 100, מוטות של 10 וקוביות בודדות",
    anim: { kind: "placeTable", n, exps: [2, 1, 0], ask: { type: "build" } },
  };
}

export const n1000: TopicDef = {
  id: "g2-n1000", grade: "2", title: "מספרים עד 1,000", style: "n1000",
  tierNotes: ["מה הספרה בעמודה", "בונים מספר ממאות, עשרות ויחידות", "גדול, קטן או שווה"],
  tiers: [digitQ, buildQ, (rng) => {
    const a = randInt(102, 998, rng);
    const rev = Number(String(a).split("").reverse().join(""));
    const b = rng() < 0.4 && rev >= 100 ? rev : rng() < 0.15 ? a : randInt(100, 999, rng);
    return signQ(String(a), a, String(b), b, "משווים קודם את המאות — מי שיש לו יותר שטרות של 100 עשיר יותר");
  }],
};

// ------------------------------------------------------------------ קפיצות של 10, 20, 50 ו-100

function hopQ(rng: Rng): QDef {
  const step = pick([10, 20, 50, 100], rng);
  const start = step * randInt(1, Math.floor(900 / step) - 4, rng) + (step === 100 ? pick([0, 50], rng) : 0);
  const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
  const gap = randInt(2, 4, rng);
  const shown = terms.map((t, i) => (i === gap ? "__" : String(t))).join(", ");
  return {
    prompt: `איזה מספר חסר? ${ltr(shown)}`,
    answer: terms[gap],
    hints: ["בודקים בכמה עולים כל פעם", `מ-${bt(terms[0])} ל-${bt(terms[1])} — בכמה עלינו?`],
    steps: [{ label: `כל פעם עולים ב-${step}.` }, { label: "המספר החסר:", math: `${terms[gap - 1]} + ${step} = ${terms[gap]}` }],
    analogy: "כמו לספור שטרות של אותו סכום, אחד אחרי השני",
    anim: { kind: "nline", lo: terms[gap - 1] - step, hi: terms[gap] + step, tick: step, start: terms[gap - 1], hops: [{ to: terms[gap], label: `+${step}` }], ask: "land" },
  };
}

function mistakeQ(rng: Rng): QDef {
  const step = pick([2, 4, 5, 10, 20], rng);
  const start = step * randInt(1, 15, rng);
  const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
  const w = randInt(1, 4, rng);
  const shownTerms = terms.map((t, i) => (i === w ? t + pick([-2, 2, 1, -1], rng) * (step >= 10 ? 5 : 1) : t));
  if (shownTerms[w] === terms[w] || new Set(shownTerms).size !== 5) return mistakeQ(rng);
  return {
    prompt: `בסדרה יש מספר אחד שגוי. מי? ${ltr(shownTerms.join(", "))}`,
    options: shownTerms.slice(1).map(String),
    answer: w - 1,
    animValue: terms[w],
    hints: ["בודקים בכמה עולים בין כל שני מספרים", `הסדרה מתחילה ${bt(terms[0])}, ${bt(terms[1])}... בכמה היא עולה?`],
    steps: [{ label: `הסדרה עולה כל פעם ב-${step}.` }, { label: `במקום ${shownTerms[w]} צריך לבוא:`, math: `${terms[w - 1]} + ${step} = ${terms[w]}` }],
    analogy: "כמו לחפש את החייל שלא צועד בקצב",
    anim: { kind: "nline", lo: terms[w - 1] - step, hi: terms[w] + step, tick: step, start: terms[w - 1], hops: [{ to: terms[w], label: `+${step}` }], ask: "land" },
  };
}

export const hops2: TopicDef = {
  id: "g2-hops", grade: "2", title: "סדרות בקפיצות של 10, 20, 50 ו-100", style: "hops2",
  tierNotes: ["מספר חסר", "מספר חסר בקפיצות גדולות", "מצאו את הטעות — בוחרים מספר"],
  tiers: [hopQ, hopQ, mistakeQ],
};

// ------------------------------------------------------------------ חיבור וחיסור במאונך

function columnQ(rng: Rng, sub: boolean): QDef {
  let a = randInt(23, 89, rng), b = randInt(12, 69, rng);
  if (sub) { if (b >= a) [a, b] = [b + 10, a]; if (a > 99) return columnQ(rng, sub); if ((a % 10) >= (b % 10)) b = Math.floor(b / 10) * 10 + Math.min(9, (a % 10) + 1 + randInt(0, 8 - (a % 10), rng)); if (b >= a) return columnQ(rng, sub); }
  else { if (a + b > 99) return columnQ(rng, sub); if ((a % 10) + (b % 10) < 10) b = Math.floor(b / 10) * 10 + (10 - (a % 10)) + randInt(0, (a % 10) - 1, rng); if (b % 10 === 0 || a + b > 99) return columnQ(rng, sub); }
  const answer = sub ? a - b : a + b;
  return {
    prompt: `${a} ${sub ? "−" : "+"} ${b}`,
    answer,
    hints: ["כותבים זה מתחת לזה: יחידות מתחת ליחידות", sub ? `ב-${bt(a % 10)} אין מספיק כדי להוריד ${bt(b % 10)} — פורטים עשרת אחת` : `${bt(a % 10)} ועוד ${bt(b % 10)} יותר מ-${bt(9)} — מעבירים עשרת`],
    steps: [{ label: sub ? "פורטים עשרת ומחסרים בעמודות:" : "מחברים בעמודות, עם העברה:", math: `${a} ${sub ? "−" : "+"} ${b} = ${answer}` }],
    analogy: sub ? "כמו לפרוט מטבע של 10 לעשרה מטבעות של 1 כשאין מספיק קטנים" : "כמו להחליף עשרה מטבעות של 1 במטבע אחד של 10",
    anim: { kind: "column", op: sub ? "sub" : "add", a, b },
  };
}

export const column2: TopicDef = {
  id: "g2-column", grade: "2", title: "חיבור וחיסור במאונך", style: "column2",
  tierNotes: ["חיבור עם העברה", "חיסור עם פריטה", "שניהם"],
  tiers: [(rng) => columnQ(rng, false), (rng) => columnQ(rng, true), (rng) => columnQ(rng, rng() < 0.5)],
};

// ------------------------------------------------------------------ מה חסר? עד 100

function missing100Q(rng: Rng, sub: boolean): QDef {
  const t = randInt(30, 100, rng), a = randInt(10, t - 5, rng);
  if (sub) {
    // t − ? = a
    return {
      prompt: `${t} − __ = ${a}`,
      answer: t - a,
      hints: [`כמה צריך להוריד מ-${bt(t)} כדי להגיע ל-${bt(a)}?`, `סופרים מ-${bt(a)} עד ${bt(t)}`],
      steps: [{ label: `מ-${a} עד ${t}:`, math: `${t} − ${a} = ${t - a}` }, { label: "בודקים:", math: `${t} − ${t - a} = ${a}` }],
      analogy: "כמו לבדוק כמה עמודים קראת: היית בעמוד הזה, עכשיו אתה בעמוד ההוא",
      anim: { kind: "countUp", from: a, to: t, unit: "" },
    };
  }
  return {
    prompt: rng() < 0.5 ? `${a} + __ = ${t}` : `__ + ${a} = ${t}`,
    answer: t - a,
    hints: [`מתחילים ב-${bt(a)} ומשלימים עד ${bt(t)}`, "קודם עד העשרת הבאה, ואז קפיצות של עשר"],
    steps: [{ label: `מ-${a} עד ${t}:`, math: `${t} − ${a} = ${t - a}` }, { label: "בודקים:", math: `${a} + ${t - a} = ${t}` }],
    analogy: "כמו לחסוך לצעצוע: יש לך כמה שקלים, כמה עוד חסר?",
    anim: { kind: "countUp", from: a, to: t, unit: "" },
  };
}

export const missing2: TopicDef = {
  id: "g2-missing", grade: "2", title: "מה חסר? משוואות עד 100", style: "missing2",
  tierNotes: ["? + 27 = 50", "60 − ? = 35", "שניהם"],
  tiers: [(rng) => missing100Q(rng, false), (rng) => missing100Q(rng, true), (rng) => missing100Q(rng, rng() < 0.5)],
};

// ------------------------------------------------------------------ משולשים וזווית ישרה

const TRI: { shape: QuadShape; name: string }[] = [
  { shape: "equilateral", name: "שווה צלעות" },
  { shape: "isosceles", name: "שווה שוקיים" },
  { shape: "scalene", name: "שונה צלעות" },
];

function triQ(rng: Rng): QDef {
  const k = randInt(0, 2, rng);
  const a = randInt(3, 9, rng);
  const sides = k === 0 ? [a, a, a] : k === 1 ? [a, a, a + randInt(1, 3, rng) * pick([1, -1], rng)] : [a, a + 1, a + 3];
  if (sides.some((s) => s < 2) || sides[0] + sides[1] <= sides[2] || sides[0] + sides[2] <= sides[1]) return triQ(rng);
  const equal = k === 0 ? 3 : k === 1 ? 2 : 1;
  return {
    prompt: `למשולש צלעות באורך ${sides.join(", ")} ס"מ. איזה משולש זה?`,
    options: TRI.map((t) => t.name),
    answer: k,
    animValue: equal,
    hints: ["סופרים כמה צלעות שוות זו לזו", "שלוש שוות, שתיים שוות, או אף אחת?"],
    steps: [{ label: equal === 3 ? "כל שלוש הצלעות שוות." : equal === 2 ? "שתי צלעות שוות." : "אין צלעות שוות." }, { label: `זה משולש ${TRI[k].name}.` }],
    analogy: "שוקיים הן כמו שתי רגליים שוות של סולם",
    anim: { kind: "quad", shape: TRI[k].shape, ask: "equal" },
  };
}

function rightQ(rng: Rng): QDef {
  const shape = pick<QuadShape>(["square", "rectangle", "rightTriangle", "parallelogram", "rhombus"], rng);
  const names: Partial<Record<QuadShape, string>> = { square: "בריבוע", rectangle: "במלבן", rightTriangle: "במשולש ישר זווית", parallelogram: "במקבילית שאינה מלבן", rhombus: "במעוין שאינו ריבוע" };
  const answer = { square: 4, rectangle: 4, rightTriangle: 1, parallelogram: 0, rhombus: 0 }[shape as "square"];
  return {
    prompt: `כמה זוויות ישרות יש ${names[shape]}?`,
    answer,
    hints: ["זווית ישרה היא כמו פינה של דף", "בודקים כל פינה של הצורה"],
    steps: [{ label: answer ? `סופרים את הפינות הישרות: ${answer}.` : "אין בה אף פינה ישרה." }],
    analogy: "פינה של ספר או של חלון — זו זווית ישרה",
    anim: { kind: "quad", shape, ask: "right" },
  };
}

export const triangles2: TopicDef = {
  id: "g2-triangles", grade: "2", title: "משולשים וזווית ישרה", style: "triangles2",
  tierNotes: ["איזה משולש — לפי הצלעות", "כמה זוויות ישרות", "שניהם"],
  tiers: [triQ, rightQ, (rng) => oneOf(rng, triQ, rightQ)],
};

// ------------------------------------------------------------------ היקף

function periQ(rng: Rng, missing: boolean): QDef {
  const k = pick([3, 4, 5], rng);
  const sides = Array.from({ length: k }, () => randInt(2, 9, rng));
  const name = k === 3 ? "משולש" : k === 4 ? "מרובע" : "מחומש";
  const sum = sides.reduce((a, b) => a + b, 0);
  if (missing) {
    return {
      prompt: `היקף ה${name} הוא ${sum} ס"מ. אורכי הצלעות הידועות: ${sides.slice(0, -1).join(", ")} ס"מ. מה אורך הצלע החסרה?`,
      answer: sides[k - 1],
      hints: ["ההיקף הוא כל הצלעות יחד", `מחברים את הצלעות הידועות ובודקים כמה חסר עד ${bt(sum)}`],
      steps: [{ label: "הצלעות הידועות יחד:", math: `${sides.slice(0, -1).join(" + ")} = ${sum - sides[k - 1]}` }, { label: "החסרה:", math: `${sum} − ${sum - sides[k - 1]} = ${sides[k - 1]}` }],
      analogy: "כמו גדר סביב גינה: יודעים כמה גדר יש בסך הכל, ומחפשים את החלק החסר",
      anim: { kind: "poly", sides: sides.slice(0, -1), ask: "missing", perimeter: sum, name },
    };
  }
  return {
    prompt: `ל${name} צלעות באורך ${sides.join(", ")} ס"מ. מה ההיקף שלו?`,
    answer: sum,
    hints: ["ההיקף הוא הדרך מסביב לצורה", "מחברים את אורכי כל הצלעות"],
    steps: [{ label: "מחברים את כל הצלעות:", math: `${sides.join(" + ")} = ${sum}` }],
    analogy: "כמו נמלה שהולכת מסביב לצורה — כמה היא הלכה?",
    anim: { kind: "poly", sides, ask: "perimeter", name },
  };
}

export const perimeter2: TopicDef = {
  id: "g2-perimeter", grade: "2", title: "היקף", style: "perimeter2",
  tierNotes: ["היקף של משולש ומרובע", "היקף של מחומש", "צלע חסרה לפי ההיקף"],
  tiers: [(rng) => periQ(rng, false), (rng) => periQ(rng, false), (rng) => periQ(rng, true)],
};

// ------------------------------------------------------------------ כסף ועודף

function coinsQ(rng: Rng): QDef {
  const coins = Array.from({ length: randInt(3, 6, rng) }, () => pick([1, 2, 5, 10], rng)).sort((a, b) => b - a);
  const sum = coins.reduce((a, b) => a + b, 0);
  return {
    prompt: `בארנק יש מטבעות של ${coins.join(", ")} שקלים. כמה כסף יש בארנק?`,
    answer: sum,
    hints: ["מתחילים מהמטבע הגדול", `סופרים: ${bt(coins[0])}, ואז מוסיפים את הבא`],
    steps: [{ label: "מחברים את המטבעות:", math: `${coins.join(" + ")} = ${sum}` }],
    analogy: "כמו לספור את הכסף בקופה של החנות",
    anim: { kind: "coins", coins },
  };
}

function changeQ(rng: Rng): QDef {
  const pay = pick([10, 20, 50, 100], rng);
  const price = randInt(Math.floor(pay / 2), pay - 1, rng);
  const thing = pick(["ספר", "כדור", "צעצוע", "משחק"], rng);
  return {
    prompt: `${thing} עולה ${price} שקלים. שילמו בשטר של ${pay} שקלים. כמה עודף מקבלים?`,
    answer: pay - price,
    hints: ["העודף הוא מה שנשאר מהשטר אחרי שמשלמים", `סופרים מ-${bt(price)} עד ${bt(pay)}`],
    steps: [{ label: "מהמחיר עד השטר:", math: `${pay} − ${price} = ${pay - price}` }],
    analogy: "כמו המוכר בחנות שסופר את העודף מהמחיר עד השטר",
    anim: { kind: "countUp", from: price, to: pay, unit: "₪" },
  };
}

function canBuyQ(rng: Rng): QDef {
  const items = [["עפרון", randInt(2, 9, rng)], ["מחברת", randInt(5, 15, rng)], ["מספריים", randInt(8, 20, rng)]] as const;
  const have = randInt(10, 30, rng);
  const i = randInt(0, 2, rng), j = (i + 1) % 3;
  const cost = items[i][1] + items[j][1];
  const ok = cost <= have;
  return {
    prompt: `יש לך ${have} שקלים. ${items[i][0]} עולה ${items[i][1]} ו${items[j][0]} עולה ${items[j][1]} שקלים. אפשר לקנות את שניהם?`,
    options: ["כן", "לא"],
    answer: ok ? 0 : 1,
    animValue: cost,
    hints: ["מחברים את שני המחירים", `משווים את המחיר ל-${bt(have)}`],
    steps: [{ label: "שני המחירים יחד:", math: `${items[i][1]} + ${items[j][1]} = ${cost}` }, { label: ok ? `${cost} לא יותר מ-${have} — אפשר.` : `${cost} יותר מ-${have} — אי אפשר.` }],
    analogy: "כמו לבדוק בארנק לפני שמגיעים לקופה",
    anim: { kind: "chart", labels: ["המחיר", "הכסף"], values: [cost, have], ask: "value", i: 0 },
  };
}

export const money2: TopicDef = {
  id: "g2-money", grade: "2", title: "כסף ועודף", style: "money2",
  tierNotes: ["כמה כסף בארנק", "כמה עודף", "אפשר לקנות? כן או לא"],
  tiers: [coinsQ, changeQ, (rng) => oneOf(rng, changeQ, canBuyQ)],
};

// ------------------------------------------------------------------ טבלאות ודיאגרמות

const SPORTS = ["כדורגל", "כדורסל", "שחייה", "ריצה", "טניס"];

function tableQ(rng: Rng): QDef {
  const labels = [...SPORTS].sort(() => rng() - 0.5).slice(0, 4);
  const values = labels.map(() => randInt(3, 30, rng));
  const list = labels.map((l, i) => `${l} — ${values[i]}`).join(", ");
  const kind = pick(["sum2", "diff", "max"] as const, rng);
  const i = 0, j = 1;
  if (kind === "max") {
    const m = Math.max(...values);
    if (values.filter((v) => v === m).length > 1) return tableQ(rng);
    return {
      prompt: `בטבלה: ${list}. איזה ענף אהבו הכי הרבה ילדים?`,
      options: labels, answer: values.indexOf(m), animValue: m,
      hints: ["מחפשים את המספר הגדול ביותר בטבלה", "משווים קודם את העשרות"],
      steps: [{ label: `הכי הרבה: ${m}.` }, { label: `הענף: ${labels[values.indexOf(m)]}.` }],
      analogy: "כמו לבדוק מי ניצח בתחרות",
      anim: { kind: "chart", labels, values, ask: "max" },
    };
  }
  if (kind === "diff") {
    if (values[i] === values[j]) return tableQ(rng);
    return {
      prompt: `בטבלה: ${list}. בכמה יותר ילדים אהבו ${values[i] > values[j] ? labels[i] : labels[j]} מאשר ${values[i] > values[j] ? labels[j] : labels[i]}?`,
      answer: Math.abs(values[i] - values[j]),
      hints: ["מחסרים את הקטן מהגדול", `כמה מ-${bt(Math.min(values[i], values[j]))} עד ${bt(Math.max(values[i], values[j]))}?`],
      steps: [{ label: "הגדול פחות הקטן:", math: `${Math.max(values[i], values[j])} − ${Math.min(values[i], values[j])} = ${Math.abs(values[i] - values[j])}` }],
      analogy: "כמו לבדוק בכמה נקודות קבוצה אחת ניצחה",
      anim: { kind: "chart", labels, values, ask: "diff", i, j },
    };
  }
  return {
    prompt: `בטבלה: ${list}. כמה ילדים אהבו ${labels[0]} או ${labels[1]}?`,
    answer: values[0] + values[1],
    hints: ["מחברים את שני הענפים", `${bt(values[0])} ועוד ${bt(values[1])}`],
    steps: [{ label: "מחברים:", math: `${values[0]} + ${values[1]} = ${values[0] + values[1]}` }],
    analogy: "כמו לאסוף שתי קבוצות לקבוצה אחת גדולה",
    anim: { kind: "chart", labels: labels.slice(0, 2), values: values.slice(0, 2), ask: "sum" },
  };
}

export const tables2: TopicDef = {
  id: "g2-tables", grade: "2", title: "טבלאות ודיאגרמות", style: "tables2",
  tierNotes: ["קריאה וחיבור", "בכמה יותר", "מי הכי הרבה — בוחרים"],
  tiers: [tableQ, tableQ, tableQ],
};

// ------------------------------------------------------------------ חוקי החילוף והקיבוץ

function smartQ(rng: Rng): QDef {
  const a = randInt(1, 9, rng), c = 10 - a, b = randInt(11, 79, rng);
  const order = rng() < 0.5 ? [a, b, c] : [b, a, c];
  return {
    prompt: order.join(" + "),
    answer: a + b + c,
    hints: ["מחפשים שני מספרים שיחד עושים עשר", `${bt(a)} ועוד ${bt(c)} — כמה זה?`],
    steps: [{ label: "קודם השניים שעושים עשר:", math: `${a} + ${c} = 10` }, { label: "ועוד השלישי:", math: `10 + ${b} = ${a + b + c}` }],
    analogy: "כמו לסדר את הצעצועים כך שיהיה קל לספור — קודם את הזוגות",
    anim: { kind: "steps", lines: [order.join(" + "), `${a} + ${c} + ${b}`, `10 + ${b}`, String(a + b + c)] },
  };
}

function swapTFQ(rng: Rng): QDef {
  const a = randInt(3, 40, rng), b = randInt(3, 40, rng);
  const add = rng() < 0.6;
  const right = add;
  const ex = add ? `${a} + ${b} = ${b} + ${a}` : `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.min(a, b)} − ${Math.max(a, b)}`;
  if (a === b) return swapTFQ(rng);
  return {
    prompt: `נכון או לא נכון? ${bt(ex)}`,
    options: ["נכון", "לא נכון"],
    answer: right ? 0 : 1,
    animValue: add ? a + b : Math.max(a, b) - Math.min(a, b),
    hints: ["בחיבור הסדר לא משנה. בחיסור?", "מחשבים את הצד השמאלי"],
    steps: add ? [{ label: "מחשבים:", math: `${a} + ${b} = ${a + b}` }, { label: "בחיבור אפשר להחליף את הסדר — נכון." }] : [{ label: "מחשבים:", math: `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.max(a, b) - Math.min(a, b)}` }, { label: "בחיסור אי אפשר להחליף את הסדר — לא נכון." }],
    analogy: "שלושה תפוחים ועוד שניים, או שניים ועוד שלושה — אותה קערה",
    anim: { kind: "steps", lines: add ? [`${a} + ${b}`, String(a + b)] : [`${Math.max(a, b)} − ${Math.min(a, b)}`, String(Math.max(a, b) - Math.min(a, b))] },
  };
}

export const laws2: TopicDef = {
  id: "g2-laws", grade: "2", title: "חיבור בדרך הקלה", style: "laws2",
  tierNotes: ["שלושה מספרים — קודם שניים שעושים עשר", "נכון או לא נכון: החלפת סדר", "שניהם"],
  tiers: [smartQ, swapTFQ, (rng) => oneOf(rng, smartQ, swapTFQ)],
};

// ------------------------------------------------------------------ גדול, קטן או שווה — תרגילים

function exSignQ(rng: Rng): QDef {
  const a = randInt(20, 80, rng), b = randInt(2, 15, rng);
  const kind = randInt(0, 2, rng);
  if (kind === 0) return signQ(`${a} + ${b}`, a + b, `${a} − ${b}`, a - b, "כשמוסיפים מקבלים יותר, כשמורידים — פחות");
  if (kind === 1) { const c = randInt(2, 15, rng); return signQ(`${a} + ${b}`, a + b, `${a} + ${c}`, a + c, "שני סלים עם אותו מספר תפוחים — ההבדל הוא רק במה שהוסיפו"); }
  const s = a + b; const other = s + pick([-1, 0, 1], rng) * randInt(0, 3, rng);
  return signQ(`${a} + ${b}`, s, String(other), other, "כמו לבדוק על המשקל איזה צד כבד יותר");
}

export const exSigns2: TopicDef = {
  id: "g2-exsigns", grade: "2", title: "משווים תרגילים: < = >", style: "exsigns2",
  tierNotes: ["תרגיל מול מספר", "תרגיל מול תרגיל", "מעורב"],
  tiers: [exSignQ, exSignQ, exSignQ],
};

export const GRADE2_EXTRA: TopicDef[] = [n1000, hops2, column2, missing2, triangles2, perimeter2, money2, tables2, laws2, exSigns2];

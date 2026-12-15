import { type QDef, type Rng, type TopicDef, bt, ltr, oneOf, pick, randInt, shuffle } from "./kit";

/** Grade 7 (ז׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). */

const SIGNS = ["<", "=", ">"] as const;
const sg = (n: number) => (n < 0 ? `−${-n}` : String(n));
const par = (n: number) => (n < 0 ? `(−${-n})` : String(n));

// ------------------------------------------------------------------ זוויות צמודות, קודקודיות וחוצה זווית

function anglePairQ(rng: Rng): QDef {
  const a = 5 * randInt(4, 32, rng);
  const kind = randInt(0, 2, rng);
  if (kind === 0) {
    return {
      prompt: `שתי זוויות צמודות. אחת ${a}°. מה הזווית השנייה?`,
      answer: 180 - a,
      hints: [`זוויות צמודות יחד יוצרות קו ישר — ${bt("180°")}`, `מורידים ${bt(`${a}°`)} מ-${bt("180°")}`],
      steps: [{ label: "יחד 180°:", math: `180 − ${a} = ${180 - a}` }],
      analogy: "כמו דלת פתוחה לקיר — שני הצדדים של הדלת יחד הם קו ישר",
      anim: { kind: "angle", mode: "straight", a },
    };
  }
  if (kind === 1) {
    return {
      prompt: `שני ישרים נחתכים. אחת הזוויות ${a}°. מה הזווית הקודקודית לה?`,
      answer: a,
      hints: ["זוויות קודקודיות עומדות זו מול זו", "הן תמיד שוות"],
      steps: [{ label: "קודקודיות שוות:", math: `${a}°` }],
      analogy: "כמו מספריים — שתי הזוויות שמול זו נפתחות באותה מידה",
      anim: { kind: "angle", mode: "measure", a },
    };
  }
  const b = 2 * a > 180 ? a - (a % 2) : 2 * a - ((2 * a) % 4);
  return {
    prompt: `חוצה זווית מחלק זווית של ${b}°. מה כל אחת מהזוויות שנוצרות?`,
    answer: b / 2,
    hints: ["חוצה זווית מחלק אותה לשתי זוויות שוות", `חצי מ-${bt(`${b}°`)}`],
    steps: [{ label: "חצי:", math: `${b} ÷ 2 = ${b / 2}` }],
    analogy: "כמו לחתוך פרוסת פיצה בדיוק באמצע",
    anim: { kind: "angle", mode: "measure", a: b / 2 },
  };
}

function pairTFQ(rng: Rng): QDef {
  const a = 5 * randInt(4, 32, rng);
  const claims: [string, boolean][] = [
    [`זוויות צמודות של ${a}° ושל ${180 - a}°`, true],
    [`זוויות צמודות של ${a}° ושל ${a}°`, a === 90],
    [`זוויות קודקודיות של ${a}° ושל ${180 - a}°`, a === 90],
    [`זוויות קודקודיות של ${a}° ושל ${a}°`, true],
  ];
  const [text, ok] = pick(claims, rng);
  return {
    prompt: `האם ייתכנו ${text}?`,
    options: ["כן", "לא"],
    answer: ok ? 0 : 1,
    animValue: 180 - a,
    hints: [`צמודות — יחד ${bt("180°")}`, "קודקודיות — שוות"],
    steps: [{ label: `הצמודה ל-${a}°:`, math: `180 − ${a} = ${180 - a}` }, { label: ok ? "מתאים — כן." : "לא מתאים — לא." }],
    analogy: "כמו לבדוק אם שני חלקי פאזל באמת מתחברים",
    anim: { kind: "angle", mode: "straight", a },
  };
}

export const anglePairs7: TopicDef = {
  id: "g7-anglepairs", grade: "7", title: "זוויות צמודות, קודקודיות וחוצה זווית", style: "anglepairs7",
  tierNotes: ["מוצאים זווית", "ייתכן או לא — בוחרים", "מעורב"],
  tiers: [anglePairQ, pairTFQ, (rng) => oneOf(rng, anglePairQ, pairTFQ)],
};

// ------------------------------------------------------------------ זוויות במשולשים מיוחדים

function isoscelesQ(rng: Rng): QDef {
  const top = 2 * randInt(10, 70, rng), base = (180 - top) / 2;
  const askTop = rng() < 0.5;
  return askTop
    ? {
        prompt: `במשולש שווה שוקיים, כל זווית בסיס היא ${base}°. מה זווית הראש?`,
        answer: top,
        hints: ["שתי זוויות הבסיס שוות", `מורידים את שתיהן מ-${bt("180°")}`],
        steps: [{ label: "שתי זוויות הבסיס:", math: `2 × ${base} = ${2 * base}` }, { label: "זווית הראש:", math: `180 − ${2 * base} = ${top}` }],
        analogy: "כמו גג של בית — שני הצדדים נוטים באותה זווית",
        anim: { kind: "angle", mode: "third", a: base, b: base },
      }
    : {
        prompt: `במשולש שווה שוקיים, זווית הראש ${top}°. מה כל זווית בסיס?`,
        answer: base,
        hints: [`מה נשאר ל-${bt("180°")}?`, "מחלקים את מה שנשאר לשתי זוויות שוות"],
        steps: [{ label: "מה שנשאר:", math: `180 − ${top} = ${180 - top}` }, { label: "לכל אחת:", math: `${180 - top} ÷ 2 = ${base}` }],
        analogy: "שני הצדדים של גג משולש שווים — כמו תמונת מראה",
        anim: { kind: "steps", lines: [`(180 − ${top}) ÷ 2`, `${180 - top} ÷ 2`, String(base)] },
      };
}

function rightTriQ(rng: Rng): QDef {
  const a = randInt(15, 75, rng);
  return {
    prompt: `במשולש ישר זווית, אחת הזוויות החדות ${a}°. מה הזווית החדה השנייה?`,
    answer: 90 - a,
    hints: ["הזווית הישרה לוקחת 90°", `שתי החדות יחד ${bt("90°")}`],
    steps: [{ label: "החדות יחד 90°:", math: `90 − ${a} = ${90 - a}` }],
    analogy: "כמו סולם שנשען על קיר: הקיר והרצפה יוצרים פינה ישרה",
    anim: { kind: "angle", mode: "right", a },
  };
}

export const specialTri7: TopicDef = {
  id: "g7-specialtri", grade: "7", title: "זוויות במשולש שווה שוקיים וישר זווית", style: "specialtri7",
  tierNotes: ["ישר זווית", "שווה שוקיים", "מעורב"],
  tiers: [rightTriQ, isoscelesQ, (rng) => oneOf(rng, rightTriQ, isoscelesQ)],
};

// ------------------------------------------------------------------ זוויות במצולעים

const POLY: Record<number, string> = { 4: "מרובע", 5: "מחומש", 6: "משושה", 8: "מתומן" };

function quadMissingQ(rng: Rng): QDef {
  const angles = [randInt(60, 120, rng), randInt(60, 120, rng), randInt(60, 120, rng)];
  const d = 360 - angles.reduce((a, b) => a + b, 0);
  if (d < 40 || d > 170) return quadMissingQ(rng);
  return {
    prompt: `במרובע שלוש זוויות: ${angles.map((x) => `${x}°`).join(", ")}. מה הזווית הרביעית?`,
    answer: d,
    hints: [`סכום הזוויות במרובע ${bt("360°")}`, "מורידים את שלוש הזוויות הידועות"],
    steps: [{ label: "הידועות:", math: `${angles.join(" + ")} = ${360 - d}` }, { label: "הרביעית:", math: `360 − ${360 - d} = ${d}` }],
    analogy: "מרובע הוא שני משולשים דבוקים — פעמיים 180°",
    anim: { kind: "steps", lines: [`360 − (${angles.join(" + ")})`, `360 − ${360 - d}`, String(d)] },
  };
}

function regularAngleQ(rng: Rng): QDef {
  const n = pick([4, 5, 6, 8], rng), sum = (n - 2) * 180;
  const each = rng() < 0.5;
  return {
    prompt: each ? `מה גודל כל זווית ב${POLY[n]} משוכלל?` : `מה סכום הזוויות ב${POLY[n]}?`,
    answer: each ? sum / n : sum,
    hints: [`מחלקים את ה${POLY[n]} למשולשים מקדקוד אחד: ${bt(n - 2)} משולשים`, each ? `במשוכלל כל ${bt(n)} הזוויות שוות` : `בכל משולש ${bt("180°")}`],
    steps: [{ label: "הסכום:", math: `(${n} − 2) × 180 = ${sum}` }, ...(each ? [{ label: "כל זווית:", math: `${sum} ÷ ${n} = ${sum / n}` }] : [])],
    analogy: "כמו לחתוך עוגה מצולעת למשולשים מפינה אחת",
    anim: each ? { kind: "steps", lines: [`(${n} − 2) × 180 ÷ ${n}`, `${sum} ÷ ${n}`, String(sum / n)] } : { kind: "angle", mode: "polygon", n },
  };
}

export const polyAngles7: TopicDef = {
  id: "g7-polyangles", grade: "7", title: "זוויות במרובע ובמצולעים", style: "polyangles7",
  tierNotes: ["הזווית הרביעית במרובע", "סכום הזוויות במצולע", "זווית במצולע משוכלל"],
  tiers: [quadMissingQ, regularAngleQ, (rng) => oneOf(rng, quadMissingQ, regularAngleQ)],
};

// ------------------------------------------------------------------ שיקופים והזזות

function transformQ(rng: Rng): QDef {
  const x = randInt(-6, 6, rng) || 3, y = randInt(-6, 6, rng) || -2;
  const kind = randInt(0, 2, rng);
  const ask: "x" | "y" = rng() < 0.5 ? "x" : "y";
  let nx = x, ny = y, what = "";
  if (kind === 0) { ny = -y; what = "שיקוף בציר x"; }
  else if (kind === 1) { nx = -x; what = "שיקוף בציר y"; }
  else { const dx = randInt(-4, 4, rng), dy = randInt(-4, 4, rng); nx = x + dx; ny = y + dy; what = `הזזה של ${dx >= 0 ? dx : `−${-dx}`} ימינה ו-${dy >= 0 ? dy : `−${-dy}`} למעלה`; }
  if (Math.abs(nx) > 10 || Math.abs(ny) > 10) return transformQ(rng);
  const v = ask === "x" ? nx : ny;
  return {
    prompt: `הנקודה ${bt(`A(${x}, ${y})`)} עוברת ${what}. מה שיעור ה-${ask} של התמונה?`,
    answer: v,
    hints: [kind === 0 ? "בשיקוף בציר x — שיעור ה-y מחליף סימן" : kind === 1 ? "בשיקוף בציר y — שיעור ה-x מחליף סימן" : "בהזזה מוסיפים לכל שיעור את ההזזה שלו", `מה קורה לשיעור ה-${ask}?`],
    steps: [{ label: "התמונה:", math: `A'(${nx}, ${ny})` }, { label: `שיעור ה-${ask}:`, math: sg(v) }],
    analogy: kind === 2 ? "כמו להזיז כלי על לוח שחמט" : "כמו להסתכל במראה — המרחק מהמראה נשמר, הצד מתהפך",
    anim: { kind: "plane", points: [{ x, y, name: "A" }, { x: nx, y: ny, name: "A'" }], ask: { type: ask, i: 1 } },
  };
}

export const transform7: TopicDef = {
  id: "g7-transform", grade: "7", title: "שיקופים והזזות", style: "transform7", pad: "minus",
  tierNotes: ["שיקוף בציר", "הזזה", "מעורב"],
  tiers: [transformQ, transformQ, transformQ],
};

// ------------------------------------------------------------------ שורש ריבועי

function sqrtQ(rng: Rng): QDef {
  const n = randInt(2, 15, rng);
  return {
    prompt: `${bt(`√${n * n}`)}`,
    answer: n,
    hints: ["איזה מספר כפול עצמו נותן את המספר שמתחת לשורש?", `נסו: ${bt(`${n - 1} × ${n - 1}`)}, ${bt(`${n + 1} × ${n + 1}`)}...`],
    steps: [{ label: "בודקים:", math: `${n} × ${n} = ${n * n}` }, { label: "השורש:", math: `√${n * n} = ${n}` }],
    analogy: "כמו לשאול: ריבוע של כמה אריחים בצד מכיל את כל האריחים?",
    anim: { kind: "steps", lines: [`${n * n} ÷ ${n}`, String(n)], title: `${n} × ${n} = ${n * n}` },
  };
}

function sqrtBetweenQ(rng: Rng): QDef {
  const k = randInt(2, 9, rng), n = randInt(k * k + 1, (k + 1) * (k + 1) - 1, rng);
  return {
    prompt: `${bt(`√${n}`)} נמצא בין שני מספרים שלמים עוקבים. מה הקטן מביניהם?`,
    answer: k,
    hints: ["מחפשים את הריבוע השלם הגדול ביותר שעוד קטן מהמספר שמתחת לשורש", `ריבועים שלמים: ${bt(4)}, ${bt(9)}, ${bt(16)}, ${bt(25)}...`],
    steps: [{ label: "הריבועים מסביב:", math: `${k * k} < ${n} < ${(k + 1) * (k + 1)}` }, { label: "לכן:", math: `${k} < √${n} < ${k + 1}` }],
    analogy: "כמו לדעת שגובה הוא בין מטר וחצי לשני מטר",
    anim: { kind: "steps", lines: [String(k)], title: `${k * k} < ${n} < ${(k + 1) * (k + 1)}` },
  };
}

function sqrtSignQ(rng: Rng): QDef {
  const k = randInt(3, 9, rng), n = randInt(k * k - 6, k * k + 6, rng);
  if (n <= 0) return sqrtSignQ(rng);
  const answer = n > k * k ? 0 : n < k * k ? 1 : 2;
  return {
    prompt: `מה גדול יותר: ${bt(`√${n}`)} או ${bt(k)}?`,
    options: [`√${n}`, String(k), "שווים"],
    answer,
    animValue: k * k,
    hints: ["משווים את הריבועים במקום את השורשים", `${bt(`${k}²`)} = ?`],
    steps: [{ label: "הריבוע:", math: `${k}² = ${k * k}` }, { label: n === k * k ? "שווים." : `${Math.max(n, k * k)} גדול מ-${Math.min(n, k * k)}.` }],
    analogy: "שורש של מספר גדול יותר — גדול יותר, כמו צלע של ריבוע גדול יותר",
    anim: { kind: "power", base: k, exp: 2 },
  };
}

export const sqrt7: TopicDef = {
  id: "g7-sqrt", grade: "7", title: "שורש ריבועי", style: "sqrt7",
  tierNotes: ["שורש של ריבוע שלם", "בין אילו שלמים", "מה גדול יותר — בוחרים"],
  tiers: [sqrtQ, sqrtBetweenQ, sqrtSignQ],
};

// ------------------------------------------------------------------ חוק הפילוג וכינוס

function distributeQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(1, 9, rng), x = randInt(1, 9, rng), plus = rng() < 0.6;
  const val = a * (plus ? x + b : x - b);
  const ex = `${a}(x ${plus ? "+" : "−"} ${b})`;
  return {
    prompt: `מה הערך של ${bt(ex)} כש-${bt(`x = ${x}`)}?`,
    answer: val,
    hints: [`פותחים סוגריים: ${bt(`${a}x ${plus ? "+" : "−"} ${a * b}`)}`, "או: קודם הסוגריים, ואז הכפל"],
    steps: [{ label: "פותחים סוגריים:", math: `${ex} = ${a}x ${plus ? "+" : "−"} ${a * b}` }, { label: "מציבים:", math: `${a} × ${x} ${plus ? "+" : "−"} ${a * b} = ${val}` }],
    analogy: `כמו ${a} שקיות, ובכל אחת x תפוחים ו-${b} אגסים`,
    anim: { kind: "steps", lines: [`${a}(${x} ${plus ? "+" : "−"} ${b})`, `${a * x} ${plus ? "+" : "−"} ${a * b}`, String(val)] },
  };
}

function collectQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(1, 9, rng), c = randInt(1, 9, rng), d = randInt(1, 9, rng);
  const coef = a + b;
  const ex = `${a}x + ${c} + ${b}x + ${d}`;
  const opts = shuffle([`${coef}x + ${c + d}`, `${coef + c + d}x`, `${a * b}x + ${c + d}`, `${coef}x + ${c * d}`], rng);
  const right = `${coef}x + ${c + d}`;
  if (new Set(opts).size < 4) return collectQ(rng);
  return {
    prompt: `כנסו איברים: ${bt(ex)}`,
    options: opts,
    answer: opts.indexOf(right),
    animValue: coef + c + d,
    hints: ["מחברים x עם x, ומספרים עם מספרים", "x ומספר הם לא אותו סוג — לא מחברים ביניהם"],
    steps: [{ label: "ה-x:", math: `${a}x + ${b}x = ${coef}x` }, { label: "המספרים:", math: `${c} + ${d} = ${c + d}` }],
    analogy: "כמו לסדר כביסה: גרביים עם גרביים, חולצות עם חולצות",
    anim: { kind: "steps", lines: [`${a} + ${c} + ${b} + ${d}`, `${coef} + ${c + d}`, String(coef + c + d)], notes: [`מציבים ${ltr("x = 1")} כדי לבדוק.`, `${ltr(`${coef}x + ${c + d}`)}`, "יוצא אותו מספר."] },
  };
}

export const distribute7: TopicDef = {
  id: "g7-distribute", grade: "7", title: "חוק הפילוג וכינוס איברים", style: "distribute7",
  tierNotes: ["פותחים סוגריים ומציבים", "כינוס איברים — בוחרים", "מעורב"],
  tiers: [distributeQ, collectQ, (rng) => oneOf(rng, distributeQ, collectQ)],
};

// ------------------------------------------------------------------ מספרים מכוונים: < = >

function negSignQ(rng: Rng): QDef {
  const kind = randInt(0, 2, rng);
  let ls: string, l: number, rs: string, r: number;
  if (kind === 0) { l = randInt(-12, 12, rng); r = randInt(-12, 12, rng); ls = sg(l); rs = sg(r); }
  else if (kind === 1) { const a = randInt(-9, 9, rng), b = randInt(-9, 9, rng); l = a + b; ls = `${sg(a)} + ${par(b)}`; r = randInt(-9, 9, rng); rs = sg(r); }
  else { const a = randInt(-6, 6, rng), b = randInt(-6, 6, rng); l = a * b; ls = `${sg(a)} × ${par(b)}`; r = randInt(-20, 20, rng); rs = sg(r); }
  if (Math.abs(l) > 10 || Math.abs(r) > 10) return negSignQ(rng);
  const answer = l < r ? 0 : l === r ? 1 : 2;
  const lo = Math.min(l, r), hi = Math.max(l, r);
  return {
    prompt: `השלימו את הסימן: ${bt(`${ls} __ ${rs}`)}`,
    options: SIGNS,
    answer,
    animValue: hi,
    hints: ["על ישר המספרים: מה שמימין — גדול יותר", kind === 0 ? "מספר שלילי קטן מכל חיובי" : "קודם מחשבים את התרגיל"],
    steps: [...(kind ? [{ label: "מחשבים:", math: `${ls} = ${sg(l)}` }] : []), { label: "הסימן:", math: `${sg(l)} ${SIGNS[answer]} ${sg(r)}` }],
    analogy: "כמו מדחום: מינוס 5 קר יותר ממינוס 2",
    anim: { kind: "nline", lo: -10, hi: 10, tick: 1, start: lo, hops: [{ to: hi, label: lo === hi ? "שווה" : "גדול" }], ask: "land" },
  };
}

export const negCompare7: TopicDef = {
  id: "g7-negcmp", grade: "7", title: "משווים מספרים מכוונים: < = >", style: "negcmp7",
  tierNotes: ["שני מספרים", "תרגיל חיבור מול מספר", "תרגיל כפל מול מספר"],
  tiers: [negSignQ, negSignQ, negSignQ],
};

// ------------------------------------------------------------------ שכיחות יחסית והסתברות

function relFreqQ(rng: Rng): QDef {
  const total = pick([20, 25, 40, 50], rng), k = randInt(1, total - 1, rng);
  const p = (100 * k) / total;
  if (!Number.isInteger(p)) return relFreqQ(rng);
  return {
    prompt: `הטילו מטבע ${total} פעמים, ו-${k} פעמים יצא "עץ". מה השכיחות היחסית של "עץ" באחוזים?`,
    answer: p,
    hints: [`השכיחות היחסית: ${bt(`${k}/${total}`)}`, "הופכים לאחוזים — מרחיבים למכנה 100"],
    steps: [{ label: "כשבר:", math: `${k}/${total} = ${p}/100` }, { label: "באחוזים:", math: `${p}%` }],
    analogy: "כמו אחוז הקליעות של שחקן כדורסל",
    anim: { kind: "steps", lines: [`${k} ÷ ${total} × 100`, String(p)] },
  };
}

function expectQ(rng: Rng): QDef {
  const sides = pick([6, 4, 8, 10], rng), throws = sides * randInt(5, 20, rng);
  return {
    prompt: `מטילים קובייה הוגנת עם ${sides} פאות ${throws} פעמים. בערך כמה פעמים נצפה לקבל 1?`,
    answer: throws / sides,
    hints: [`הסיכוי לקבל 1 הוא ${bt(`1/${sides}`)}`, `${bt(`1/${sides}`)} מ-${bt(throws)}`],
    steps: [{ label: "חלק מתוך כל ההטלות:", math: `${throws} ÷ ${sides} = ${throws / sides}` }],
    analogy: "כמו לנחש כמה פעמים יצא הצבע שלך בגלגל המזל",
    anim: { kind: "steps", lines: [`${throws} ÷ ${sides}`, String(throws / sides)] },
  };
}

export const relFreq7: TopicDef = {
  id: "g7-relfreq", grade: "7", title: "שכיחות יחסית וצפי", style: "relfreq7",
  tierNotes: ["שכיחות יחסית באחוזים", "כמה פעמים נצפה", "מעורב"],
  tiers: [relFreqQ, expectQ, (rng) => oneOf(rng, relFreqQ, expectQ)],
};

// ------------------------------------------------------------------ שטח פנים של תיבה

function surfaceQ(rng: Rng, cube: boolean): QDef {
  const l = randInt(2, 9, rng), w = cube ? l : randInt(2, 9, rng), h = cube ? l : randInt(2, 9, rng);
  const s = 2 * (l * w + l * h + w * h);
  return {
    prompt: cube ? `מה שטח הפנים של קובייה שהמקצוע שלה ${l} ס"מ?` : `מה שטח הפנים של תיבה ${l} על ${w} על ${h} ס"מ?`,
    answer: s,
    hints: [cube ? `לקובייה ${bt(6)} פאות זהות` : "לתיבה שלושה זוגות של פאות זהות", cube ? `כל פאה ${bt(`${l} × ${l}`)}` : "מחשבים פאה מכל זוג, מחברים, וכופלים ב-2"],
    steps: cube ? [{ label: "פאה אחת:", math: `${l} × ${l} = ${l * l}` }, { label: "שש פאות:", math: `${l * l} × 6 = ${s}` }] : [{ label: "שלוש פאות שונות:", math: `${l * w} + ${l * h} + ${w * h} = ${s / 2}` }, { label: "כל זוג פעמיים:", math: `${s / 2} × 2 = ${s}` }],
    analogy: "כמו לחשב כמה נייר עטיפה צריך למתנה",
    anim: { kind: "steps", lines: cube ? [`${l} × ${l} × 6`, `${l * l} × 6`, String(s)] : [`2 × (${l * w} + ${l * h} + ${w * h})`, `2 × ${s / 2}`, String(s)] },
  };
}

export const surface7: TopicDef = {
  id: "g7-surface", grade: "7", title: "שטח פנים של תיבה וקובייה", style: "surface7",
  tierNotes: ["קובייה", "תיבה", "מעורב"],
  tiers: [(rng) => surfaceQ(rng, true), (rng) => surfaceQ(rng, false), (rng) => surfaceQ(rng, rng() < 0.3)],
};

// ------------------------------------------------------------------ ערך מוחלט ומרחק

function absQ(rng: Rng): QDef {
  const a = randInt(-12, 12, rng), b = randInt(-12, 12, rng);
  const two = rng() < 0.6;
  if (two) {
    if (a === b) return absQ(rng);
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (Math.abs(lo) > 10 || Math.abs(hi) > 10) return absQ(rng);
    return {
      prompt: `מה המרחק על ישר המספרים בין ${bt(sg(a))} ל-${bt(sg(b))}?`,
      answer: hi - lo,
      hints: ["מרחק תמיד חיובי", lo < 0 && hi > 0 ? "מהשלילי עד 0, ומ-0 עד החיובי" : "הגדול פחות הקטן"],
      steps: [{ label: "הגדול פחות הקטן:", math: `${sg(hi)} − ${par(lo)} = ${hi - lo}` }],
      analogy: "כמו מעלית: מקומה מינוס 2 לקומה 3 — חמש קומות",
      anim: { kind: "nline", lo: -10, hi: 10, tick: 1, start: lo, hops: Array.from({ length: hi - lo }, (_, i) => ({ to: lo + i + 1, label: "1" })), ask: "count" },
    };
  }
  return {
    prompt: `${bt(`|${sg(a)}|`)}`,
    answer: Math.abs(a),
    hints: ["ערך מוחלט — המרחק מ-0", "המרחק לא שלילי"],
    steps: [{ label: "המרחק מ-0:", math: String(Math.abs(a)) }],
    analogy: "כמו כמה צעדים צריך כדי לחזור הביתה — לא משנה מאיזה כיוון",
    anim: { kind: "nline", lo: -12, hi: 12, tick: 1, start: 0, hops: Array.from({ length: Math.abs(a) }, (_, i) => ({ to: a < 0 ? -(i + 1) : i + 1, label: "1" })), ask: "count" },
  };
}

export const abs7: TopicDef = {
  id: "g7-abs", grade: "7", title: "ערך מוחלט ומרחק על הישר", style: "abs7",
  tierNotes: ["ערך מוחלט", "מרחק בין שני מספרים", "מעורב"],
  tiers: [absQ, absQ, absQ],
};

export const GRADE7_EXTRA: TopicDef[] = [anglePairs7, specialTri7, polyAngles7, transform7, sqrt7, distribute7, negCompare7, relFreq7, surface7, abs7];

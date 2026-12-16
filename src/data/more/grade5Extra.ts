import { type QDef, type Rng, type TopicDef, bt, gcd, num, oneOf, pick, randInt, shuffle } from "./kit";
import { signQ } from "./grade2Extra";

/** Grade 5 (ה׳): ten more topics from the new curriculum (docs/features/curriculum-topics-2). */

const r2 = (x: number) => Math.round(x * 100) / 100;
const dec = (x: number) => String(r2(x));

// ------------------------------------------------------------------ מספרים גדולים — עד מיליארד

const PLACE_NAMES: Record<number, string> = { 6: "המיליונים", 5: "מאות האלפים", 4: "עשרות האלפים", 3: "האלפים", 2: "המאות", 1: "העשרות", 0: "היחידות" };

function millionDigitQ(rng: Rng): QDef {
  const n = randInt(1_000_000, 9_999_999, rng), e = randInt(3, 6, rng), d = Math.floor(n / 10 ** e) % 10;
  if (d === 0) return millionDigitQ(rng);
  return {
    prompt: `מה הערך של הספרה בעמודת ${PLACE_NAMES[e]} במספר ${num(n)}?`,
    answer: d * 10 ** e,
    hints: ["מימין: יחידות, עשרות, מאות — ואז אלפים, ואז מיליונים", `הספרה בעמודה הזאת היא ${bt(d)}. כמה היא שווה?`],
    steps: [{ label: `בעמודת ${PLACE_NAMES[e]} עומדת ${d}.` }, { label: "הערך:", math: `${d} × ${num(10 ** e)} = ${num(d * 10 ** e)}` }],
    analogy: "כמו כתובת: מדינה, עיר, רחוב, בית — כל עמודה גדולה פי 10 מזו שמימינה",
    anim: { kind: "placeTable", n, exps: [6, 5, 4, 3, 2, 1, 0], ask: { type: "value", exp: e } },
  };
}

function millionSignQ(rng: Rng): QDef {
  const a = randInt(100_000, 9_999_999, rng);
  const s = String(a);
  const swapped = s.length > 3 ? Number(s.slice(0, -3) + s.slice(-2) + s.slice(-3, -2)) : a;
  const b = pick([swapped, a + pick([-1, 1], rng) * 10 ** randInt(2, 5, rng), randInt(100_000, 9_999_999, rng)], rng);
  return signQ(num(a), a, num(b), b, "משווים קודם את מספר הספרות, ואז ספרה אחרי ספרה משמאל");
}

export const millions5: TopicDef = {
  id: "g5-millions", grade: "5", title: "מספרים במיליונים", style: "millions5",
  tierNotes: ["ערך הספרה", "< = > במיליונים", "מעורב"],
  tiers: [millionDigitQ, millionSignQ, (rng) => oneOf(rng, millionDigitQ, millionSignQ)],
};

// ------------------------------------------------------------------ פירוק לגורמים ראשוניים

const factorize = (n: number) => { const f: number[] = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };

function buildFromFactorsQ(rng: Rng): QDef {
  const f = Array.from({ length: randInt(3, 4, rng) }, () => pick([2, 2, 3, 3, 5, 7], rng)).sort((a, b) => a - b);
  const n = f.reduce((a, b) => a * b, 1);
  if (n > 400) return buildFromFactorsQ(rng);
  return {
    prompt: `איזה מספר מתפרק לגורמים ${bt(f.join(" × "))}?`,
    answer: n,
    hints: ["כופלים את כל הגורמים", "כדאי לכפול קודם זוגות קלים"],
    steps: [{ label: "כופלים:", math: `${f.join(" × ")} = ${n}` }],
    analogy: "גורמים ראשוניים הם כמו לבני לגו שמהן בונים את המספר",
    anim: { kind: "steps", lines: [f.join(" × "), String(n)] },
  };
}

function whichFactorizationQ(rng: Rng): QDef {
  const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60, 72, 84, 90], rng);
  const f = factorize(n);
  const right = f.join(" × ");
  const wrongs = new Set<string>();
  const bump = (arr: number[]) => arr.map((x, i) => (i === arr.length - 1 ? (x === 2 ? 3 : 2) : x));
  wrongs.add(bump(f).join(" × "));
  wrongs.add([...f.slice(0, -2), f[f.length - 2] * f[f.length - 1]].join(" × "));
  wrongs.add([...f, 2].join(" × "));
  const opts = shuffle([right, ...[...wrongs].filter((w) => w !== right).slice(0, 3)], rng);
  return {
    prompt: `מה הפירוק של ${n} לגורמים ראשוניים?`,
    options: opts,
    answer: opts.indexOf(right),
    animValue: n,
    hints: ["בפירוק לגורמים ראשוניים — כל הגורמים ראשוניים", `כופלים כל אפשרות ובודקים אם יוצא ${bt(n)}`],
    steps: [{ label: "מחלקים שוב ושוב בראשוני הקטן ביותר:", math: right }, { label: "בודקים:", math: `${right} = ${n}` }],
    analogy: "כמו לפרק שעון לחלקים הכי קטנים שאי אפשר לפרק יותר",
    anim: { kind: "steps", lines: [right, String(n)] },
  };
}

function biggestPrimeQ(rng: Rng): QDef {
  const n = pick([30, 42, 66, 70, 78, 84, 99, 105, 110, 130, 154, 165, 182], rng);
  const f = factorize(n), big = f[f.length - 1];
  return {
    prompt: `מה הגורם הראשוני הגדול ביותר של ${n}?`,
    answer: big,
    hints: ["מפרקים לגורמים ראשוניים", `מתחילים לחלק את ${bt(n)} ב-${bt(2)}, ${bt(3)}, ${bt(5)}...`],
    steps: [{ label: "הפירוק:", math: `${n} = ${f.join(" × ")}` }, { label: "הגדול ביותר:", math: String(big) }],
    analogy: "כמו למצוא את הלבנה הכי גדולה במגדל",
    anim: { kind: "steps", lines: [`${n} ÷ ${n / big}`, String(big)] },
  };
}

export const primeFactors5: TopicDef = {
  id: "g5-factors", grade: "5", title: "פירוק לגורמים ראשוניים", style: "factors5",
  tierNotes: ["בונים מספר מגורמים", "איזה פירוק נכון — בוחרים", "הגורם הגדול ביותר"],
  tiers: [buildFromFactorsQ, whichFactorizationQ, biggestPrimeQ],
};

// ------------------------------------------------------------------ השבר כמנה

function shareQ(rng: Rng): QDef {
  const d = randInt(3, 8, rng), n = randInt(1, d - 1, rng);
  if (gcd(n, d) > 1) return shareQ(rng);
  const thing = pick(["פיצות", "עוגות", "חפיסות שוקולד"], rng);
  return {
    prompt: `${n === 1 ? (thing === "פיצות" ? "פיצה אחת" : thing === "עוגות" ? "עוגה אחת" : "חפיסת שוקולד אחת") : `${n} ${thing}`} מחולקות שווה בשווה בין ${d} ילדים. כמה מקבל כל ילד?`,
    answer: n / d,
    frac: [n, d],
    hints: [`השבר הוא חילוק: ${bt(`${n} : ${d}`)}`, `כל ${thing === "פיצות" ? "פיצה" : "אחת"} נחתכת ל-${bt(d)} חלקים`],
    steps: [{ label: "מחלקים:", math: `${n} ÷ ${d} = ${n}/${d}` }],
    analogy: "כל ילד מקבל חתיכה מכל פיצה — וביחד זה השבר",
    anim: { kind: "fracMul", a: [n, 1], b: [1, d] },
  };
}

function wholePartQ(rng: Rng): QDef {
  const d = randInt(2, 9, rng), q = randInt(2, 9, rng), r = randInt(1, d - 1, rng), n = q * d + r;
  return {
    prompt: `${n}/${d} — כמה שלמים יש בשבר הזה?`,
    answer: q,
    hints: [`כמה פעמים ${bt(d)} נכנס ב-${bt(n)}?`, "מה שנשאר הוא השבר שאחרי השלמים"],
    steps: [{ label: "מחלקים:", math: `${n} = ${d} × ${q} + ${r}` }, { label: "השלמים:", math: String(q) }],
    analogy: "כמו לסדר ביצים בקרטונים — כמה קרטונים מלאים יוצאים",
    anim: { kind: "longDiv", n, d, ask: "q" },
  };
}

export const fracDivision5: TopicDef = {
  id: "g5-fracdiv", grade: "5", title: "השבר כמנה", style: "fracdiv5", pad: "fraction",
  tierNotes: ["חילוק שנותן שבר", "כמה שלמים בשבר", "מעורב"],
  tiers: [shareQ, wholePartQ, (rng) => oneOf(rng, shareQ, wholePartQ)],
};

// ------------------------------------------------------------------ מציאת השלם

function findWholeQ(rng: Rng, unit: boolean): QDef {
  const d = randInt(2, 8, rng), n = unit ? 1 : randInt(2, d - 1, rng);
  if (gcd(n, d) > 1) return findWholeQ(rng, unit);
  const part = randInt(2, 12, rng), whole = part * d, have = part * n;
  const thing = pick([["מהכיתה", "ילדים", "בכיתה"], ["מהספר", "עמודים", "בספר"], ["מהחיסכון", "שקלים", "בחיסכון"]], rng);
  return {
    prompt: `${n}/${d} ${thing[0]} הם ${have} ${thing[1]}. כמה ${thing[1]} ${thing[2]}?`,
    answer: whole,
    hints: [n === 1 ? `חלק אחד מתוך ${bt(d)} הוא ${bt(have)}` : `קודם מוצאים חלק אחד: ${bt(have)} מתחלק ל-${bt(n)}`, `השלם הוא ${bt(d)} חלקים כאלה`],
    steps: [...(n > 1 ? [{ label: "חלק אחד:", math: `${have} ÷ ${n} = ${part}` }] : []), { label: "השלם:", math: `${part} × ${d} = ${whole}` }],
    analogy: "כמו לראות חתיכת פאזל ולנחש כמה גדול כל הפאזל",
    anim: { kind: "steps", lines: n > 1 ? [`${have} ÷ ${n} × ${d}`, `${part} × ${d}`, String(whole)] : [`${have} × ${d}`, String(whole)] },
  };
}

export const findWhole5: TopicDef = {
  id: "g5-whole", grade: "5", title: "מציאת השלם לפי החלק", style: "whole5",
  tierNotes: ["חלק אחד ידוע: 1/4 הם 7", "כמה חלקים ידועים: 3/5 הם 24", "מעורב"],
  tiers: [(rng) => findWholeQ(rng, true), (rng) => findWholeQ(rng, false), (rng) => findWholeQ(rng, rng() < 0.3)],
};

// ------------------------------------------------------------------ עשרוני ושבר

function decToHundredthsQ(rng: Rng): QDef {
  const h = randInt(1, 99, rng);
  return {
    prompt: `${bt(`${dec(h / 100)} = ?/100`)} — מה המונה?`,
    answer: h,
    hints: ["שתי ספרות אחרי הנקודה — מאיות", `כמה מאיות יש ב-${bt(dec(h / 100))}?`],
    steps: [{ label: "קוראים את המאיות:", math: `${dec(h / 100)} = ${h}/100` }],
    analogy: "כמו אגורות: 0.35 שקל הם 35 אגורות מתוך 100",
    anim: { kind: "steps", lines: [`${dec(h / 100)} × 100`, String(h)] },
  };
}

function decToFracQ(rng: Rng): QDef {
  const [n, d] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20]] as [number, number][], rng);
  const h = (100 * n) / d;
  return {
    prompt: `כתבו את ${bt(dec(n / d))} כשבר מצומצם.`,
    answer: n / d,
    frac: [n, d],
    simplest: true,
    hints: [`קודם כשבר של מאיות: ${bt(`${h}/100`)}`, "ואז מצמצמים — מחלקים מונה ומכנה באותו מספר"],
    steps: [{ label: "במאיות:", math: `${dec(n / d)} = ${h}/100` }, { label: "מצמצמים:", math: `${h}/100 = ${n}/${d}` }],
    analogy: "כמו לומר \"רבע שעה\" במקום \"25 מתוך 100\" — אותו דבר, בפשטות",
    anim: { kind: "fracEquiv", f: [h, 100], toDen: d },
  };
}

export const decFrac5: TopicDef = {
  id: "g5-decfrac", grade: "5", title: "מעשרוני לשבר", style: "decfrac5", pad: "fraction",
  tierNotes: ["עשרוני כמאיות", "עשרוני כשבר מצומצם", "מעורב"],
  tiers: [decToHundredthsQ, decToFracQ, (rng) => oneOf(rng, decToHundredthsQ, decToFracQ)],
};

// ------------------------------------------------------------------ עיגול עשרוניים ואומדן

function roundDecQ(rng: Rng, toWhole: boolean): QDef {
  const x = r2(randInt(101, 999, rng) / (toWhole ? 10 : 100));
  const step = toWhole ? 1 : 0.1;
  const lo = r2(Math.floor(x / step) * step), hi = r2(lo + step);
  if (x === lo || r2(x - lo) === r2(step / 2)) return roundDecQ(rng, toWhole);
  const answer = r2(x - lo) < r2(hi - x) ? lo : hi;
  return {
    prompt: `עגלו את ${dec(x)} ${toWhole ? "למספר שלם" : "לעשיריות"}.`,
    answer,
    hints: [`בין אילו שני מספרים נמצא ${bt(dec(x))}?`, toWhole ? "מסתכלים על הספרה הראשונה אחרי הנקודה: 5 ומעלה — למעלה" : "מסתכלים על ספרת המאיות: 5 ומעלה — למעלה"],
    steps: [{ label: `${dec(x)} בין ${dec(lo)} ל-${dec(hi)}.` }, { label: "הקרוב יותר:", math: dec(answer) }],
    analogy: "כמו מחיר בחנות: 9.90 ש\"ח — בערך 10 שקלים",
    anim: { kind: "nline", lo, hi, tick: r2(step / 10), start: x, hops: [{ to: answer, label: "הכי קרוב" }], ask: "land" },
  };
}

function estimateDecQ(rng: Rng): QDef {
  const a = randInt(2, 9, rng), b = randInt(2, 9, rng);
  const x = r2(a + pick([-1, 1], rng) * randInt(1, 3, rng) / 10), y = r2(b + pick([-1, 1], rng) * randInt(1, 3, rng) / 10);
  return {
    prompt: `בערך כמה זה ${dec(x)} × ${dec(y)}? עגלו כל מספר לשלם וחשבו.`,
    answer: a * b,
    hints: ["מעגלים כל מספר לשלם הקרוב", `${bt(dec(x))} בערך ${bt(a)}`],
    steps: [{ label: "מעגלים:", math: `${dec(x)} ≈ ${a}, ${dec(y)} ≈ ${b}` }, { label: "בערך:", math: `${a} × ${b} = ${a * b}` }],
    analogy: "כמו לבדוק בראש אם החשבון בקופה הגיוני",
    anim: { kind: "steps", lines: [`${a} × ${b}`, String(a * b)] },
  };
}

export const roundDec5: TopicDef = {
  id: "g5-rounddec", grade: "5", title: "עיגול עשרוניים ואומדן", style: "rounddec5",
  tierNotes: ["עיגול לשלם", "עיגול לעשיריות", "אומדן של כפל"],
  tiers: [(rng) => roundDecQ(rng, true), (rng) => roundDecQ(rng, false), estimateDecQ],
};

// ------------------------------------------------------------------ מנסרות ופירמידות

const POLY_NAMES: Record<number, string> = { 3: "משולש", 4: "מרובע", 5: "מחומש", 6: "משושה", 8: "מתומן" };

function solidQ(rng: Rng, pyramid: boolean): QDef {
  const n = pick([3, 4, 5, 6, 8], rng);
  const attr = pick(["פאות", "קדקודים", "מקצועות"] as const, rng);
  const val = pyramid ? { פאות: n + 1, קדקודים: n + 1, מקצועות: 2 * n }[attr] : { פאות: n + 2, קדקודים: 2 * n, מקצועות: 3 * n }[attr];
  const how = pyramid
    ? { פאות: [`${n} + 1`, "הבסיס ועוד פאה לכל צלע שלו"], קדקודים: [`${n} + 1`, "קדקודי הבסיס ועוד הקודקוד למעלה"], מקצועות: [`${n} × 2`, "מקצועות הבסיס ועוד אחד לכל קדקוד שלו"] }[attr]
    : { פאות: [`${n} + 2`, "פאה לכל צלע של הבסיס, ועוד שני בסיסים"], קדקודים: [`${n} × 2`, "קדקודי שני הבסיסים"], מקצועות: [`${n} × 3`, "שני בסיסים ועוד המקצועות שביניהם"] }[attr];
  return {
    prompt: `כמה ${attr} יש ל${pyramid ? "פירמידה" : "מנסרה"} שהבסיס שלה ${POLY_NAMES[n]}?`,
    answer: val,
    hints: [`ל${POLY_NAMES[n]} יש ${bt(n)} צלעות`, how[1]],
    steps: [{ label: how[1] + ":", math: `${how[0]} = ${val}` }],
    analogy: pyramid ? "כמו פירמידות במצרים — בסיס למטה, וכל הפאות נפגשות בקודקוד אחד" : "כמו קופסת שוקולד טובלרון — שני בסיסים זהים וביניהם מלבנים",
    anim: { kind: "steps", lines: [how[0], String(val)] },
  };
}

export const solids5: TopicDef = {
  id: "g5-solids", grade: "5", title: "מנסרות ופירמידות", style: "solids5",
  tierNotes: ["מנסרות", "פירמידות", "מעורב"],
  tiers: [(rng) => solidQ(rng, false), (rng) => solidQ(rng, true), (rng) => solidQ(rng, rng() < 0.5)],
};

// ------------------------------------------------------------------ שכיחות

function modeQ(rng: Rng): QDef {
  const vals = shuffle([5, 6, 7, 8, 9, 10], rng).slice(0, 4).sort((a, b) => a - b);
  const counts = vals.map(() => randInt(1, 4, rng));
  const m = Math.max(...counts);
  if (counts.filter((c) => c === m).length > 1) return modeQ(rng);
  const list = shuffle(vals.flatMap((v, i) => Array(counts[i]).fill(v)), rng);
  return {
    prompt: `ציוני הקבוצה: ${list.join(", ")}. מה הציון השכיח?`,
    options: vals.map(String),
    answer: counts.indexOf(m),
    animValue: m,
    hints: ["שכיח — הערך שמופיע הכי הרבה פעמים", "סופרים כמה פעמים מופיע כל ציון"],
    steps: [...vals.map((v, i) => ({ label: `${v} מופיע ${counts[i]} פעמים.` })), { label: `השכיח: ${vals[counts.indexOf(m)]}.` }],
    analogy: "כמו השיר שהכי הרבה ילדים בכיתה אוהבים",
    anim: { kind: "chart", labels: vals.map(String), values: counts, ask: "max" },
  };
}

function freqQ(rng: Rng): QDef {
  const vals = shuffle([1, 2, 3, 4, 5, 6], rng).slice(0, 3).sort((a, b) => a - b);
  const counts = vals.map(() => randInt(1, 6, rng));
  const i = randInt(0, 2, rng);
  const list = shuffle(vals.flatMap((v, k) => Array(counts[k]).fill(v)), rng);
  return {
    prompt: `הטילו קובייה: ${list.join(", ")}. כמה פעמים יצא ${vals[i]}?`,
    answer: counts[i],
    hints: [`עוברים על הרשימה וסופרים כל ${bt(vals[i])}`, "כדאי לסמן כל אחד שסופרים"],
    steps: [{ label: `${vals[i]} יצא:`, math: String(counts[i]) }],
    analogy: "כמו לספור כמה פעמים כל שחקן הבקיע",
    anim: { kind: "chart", labels: vals.map(String), values: counts, ask: "value", i },
  };
}

export const mode5: TopicDef = {
  id: "g5-mode", grade: "5", title: "שכיחות", style: "mode5",
  tierNotes: ["כמה פעמים", "השכיח — בוחרים", "מעורב"],
  tiers: [freqQ, modeQ, (rng) => oneOf(rng, freqQ, modeQ)],
};

// ------------------------------------------------------------------ כסף: שקלים ואגורות

function agorotQ(rng: Rng): QDef {
  const pay = pick([10, 20, 50, 100], rng);
  const p = r2(randInt(Math.round(pay * 40), pay * 100 - 5, rng) / 100);
  const ch = r2(pay - p);
  return {
    prompt: `מחברת עולה ${p.toFixed(2)} ש"ח. משלמים ${pay} ש"ח. כמה עודף (בשקלים)?`,
    answer: ch,
    hints: ["משלימים קודם לשקל השלם, ואז עד הסכום ששילמו", `כמה חסר מ-${bt(p.toFixed(2))} עד ${bt(Math.ceil(p))}?`],
    steps: [{ label: "מחסירים:", math: `${pay} − ${p.toFixed(2)} = ${ch.toFixed(2)}` }],
    analogy: "כמו הקופאית שסופרת עודף: קודם אגורות, אחר כך שקלים",
    anim: { kind: "steps", lines: [`${pay} − ${dec(p)}`, dec(ch)] },
  };
}

function agorotToShekelQ(rng: Rng): QDef {
  const ag = randInt(105, 2500, rng);
  const sh = r2(ag / 100);
  return rng() < 0.5
    ? {
        prompt: `כמה שקלים הם ${num(ag)} אגורות?`,
        answer: sh,
        hints: [`בשקל יש ${bt(100)} אגורות`, `מחלקים את ${bt(ag)} ב-${bt(100)}`],
        steps: [{ label: "מחלקים ב-100:", math: `${ag} ÷ 100 = ${dec(sh)}` }],
        analogy: "100 אגורות הן שקל אחד, כמו ש-100 ס\"מ הם מטר",
        anim: { kind: "convert", value: ag, factor: 100, from: "אגורות", to: "שקלים", dir: "up" },
      }
    : {
        prompt: `כמה אגורות הם ${dec(sh)} שקלים?`,
        answer: ag,
        hints: [`בשקל יש ${bt(100)} אגורות`, `כופלים את ${bt(dec(sh))} ב-${bt(100)}`],
        steps: [{ label: "כופלים ב-100:", math: `${dec(sh)} × 100 = ${ag}` }],
        analogy: "כל שקל נפרט למאה מטבעות קטנים",
        anim: { kind: "convert", value: sh, factor: 100, from: "שקלים", to: "אגורות", dir: "down" },
      };
}

export const agorot5: TopicDef = {
  id: "g5-agorot", grade: "5", title: "כסף: שקלים ואגורות", style: "agorot5",
  tierNotes: ["מאגורות לשקלים ובחזרה", "עודף עם אגורות", "מעורב"],
  tiers: [agorotToShekelQ, agorotQ, (rng) => oneOf(rng, agorotToShekelQ, agorotQ)],
};

// ------------------------------------------------------------------ ארבע פעולות עד מיליון

function bigAddQ(rng: Rng): QDef {
  const sub = rng() < 0.5;
  let a = randInt(100_000, 899_999, rng), b = randInt(10_000, 99_999, rng);
  if (sub && b > a) [a, b] = [b, a];
  const r = sub ? a - b : a + b;
  return {
    prompt: `${num(a)} ${sub ? "−" : "+"} ${num(b)}`,
    answer: r,
    hints: ["כותבים במאונך: יחידות מתחת ליחידות", sub ? "פורטים כשהספרה למעלה קטנה מדי" : "מעבירים עשרת כשהסכום בעמודה עובר את 9"],
    steps: [{ label: "במאונך:", math: `${num(a)} ${sub ? "−" : "+"} ${num(b)} = ${num(r)}` }],
    analogy: "כמו לסדר ספרים במדפים: כל עמודה במדף שלה",
    anim: { kind: "colArith", op: sub ? "sub" : "add", a, b },
  };
}

function bigDivQ(rng: Rng): QDef {
  const d = randInt(2, 9, rng), q = randInt(1000, Math.floor(99_999 / d), rng);
  const n = d * q;
  return {
    prompt: `${num(n)} : ${d}`,
    answer: q,
    hints: ["חילוק ארוך: משמאל לימין, ספרה אחרי ספרה", `כמה פעמים ${bt(d)} נכנס בספרות הראשונות?`],
    steps: [{ label: "חילוק ארוך:", math: `${num(n)} ÷ ${d} = ${num(q)}` }, { label: "בודקים:", math: `${num(q)} × ${d} = ${num(n)}` }],
    analogy: "כמו לחלק את כל הכסף של הכיתה לקבוצות שוות",
    anim: { kind: "longDiv", n, d, ask: "q" },
  };
}

export const bigOps5: TopicDef = {
  id: "g5-bigops", grade: "5", title: "חיבור, חיסור וחילוק עד מיליון", style: "bigops5",
  tierNotes: ["חיבור וחיסור במאונך", "חילוק ארוך", "מעורב"],
  tiers: [bigAddQ, bigDivQ, (rng) => oneOf(rng, bigAddQ, bigDivQ)],
};

export const GRADE5_EXTRA: TopicDef[] = [millions5, primeFactors5, fracDivision5, findWhole5, decFrac5, roundDec5, solids5, mode5, agorot5, bigOps5];

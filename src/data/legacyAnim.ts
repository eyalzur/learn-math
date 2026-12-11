import type { ExplainAnimation } from "./explainAnimation";
import type { Frac, MoreAnimation } from "./moreAnim";

/**
 * Explanation animations for the original grade-6 and grade-8 topics (fractions, decimals,
 * percent, ratio, area and perimeter, average; expressions, equations, powers, Pythagoras,
 * angles, linear functions, word problems — docs/features/legacy-explain-anims). Their
 * questions (hand-written and from the adaptive generators) carry no `style` and no `anim`,
 * so the picture is read from the prompt here.
 *
 * Each reader returns candidates, best picture first, then the lines of working ("steps") as a
 * fallback; explainAnimation.ts keeps the first one whose end result equals the answer — a
 * wrong picture is dropped, never shown.
 *
 * Imports types only (kb/traps/circular-data-imports.md).
 */

type Q = { prompt: string; answer: number };
type Cand = ExplainAnimation | MoreAnimation;

/** Isolates a left-to-right run inside a Hebrew caption (same as more/kit.ts). */
const ltr = (s: string) => `⁦${s}⁩`;
/** A number as written in the app: the minus sign is −. */
const fmt = (n: number) => String(Math.round(n * 1e6) / 1e6).replace(/^-/, "−");
const steps = (lines: string[], title: string, extra: { x?: number; y?: number } = {}): MoreAnimation =>
  ({ kind: "steps", lines, title, ...extra });

const ONE: Record<string, number> = { חצי: 2, שליש: 3, רבע: 4, חמישית: 5, שישית: 6, שביעית: 7, שמינית: 8, תשיעית: 9, עשירית: 10 };
const MANY: Record<string, number> = { חצאים: 2, שלישים: 3, רבעים: 4, חמישיות: 5, שישיות: 6, שביעיות: 7, שמיניות: 8, תשיעיות: 9, עשיריות: 10 };
const COUNT: Record<string, number> = { שני: 2, שתי: 2, שלושה: 3, שלוש: 3, ארבעה: 4, ארבע: 4, חמישה: 5, חמש: 5, שישה: 6, שש: 6, שבעה: 7, שבע: 7, שמונה: 8, תשעה: 9, תשע: 9 };
const WHOLES: Record<string, number> = { שלם: 1, אחד: 1, שני: 2, שלושה: 3, ארבעה: 4, חמישה: 5, שישה: 6 };

/** "חצי", "שלושה רבעים", "שתי חמישיות" → [k, d]. */
function fracWord(s: string): Frac | null {
  const t = s.trim();
  if (ONE[t]) return [1, ONE[t]];
  const [a, b] = t.split(/\s+/);
  if (b && COUNT[a] && MANY[b]) return [COUNT[a], MANY[b]];
  return null;
}
const fracText = (f: Frac) => `${f[0]}/${f[1]}`;
/** x ÷ r1 × r2, without a "÷ 1" or "× 1" that says nothing. */
function ratioLines(x: number, r1: number, r2: number, a: number): string[] {
  if (r1 === r2) return [`${x}`];
  if (r1 === 1) return [`${x} × ${r2}`, fmt(a)];
  if (r2 === 1) return [`${x} ÷ ${r1}`, fmt(a)];
  return [`${x} ÷ ${r1} × ${r2}`, `${fmt(x / r1)} × ${r2}`, fmt(a)];
}

export function legacyAnimCandidates(q: Q): Cand[] {
  const p = q.prompt.replace(/`/g, "").replace(/\s+/g, " ").trim();
  const a = q.answer;
  let m: RegExpMatchArray | null;

  // ---------------------------------------------------------------- fractions (grade 6)
  if ((m = p.match(/^כמה זה (.+?) מ-(\d+)\?$/)) && fracWord(m[1])) {
    const f = fracWord(m[1])!, n = +m[2];
    const title = `${m[1]} מ-${ltr(String(n))}: מחלקים ל-${ltr(String(f[1]))} חלקים שווים ולוקחים ${f[0] === 1 ? "חלק אחד" : ltr(String(f[0]))}.`;
    return [{ kind: "fracOf", n, f }, steps(f[0] === 1 ? [`${n} ÷ ${f[1]}`, fmt(a)] : [`${n} ÷ ${f[1]} × ${f[0]}`, `${n / f[1]} × ${f[0]}`, fmt(a)], title)];
  }
  if ((m = p.match(/^כמה (\S+) יש ב-?(\d+|\S+) שלמים( וחצי)?\?$/)) && MANY[m[1]]) {
    const d = MANY[m[1]], w = /^\d+$/.test(m[2]) ? +m[2] : WHOLES[m[2]];
    if (!w) return [];
    if (!m[3]) return [{ kind: "fracDiv", n: w, f: [1, d] }, steps([`${w} × ${d}`, fmt(a)], `בכל שלם יש ${ltr(String(d))} חלקים כאלה.`)];
    return [
      ...(d % 2 === 0 ? [{ kind: "fracMixed", whole: w, f: [d / 2, d], ask: "num" } as MoreAnimation] : []),
      steps([`${w} × ${d} + ${d} ÷ 2`, `${w * d} + ${d / 2}`, fmt(a)], `בכל שלם יש ${ltr(String(d))} חלקים, ובחצי — ${ltr(fmt(d / 2))}.`),
    ];
  }
  if ((m = p.match(/^כמה שלמים יש ב(.+?) ועוד (.+?)\?$/)) && fracWord(m[1]) && fracWord(m[2])) {
    const f = fracWord(m[1])!, g = fracWord(m[2])!;
    return [steps([`${fracText(f)} + ${fracText(g)}`, `${f[0] + g[0]}/${f[1]}`, fmt(a)], "מחברים את החלקים: כשהמונה שווה למכנה — זה שלם.")];
  }
  if ((m = p.match(/^(.+?) מ-(\d+) ועוד (.+?) מ-(\d+)\. כמה יחד\?$/)) && fracWord(m[1]) && fracWord(m[3])) {
    const f = fracWord(m[1])!, g = fracWord(m[3])!, n = +m[2], n2 = +m[4];
    const v1 = (n / f[1]) * f[0], v2 = (n2 / g[1]) * g[0];
    const part = (k: number, fr: Frac) => (fr[0] === 1 ? `${k} ÷ ${fr[1]}` : `${k} ÷ ${fr[1]} × ${fr[0]}`);
    return [steps([`${part(n, f)} + ${part(n2, g)}`, `${fmt(v1)} + ${fmt(v2)}`, fmt(a)], "מחשבים כל חלק בנפרד, ואז מחברים.")];
  }

  // ---------------------------------------------------------------- decimals (grade 6)
  if ((m = p.match(/^(\d+(?:\.\d+)?) ([+−]) (\d+(?:\.\d+)?)$/))) {
    const x = +m[1], y = +m[3];
    return [{ kind: "colArith", op: m[2] === "+" ? "add" : "sub", a: x, b: y }];
  }
  if ((m = p.match(/^(\d+(?:\.\d+)?) ([×÷]) (\d+(?:\.\d+)?)$/))) {
    const x = +m[1], y = +m[3], mul = m[2] === "×";
    if ([10, 100, 1000].includes(y)) {
      const by = Math.log10(y) * (mul ? 1 : -1);
      return [steps([`${m[1]} ${m[2]} ${m[3]}`, fmt(a)], `${mul ? "כופלים" : "מחלקים"} ב-${ltr(m[3])}: הנקודה זזה ${ltr(String(Math.abs(by)))} ${Math.abs(by) === 1 ? "מקום" : "מקומות"} ${mul ? "ימינה" : "שמאלה"}.`)];
    }
    if (!mul && Number.isInteger(x) && Number.isInteger(y)) {
      const q0 = Math.floor(x / y), r = x - q0 * y;
      return [steps(r ? [`${x} ÷ ${y}`, `${q0 * y} ÷ ${y} + ${r} ÷ ${y}`, `${q0} + ${fmt(r / y)}`, fmt(a)] : [`${x} ÷ ${y}`, fmt(a)], "מחלקים את השלמים, ואת מה שנשאר — לחלקים עשרוניים.")];
    }
    return [steps([`${m[1]} ${m[2]} ${m[3]}`, fmt(a)], mul ? "כופלים כאילו אין נקודה, ומחזירים אותה בסוף." : "מחלקים שלב אחרי שלב.")];
  }

  // ---------------------------------------------------------------- percent (grade 6)
  if ((m = p.match(/(\d+(?:\.\d+)?)% מ-(\d+(?:\.\d+)?)/)) && /^כמה זה/.test(p)) {
    const pc = +m[1], n = +m[2];
    return [steps([`${n} × ${pc} ÷ 100`, `${fmt(n * pc)} ÷ 100`, fmt(a)], `${ltr(`${pc}%`)} זה ${ltr(String(pc))} מתוך כל ${ltr("100")}.`)];
  }
  if ((m = p.match(/^(\d+) מתוך (\d+)\. כמה אחוזים זה\?$/))) {
    const x = +m[1], y = +m[2];
    return [steps([`${x} × 100 ÷ ${y}`, `${x * 100} ÷ ${y}`, fmt(a)], "כמה מתוך כל 100: כופלים ב-100 ומחלקים בשלם.")];
  }
  if ((m = p.match(/מחיר (\d+(?:\.\d+)?) שקלים (עלה|ירד) ב-(\d+)%\. מה המחיר החדש\?/))) {
    const n = +m[1], pc = +m[3], up = m[2] === "עלה", ch = (n * pc) / 100;
    return [steps([`${n} ${up ? "+" : "−"} ${n} × ${pc} ÷ 100`, `${n} ${up ? "+" : "−"} ${fmt(ch)}`, fmt(a)], `קודם כמה זה ${ltr(`${pc}%`)} מ-${ltr(String(n))}, ואז ${up ? "מוסיפים" : "מורידים"}.`)];
  }
  if ((m = p.match(/מחיר .*?הוא (\d+(?:\.\d+)?) שקלים, וקיבלת .*?הנחה של (\d+)%\. כמה שקלים הייתה ההנחה\?/))) {
    const n = +m[1], pc = +m[2];
    return [steps([`${n} × ${pc} ÷ 100`, `${fmt(n * pc)} ÷ 100`, fmt(a)], `ההנחה היא ${ltr(`${pc}%`)} מהמחיר.`)];
  }
  if ((m = p.match(/(\d+(?:\.\d+)?) שקלים.*?הנחה של (\d+)%.*?(?:מה המחיר|כמה (?:משלמים|עולה))/))) {
    const n = +m[1], pc = +m[2];
    return [steps([`${n} − ${n} × ${pc} ÷ 100`, `${n} − ${fmt((n * pc) / 100)}`, fmt(a)], "מחשבים את ההנחה, ומורידים אותה מהמחיר.")];
  }

  // ---------------------------------------------------------------- ratio (grade 6)
  if ((m = p.match(/^היחס הוא (\d+) ל-(\d+)\. אם החלק הראשון הוא (\d+), כמה השני\?$/))) {
    const r1 = +m[1], r2 = +m[2], x = +m[3];
    return [steps(ratioLines(x, r1, r2, a), `כל "חלק" ביחס שווה ${ltr(fmt(x / r1))}.`)];
  }
  if ((m = p.match(/^על כל (\S+) יש (\d+) (\S+)\. יש (\d+) (\S+)\. כמה (\S+)\?$/))) {
    const k = +m[2], n = +m[4];
    return [{ kind: "groups", a: n, b: k }, steps([`${n} × ${k}`, fmt(a)], `${ltr(String(n))} קבוצות, ובכל אחת ${ltr(String(k))}.`)];
  }
  if ((m = p.match(/^מתכון ל-(\d+) אנשים דורש (\d+) (\S+) (\S+)\. כמה \S+ \S+ ל-(\d+) אנשים\?$/))) {
    const p1 = +m[1], c = +m[2], p2 = +m[5];
    return [steps([`${c} × ${p2} ÷ ${p1}`, `${c} × ${fmt(p2 / p1)}`, fmt(a)], `${ltr(String(p2))} אנשים זה פי ${ltr(fmt(p2 / p1))} מ-${ltr(String(p1))}.`)];
  }
  if ((m = p.match(/^היחס הוא (\d+) ל-(\d+) והסך הכל (\d+)\. כמה בחלק ה(גדול|קטן)\?$/))) {
    const r1 = +m[1], r2 = +m[2], t = +m[3], part = m[4] === "גדול" ? Math.max(r1, r2) : Math.min(r1, r2);
    return [steps([`${t} ÷ (${r1} + ${r2}) × ${part}`, `${fmt(t / (r1 + r2))} × ${part}`, fmt(a)], `יש ${ltr(`${r1} + ${r2} = ${r1 + r2}`)} חלקים שווים.`)];
  }
  if ((m = p.match(/^היחס הוא (\d+) ל-(\d+) וההפרש בין החלקים הוא (\d+)\. כמה בחלק ה(גדול|קטן)\?$/))) {
    const r1 = +m[1], r2 = +m[2], dd = +m[3], big = Math.max(r1, r2), small = Math.min(r1, r2), part = m[4] === "גדול" ? big : small;
    return [steps([`${dd} ÷ (${big} − ${small}) × ${part}`, `${fmt(dd / (big - small))} × ${part}`, fmt(a)], `ההפרש הוא ${ltr(`${big} − ${small} = ${big - small}`)} חלקים.`)];
  }

  // ---------------------------------------------------------------- area and perimeter (grade 6)
  if ((m = p.match(/^(שטח|היקף) מלבן שאורכו (\d+) ורוחבו (\d+)/))) {
    const l = +m[2], w = +m[3], area = m[1] === "שטח";
    return [{ kind: "rect", w: l, h: w, ask: area ? "area" : "perimeter" }, steps(area ? [`${l} × ${w}`, fmt(a)] : [`2 × (${l} + ${w})`, `2 × ${l + w}`, fmt(a)], area ? "שטח מלבן: אורך כפול רוחב." : "היקף: מסביב לכל הצלעות.")];
  }
  if ((m = p.match(/^(שטח|היקף) ריבוע שצלעו (\d+)/))) {
    const s = +m[2], area = m[1] === "שטח";
    return [{ kind: "rect", w: s, h: s, ask: area ? "area" : "perimeter" }, steps(area ? [`${s} × ${s}`, fmt(a)] : [`4 × ${s}`, fmt(a)], area ? "שטח ריבוע: צלע כפול צלע." : "היקף ריבוע: ארבע צלעות שוות.")];
  }
  if ((m = p.match(/^שטח משולש שבסיסו (\d+) וגובהו (\d+)/))) {
    const b = +m[1], h = +m[2];
    return [{ kind: "shapeArea", shape: "triangle", base: b, h }, steps([`${b} × ${h} ÷ 2`, `${b * h} ÷ 2`, fmt(a)], "משולש הוא חצי ממלבן: בסיס כפול גובה, חלקי 2.")];
  }
  if ((m = p.match(/^היקף ריבוע הוא (\d+)\. מה השטח שלו\?$/))) {
    const per = +m[1], s = per / 4;
    return [{ kind: "rect", w: s, h: s, ask: "area" }, steps([`(${per} ÷ 4) × (${per} ÷ 4)`, `${fmt(s)} × ${fmt(s)}`, fmt(a)], `צלע אחת: ${ltr(`${per} ÷ 4 = ${fmt(s)}`)}.`)];
  }
  if ((m = p.match(/^(היקף|שטח) מעגל שרדיוסו (\d+), כאשר פאי שווה (\d+(?:\.\d+)?)/))) {
    const r = +m[2], pi = +m[3], per = m[1] === "היקף";
    return [steps(per ? [`2 × ${pi} × ${r}`, `${fmt(2 * pi)} × ${r}`, fmt(a)] : [`${pi} × ${r} × ${r}`, `${pi} × ${r * r}`, fmt(a)], per ? "היקף מעגל: 2 כפול פאי כפול הרדיוס." : "שטח מעגל: פאי כפול רדיוס כפול רדיוס.")];
  }
  if ((m = p.match(/^שטח מלבן הוא (\d+) ורוחבו (\d+)\. מה האורך\?$/))) {
    const ar = +m[1], w = +m[2];
    return [{ kind: "rect", w, h: ar / w, ask: "side" }, steps([`${ar} ÷ ${w}`, fmt(a)], "אורך כפול רוחב הוא השטח — אז מחלקים את השטח ברוחב.")];
  }

  // ---------------------------------------------------------------- average (grade 6)
  if ((m = p.match(/^(?:מה )?הממוצע של ([\d.,\sו\-של]+?)\??$/)) && !/מספרים/.test(p)) {
    const vals = (m[1].match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (vals.length >= 2) {
      const sum = vals.reduce((s, v) => s + v, 0);
      return [
        { kind: "chart", labels: vals.map((_, i) => "אבגדהוז"[i]), values: vals, ask: "mean" },
        steps([`(${vals.join(" + ")}) ÷ ${vals.length}`, `${fmt(sum)} ÷ ${vals.length}`, fmt(a)], "ממוצע: מחברים הכל ומחלקים במספר המספרים."),
      ];
    }
  }
  if ((m = p.match(/^הממוצע של (\d+) מספרים הוא (\d+(?:\.\d+)?)\. מה הסכום שלהם\?$/))) {
    return [steps([`${m[1]} × ${m[2]}`, fmt(a)], "הסכום הוא הממוצע כפול כמות המספרים.")];
  }
  if ((m = p.match(/^הממוצע של (\d+) מספרים הוא (\d+(?:\.\d+)?) ואחד מהם (\d+(?:\.\d+)?)\. מה השני\?$/))) {
    const k = +m[1], mean = +m[2], one = +m[3];
    return [steps([`${k} × ${mean} − ${one}`, `${fmt(k * mean)} − ${one}`, fmt(a)], `הסכום של שניהם הוא ${ltr(`${k} × ${mean} = ${fmt(k * mean)}`)}.`)];
  }

  // ---------------------------------------------------------------- expressions (grade 8)
  if ((m = p.match(/^כמה זה (\d*)([xy])(²?) ([+−]) (\d+) כאשר [xy] שווה (-?\d+)\?$/))) {
    const c = m[1] ? +m[1] : 1, v = m[2], sq = !!m[3], op = m[4], b = +m[5], val = +m[6];
    const term = c * (sq ? val * val : val);
    const sub = `${c !== 1 ? `${c} × ` : ""}${val < 0 ? `(${val})` : val}${sq ? "²" : ""}`;
    // A coefficient on a square gets its own line: 2 × 4² + 7 → 2 × 16 + 7 → 32 + 7 (user, 2026-12-11).
    const powered = sq && c !== 1 ? [`${c} × ${val * val} ${op} ${b}`] : [];
    const lines = [`${m[1]}${v}${m[3]} ${op} ${b}`, `${sub} ${op} ${b}`, ...powered, `${term} ${op} ${b}`, fmt(a)];
    return [steps(lines, `מציבים ${ltr(`${v} = ${val}`)}, ${sq ? "קודם חזקה, אחר כך כפל" : "קודם כפל"}, ובסוף ${op === "+" ? "חיבור" : "חיסור"}.`, v === "x" ? { x: val } : { y: val })];
  }
  if ((m = p.match(/^כנסו איברים: (\d*)([xy]) ([+−]) (\d*)([xy])\. מה המקדם של [xy]\?$/))) {
    const c1 = m[1] ? +m[1] : 1, c2 = m[4] ? +m[4] : 1, v = m[2], op = m[3], k = op === "+" ? c1 + c2 : c1 - c2;
    return [steps([`${m[1]}${v} ${op} ${m[4]}${v}`, `(${c1} ${op} ${c2})${v}`, `${k}${v}`], `אותו ${ltr(v)}: מחברים רק את המספרים שלפניו.`, v === "x" ? { x: 1 } : { y: 1 })];
  }
  if ((m = p.match(/^פתחו סוגריים: (\d+)\(([xy]) ([+−]) (\d+)\)\. מה המספר החופשי\?$/))) {
    const k = +m[1], v = m[2], op = m[3], b = +m[4];
    return [steps([`${k}(${v} ${op} ${b})`, `${k} × ${v} ${op} ${k} × ${b}`, `${k}${v} ${op} ${k * b}`], `כופלים את ${ltr(String(k))} בכל אחד מהאיברים בסוגריים.`, v === "x" ? { x: 0 } : { y: 0 })];
  }
  if ((m = p.match(/^פתחו וכנסו: (\d+)\(([xy]) ([+−]) (\d+)\) ([+−]) (\d*)([xy])\. מה המקדם של [xy]\?$/))) {
    const k = +m[1], v = m[2], op = m[5], c = m[6] ? +m[6] : 1;
    return [steps([`${k}${v} ${op} ${m[6]}${v}`, `(${k} ${op} ${c})${v}`, `${op === "+" ? k + c : k - c}${v}`], `פותחים: ${ltr(`${k}(${v} ${m[3]} ${m[4]}) = ${k}${v} ${m[3]} ${k * +m[4]}`)}. המספר לבד לא משנה את המקדם.`, v === "x" ? { x: 1 } : { y: 1 })];
  }

  // The hard level's mixed kinds (adaptiveExpressions.ts hardMix): open every bracket, group, collect.
  if ((m = p.match(/^פתחו וכנסו: (.+)\. מה (המקדם של ([xy])|המספר החופשי)\?$/))) {
    const r = openCollectLines(m[1], m[3] ? "coef" : "free", a);
    // Lines are checked by evaluating them: at 1 for the coefficient (only the terms with the variable are
    // drawn — the free number does not change it), at 0 for the free number (the whole expression is drawn).
    if (r) return [steps(r.lines, r.title, { [r.v]: m[3] ? 1 : 0 })];
  }

  // ---------------------------------------------------------------- equations (grade 8) and linear functions
  const solve = (eq: string, title: string): Cand[] => {
    const lines = solveLinear(eq, a);
    return lines ? [steps(lines, title, { x: a })] : [];
  };
  if ((m = p.match(/^(\d*)x ([+−]) (\d+) = (-?\d+)$/)) && m[2] === "+" && +m[4] > +m[3] && (m[1] ? +m[1] : 1) <= 6) {
    const c = m[1] ? +m[1] : 1;
    return [{ kind: "balance", a: c, b: +m[3], c: +m[4] }, ...solve(p, "מה שעושים לצד אחד — עושים גם לשני.")];
  }
  if (/^[\dx()+−= -]+$/.test(p) && p.includes("x") && p.includes("=")) return solve(p, "מה שעושים לצד אחד — עושים גם לשני.");

  if ((m = p.match(/^בפונקציה y = (−?\d*)x ([+−]) (\d+), מה הערך של y, כאשר x שווה ל-(-?\d+)\?$/))) {
    const k = m[1] === "" ? 1 : m[1] === "−" ? -1 : +m[1].replace("−", "-"), op = m[2], b = +m[3], x = +m[4];
    return [steps([`${fmt(k)} × ${x < 0 ? `(${x})` : x} ${op} ${b}`, `${fmt(k * x)} ${op} ${b}`, fmt(a)], `מציבים ${ltr(`x = ${x}`)} בנוסחה.`)];
  }
  if ((m = p.match(/^מה השיפוע של הישר y = (−?\d*)x ([+−]) (\d+)\?$/))) {
    const k = m[1] === "" ? 1 : m[1] === "−" ? -1 : +m[1].replace("−", "-"), op = m[2], b = +m[3];
    const at = (x: number) => `(${fmt(k)} × ${x} ${op} ${b})`;
    return [steps([`${at(1)} − ${at(0)}`, `${fmt(k + (op === "+" ? b : -b))} − ${fmt(op === "+" ? b : -b)}`, fmt(a)], `השיפוע: בכמה ${ltr("y")} משתנה כש-${ltr("x")} גדל ב-${ltr("1")}.`)];
  }
  if ((m = p.match(/^מה החותך עם ציר y בישר y = (−?\d*)x ([+−]) (\d+)\?$/))) {
    const k = m[1] === "" ? 1 : m[1] === "−" ? -1 : +m[1].replace("−", "-"), op = m[2], b = +m[3];
    return [steps([`${fmt(k)} × 0 ${op} ${b}`, `0 ${op} ${b}`, fmt(a)], `החותך עם ציר ${ltr("y")}: מציבים ${ltr("x = 0")}.`)];
  }
  if ((m = p.match(/^הישר y = (−?\d*)x ([+−]) (\d+) עובר בנקודה שבה y שווה (-?\d+)\. מה הערך של x\?$/))) {
    const k = m[1] === "" ? "" : m[1].replace("−", "-");
    return solve(`${k}x ${m[2]} ${m[3]} = ${m[4]}`, `מציבים ${ltr(`y = ${m[4]}`)} ופותרים את המשוואה.`);
  }

  // ---------------------------------------------------------------- powers (grade 8)
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sup = (s: string) => Number([...s].map((c) => SUP.indexOf(c)).join(""));
  if ((m = p.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/))) return [{ kind: "power", base: +m[1], exp: sup(m[2]) }];
  if ((m = p.match(/^√(\d+)$/))) {
    return [steps([`x × x = ${m[1]}`, `x = ${fmt(a)}`], `מחפשים מספר שכפול עצמו נותן ${ltr(m[1])}.`, { x: a })];
  }
  if ((m = p.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) ([×÷]) (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/)) && m[1] === m[4]) {
    const b = m[1], e1 = sup(m[2]), e2 = sup(m[5]), mul = m[3] === "×", e = mul ? e1 + e2 : e1 - e2;
    const E = [...String(e)].map((c) => SUP[+c]).join("");
    return [steps([`${b}${m[2]} ${m[3]} ${b}${m[5]}`, `${b}${E}`, fmt(a)], `אותו בסיס: ב${mul ? "כפל מחברים" : "חילוק מחסרים"} את החזקות — ${ltr(`${e1} ${mul ? "+" : "−"} ${e2} = ${e}`)}.`)];
  }
  if ((m = p.match(/^\((\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/))) {
    const b = m[1], e1 = sup(m[2]), e2 = sup(m[3]), e = e1 * e2;
    const E = [...String(e)].map((c) => SUP[+c]).join("");
    return [steps([`(${b}${m[2]})${m[3]}`, `${b}${E}`, fmt(a)], `חזקה של חזקה: כופלים את החזקות — ${ltr(`${e1} × ${e2} = ${e}`)}.`)];
  }

  // ---------------------------------------------------------------- Pythagoras (grade 8)
  if ((m = p.match(/הניצבים הם (\d+) ו-(\d+)\. מה אורך היתר\?/))) {
    const x = +m[1], y = +m[2];
    return [steps([`x² = ${x}² + ${y}²`, `x² = ${x * x} + ${y * y}`, `x² = ${x * x + y * y}`, `x = ${fmt(a)}`], "פיתגורס: ניצב בריבוע ועוד ניצב בריבוע — שווה ליתר בריבוע.", { x: a })];
  }
  if ((m = p.match(/היתר הוא (\d+) וניצב אחד הוא (\d+)\./)) || (m = p.match(/אלכסון של מלבן הוא (\d+) וצלע אחת (\d+)\./)) || (m = p.match(/סולם באורך (\d+) .*?בגובה (\d+)\./))) {
    const c = +m[1], b = +m[2];
    return [steps([`x² + ${b}² = ${c}²`, `x² = ${c * c} − ${b * b}`, `x² = ${c * c - b * b}`, `x = ${fmt(a)}`], "פיתגורס: הצלע הארוכה בריבוע שווה לסכום הריבועים של שתי האחרות.", { x: a })];
  }
  if ((m = p.match(/שני הניצבים שווים ושטח המשולש (\d+)\./))) {
    const s = +m[1];
    return [steps([`x × x ÷ 2 = ${s}`, `x × x = ${2 * s}`, `x = ${fmt(a)}`], "השטח הוא ניצב כפול ניצב, חלקי 2.", { x: a })];
  }

  // ---------------------------------------------------------------- angles (grade 8)
  if ((m = p.match(/^על קו ישר, שתי זוויות סמוכות\. אחת מהן (\d+)°/))) return [{ kind: "angle", mode: "straight", a: +m[1] }];
  if ((m = p.match(/זווית ישרה, 90°\), שתי זוויות סמוכות\. אחת מהן (\d+)°/))) return [{ kind: "angle", mode: "right", a: +m[1] }];
  if ((m = p.match(/^במשולש ABC, ∡A = (\d+)° ו-∡B = (\d+)°\. מה גודל ∡C\?$/))) return [{ kind: "angle", mode: "third", a: +m[1], b: +m[2] }];
  if ((m = p.match(/^במשולש ABC, ∡A = (\d+)° ו-∡B = (\d+)°\. הצלע BC מוארכת/))) {
    return [steps([`${m[1]} + ${m[2]}`, fmt(a)], "זווית חיצונית שווה לסכום שתי הזוויות במשולש שלא צמודות לה.")];
  }
  if ((m = p.match(/הזווית בין a ל-c היא (\d+)°\. מה גודל הזווית ה(מתחלפת|מתאימה|חד-צדדית)/))) {
    const rel = m[2] === "מתחלפת" ? "alternate" : m[2] === "מתאימה" ? "corresponding" : "cointerior";
    return [{ kind: "angle", mode: "parallel", a: +m[1], rel }];
  }
  if ((m = p.match(/שווה-השוקיים, AB = AC\. זווית הבסיס ∡B = (\d+)°\. מה גודל זווית הראש/))) {
    const b = +m[1];
    return [steps([`180 − 2 × ${b}`, `180 − ${2 * b}`, fmt(a)], "במשולש שווה-שוקיים שתי זוויות הבסיס שוות, וסכום הזוויות 180.")];
  }
  if ((m = p.match(/שווה-השוקיים, AB = AC\. זווית הראש ∡A = (\d+)°\. מה גודל זווית הבסיס/))) {
    const t = +m[1];
    return [steps([`(180 − ${t}) ÷ 2`, `${180 - t} ÷ 2`, fmt(a)], "מה שנשאר מ-180 מתחלק שווה בין שתי זוויות הבסיס.")];
  }
  if ((m = p.match(/התיכון מ-A לבסיס BC, ולכן גם גובה\. זווית הבסיס ∡B = (\d+)°/))) {
    return [steps([`180 − 90 − ${m[1]}`, `90 − ${m[1]}`, fmt(a)], "במשולש ABD יש זווית ישרה ב-D, וסכום הזוויות 180.")];
  }
  if ((m = p.match(/^משולש (\w{3}) חופף למשולש (\w{3}), .*?(\w{2}) = (\d+)\. מה אורך (\w{2})\?$/))) {
    return [steps([m[4]], `בחפיפה, צלעות מתאימות שוות: ${ltr(m[3])} מתאימה ל-${ltr(m[5])}.`)];
  }
  if ((m = p.match(/^משולש (\w{3}) חופף למשולש (\w{3}), .*?∡(\w) = (\d+)°\. מה גודל ∡(\w)\?$/))) {
    return [steps([m[4]], `בחפיפה, זוויות מתאימות שוות: ${ltr(`∡${m[3]}`)} מתאימה ל-${ltr(`∡${m[5]}`)}.`)];
  }

  // ---------------------------------------------------------------- word problems (grade 8)
  if ((m = p.match(/נסעה (\d+) קילומטר ב-(\d+) שעות\. מה המהירות הממוצעת\?/))) {
    return [steps([`${m[1]} ÷ ${m[2]}`, fmt(a)], "מהירות: הדרך חלקי הזמן.")];
  }
  if ((m = p.match(/^\S+ עול(?:ה|ות) (\d+) שקל\. כמה עול(?:ה|ות) (\d+) \S+\?$/))) {
    const price = +m[1], n = +m[2], t = Math.floor(price / 10) * 10, u = price % 10;
    return [steps(t && u ? [`${price} × ${n}`, `${t} × ${n} + ${u} × ${n}`, `${t * n} + ${u * n}`, fmt(a)] : [`${price} × ${n}`, fmt(a)], "מחיר אחד כפול הכמות.")];
  }
  if ((m = p.match(/^סכום שני מספרים הוא (\d+) ואחד מהם (\d+)\. מה השני\?$/))) {
    return [steps([`${m[1]} − ${m[2]}`, fmt(a)], "מה חסר לסכום: מחסרים.")];
  }
  if ((m = p.match(/^מחיר (עלה|ירד) מ-(\d+) ל-(\d+) שקלים\. בכמה אחוזים/))) {
    const from = +m[2], to = +m[3], dd = Math.abs(to - from);
    return [steps([`${dd} × 100 ÷ ${from}`, `${dd * 100} ÷ ${from}`, fmt(a)], `השינוי הוא ${ltr(String(dd))} שקלים, מתוך המחיר ההתחלתי ${ltr(String(from))}.`)];
  }
  if ((m = p.match(/^מוצר עולה (\d+) שקל אחרי הנחה של (\d+)%\. כמה עלה לפני ההנחה\?$/))) {
    const after = +m[1], pc = +m[2], rest = 100 - pc;
    return [steps([`x × ${rest} ÷ 100 = ${after}`, `x = ${after} ÷ ${rest} × 100`, `x = ${fmt(a)}`], `אחרי הנחה של ${ltr(`${pc}%`)} נשארים ${ltr(`${rest}%`)} מהמחיר.`, { x: a })];
  }

  // ---------------------------------------------------------------- the hand-written questions' other wordings
  if ((m = p.match(/(\d+) שקלים, וקיבלת .*?הנחה של (\d+)%\. כמה שקלים שילמת\?/))) {
    const n = +m[1], pc = +m[2];
    return [steps([`${n} − ${n} × ${pc} ÷ 100`, `${n} − ${fmt((n * pc) / 100)}`, fmt(a)], "מחשבים את ההנחה, ומורידים אותה מהמחיר.")];
  }
  if ((m = p.match(/^ביחס (\d+) ל-(\d+), החלק הראשון הוא (\d+)\. כמה השני\?$/))) {
    const r1 = +m[1], r2 = +m[2], x = +m[3];
    return [steps(ratioLines(x, r1, r2, a), `כל "חלק" ביחס שווה ${ltr(fmt(x / r1))}.`)];
  }
  if ((m = p.match(/^בכיתה יש (\d+) בנים לכל בת\. יש (\d+) בנים\. כמה בנות\?$/))) {
    return [steps([`${m[2]} ÷ ${m[1]}`, fmt(a)], `לכל בת יש ${ltr(m[1])} בנים — כמה קבוצות כאלה יש?`)];
  }
  if ((m = p.match(/^מתכון ל-(\d+) אנשים דורש (\d+) כוסות \S+\. כמה כוסות ל-(\d+) אנשים\?$/))) {
    const p1 = +m[1], c = +m[2], p2 = +m[3];
    return [steps([`${c} ÷ ${p1} × ${p2}`, `${fmt(c / p1)} × ${p2}`, fmt(a)], `לאדם אחד: ${ltr(`${c} ÷ ${p1} = ${fmt(c / p1)}`)} כוסות.`)];
  }
  if ((m = p.match(/^(\d+) (?:עובדים|פועלים) בונים .*? ב-(\d+) ימים\. בכמה ימים יבנו (\d+) (?:עובדים|פועלים)\?$/))) {
    const w1 = +m[1], d1 = +m[2], w2 = +m[3];
    return [steps([`${w1} × ${d1} ÷ ${w2}`, `${w1 * d1} ÷ ${w2}`, fmt(a)], `כל העבודה: ${ltr(`${w1} × ${d1} = ${w1 * d1}`)} ימי עבודה. יותר עובדים — פחות ימים.`)];
  }
  if ((m = p.match(/^היחס הוא (\d+) ל-(\d+) ל-(\d+) והסך הכל (\d+)\. כמה בחלק הגדול ביותר\?$/))) {
    const r = [+m[1], +m[2], +m[3]], t = +m[4], sum = r[0] + r[1] + r[2];
    return [steps([`${t} ÷ (${r.join(" + ")}) × ${Math.max(...r)}`, `${fmt(t / sum)} × ${Math.max(...r)}`, fmt(a)], `יש ${ltr(String(sum))} חלקים שווים.`)];
  }
  if ((m = p.match(/^היקף משולש שווה צלעות שצלעו (\d+)/))) return [steps([`3 × ${m[1]}`, fmt(a)], "שלוש צלעות שוות.")];
  if ((m = p.match(/^שטח משולש הוא (\d+) ובסיסו (\d+)\. מה הגובה\?$/))) {
    const ar = +m[1], b = +m[2];
    return [steps([`${b} × x ÷ 2 = ${ar}`, `${b} × x = ${2 * ar}`, `x = ${fmt(a)}`], "שטח משולש: בסיס כפול גובה, חלקי 2.", { x: a })];
  }
  if ((m = p.match(/^היקף ריבוע הוא (\d+)\. מה השטח\?$/))) {
    const per = +m[1], sd = per / 4;
    return [{ kind: "rect", w: sd, h: sd, ask: "area" }, steps([`(${per} ÷ 4) × (${per} ÷ 4)`, `${fmt(sd)} × ${fmt(sd)}`, fmt(a)], `צלע אחת: ${ltr(`${per} ÷ 4 = ${fmt(sd)}`)}.`)];
  }
  if ((m = p.match(/^שטח מלבן הוא (\d+) ואורכו (\d+)\. מה הרוחב\?$/))) {
    const ar = +m[1], l = +m[2];
    return [{ kind: "rect", w: l, h: ar / l, ask: "side" }, steps([`${ar} ÷ ${l}`, fmt(a)], "אורך כפול רוחב הוא השטח — אז מחלקים את השטח באורך.")];
  }
  if ((m = p.match(/^ב\S+ מבחנים הציונים (\d+), (\d+) והממוצע יצא (\d+)\. מה הציון השלישי\?$/))) {
    const x = +m[1], y = +m[2], mean = +m[3];
    return [steps([`3 × ${mean} − ${x} − ${y}`, `${3 * mean} − ${x + y}`, fmt(a)], `סכום שלושת הציונים: ${ltr(`3 × ${mean} = ${3 * mean}`)}.`)];
  }
  if ((m = p.match(/^ב\S+ מבחנים הציונים (\d+) ו-(\d+)\. מה הממוצע\?$/))) {
    const x = +m[1], y = +m[2];
    return [{ kind: "chart", labels: ["א", "ב"], values: [x, y], ask: "mean" }, steps([`(${x} + ${y}) ÷ 2`, `${x + y} ÷ 2`, fmt(a)], "מחברים ומחלקים ב-2.")];
  }
  if ((m = p.match(/^הממוצע של (\d+) מספרים הוא (\d+)\. מוסיפים (?:מספר והממוצע נשאר \d+\. מה המספר|את המספר (\d+)\. מה הממוצע החדש)\?$/))) {
    const k = +m[1], mean = +m[2];
    if (m[3]) { const add = +m[3]; return [steps([`(${k} × ${mean} + ${add}) ÷ ${k + 1}`, `${k * mean + add} ÷ ${k + 1}`, fmt(a)], "הסכום החדש חלקי כמות המספרים החדשה.")]; }
    return [steps([`${k + 1} × ${mean} − ${k} × ${mean}`, `${(k + 1) * mean} − ${k * mean}`, fmt(a)], `כדי שהממוצע יישאר ${ltr(String(mean))}, הסכום צריך לגדול ב-${ltr(String(mean))}.`)];
  }
  if ((m = p.match(/^כנסו איברים: ((?:\d*x(?: [+−] )?)+)\. מה המקדם של x\?$/))) {
    const cs = [...m[1].matchAll(/(\d*)x/g)].map((t) => (t[1] === "" ? 1 : +t[1]));
    const ops = m[1].match(/[+−]/g) ?? [];
    const sumLine = cs.map((c, i) => (i ? `${ops[i - 1]} ${c}` : `${c}`)).join(" ");
    return [steps([m[1], `(${sumLine})x`, `${fmt(a)}x`], "אותו x: מחברים רק את המספרים שלפניו.", { x: 1 })];
  }
  if ((m = p.match(/^כמה זה (.+) כאשר x שווה (-?\d+)\?$/)) && /^[\dx²³()+− ]+$/.test(m[1])) {
    const ex = m[1], v = +m[2];
    const sub = ex.replace(/(\d)x/g, `$1 × ${v}`).replace(/x/g, String(v));
    // One operation kind per line: powers, then products, then the sum (user, 2026-12-11: "לא בצעד אחד").
    const SUPV: Record<string, number> = { "²": 2, "³": 3 };
    const powered = sub.replace(/(\d+)([²³])/g, (_, b: string, e: string) => String(Number(b) ** SUPV[e]));
    const multiplied = powered.replace(/(\d+) × (\d+)/g, (_, x: string, y: string) => String(Number(x) * Number(y)));
    const middle = [...new Set([powered, multiplied])].filter((l) => l !== sub && l !== fmt(a) && /[+−×]/.test(l));
    return [steps([ex, sub, ...middle, fmt(a)], `מציבים ${ltr(`x = ${v}`)}: קודם סוגריים וחזקות, אחר כך כפל, ובסוף חיבור וחיסור.`, { x: v })];
  }
  if ((m = p.match(/^√(\d+) \+ √(\d+)$/))) {
    const r1 = Math.sqrt(+m[1]), r2 = Math.sqrt(+m[2]);
    return [steps([`${r1} + ${r2}`, fmt(a)], `${ltr(`√${m[1]} = ${r1}`)} כי ${ltr(`${r1} × ${r1} = ${m[1]}`)}, ו-${ltr(`√${m[2]} = ${r2}`)}.`)];
  }
  if ((m = p.match(/^\((\d+)([²³])\)([²³]) ÷ (\d+)([²³])$/)) && m[1] === m[4]) {
    return [steps([p, `${m[1]}⁴ ÷ ${m[1]}${m[5]}`.replace("⁴", m[2] === "²" && m[3] === "²" ? "⁴" : "⁶"), fmt(a)], "חזקה של חזקה — כופלים; חילוק באותו בסיס — מחסרים.")];
  }
  // "מה אורך האלכסון של ריבוע ששטחו 36, אם השורש של 72 הוא בערך 8?" — an approximate answer: no
  // picture can end on it exactly, so it keeps the written explanation only.
  if ((m = p.match(/^היקף מלבן הוא (\d+) ואורכו (\d+)\. מה אורך האלכסון\?$/))) {
    const per = +m[1], l = +m[2], w = per / 2 - l;
    return [steps([`x² = ${l}² + ${fmt(w)}²`, `x² = ${l * l} + ${fmt(w * w)}`, `x² = ${fmt(l * l + w * w)}`, `x = ${fmt(a)}`], `הרוחב: ${ltr(`${per} ÷ 2 − ${l} = ${fmt(w)}`)}. האלכסון לפי פיתגורס.`, { x: a })];
  }
  if ((m = p.match(/^מלבן שצלעותיו (\d+) ו-(\d+)\. בכמה קצר יותר ללכת באלכסון/))) {
    const x = +m[1], y = +m[2], d = Math.sqrt(x * x + y * y);
    return [steps([`${x} + ${y} − ${fmt(d)}`, `${x + y} − ${fmt(d)}`, fmt(a)], `האלכסון לפי פיתגורס: ${ltr(`√(${x * x} + ${y * y}) = ${fmt(d)}`)}.`)];
  }
  if ((m = p.match(/^בפונקציה y = (\d*)x, מה הערך של y, כאשר x שווה ל-(-?\d+)\?$/))) {
    return [steps([`${m[1] || 1} × ${m[2]}`, fmt(a)], `מציבים ${ltr(`x = ${m[2]}`)} בנוסחה.`)];
  }
  if ((m = p.match(/^בפונקציה y = (\d+) − x, מה הערך של y, כאשר x שווה ל-(-?\d+)\?$/))) {
    return [steps([`${m[1]} − ${m[2]}`, fmt(a)], `מציבים ${ltr(`x = ${m[2]}`)} בנוסחה.`)];
  }
  if ((m = p.match(/^בפונקציה y = (−?\d*)x ([+−]) (\d+), מה הערך של x, כאשר y שווה ל-(-?\d+)\?$/))) {
    return solve(`${m[1].replace("−", "-")}x ${m[2]} ${m[3]} = ${m[4]}`, `מציבים ${ltr(`y = ${m[4]}`)} ופותרים את המשוואה.`);
  }
  if ((m = p.match(/^שני ישרים נפגשים: y = (\d*)x ו-y = x \+ (\d+)\. מה ה-x בנקודת המפגש\?$/))) {
    return solve(`${m[1]}x = x + ${m[2]}`, "בנקודת המפגש ה-y שווה בשני הישרים: משווים ופותרים.");
  }
  if ((m = p.match(/^\S+ מרוויח (\d+) שקל לשעה\. כמה ירוויח ב-(\d+) שעות\?$/)) || (m = p.match(/^רכבת נוסעת (\d+) קמ״ש\. כמה קילומטר תעבור ב-(\d+) שעות\?$/)) || (m = p.match(/^\S+ עול(?:ה|ים) (\d+) שקל\. כמה עול(?:ה|ים|ות) (\d+) \S+\?$/))) {
    return [steps([`${m[1]} × ${m[2]}`, fmt(a)], "כמה בכל יחידה, כפול מספר היחידות.")];
  }
  if ((m = p.match(/(?:עבר|נסע) (\d+) קילומטר ב-(\d+) שעות\. מה המהירות הממוצעת\?/))) return [steps([`${m[1]} ÷ ${m[2]}`, fmt(a)], "מהירות: הדרך חלקי הזמן.")];
  if ((m = p.match(/^\S+ חברים חילקו (\d+) שקל שווה בשווה\. כמה קיבל כל אחד, אם אחד מהם ויתר/))) {
    return [steps([`${m[1]} ÷ 2`, fmt(a)], "מי שוויתר לא מקבל — מחלקים בין השניים.")];
  }
  if ((m = p.match(/^(\S+) חברים חילקו (\d+) שקל שווה בשווה\. כמה קיבל כל אחד\?$/))) {
    const k = WHOLES[m[1]] ?? ({ שלושה: 3, ארבעה: 4, חמישה: 5 } as Record<string, number>)[m[1]];
    return k ? [steps([`${m[2]} ÷ ${k}`, fmt(a)], "מחלקים שווה בשווה.")] : [];
  }
  if ((m = p.match(/^סכום שני מספרים הוא (\d+) וההפרש(?: ביניהם)? (\d+)\. מה המספר ה(גדול|קטן)\?$/))) {
    const S = +m[1], D = +m[2], big = m[3] === "גדול";
    return [steps([`(${S} ${big ? "+" : "−"} ${D}) ÷ 2`, `${big ? S + D : S - D} ÷ 2`, fmt(a)], big ? "הסכום ועוד ההפרש — זה פעמיים הגדול." : "הסכום פחות ההפרש — זה פעמיים הקטן.")];
  }
  if ((m = p.match(/^מכונית נסעה (\d+) שעות ב-(\d+) קמ״ש ואז שעה ב-(\d+) קמ״ש\. מה המהירות הממוצעת\?$/))) {
    const h = +m[1], v1 = +m[2], v2 = +m[3];
    return [steps([`(${h} × ${v1} + ${v2}) ÷ ${h + 1}`, `${h * v1 + v2} ÷ ${h + 1}`, fmt(a)], "כל הדרך חלקי כל הזמן — לא ממוצע של המהירויות.")];
  }
  if ((m = p.match(/^מוצר התייקר ב-(\d+)% ואז הוזל ב-(\d+)%\. אם עלה בהתחלה (\d+) שקל/))) {
    const up = +m[1], down = +m[2], n = +m[3], mid = n + (n * up) / 100;
    return [steps([`${fmt(mid)} − ${fmt(mid)} × ${down} ÷ 100`, `${fmt(mid)} − ${fmt((mid * down) / 100)}`, fmt(a)], `אחרי ההתייקרות: ${ltr(`${n} + ${fmt((n * up) / 100)} = ${fmt(mid)}`)}. את ההוזלה מחשבים מהמחיר החדש.`)];
  }
  return [];
}

/** "4(x + 6) = 66", "5x + 12 = 2x + 30", "x − 2 = 1" solved line by line, or null when it is not that shape. */
function solveLinear(eq: string, x: number): string[] | null {
  const norm = eq.replace(/−/g, "-").replace(/\s+/g, "");
  const [L, R] = norm.split("=");
  if (!L || !R) return null;
  // A side is a sum of terms: k(x ± b), ax, or a number.
  const side = (s: string): [number, number] | null => {
    const terms = s.match(/[+-]?(?:\d*\(x[+-]\d+\)|\d*x|\d+(?:\.\d+)?)/g) ?? [];
    if (terms.join("") !== s) return null;
    let ax = 0, c = 0;
    for (const t of terms) {
      let m = t.match(/^([+-]?\d*)\(x([+-]\d+)\)$/);
      if (m) { const k = m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : +m[1]; ax += k; c += k * +m[2]; continue; }
      if ((m = t.match(/^([+-]?\d*)x$/))) { ax += m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : +m[1]; continue; }
      c += +t;
    }
    return [ax, c];
  };
  const l = side(L), r = side(R);
  if (!l || !r) return null;
  const A = l[0] - r[0], C = r[1] - l[1];
  if (A === 0) return null;
  const show = (n: number) => fmt(n).replace(/^-/, "−");
  const ax = (k: number) => (k === 1 ? "x" : k === -1 ? "−x" : `${show(k)}x`);
  const pretty = eq.replace(/-(?=\d)/g, "−").replace(/\s*=\s*/, " = ");
  const lines = [pretty];
  const hasParen = /\(/.test(L);
  const expr = ([k, c]: [number, number]) => (k === 0 ? show(c) : c === 0 ? ax(k) : `${ax(k)} ${c < 0 ? "−" : "+"} ${show(Math.abs(c))}`);
  if (hasParen) lines.push(`${expr(l)} = ${expr(r)}`);
  if (r[0] !== 0 || l[1] !== 0) lines.push(`${ax(A)} = ${show(C)}`);
  if (A !== 1) lines.push(`x = ${show(x)}`);
  else if (lines[lines.length - 1] !== `x = ${show(x)}`) lines.push(`x = ${show(x)}`);
  return lines;
}

/**
 * `3(2x + 5) − 4x`, `½(4x + 6) + 3x`, `2(x + 3) + 4(x + 1)`, `3(2x + 5) − 7` → the lines of opening and
 * collecting: the expression, every bracket opened, the like terms grouped, the collected expression, the
 * answer. Null for anything it does not read, or when its own arithmetic does not land on `answer`.
 */
function openCollectLines(expr: string, ask: "coef" | "free", answer: number): { lines: string[]; title: string; v: "x" | "y" } | null {
  const v = expr.match(/[xy]/)?.[0] as "x" | "y" | undefined;
  if (!v) return null;
  const parts = expr.match(/[+−]?\s*[^+−()]*\([^)]*\)|[+−]?\s*[^+−()\s]+/g);
  if (!parts || parts.join("").replace(/\s/g, "") !== expr.replace(/\s/g, "")) return null;
  const num = (s: string) => (s === "½" ? 0.5 : s === "" ? 1 : Number(s));
  const coefs: number[] = [], consts: number[] = [];
  for (const raw of parts) {
    const part = raw.replace(/\s/g, "");
    const sign = part.startsWith("−") ? -1 : 1;
    const body = part.replace(/^[+−]/, "");
    const br = body.match(/^(½|\d*)\((\d*)([xy])([+−])(\d+)\)$/);
    if (br) {
      const k = sign * num(br[1]);
      coefs.push(k * num(br[2]));
      consts.push(k * (br[4] === "−" ? -1 : 1) * Number(br[5]));
      continue;
    }
    const term = body.match(/^(\d*)([xy])$/);
    if (term) { coefs.push(sign * num(term[1])); continue; }
    if (/^\d+$/.test(body)) { consts.push(sign * Number(body)); continue; }
    return null;
  }
  const t = (k: number) => (k === 1 ? v : `${fmt(k)}${v}`);
  const signed = (xs: string[], vals: number[]) =>
    xs.map((x, i) => (i === 0 ? (vals[i] < 0 ? `−${x}` : x) : `${vals[i] < 0 ? "−" : "+"} ${x}`)).join(" ");
  const expanded = signed(
    [...coefs.map((c) => t(Math.abs(c))), ...consts.map((c) => fmt(Math.abs(c)))],
    [...coefs, ...consts],
  );
  const sumC = coefs.reduce((x, y) => x + y, 0), sumK = consts.reduce((x, y) => x + y, 0);
  const result = ask === "coef" ? sumC : sumK;
  if (Math.abs(result - answer) > 1e-9) return null;
  const title = `פותחים: ${ltr(`${expr} = ${expanded}`)}. אחר כך מכנסים ${ask === "coef" ? `רק את האיברים עם ${ltr(v)} — המספרים לבד לא משנים את המקדם` : `רק את המספרים לבד`}.`;
  if (ask === "coef") {
    const xs = signed(coefs.map((c) => t(Math.abs(c))), coefs);
    const grouped = `(${signed(coefs.map((c) => fmt(Math.abs(c))), coefs)})${v}`;
    return { lines: [xs, grouped, t(sumC)], title, v };
  }
  const groupedFree = `${t(sumC)} + (${signed(consts.map((c) => fmt(Math.abs(c))), consts)})`;
  const collected = `${t(sumC)} ${sumK < 0 ? "−" : "+"} ${fmt(Math.abs(sumK))}`;
  return { lines: [expr, expanded, groupedFree, collected, fmt(answer)], title, v };
}


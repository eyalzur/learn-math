/**
 * Solving a first-degree equation one operation at a time (docs/features/equations-both-sides).
 *
 * User, 2026-12-11: "אנחנו לא מעבירים את ה-14 צד. אנחנו מורידים 14 בשני הצדדים" and "כל מעבר הוא פתרון של
 * פעולה אחת". So every operation is two lines: first the operation written on both sides
 * (`x − 6 + 6 = 10 + 6`), then each side worked out (`x = 16`). Never "move to the other side".
 *
 * Used by the explanation's written steps (explain.ts) and by the animation (legacyAnim.ts,
 * grade7.ts), so the two always say the same thing. Imports nothing (kb/traps/circular-data-imports).
 */

export interface EquationStep {
  /** What is done, in words ("מוסיפים 6 לשני הצדדים"); empty on a line that only works the sides out. */
  label: string;
  /** The equation after this line. */
  math: string;
}

const LRI = "⁦", PDI = "⁩";
const iso = (s: string) => `${LRI}${s}${PDI}`;
const fmt = (n: number) => String(Math.round(n * 1e6) / 1e6).replace(/^-/, "−");
const term = (k: number) => (k === 1 ? "x" : k === -1 ? "−x" : `${fmt(k)}x`);
/** `ax + c` as written: `3x + 2`, `−x − 4`, `7`, `2x`. */
const lin = (a: number, c: number) =>
  a === 0 ? fmt(c) : c === 0 ? term(a) : `${term(a)} ${c < 0 ? "−" : "+"} ${fmt(Math.abs(c))}`;
/** Appends "± what" to a side: `x − 6` + 6 → `x − 6 + 6`. */
const plus = (side: string, k: number, isX: boolean) =>
  `${side} ${k < 0 ? "−" : "+"} ${isX ? term(Math.abs(k)) : fmt(Math.abs(k))}`;

/** "מחלקים את שני הצדדים ב-2", or "במינוס 2": a step's words carry no arithmetic signs (content rule). */
const divideBy = (k: number) => (k < 0 ? `מחלקים את שני הצדדים במינוס ${iso(fmt(-k))}` : `מחלקים את שני הצדדים ב-${iso(fmt(k))}`);

type Side = { a: number; c: number; paren?: { k: number; b: number; c: number } };

/** One side: a sum of `k(x ± b)`, `ax` and numbers. Null if it is anything else. */
function readSide(s: string): Side | null {
  const terms = s.match(/[+-]?(?:\d*\(x[+-]\d+\)|\d*x|\d+(?:\.\d+)?)/g) ?? [];
  if (terms.join("") !== s || terms.length === 0) return null;
  let a = 0, c = 0, parens = 0, paren: Side["paren"];
  const coef = (t: string) => (t === "" || t === "+" ? 1 : t === "-" ? -1 : +t);
  for (const t of terms) {
    let m = t.match(/^([+-]?\d*)\(x([+-]\d+)\)$/);
    if (m) { const k = coef(m[1]); a += k; c += k * +m[2]; parens++; paren = { k, b: +m[2], c: 0 }; continue; }
    if ((m = t.match(/^([+-]?\d*)x$/))) { a += coef(m[1]); continue; }
    c += +t;
  }
  // `k(x ± b) + c` with nothing else is kept as brackets, so it can be peeled from the outside in.
  if (parens === 1 && paren && Math.abs(a - paren.k) < 1e-9) return { a, c, paren: { ...paren, c: c - paren.k * paren.b } };
  return parens ? { a, c } : { a, c };
}

const parenText = (p: NonNullable<Side["paren"]>) =>
  `${p.k === 1 ? "" : p.k === -1 ? "−" : fmt(p.k)}(x ${p.b < 0 ? "−" : "+"} ${fmt(Math.abs(p.b))})`;
const sideText = (s: Side) => (s.paren ? (s.paren.c ? plus(parenText(s.paren), s.paren.c, false) : parenText(s.paren)) : lin(s.a, s.c));

/**
 * The steps from `eq` to `x = <answer>`: the equation as given first (label empty), then for each
 * operation a line written on both sides and a line worked out. Null if `eq` is not a first-degree
 * equation in x this can read, or has no single solution.
 */
export function solveEquation(eq: string): EquationStep[] | null {
  const norm = eq.replace(/[`⁦⁩]/g, "").replace(/−/g, "-").replace(/\s+/g, "");
  const parts = norm.split("=");
  if (parts.length !== 2) return null;
  let L = readSide(parts[0]), R = readSide(parts[1]);
  if (!L || !R) return null;
  const out: EquationStep[] = [{ label: "", math: `${sideText(L)} = ${sideText(R)}` }];
  const push = (label: string, both: string, worked: string) => { out.push({ label, math: both }, { label: "", math: worked }); };

  // x only on the right: read the equation the other way round, then go on as usual.
  if (L.a === 0 && R.a !== 0) {
    [L, R] = [R, L];
    out.push({ label: "כותבים את אותה משוואה הפוך, עם x משמאל", math: `${sideText(L)} = ${sideText(R)}` });
  }

  // Brackets alone on the left and a number on the right: peel from the outside in.
  if (L.paren && R.a === 0) {
    const p = L.paren;
    let r = R.c;
    if (p.c !== 0) {
      push(p.c > 0 ? `מורידים ${iso(fmt(p.c))} משני הצדדים` : `מוסיפים ${iso(fmt(-p.c))} לשני הצדדים`,
        `${plus(sideText(L), -p.c, false)} = ${plus(fmt(r), -p.c, false)}`, `${parenText(p)} = ${fmt(r - p.c)}`);
      r -= p.c;
    }
    if (Number.isInteger(r / p.k)) {
      if (p.k !== 1) {
        const by = p.k < 0 ? `(${fmt(p.k)})` : fmt(p.k);
        push(divideBy(p.k), `${parenText(p)} ÷ ${by} = ${fmt(r)} ÷ ${by}`, `${lin(1, p.b)} = ${fmt(r / p.k)}`);
      }
      L = { a: 1, c: p.b };
      R = { a: 0, c: r / p.k };
    } else {
      L = { a: p.k, c: p.k * p.b };
      R = { a: 0, c: r };
      out.push({ label: "פותחים סוגריים", math: `${lin(L.a, L.c)} = ${fmt(r)}` });
    }
  } else if (L.paren || R.paren || /\(/.test(norm)) {
    L = { a: L.a, c: L.c };
    R = { a: R.a, c: R.c };
    out.push({ label: "פותחים סוגריים", math: `${lin(L.a, L.c)} = ${lin(R.a, R.c)}` });
  }

  if (R.a !== 0) {
    const k = R.a;
    push(k > 0 ? `מורידים ${iso(term(k))} משני הצדדים` : `מוסיפים ${iso(term(-k))} לשני הצדדים`,
      `${plus(lin(L.a, L.c), -k, true)} = ${plus(lin(R.a, R.c), -k, true)}`, `${lin(L.a - k, L.c)} = ${fmt(R.c)}`);
    L = { a: L.a - k, c: L.c };
    R = { a: 0, c: R.c };
  }
  if (L.a === 0) return null;
  if (L.c !== 0) {
    const k = L.c;
    push(k > 0 ? `מורידים ${iso(fmt(k))} משני הצדדים` : `מוסיפים ${iso(fmt(-k))} לשני הצדדים`,
      `${plus(lin(L.a, L.c), -k, false)} = ${plus(fmt(R.c), -k, false)}`, `${term(L.a)} = ${fmt(R.c - k)}`);
    R = { a: 0, c: R.c - k };
    L = { a: L.a, c: 0 };
  }
  if (L.a !== 1) {
    const by = L.a < 0 ? `(${fmt(L.a)})` : fmt(L.a);
    push(divideBy(L.a), `${term(L.a)} ÷ ${by} = ${fmt(R.c)} ÷ ${by}`, `x = ${fmt(R.c / L.a)}`);
  }
  return out;
}

/** The value of x the steps end on. */
export const solvedX = (steps: EquationStep[]) => Number(steps[steps.length - 1].math.replace(/^x = /, "").replace("−", "-"));

/**
 * The equation a question asks to solve, read off its prompt, with the line that leads to it when
 * the prompt is not the equation itself (a point on a line, two lines meeting). Null if it asks
 * something else.
 */
export function equationOfPrompt(prompt: string): { intro?: EquationStep; eq: string } | null {
  const p = prompt.replace(/`/g, "");
  let m: RegExpMatchArray | null;
  if (/^[\dx()+−= -]+$/.test(p) && p.includes("x") && p.includes("=")) return { eq: p };
  if ((m = p.match(/^פתרו: ([\dx()+−= -]+)$/))) return { eq: m[1] };
  if ((m = p.match(/^(?:הישר y = (−?\d*x [+−] \d+) עובר בנקודה שבה y שווה (−?-?\d+)\. מה הערך של x\?|בפונקציה y = (−?\d*x [+−] \d+), מה הערך של x, כאשר y שווה ל-(−?-?\d+)\?)$/))) {
    const rhs = m[1] ?? m[3], y = (m[2] ?? m[4]).replace("-", "−");
    const said = y.startsWith("−") ? `מינוס ${y.slice(1)}` : y;
    return { intro: { label: `מציבים ${iso(said)} במקום y`, math: `${rhs} = ${y}` }, eq: `${rhs} = ${y}` };
  }
  if ((m = p.match(/^שני ישרים נפגשים: y = (\d*x) ו-y = (x \+ \d+)\. מה ה-x בנקודת המפגש\?$/))) {
    return { intro: { label: "בנקודת המפגש ה-y שווה בשני הישרים", math: `${m[1]} = ${m[2]}` }, eq: `${m[1]} = ${m[2]}` };
  }
  return null;
}

/** The written steps for an equation question, or null if it is not one or they would not end on `answer`. */
export function equationSteps(prompt: string, answer: number): EquationStep[] | null {
  const q = equationOfPrompt(prompt);
  if (!q) return null;
  const steps = solveEquation(q.eq);
  if (!steps || Math.abs(solvedX(steps) - answer) > 1e-9) return null;
  return q.intro ? [q.intro, ...steps.slice(1)] : steps;
}

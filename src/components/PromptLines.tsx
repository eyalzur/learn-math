import { promptSegments } from "../data/curriculum";
import { useNikud } from "./nikudContext";

/**
 * A word problem in the question box, with every formula (a marked run that has "=") on a line
 * of its own — user, 2026-12-11, on "בפונקציה y = −2x + 10, מה הערך של x, כאשר y שווה ל-0?":
 * "השילוב כתוב בצורה נוראית... תפריד לשורות". Two formulas joined by "ו-" share one line, as "… וגם …" (a lone "ו-" between two LTR runs renders as "-ו"). The
 * Hebrew between lines loses the comma or full stop it started with. Short math (`x`, `0`)
 * stays inside the sentence. docs/features/equations-both-sides.
 */
export function PromptLines({ text }: { text: string }) {
  const nikud = useNikud();
  const segs = promptSegments(nikud(text));
  // Only algebra (an "=" with x or y): "∡A = 50°" or "AB = 5" read fine inside the sentence.
  const isFormula = (i: number) => segs[i]?.kind === "math" && segs[i].value.includes("=") && /[xy]/.test(segs[i].value);
  if (!segs.some((_, i) => isFormula(i))) {
    return <>{segs.map((s, i) => <span key={i} className={s.kind === "math" ? "prompt-math" : undefined}>{s.value}</span>)}</>;
  }
  type Line = { formula: boolean; parts: { math: boolean; value: string }[] };
  const lines: Line[] = [];
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const last = lines[lines.length - 1];
    if (isFormula(i)) {
      // "y = 2x ו-y = x + 4": the second formula joins the first one's line.
      if (last?.formula) last.parts.push({ math: true, value: s.value });
      else lines.push({ formula: true, parts: [{ math: true, value: s.value }] });
      continue;
    }
    if (s.kind === "text" && last?.formula && isFormula(i + 1) && /^\s*ו-\s*$/.test(s.value)) {
      last.parts.push({ math: false, value: " וגם " });
      continue;
    }
    const value = last?.formula && s.kind === "text" ? s.value.replace(/^[\s,.]+/, "") : s.value;
    if (!value.trim()) continue;
    if (last && !last.formula) last.parts.push({ math: s.kind === "math", value });
    else lines.push({ formula: false, parts: [{ math: s.kind === "math", value }] });
  }
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className={l.formula ? "prompt-line prompt-formula" : "prompt-line"}>
          {l.parts.map((p, j) => <span key={j} className={p.math ? "prompt-math" : undefined}>{p.value}</span>)}
        </span>
      ))}
    </>
  );
}

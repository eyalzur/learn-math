# Equations both sides — Architecture
Data only: `src/data/adaptiveEquations.ts`, `src/data/adaptiveLinearFunction.ts`, `src/data/grade8.ts`
(equations + linear h1–h5), `src/data/more/grade7.ts`. Rule test `tests/e2e/equations-both-sides.spec.ts`
over every written question with "=" and 1200 generated ones.

## Implementation Notes
As planned. Version bump (fix).

## Round 2
- New `src/data/equationSteps.ts` (no imports): `solveEquation(eq)` → steps; `equationOfPrompt(prompt)` reads
  the equation off pure, "פתרו:", point-on-a-line and two-lines-meeting prompts; `equationSteps(prompt,
  answer)` returns null unless the steps end on the answer.
- `explain.ts` uses it before `question.steps` for every equation question; `legacyAnim.ts` `solve()` and
  grade 7's `eqBothSides` animation use the same lines (old `solveLinear` removed).
- New `src/components/PromptLines.tsx`, used by `Practice.tsx` for word problems; `.prompt-line` /
  `.prompt-formula` in `App.css`.
- `adaptiveEquations.ts` both-sides: `x`, not `1x`.

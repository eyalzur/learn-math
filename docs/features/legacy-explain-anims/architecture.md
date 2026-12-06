# A solution animation for every question — Architecture

## Overview
`src/data/legacyAnim.ts` reads the prompt of a question with no `style` and no `anim` and returns
candidate animations (picture first, then "steps"); `explainAnimation` keeps the first whose result equals
the answer.

## Affected Files / Components
- `src/data/legacyAnim.ts` (new) — the readers, one per prompt pattern; `solveLinear` for equations.
- `src/data/explainAnimation.ts` — calls it for style-less questions.
- `src/data/moreAnim.ts` — `evalLine` reads any superscript exponent (⁴…⁹), not only ² and ³.
- `src/data/questionExplanation.ts` — a picture animation (fraction, rectangle, triangle, angle) hides
  the static drawing of the same thing.
- `tests/e2e/legacy-explain-anims.spec.ts` (new) — coverage over all written questions and generators.
- `previews/legacy-anims/` — every pattern drawn by the real component.

## Data / State Changes
None.

## Technical Approach
Regex readers on the normalised prompt (backticks stripped); Hebrew fraction words → [k, d]. Every
candidate is checked by the existing `valid`/`validMore` (the "steps" lines must all evaluate to the same
number, or hold as equations for x).

## Edge Cases
Unit fractions and ratios of 1 drop "× 1" / "÷ 1"; floats avoided by ordering (× before ÷).

## Risks / Tradeoffs
Prompt-reading is tied to wording; the coverage test fails if a generator's wording changes.

## Open Questions
None.

## Implementation Notes
Built as planned. One question (g8-pythagoras-m5, approximate answer) keeps no animation.

# עוד 77 נושאים — Architecture

## Overview
There is one new data file per grade. Each file holds `TopicDef` generators and is appended to the grade's existing array. No component changes.

## Affected Files / Components
- New: `src/data/more/grade{1..8}Extra.ts`. Each exports `GRADE<N>_EXTRA: TopicDef[]`.
- Each grade's array spreads its extra file at the end:
  - `src/data/more/grade1More.ts`, `grade2More.ts`, `grade3.ts`, `grade4.ts`, `grade5.ts`, `grade6More.ts`, `grade7.ts`, `grade8More.ts`.
- `tests/e2e/content.spec.ts`:
  - New: a sweep of every new generator, 150 questions per tier, through `RULES` plus `explainAnimation`.
  - The place-value box-count guard now counts only the existing content (`existingOnly`).
- `src/data/changelog.ts`, `package.json`: version.

## Data / State Changes
None. Topics are registered automatically: `topicOf` builds them, `style.ts` maps `def.style` to the title, and `curriculum.ts` builds the grades.

## Technical Approach
- Each question shape is a function `(rng) => QDef`. A topic's three tiers pick shapes, often through `oneOf`.
- Pictures reuse existing kinds. `steps` is the general one: its lines evaluate to the answer.
- Options questions set `animValue` to the number the picture ends on. For example:
  - a `<` `=` `>` question uses a two-bar chart that ends on the bigger side;
  - "which day" uses the remainder of the days.
- Shared helpers:
  - `signQ` (grade 2) builds `<` `=` `>` questions for any two computable sides.
  - `roundQ` (grade 3) builds rounding questions and takes an analogy, so grades 3 and 4 don't share one.

## Edge Cases
- **Chart limits:** a chart can't show negative values. The signed-number comparison draws a number line (`nline`, `ask: "land"`) instead.
- **Answers as fractions:** a fraction answer needs a fraction-kind picture (`fracMul`, `fracEquiv`) with a denominator of 24 or less. Hundredths therefore use `steps`.
- **Signs the test can't evaluate:** the `<` `=` `>` rule must be able to work out both sides. Comparisons with units or `√` are asked as "מה יותר" with option labels instead.
- **Retrying shapes:** generators that reject a draw call themselves again. Every reject has a reachable success.

## Risks / Tradeoffs
- **Weak pictures:** a few pictures are a plain `steps` list, not a drawing. Examples: symmetry axes, prism counts and congruence. New animation kinds for these would be a separate feature.
- **Map length:** grade maps get about twice as long. The map scrolls (`school-world`).

## Open Questions
None.

## Implementation Notes
- Built as planned: 77 topics. ג׳, ד׳ and ח׳ have 9 each, because a subject already existed elsewhere:
  - ג׳: "פי 10" merged into "כפל וחילוק בעשרות ובמאות".
  - ד׳: "סדר פעולות" is now in ג׳.
  - ח׳: "משולש שווה שוקיים" merged into the congruence topic.
- Replacements for subjects that already exist in another grade:
  - ז׳ "בעיות תנועה" is covered by ו׳ "דרך, מהירות וזמן". Replaced by "ערך מוחלט ומרחק על הישר".
  - ז׳ "פיתגורס" is in ח׳. Replaced by "משווים מספרים מכוונים: < = >".

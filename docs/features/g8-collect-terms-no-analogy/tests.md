# Grade 8 collect-like-terms: no analogy — Tests

## Coverage
- 1 "no 💡 line for grade-8 כנסו איברים" → `tests/e2e/g8-collect-terms-no-analogy.spec.ts` › `1: every grade-8 'כנסו איברים' question, fixed or generated, has no analogy` (also: no story in the steps), and › `4: after a wrong answer, the panel shows the steps and no 💡 line` (real app, grade 8 → ביטויים אלגבריים).
- 2 "animation, steps, hints stay" → › `2: they keep their steps and both hints`; test 4 sees the steps.
- 3 "every other question keeps its 💡 line" → › `3: the other generated grade-8 expression questions still carry an analogy`; test 4 sees it on substitution questions; `tests/e2e/content.spec.ts` rule "has an explanation with steps and an analogy" over every question.
- 4 "the content rule allows exactly these" → `content.spec.ts`: the rule exempts grade-8 prompts starting "כנסו איברים" and fails if one of them has an analogy.

Found while building the preview: g8-expressions-e3 told the bags story inside its steps ("3 שקיות ועוד 5 שקיות זה 8 שקיות"); replaced with `3 + 5 = 8`, and test 1 now rejects story words in these steps.

## How to run
`npx playwright test tests/e2e/g8-collect-terms-no-analogy.spec.ts tests/e2e/content.spec.ts --workers=1`

## Status
Pass, 2026-12-10.

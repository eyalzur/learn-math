# Grade 8 collect-like-terms: no analogy — Architecture

## Overview
`analogy` becomes optional on a question and on its explanation. The grade-8 collect-like-terms questions
stop carrying one, the panel and read-aloud skip a missing analogy, and the content rule allows exactly
those questions to have none.

## Affected Files / Components
- `src/data/curriculum.ts` — `Question.analogy` becomes `analogy?: string`; the doc comment says when it
  may be left out (grade-8 collect-like-terms, user decision 2026-12-10).
- `src/data/explain.ts` — `Explanation.analogy` becomes optional; `explainQuestion` passes it through.
- `src/components/QuestionExplanation.tsx` — render the `explanation-analogy` paragraph only when the
  analogy is non-empty.
- `src/data/speech.ts` — `explanationToSpeechParts` already drops empty blocks (`block ?? ""` + filter);
  no change needed beyond the type.
- `src/data/adaptiveExpressions.ts` — `makeQuestion`'s `analogy` parameter becomes optional and is only
  set when given; `combineLikeTerms` passes none.
- `src/data/grade8.ts` — remove `analogy` from g8-expressions-e3, e5, e8, e10, m4, m9 (prompts starting
  "כנסו איברים").
- `tests/e2e/content.spec.ts` — the "has an explanation with steps and an analogy" rule exempts grade-8
  questions whose prompt starts "כנסו איברים", and requires them to have none.
- `package.json` + `src/data/changelog.ts` — feature bump and entry.

## Data / State Changes
`Question.analogy` and `Explanation.analogy`: `string` → `string | undefined`. No stored data changes.

## Technical Approach
Type change first; the compiler then lists every consumer. Every reader of `.analogy` must treat
undefined as "no analogy". Anything else that reads analogies (content rules over all questions, e.g.
"every analogy is unique", the inedible check) must use `?? ""` or skip undefined.

## Edge Cases
- The cloud kids' app uses the same `QuestionExplanation` and data, so it changes too (intended).
- Read-aloud: the 800 ms "before the analogy" pause in `speak` is keyed on the last gap, not on the
  analogy; without an analogy the last step gets that longer pause. Harmless, left as is.

## Risks / Tradeoffs
Making the field optional removes a compile-time reminder for new questions; the content rule still
enforces it everywhere except the exempt set, so the reminder survives as a test.

## Open Questions
None.

## Implementation Notes
Built as planned. `makeQuestion` in `adaptiveExpressions.ts` takes `analogy: string | undefined` and sets
the field only when given; all six fixed "כנסו איברים" questions in `grade8.ts` lost their analogy.
`speech.ts` needed no change. Version 1.82.0 with a changelog entry. The content rule change is in qa.

# Grade 8 collect-like-terms: no analogy

## Summary
In grade 8, questions that ask to collect like terms ("כנסו איברים") no longer show the 💡 analogy line in
the explanation after a wrong answer. The animation, the steps and the hints stay.

## Problem / Motivation
User, 2026-12-10, with a screenshot of "כנסו איברים: `3x − 2x`. מה המקדם של `x`?" and its explanation line
"💡 3 חבילות שמהן הוצאת 2 מאותו סוג — כמה נשארו?":
"בשאלות של הכינוס איברים אני לא צריך את הדוגמה, זה כבר כיתה ח', אז בלי דוגמה."
An eighth-grader does not need a packages story for `3x − 2x`; the worked steps already explain it.

## User Stories
- As an eighth-grader who got a collect-like-terms question wrong, I see the animation and the steps,
  without a story about bags or packages.

## Acceptance Criteria
1. Every grade-8 question whose prompt starts "כנסו איברים", both the fixed ones and the generated ones,
   shows no 💡 analogy line in its explanation.
2. These questions still show the "איך פותרים?" animation, their steps and their two hints, as before.
3. Every other question in every grade still shows its 💡 analogy line, as before.
4. The content rule that every question has an analogy keeps holding, except for exactly the questions
   in criterion 1.

## Out of Scope
- Grade 7's "כנסו איברים ומצאו את הערך" questions (unchanged; see Open Questions).
- Analogies in other grade-8 topics.

## Open Questions
Non-blocking; the recommendation is what gets built.
1. Grade 7 also has collect-like-terms questions, with an apples analogy. Recommendation: leave them —
   the user's reason was "זה כבר כיתה ח'".
2. Other grade-8 topics (equations, powers, …) also carry analogies. Recommendation: leave them now and
   ask the user separately whether grade 8 should drop analogies everywhere.

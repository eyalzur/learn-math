# עוד 77 נושאים לכל הכיתות — Product spec

## Summary
Each grade (א׳–ח׳) gets 9–10 more practice topics. The topics come from the Ministry of Education's curriculum. Many of them use the new answer buttons (`choice-answers`): `<` `=` `>`, true or false, and choose one of several.

## Problem / Motivation
The owner, 2026-12-16:
> "לכל כיתה צריך הרבה נושאים והרבה סוגים, אין מספיק. אי אפשר כאילו למכור משהו שהוא כזה דל בתוכן, צריך הרבה יותר."

The research page (https://claude.ai/artifact/8QarwXsaqC1do6ZBM1EZHV) compares the Ministry's curriculum with what the app has. It lists about 10 missing subjects per grade.

## Decisions (owner, 2026-12-16, via AskUserQuestion)
- Order: "הכל בבת אחת" (all grades in one go).
- Answer types: "קודם כפתורים. אבל תתקדם עם הכל בלי שאלות. נסתכל בסוף". The buttons shipped first, in `choice-answers` (PR #173). This feature builds on it. The owner reviews at the end.

## User Stories
- When I pick my grade, I want many different topics, so practice doesn't repeat itself.
- When I practise comparing or checking, I want to tap `<` `=` `>`, true/false or an option, so I don't have to turn a judgement into a number.

## Acceptance Criteria
1. Grades א׳–ח׳ each show 9–10 new topics after their existing ones. The total is 77.
2. Each new topic has three difficulty tiers and 10 written questions per tier, like the other generated topics. Practice serves 20 fresh questions per lesson.
3. Every new question:
   - has exactly 2 hints that don't give away the answer;
   - has worked steps and an analogy;
   - has an explanation picture whose end result is the answer.
4. Every new question passes every existing content rule. This includes grade-1 vocabulary, marked algebra, and computable step math.
5. Questions with options have 2–4 distinct labels. A `<` `=` `>` answer is the sign that is true for its two sides.
6. Topics whose answers can be negative show the minus key. Topics whose answers are fractions show the fraction key.

## Out of Scope
- New animation kinds. Every picture reuses an existing kind.
- Reordering or renaming existing topics.

## Open Questions
None.

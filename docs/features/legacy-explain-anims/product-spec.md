# A solution animation for every question

## Summary
The original grade-6 and grade-8 topics showed no solution animation after a wrong answer. Every one of
their questions now gets one, like the rest of the grades.

## Problem / Motivation
User, 2026-12-07, with a screenshot of "חצי מ-18 ועוד שליש מ-18" (שברים פשוטים) after a wrong answer:
"אין פה אנימציה של פתרון ... לא טוב. תתקן ותמצא עוד כאלה שחסרה להם אנימציית פתרון. ותתקן גם אותם.
פשוט תעשה בלי שאלות."

A survey found 13 topics with no animation at all (every question): grade 6 — שברים פשוטים, שברים
עשרוניים, אחוזים, יחס ופרופורציה, שטח והיקף, ממוצע; grade 8 — ביטויים אלגבריים, משוואות, חזקות ושורשים,
משפט פיתגורס, זוויות וחפיפת משולשים, פונקציה קווית, בעיות מילוליות. Every other topic was covered.

## User Stories
- As a child who answered wrong, I see the solution worked out in motion, in every topic.

## Acceptance Criteria
1. Every question the app can show (written lists and every adaptive generator) has a solution
   animation, except a question whose answer is approximate (one: "√72 is about 8").
2. An animation always ends on the question's own answer (a mismatch shows no animation, never a wrong one).
3. Where a picture exists for the idea (fraction of a number, rectangle, triangle area, angle, bar chart
   for the mean, column arithmetic, balance, powers), it is used; otherwise the working is shown line by line.
4. A picture animation replaces the static drawing of the same thing; line-by-line working keeps it.

## Out of Scope
New picture types (e.g. a percent picture): the working is shown line by line instead.

## Open Questions
None.

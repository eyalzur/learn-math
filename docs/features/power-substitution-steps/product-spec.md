# Power substitution: one operation per step

## Summary
In grade-8 substitution questions with a power ("כמה זה `2x² + 7` כאשר `x` שווה 4?"), the solution
animation and the written steps do the power, then the multiplication, then the sum — each on its own line.

## Problem / Motivation
User, 2026-12-11, with a screenshot of `2 × 4² + 7 → 32 + 7`: "פה צריכה להיות שורה, מעבר אחד צריך להיות של
פשוט 4 בריבוע, להפוך אותו ל-16, ואז 2 כפול 16 זה 32, לא בצעד אחד."

## User Stories
- As a student who got it wrong, I see each operation done separately, in the order of operations.

## Acceptance Criteria
1. The animation for `2x² + 7`, x = 4 reads `2x² + 7` · `2 × 4² + 7` · `2 × 16 + 7` · `32 + 7` · `39`.
2. No animation of a grade-8 substitution with a power resolves a power and a multiplication in one step.
3. The written steps show the power, the multiplication and the sum on separate lines.

## Out of Scope
Other topics' animations.

## Open Questions
None.

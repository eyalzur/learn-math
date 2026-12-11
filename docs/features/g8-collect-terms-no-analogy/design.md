# Grade 8 collect-like-terms: no analogy — Design

## Overview
For grade-8 "כנסו איברים" questions, the "איך פותרים?" panel drops its last paragraph (the 💡 analogy).
Nothing is added in its place.

## Screens / States
"איך פותרים?" panel after a wrong answer, grade 8, a question whose prompt starts "כנסו איברים":
- Before: animation · steps · "💡 <analogy>".
- After: animation · steps. The panel ends with the last step; its bottom padding is the panel's own.
The same panel in the lesson screen (where the explanation is shown before practising) behaves the same.
Every other question: unchanged.

## Copy
No new or changed strings. Removed: the analogy lines of these questions, e.g.
"3 חבילות שמהן הוצאת 2 מאותו סוג — כמה נשארו?" and "3 שקיות של תפוחים ועוד 5 שקיות של תפוחים".

## Interaction Flow
Unchanged: wrong answer → "לא נכון. התשובה היא …" → panel with animation ("שוב" replays) and steps.
The read-aloud button reads the steps only (no analogy to read).

## Accessibility / RTL notes
No new text, numbers or layout. The step math (`3 − 2 = 1`) keeps its existing LTR isolation.

## Acceptance Criteria Check
1. No 💡 line for grade-8 "כנסו איברים": yes — the paragraph is not rendered.
2. Animation, steps, hints stay: yes — untouched.
3. Every other question keeps its 💡 line: yes — the paragraph still renders whenever an analogy exists.
4. The content rule allows exactly these questions: yes — a design-neutral rule change, owned by qa.

## Open Questions
None.

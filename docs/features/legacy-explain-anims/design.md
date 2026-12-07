# A solution animation for every question — Design

## Overview
The existing animation player ("איך פותרים?"): a picture when one fits, otherwise lines of working that
appear one by one, the last in orange, with a short Hebrew caption first (e.g. "מחשבים כל חלק בנפרד, ואז
מחברים."). Preview of every pattern: previews/legacy-anims/.

## Screens / States
Unchanged screens; the animation block appears in the explanation for these topics too.

## Copy
One caption per pattern, in plain Hebrew, numbers isolated left-to-right (see src/data/legacyAnim.ts).

## Interaction Flow
Unchanged ("הראו לי" / "שוב").

## Accessibility / RTL notes
Math lines are LTR; captions wrap numbers in LRI/PDI; the minus sign is "−".

## Acceptance Criteria Check
1 yes (unit-style coverage test) · 2 yes (validated against the answer) · 3 yes · 4 yes.

## Open Questions
None.

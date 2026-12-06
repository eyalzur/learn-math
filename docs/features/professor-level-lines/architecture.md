# The professor talks about the next level — Architecture

## Overview
`professorLine` in `src/cloud/SchoolWorld.tsx`: two strings change; the close case names
`LEVEL_NAMES[level + 1]` (only lessons below the top level qualify).

## Affected Files / Components
- `src/cloud/SchoolWorld.tsx` — the two lines.
- `tests/cloud/school-world.spec.ts` — M4 and M5 expected text.

## Data / State Changes
None.

## Technical Approach
String change only.

## Edge Cases
Top level (קשה) never reaches the "close" branch (filtered by `level < 2`).

## Risks / Tradeoffs
None.

## Open Questions
None.

## Implementation Notes
Built as planned.

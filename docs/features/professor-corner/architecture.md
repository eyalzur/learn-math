# Professor in the corner — Architecture

## Overview
CSS move of the existing reaction; one optional prop threaded Practice → QuestionExplanation →
ExplainAnimation; LevelResult renders `Professor`.

## Affected Files / Components
- `src/cloud/professor.css` — `.prof-reaction` fixed bottom strip (physical `left/right`, `direction: ltr`,
  `row-reverse`), page-colour background; `.practice:has(.prof-reaction) { padding-bottom: 130px }`;
  `.result-professor`.
- `src/cloud/ProfessorReaction.tsx` — comment only.
- `src/components/Practice.tsx` — `autoPlayExplanationMs?: number`, passed to `QuestionExplanation`.
- `src/components/QuestionExplanation.tsx` — `autoPlayMs?: number`, passed to `ExplainAnimation`.
- `src/components/explain-anim/ExplainAnimation.tsx` — `autoPlayMs`: `setTimeout(play)` on mount.
- `src/cloud/ChildApp.tsx` — `autoPlayExplanationMs={1000}`.
- `src/cloud/LevelResult.tsx` — `moodFor(result)` and `<Professor>` replace `iconFor` and the emoji.
- Tests: `tests/cloud/professor-corner.spec.ts` (new), `tests/cloud/school-world.spec.ts` (M5: result card).

## Data / State Changes
None.

## Technical Approach
The explanation mounts only when revealed, so "1s after it appears" is a mount-time timer; a `key` per
question restarts it. Reduced motion: `play()` already jumps to the end.

## Edge Cases
- Diagnosis conversation: the timer starts when the explanation mounts after it.
- Leaving the question before 1s: timer cleared on unmount.
- `:has()` (iOS 15.4+) for the end padding; older iOS: the strip may cover the last line.

## Risks / Tradeoffs
The strip takes ~130px of screen height while a reaction shows.

## Open Questions
None.

## Implementation Notes
Built as in the approved preview (previews/professor-corner/).

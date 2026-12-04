# אנימציות הסבר לכיתה ב׳ — Architecture

## Overview
Same mechanism as grade 1 (`docs/features/grade1-explain-animations/architecture.md`):
`explainAnimation(question)` returns a plain-number spec, `sceneFor(spec)` turns it into a
`Scene` (pure function of progress), `ExplainAnimation` plays it inside
`QuestionExplanation`. Grade 2 adds spec kinds, pure models for what is drawn, and new
scene files built from shared pieces.

## Affected Files / Components
New (already written in the preview stage, kept as is):
- `src/data/placeMat.ts` — pure place-value mat model: `matPlan(op,a,b)` (steps in the
  order of the written steps), `matStacks(op,a,b,done)` (rods/columns after each step, with
  stable keys so a moving stack animates), `resultKnown`. Tested in
  `tests/unit/placeMat.test.ts` over every a±b ≤ 99.
- `src/data/shapeFacts.ts` — shape/solid fact table + `readShapeQuestion(prompt, answer)`;
  returns null unless its count equals the question's answer.
- `src/components/explain-anim/sceneKit.ts` — `Scene` (now with optional `h`), `ltr`,
  `thenMath`, `captionByMarks`; `scenes.tsx` re-exports the old names.
- `src/components/explain-anim/CubeStack.tsx` — vertical cube row (same `layoutCubes`,
  same `cubeFill`/`cubeClass`, now exported from `CubeRow.tsx`).
- `columnScene.tsx` (add/sub to 100), `groupScenes.tsx` (× and ÷), `ShapeFigure.tsx` +
  `shapeScenes.tsx`, `clockScenes.tsx` (`ClockDial` + 3 scenes), `tensMatScene.tsx`
  (grade-1 "כמה עשרות" up to 50).
- `previews/grade2-anim/` — preview harness (imports `src/`).

Modified:
- `src/data/explainAnimation.ts` — kinds `tensMat`, `column`, `groups`, `share`,
  `shapes`, `clock`, `elapsed`; `pickGrade2` by style; every kind validated against the
  question's answer.
- `src/components/explain-anim/scenes.tsx` — `sceneFor` cases; `ExplainPlayer.tsx` —
  viewBox height `scene.h ?? H`; `explainAnim.css` — grade-2 drawing styles.
- `src/data/grade1.ts` — `g1-place-e1..e5` (23, 41, 17, 50, 35); literal make-ten
  `steps` on `g1-addsub20-m1..m10`.
- **To do:** `src/data/questionExplanation.ts` — `vertical: anim ? null : verticalSum(q)`.
- **To do:** `package.json` version (feature bump), `src/data/changelog.ts` entry.

## Data / State Changes
`ExplainAnimation` union grows (above). `Scene.h?: number`. No stored state, no new props
outside explain-anim.

## Technical Approach
- Panel replacement is decided once in `buildExplanation`, as in grade 1: when `anim` is
  set, `vertical` is null.
- **The clock:** `bundle.clock` is not drawn inside the panel at all — Practice.tsx
  (`clockSlot`) and TopicLesson.tsx render it next to the question as the given data.
  It therefore stays untouched; the design's "panel clock" has nothing to remove. (Checked
  in code: `QuestionExplanation.tsx` never reads `clock`.)
- Mat animation: scene draws `matStacks(done-1)` → `matStacks(done)` per beat, matching
  stacks by key: same key in another zone slides (carry: join then slide; borrow: slide
  then come apart), a grown stack fills cube by cube, a new stack drops in.

## Edge Cases
- Units sum exactly 10 (carry with no leftover), `au = 0` borrow ("אין יחידות בכלל"),
  `bu = 0` (no units step), single-digit second number (`tensStay`) — all in `matPlan`,
  covered by the unit tests.
- Shapes with 0 parts (circle, ball, cylinder corners): trace instead of numbers; mixed
  with non-zero shapes in a sum (square + circle).
- Elapsed time across 12 (11:30 → 1:30): modular minutes.
- Generated questions: `explainAnimation` covers 100% of 2,000 samples per difficulty
  (checked during preview).

## Risks / Tradeoffs
- Circular imports (`kb/traps/circular-data-imports.md`): `explainAnimation.ts` now
  imports `clockFace.ts` and `shapeFacts.ts` at runtime; both import only types. Do not add
  a runtime import from them to `curriculum.ts` or a grade file.
- `shapeFacts.ts` duplicates the facts of `adaptiveShapes.ts` on purpose (no data-to-data
  runtime import); drift can only drop an animation, never show a wrong count.
- Bundle: ~15 KB more JS, no new dependencies.
- The grade-1 "number ≤ 20" assumption no longer holds for `tens` (up to 50); the old
  `placeScene` keeps serving `units`/`build`, which stay 11–19.

## Open Questions
None.

## Implementation Notes
- Built as planned. The preview-stage code (models, scenes, grade-1 content) was kept;
  this phase added `vertical: anim ? null : verticalSum(question)` in
  `questionExplanation.ts`, the 1.71.0 → 1.72.0 bump and the 1.72.0 changelog entry.
- No change for the clock: it is rendered beside the question (Practice `clockSlot`,
  TopicLesson `diagrams`), never in the panel, so there was no panel clock to remove.
- Build clean, lint no errors, unit tests 19/19.

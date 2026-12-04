# אנימציות הסבר לכיתה א׳ — Architecture

## Overview
The approved prototype (`previews/numbers-anim/explain/`) moves into `src/` almost as-is.
A pure data function decides *which* animation a question gets (or none);
`buildExplanation` adds it to the bundle and, when present, drops the static grade-1
pictures it replaces. `QuestionExplanation` renders one new block in their place. The
preview page is rewired to import from `src/`, so there is one copy of the code.

## Files

### New — data (pure, no React)
- `src/data/cubes.ts` — `layoutCubes(spec)`: where every cube of a row goes and how it
  looks (plain / added / removed / highlight / dim, joined tens, ten labels). Moved from
  the preview unchanged. Every cube rule lives here and only here.
- `src/data/explainAnimation.ts` — `explainAnimation(question): ExplainAnimation | null`.
  A discriminated union of plain numbers, never React:
  `step {start, dir}` · `compare {a, b, want}` · `between {lo, hi}` · `add {a, b}` ·
  `sub {a, b}` · `place {n, focus}` · `digitGap {n}` · `toTarget {start, target}`.
  Chosen by `question.style` (the 15 grade-1 styles — no other grade uses them; checked
  with grep over `src/data`), numbers parsed from `prompt` (`tenPlusUnits` uses `answer`).
  Returns `null` — and the old pictures stay — when parsing fails or any number is
  outside 0..20 (or 10..19 for place value). That guard is the safety net for future
  content, not a case today's data hits.

### New — components (`src/components/explain-anim/`)
Moved from the preview, file for file:
- `geometry.ts` — drawing space (360×160), `scaleFor` (0–10 / squeezed 0–10 + 10–20 /
  full 0–20), easing.
- `NumberAxis.tsx`, `CubeRow.tsx` (draws `layoutCubes`; colours passed explicitly, not
  via a CSS cascade — the cascade is what repainted a highlighted cube in round 2),
  `marks.tsx` (Ball, Hop, HopChain/chainState, Flag, Ring), `PlaceMarks.tsx` (Brace,
  NumberCard).
- `scenes.tsx` — scene builders taking plain numbers (`stepScene`, `compareScene`,
  `betweenScene`, `addScene`, `subScene`, `toTargetScene`, `placeScene`,
  `digitGapScene`, `chainScene` engine) plus `sceneFor(spec: ExplainAnimation)`. A scene
  is `{beats, captions, captionAt?, draw(p)}` — a pure function of progress.
- `ExplainPlayer.tsx` — `useScenePlayer` (rAF moves p; reduced motion jumps to the end)
  and `SceneSvg`.
- `ExplainAnimation.tsx` — the block: svg + caption (`aria-live`) + play button, copy
  per design.md. Keyed by question id by its parent so a new question resets it.
- `explainAnim.css` — the preview's drawing styles (prefixed `na-`), imported by
  `ExplainAnimation.tsx`. Includes `.na-svg text { letter-spacing: 0 }` (WebKit trap).

### Changed
- `src/data/questionExplanation.ts` — bundle gets `anim: ReturnType<typeof
  explainAnimation>`; when it is non-null, `frame`, `strip`, `line` and `balls` are set to
  `null` (the "replace" decision, in one place, so Practice and TopicLesson can't drift).
  `explanationSpeechParts` is unchanged in shape; the dropped pictures' captions simply
  aren't there (reading the animation's captions is out of scope).
- `src/components/QuestionExplanation.tsx` — renders `<ExplainAnimation key=… anim=…>`
  where the static figures are, right after the method sentence.
- `previews/numbers-anim/main.tsx` — imports `explainAnimation` + `sceneFor` from `src/`;
  `previews/numbers-anim/explain/` is deleted.
- `tests/unit/cubes.test.ts` (moved from the preview) + `package.json` script
  `"test:unit": "node --test tests/unit/"` (Node runs the TS directly; `tests/` is outside
  `tsconfig.app.json`'s `src` include, so `node:test` types don't touch the app build).
- `package.json` version — `npm run bump:feature`.

## Data / state
No persisted state. Player state (`p`, started) is local to the block and resets per
question via `key`.

## Edge cases
- `2 + 0` / `5 − 0`: no hops; the scene still has intro and final beats.
- `before 20` / `20 − 13`: tens break correctly (removed cube → ten no longer joins).
- Mixed comparison (9 vs 12): full 0..20 line, highlight crosses into the first ten → that
  ten drawn as cubes (tested in `cubes.test.ts`).
- Adaptive add10/sub10: same `style`, numbers within 0..10 → same path.

## Tests impact
Two existing specs assert the grade-1 static pictures that this feature replaces by the
user's decision: `tests/e2e/mika-diagrams.spec.ts` (number line / ten-frame / strip of 20
on grade-1 topics) and `tests/e2e/ball-manipulatives.spec.ts` (balls on add10/sub10).
QA retires or rewrites them against the new block; their *intent* that still applies
(nothing before answering, LTR picture, counts match the operands, reduced motion)
carries over to the new spec.

## Risks
- Breaking existing e2e (above) — expected, handled in QA.
- Bundle size: ~25 KB of TSX, no dependencies.
- Circular imports (`kb`: grade files must not import from modules that import them) —
  `explainAnimation.ts` imports only types from `curriculum.ts`.

## Open Questions
None.

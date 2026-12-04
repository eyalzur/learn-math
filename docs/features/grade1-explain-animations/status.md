# אנימציות הסבר לכיתה א׳

אנימציית הסבר בלחיצה לכל סוגי השאלות של כיתה א׳, במקום התמונות הסטטיות בפאנל
"איך פותרים?". אב-טיפוס מאושר: `previews/numbers-anim/`.

## Progress
- [x] Product spec — product-manager — 2026-12-04
- [x] Design — designer — 2026-12-04
- [x] Architecture — tech-lead — 2026-12-04
- [x] Implementation — developer — 2026-12-04 (src/data/explainAnimation.ts, src/data/cubes.ts, src/components/explain-anim/; wired in questionExplanation.ts + QuestionExplanation.tsx; preview now imports src; build clean, lint warnings only; 1.70.1 → 1.71.0)
- [x] Tests — qa — 2026-12-04 (tests/e2e/grade1-explain-animations.spec.ts 12/12, tests/unit/cubes.test.ts 12/12; full suite 435 passed, 2 skipped, 1 failed → fixed (missing changelog entry for 1.71.0); retired ball-manipulatives.spec.ts and the grade-1 picture tests in mika-diagrams.spec.ts — see tests.md)

**Current phase:** done — מוזג ל-`main`
**Branch:** `feature/grade1-explain-animations`
**PR:** https://github.com/eyalzur/learn-math/pull/145 — מוזג 2026-12-04

## Open questions / blockers
None.

## Docs
- [Product spec](./product-spec.md)
- [Design](./design.md)
- [Architecture](./architecture.md)
- [Tests](./tests.md)

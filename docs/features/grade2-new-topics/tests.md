# ארבעה נושאים חדשים לכיתה ב׳ — Tests

## Coverage
- AC 1 — 9 topics in order → `tests/e2e/grade2-new-topics.spec.ts` › "grade 2 shows 9 topics: the 5 existing, then the 4 new ones in order"
- AC 2, 3, 5 — practice starts at level 1, numbers ≤ 20, animation ends on the answer (one test per topic) → › `"<topic>": practice starts at level 1 with numbers up to 20, and the animation ends on the answer`
- AC 3 — generator ranges (2,000 samples per level: level 1 ≤ 20; top ≤ 100 and past 20) → › `"<topic>" generator: level 1 up to 20, the top level up to 100 and reaching past 20`
- AC 4, 5 — two hints, no answer leak, a valid animation (1,000 samples per level) → › `"<topic>" generator: two hints, neither states the answer, and an animation that fits it`
- AC 6 — sequence isolated LTR (U+2066…U+2069) → › "a sequence in the question is isolated left to right inside the Hebrew sentence"
- AC 7 — no real student names → › `"<topic>" generator: no real student's name in a story (AC 7)`
- Written questions (120) run through every rule in `tests/e2e/content.spec.ts` and `analogy-character-names.spec.ts`.
- AC 8 — the rest of the suite unchanged and green.

## Changes to existing tests
- `grade2-syllabus.spec.ts`, `mika-grade2-content.spec.ts`: grade ב׳ has 9 topics, not 5.
- `content.spec.ts` › "all thirty counting questions draw their line": "המספר הזוגי הבא אחרי" is a
  parity question, not counting — excluded from the counting line, here and in `numberLine.ts`.
- `weekly-lesson-cap.spec.ts` › the topics screen: checks the "נשארו N שיעורים" counter is on
  screen without scrolling (AC 7 of that feature). With nine topics the page itself is taller
  than a phone screen, so "the whole page fits" no longer holds.

## Content fixes found by the rules
- Hints: `100` and the parity digits `0`, `2`, `4`, `6`, `8` are now marked as numbers.
- Parity analogy said "ילד אחד" (a generic placeholder) — reworded.
- Each written question got an analogy of its own (the generator's few analogies repeated).

## How to run
`npm run build && npm run lint && npx playwright test --workers=1` and `npm run test:unit`.

## Status
2026-12-04: full suite green — 466 passed, 2 skipped; unit tests green.

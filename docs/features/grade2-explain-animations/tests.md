# אנימציות הסבר לכיתה ב׳ — Tests

## Coverage
Spec: `tests/e2e/grade2-explain-animations.spec.ts`; model: `tests/unit/placeMat.test.ts`.
- AC1 (animation, still before tap) → `a wrong answer shows the animation, still, and no vertical column in the panel`, `the lesson screen shows the animation too`
- AC2 (no vertical column in panel; question clock stays) → same first test; `elapsed time: …` checks the question's `.clock-pair` is still there
- AC3 (add/sub counts, carry, borrow, answer digits) → `addition up to 100 ends with exactly a + b cubes…` (climbs to a carrying question), `subtraction up to 100 leaves a − b solid…` (climbs to a borrowing question); every a±b ≤ 99 at every step in `placeMat.test.ts`
- AC4 (× and ÷) → `multiplication a × b…`, `division n ÷ k…` (climbs to a division)
- AC5 (shape parts numbered = answer) → `a shape question numbers exactly as many parts as the answer`
- AC6 (clock chips) → `elapsed time: one '30' chip per half hour…` (climbs to the two-clock tier)
- AC7 (replay, reduced motion, LTR, letter-spacing) → `'שוב' replays, and reduced motion jumps to the end`, `the drawing is left to right…`
- AC8 (grade 1 fixes) → `grade 1 'כמה עשרות' asks about numbers past 20…` (35 → 3 rods, 35 cubes), `grade 1 '8 + 5' steps complete to ten…`
- AC9 (grades ו׳/ח׳ unchanged) → `grade1-explain-animations.spec.ts` › `a grade without animations is unchanged` (now the third grade card)
- AC10 (375px) → checked in the preview at 400px; not automated.

Updated because the user changed the content (not to force green):
- `content.spec.ts`: box-drawable place-value questions 20 → 16, place-value coverage
  25 → 21 — four "כמה עשרות" questions now ask about 23, 41, 50, 35, beyond a box of ten.
- `grade1-explain-animations.spec.ts`: "another grade unchanged" moved from grade 2 (now
  animated) to the third grade; the brace/letter-spacing check moved from "כמה עשרות … 13"
  (gone) to "כמה יחידות … 13".

## How to run
`npm run test:unit && npx playwright test --workers=1`

## Status
Pass, 2026-12-04. `tests/e2e/grade2-explain-animations.spec.ts` 11/11,
`tests/unit/placeMat.test.ts` 7/7 (unit 19/19). Full suite (`--workers=1`): 446 passed,
2 skipped, 2 failed → both in `clearer-explanations.spec.ts`, which expected grade 1's
static vertical column for `18 − 4` and `15 − 8`. The panel now shows the animation instead
(the same "animation replaces the static pictures" decision, applied to the vertical too);
the tests now check that, and pass 10/10.

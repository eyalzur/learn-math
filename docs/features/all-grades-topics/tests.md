# כל הנושאים החדשים — כיתות א׳ עד ח׳ — Tests

## Coverage
All in `tests/e2e/all-grades-topics.spec.ts`.
- **AC 1 — 8 grades on the home screen, in order** → `the home screen shows 8 grades, א׳ to ח׳ in order (AC 1)`
- **AC 2 — each grade's topics: existing first, new after, counts 11/12/9/9/9/13/9/12** →
  `grade <n>: <count> topics, the existing ones first and the new ones after, in order (AC 2)` (one per grade)
- **AC 3 — adaptive practice and 3 written levels × 10** →
  - `every new topic has adaptive practice and 3 written levels of 10 questions (AC 3)`
  - `the written levels stay frozen: every question pinned by id (AC 3)` — snapshot
    `tests/e2e/fixtures/all-grades-written-levels.txt` (1,710 questions:
    id, prompt, answer). Changing a written question means updating this snapshot on purpose.
  - `topic titles are unique across the whole app`
- **AC 4, 5, 10 — two hints that never state the answer, an animation that agrees with the
  answer, no student names** → `"<topic>" generator: …` (one per topic, 57; 300 questions per
  level) and `every written question of the new topics has an animation that agrees with its answer (AC 5)`
- **AC 6 — fraction key** →
  - `fraction key: 7, fraction, 8 shows 7 over a line over 8 (AC 6)` (also: no "." key there)
  - `fraction key: a fraction with no denominator is not checked, and says what is missing (AC 6)`
  - `fraction key: an equal fraction with a doubled denominator counts as right (AC 6)`
  - `fraction key: a wrong fraction is wrong, and the line writes the answer as a fraction (AC 6)`
  - `"צמצמו" questions: … (AC 6)` (judge on a generated question) and
    `"צמצמו" in the app: typing a fraction that can still be reduced shows "נכון, אבל אפשר לצמצם עוד" (AC 6)`
- **AC 7 — minus key** →
  - `minus key: a negative answer typed with − is checked as right (AC 7)`
  - `minus key: topics without negative answers have no − key (AC 7)`
- **AC 8 — direction of math in Hebrew text** → `scripts/more/check.mts` (every caption with
  math isolated; run per grade file) and the WebKit walk-through (`scripts/more/appShot.mts`).
- **AC 9 — nikud** → `src/data/nikudData.ts` rebuilt from every grade-1/2 topic; the
  existing nikud specs cover the mechanism.
- **AC 11 — nothing existing changes** → the whole existing suite, unchanged and green.
- **AC 12 — phone / WebKit** → manual walk-through at 390×844 in Playwright WebKit
  (`npx tsx scripts/more/appShot.mts <url> <dir> webkit`): grade cards, fraction key, stacked
  fraction, minus key, feedback lines.

## Found by the tests (fixed)
- Some levels had fewer than 10 different questions (shape facts, quadrilaterals, dice):
  such a level is now filled from the nearest other level.
- Hints that gave the answer away: "מחלקים ראשוניים: 2, 3, 5, 7…" / "מתחילים מ-3" (smallest
  divisor) and "מורידים 3: x ≤ −3" (inequalities). Rewritten without the number.

## How to run
`npx playwright test tests/e2e/all-grades-topics.spec.ts --workers=1` · whole suite:
`npm run build && npm run lint && npx playwright test --workers=1 && npm run test:unit`

## Status
Known gap, not a regression: the "dropped decimal point" diagnosis (docs/features/mistake-diagnosis)
reads only bare `a + b` / `a − b` prompts, so the new decimal questions — word problems
(circle, areas, similar triangles, "באמצע בין") and `× / ÷ 10, 100, 1000` — get the plain
"לא נכון" line instead. `mistake-diagnosis.spec.ts` scopes its "every question where a point
can be dropped" check to the topics that existed before; extending the pattern is a follow-up.

Pass as of 2026-12-05: `npm run build` ✓, `npm run lint` ✓ (warnings only), `npm run test:unit` ✓,
`npx playwright test --workers=1` — 551 passed, 2 skipped (nikud spec green after rebuilding
`src/data/nikudData.ts` for the reworded grade-1 text).


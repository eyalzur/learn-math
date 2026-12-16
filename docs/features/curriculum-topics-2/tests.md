# עוד 77 נושאים — Tests

## Coverage
- **AC1–2** (topics registered, three tiers, 10 written per tier). Covered by `tests/e2e/content.spec.ts`:
  - grades have topics;
  - unique titles and styles;
  - written levels.
- **AC3–4** (hints, steps, analogy, picture, every rule):
  - The existing `RULES` in `tests/e2e/content.spec.ts` run on the written questions.
  - New: `content.spec.ts` › "every generated question of the curriculum-topics-2 topics passes every rule and has its picture". It sweeps 150 questions per tier × 77 topics.
  - `tests/e2e/legacy-explain-anims.spec.ts` checks that every written question has a picture.
- **AC5** (options and signs). Covered by `content.spec.ts` (`choice-answers` rules).
- **AC6** (keys). Covered by `pad` on the topic defs, through the existing fraction and minus pad flow (`all-grades-topics` specs).

## How to run
`npm run build && npm run lint && npx playwright test --workers=1`

## Status
See status.md.

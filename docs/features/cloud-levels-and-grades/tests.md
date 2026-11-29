# רמות, ציונים ובחירת כיתה — Tests

## Coverage
End-to-end tests (cloud suite, the real API and the kids/parents apps) are in `tests/cloud/levels-and-grades.spec.ts`:
- **M1: grade row**
  - Choosing a grade shows its topics, and reopening the app returns to that grade → `M1: the home screen has a grade row…`
  - An unlinked child can also switch grade, and the topics stay locked → `M1: a child not linked yet can switch grade too…`
  - Progress is kept per grade and topic → `M1: level and score are kept per grade and topic…`
- **M2: a topic never practised** shows "רמה קלה · עוד לא תרגלת", with no stars and no 0 → `M2: a topic never practised…`
- **M2/M7: after lessons** the card shows the level in words and a topic score out of 100 (mean of the lessons) → `M2/M7: after lessons the card shows…`
- **M3: lessons**
  - 10 questions, with the level shown on the practice screen → `M3: a lesson is 10 questions…`
  - A lesson left half-way resumes at the same question and level, with no level dialog → `M3: a lesson left half-way continues…`
- **M4: the level rule**
  - The thresholds (8+, 5–7, 4 or less) and the ends → `M4: 8 or more right goes up…`
  - A replay of a lower level does not move the recommended level → `M4: a replay of a lower level…`
- **M5: the end screen**
  - Score out of 100, the "X מתוך 10 נכונות" line, the level-up message, the topic score, no stars, and the "לשיעור הבא · רמה X" button → `M5: the end screen shows…`
  - The "stay" and "go down" wording, and "חזרה לנושאים" updates the card → `M5: staying and going down…`
- **M6: choosing a level**
  - The dialog has the recommended level chosen, lower levels open and higher levels locked → `M6: with more than one level open…`
  - "ביטול" and Esc close the dialog, and a topic with only "קלה" open has no dialog → `M6: "ביטול" and Esc…`
  - The server refuses a level that was not reached → `M6: a level not reached is refused…`
- **M8: no pace setting** in the kids app → `M8: the kids app has no pace setting`
- **S1: parent app** shows "רמה X · ציון N · K תרגולים" and the latest lessons as "ציון N · רמה X", with no "x/y" → `S1: the parent sees…`
- **M9: the live site does not change** → the whole existing suite (`tests/e2e/`), unchanged.

Server unit tests are in `api/test/service.test.ts` and `api/test/levels.test.ts`. They cover:
- The band mapping for 3, 5 and 6 difficulties.
- The rule boundaries.
- The topic score: the newest 5 lessons, and old 20-question lessons.
- A fixed-levels topic, an old saved difficulty mapped to a level, and an old 20-question lesson finished on the old path.
- `lastGradeId`.

Changed because of the spec:
- `tests/cloud/parent-subscription.spec.ts` › the parent-progress test now expects "רמה קלה · ציון N · 1 תרגולים" instead of "x/y (z%)" (spec S1).

Test infrastructure:
- The two cloud spec files create more than 20 child profiles in one run, which hit the server's per-address limit of 20 an hour.
- A DEV-only `REGISTRATIONS_PER_HOUR` setting (`api/src/index.ts`, used only with `DEV_AUTH=1`) raises the limit for the suite in `playwright.cloud.config.ts`. Production keeps 20.

## How to run
```bash
npm run test:cloud                      # cloud suite, paywall off and on
(cd api && npm test)                    # server unit tests
npx playwright test --workers=1         # live-site suite (M9)
```

## Status
2026-11-28:
- `npm run test:cloud`: 29 passed, 1 skipped, with the paywall off and with it on.
- `api` unit tests: 25/25.
- Live-site suite: 451 passed + `version-log` passing after its changelog entry (2 skipped).

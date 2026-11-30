# עולם בתי ספר — Tests

## Coverage
`tests/cloud/school-world.spec.ts` (real API + kids app):
- **M1, the map:**
  - every topic of the grade is a school on the path;
  - each school's sign says "רמה קלה · עוד לא ביקרת";
  - "מה נתרגל היום?" is gone.

  → `M1: every topic of the grade is a school…`
- **M1/M2, building and sign:**
  - the building follows the grade's style (`greek` / `israeli` / `bauhaus` / `classic`) and the level;
  - the sign and the accessible name say "רמה בינונית · ציון 90".

  → `M1/M2: the building follows…`
- **M2, the header:** "שלום נועם!", the four grades, and ⚙️ when there are settings → `M2: the header greets…`
- **M3, inside a school:**
  - level, topic score, the three buildings as radios, the latest lessons, and the start button → `M3: inside a school…`
  - the empty-history text → `M3: a school never visited…`
  - a lesson left half-way resumes without the sheet → `M3: a lesson left half-way…`
- **M4, the professor:**
  - the "almost growing" line, and a tap hides and shows the bubble → `M4: the professor points…`
  - the "not visited yet" line → `M4: with nothing practised…`
- **M5, the upgrade on the map after a real lesson:** the `world-upgrading` class, the new building, and the professor's congratulation → `M5: after a lesson that raised the level…`
- **M6, a child not linked yet:** locked construction sites marked "נעול", the code panel, and no professor → `M6: a child not linked yet…`
- **M8, tap size:** 44px schools → `M8: every school is at least 44px…`
- **M7, the live site:** the whole `tests/e2e/` suite, unchanged.

Changed because of this spec (the sheet replaced the level dialog, and the header is new):
- In `tests/cloud/*`, `.topic-card` became `.world-school`.
- A tap now opens the school, so the start button is clicked: `enter()` in `levels-and-grades.spec.ts`, and the first-lesson step in `parent-subscription.spec.ts`.
- The two level-dialog tests were rewritten for the sheet. The "only easy open → no dialog" case no longer applies, because the school always opens, for its history.
- The greeting moved to `.world-hello`.
- "שלום {name}!" now appears twice, in the header and the bubble, so the checks take `.first()`.
- The paywall test refreshes with the stop panel's "בדקו שוב", because the header's "↻ רענון" is gone.
- "עוד לא תרגלת" became "עוד לא ביקרת".

### Revision 2 (2026-11-29)
- **R1, no jump sideways:** a press keeps the building's x position, and only a small dip is allowed → `R1: touching a building…`.
  - With the old CSS, this test fails at 86px. That is the bug the user saw.
- **R2/R5, order and path:** the first topic is the bottom building and each next one is higher. The path runs only between the first and the last building → `R2/R5: …`
- **R3, opens at the bottom:** checked on first open and after switching grade → `R3: the map opens at the bottom…`
- **R4, no "בית ספר" text:** checked on the map and in the topic sheet → `R4: nothing on the map…`
- **R6, header:** after scrolling to the top and then to the bottom, the header is at y=0 and is at most 60px high → `R6: the header stays…`
- **Copy updated in the existing tests:**
  - M4 and M5, the professor's lines: "השיעור {נושא}…" and "יש שיעור שעוד לא ביקרת בו".
  - M3, the sheet heading: "הבניינים של השיעור".

## How to run
```bash
npm run test:cloud
npx playwright test --workers=1
```

## Status
2026-11-29:
- `npm run test:cloud`: 40 passed and 1 skipped, both with the paywall off and with it on, in two consecutive runs.
- One earlier full run with the paywall on had `M1: every topic…` time out at 30 seconds. It passed alone, and in the two full runs after it. It was not reproduced and the cause was not found.
- `api` unit tests: 25/25.
- Live-site suite: 452 passed, 2 skipped. Build and lint are clean.

# פתיחת בית ספר במפה: החלקה למרכז עם קפיץ — Tests

## Coverage
- **M1 ו-M2:** `tests/cloud/school-open-bounce.spec.ts` › `M1+M2: the school springs to the middle of the screen…`.
  - בית הספר מסתיים במרחק של עד 4px מהמרכז.
  - הוא עובר את המרכז ביותר מ-6px.
  - ה-scale של החלון עולה מעל 1.005 וחוזר ל-1.
- **M3:** `… › M3: a school at the edge of the map bounces too…`.
  - `.world-map` זז בזמן הקפיץ.
  - ה-`translate` שלו ריק כשהחלון פתוח.
- **M4:** `tests/cloud/map-continue-zoom.spec.ts` (M2 ו-M3 שם), ללא שינוי.

## How to run
`PAYWALL=0 npx playwright test -c playwright.cloud.config.ts --workers=1 school-open-bounce map-continue-zoom`

## Status
עוברות, 2026-12-12.

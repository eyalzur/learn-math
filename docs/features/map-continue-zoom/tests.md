# מפה: "ממשיכים", "מחכה לך", זום — Tests

## Coverage
- M1 → `tests/cloud/map-continue-zoom.spec.ts` › M1, וגם `school-world.spec.ts` M1/M4 ו-`levels-and-grades.spec.ts` M2 עם הניסוח החדש.
- M2 → `map-continue-zoom.spec.ts` › שתי בדיקות M2.
- M3 → `map-continue-zoom.spec.ts` › שלוש בדיקות M3: זום וחזרה, הפחתת תנועה, נגיעה כפולה.

## How to run
`PAYWALL=0 npx playwright test -c playwright.cloud.config.ts --workers=1 map-continue-zoom school-world levels-and-grades`

## Status
2026-12-11: 37/37 (map-continue-zoom, school-world, levels-and-grades). The full local run was stopped because the machine ran low on memory; CI runs the whole suite.

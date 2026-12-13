# סבב UI על אפליקציית הילדים (סבב 2) — Tests

## Coverage
כל הבדיקות ב-`tests/cloud/kids-ui-pass-2.spec.ts`.

- **M1:** `M1: the end card shows each level as its building…`
  - שלושה ציורים.
  - "הרמה שלך".
  - "חזרה למפה" הוא כפתור בגובה 48px לפחות.
- **M2:** `M2: words in Varela Round, numbers in Rubik`
- **M3:** `M3: the menu has ✕ at the top-left…`
  - כפתור ✕ ו"→ חזרה" נמצאים בפינות הנכונות.
  - אין כפתורים בתחתית.
- **M3 ו-M8:** `M3+M8: the lesson has ✕ to leave, and a bar…`
- **M4:** `M4: the grade list opened from the map sign has ✕…`
- **M5 ו-M7:** `M5+M7: "בדיקה" is white on the strong pink…`
- **רגרסיה:** הבדיקות הקיימות עודכנו:
  - `kids-profile-menu`: "חזרה" במקום "ביטול".
  - `helpers.ts`: התווית של שדה השם.

## How to run
`PAYWALL=0 npx playwright test -c playwright.cloud.config.ts --workers=1 kids-ui-pass-2 kids-profile-menu kids-version-menu levels-and-grades school-world map-continue-zoom`

## Status
56 עוברות, 2026-12-13.

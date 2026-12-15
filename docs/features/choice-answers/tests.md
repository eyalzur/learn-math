# כפתורי תשובה חדשים — Tests

## Coverage
- **M1–M2:**
  - `tests/e2e/content.spec.ts` › `a tap-to-answer question has 2–4 different labels…`: מבנה השאלה.
  - התצוגה המקדימה: ההתנהגות.
  - ‏`curriculum-topics-2`: בדיקת ענן על שאלה אמיתית.
- **M3:** נבדק בדפדפן על התצוגה המקדימה. הסימן בכפתור ובשורת "התשובה היא" מוצג `>`, ומיקום האותיות בשאלה משמאל לימין.
- **M4:** אותה בדיקה ב-`content.spec.ts` (`animValue` חובה). בנוסף, `legacy-explain-anims.spec.ts` בודקת שלכל שאלה יש אנימציה.
- **M5:** `Practice.tsx` › `questionParts`.
- **M6:** כל הבדיקות הקיימות.
- **התשובה בשאלות השוואה:** `content.spec.ts` › `a '<, =, >' question's answer is the sign that is true for its two sides`.

## How to run
`npx playwright test tests/e2e/content.spec.ts --workers=1`

## Status
עוברות, 2026-12-16.

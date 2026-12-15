# כדור על מדרגות ופאי שנחתך — Tests

## Coverage
`tests/e2e/stairs-pie-animations.spec.ts`. הבדיקה מציירת כל תמונה ל-HTML, בלי דפדפן.
- **M1:** `adding climbs the stairs…`, `crossing ten: one jump up to the ten stair…`
- **M2:** `taking away goes down; crossing ten from above…`
- **M3:** `a sequence hides the missing stair behind "?"…`
- **M4:** `the ball never leaves the drawing…`. עוברת על כל תמונה (20 לפעימה) בכל שאלת חיבור, חיסור וסדרה בתוכן.
- **M5:** `every add, sub and sequence animation ends on the question's answer`
- **M6:** `the pie is cut into the denominator's slices…`, `taking away leaves the slices…`, `every frame of every fraction pie animation…`
- **M7:** `equivalent fractions keep the coloured part…`
- **M8:** `more than three pies or slices too thin fall back to the bars`
- כל שאלה עדיין מקבלת אנימציה: `tests/e2e/legacy-explain-anims.spec.ts`, ללא שינוי.

## How to run
`npx playwright test tests/e2e/stairs-pie-animations.spec.ts --workers=1`

## Status
11 עוברות, 2026-12-15. הבדיקות מצאו באג: הכדור יצא מהציור בחיסור. הבאג תוקן.

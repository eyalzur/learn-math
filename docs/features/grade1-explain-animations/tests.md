# אנימציות הסבר לכיתה א׳ — Tests

## Coverage

מ-`product-spec.md` (Acceptance Criteria) ו-`design.md`. הבדיקות סופרות את רכיבי הציור
עצמו (`rect.na-cube`, צבע המילוי, `.gone`, `.na-hoplabel`) מול החשבון — כי המשתמש כבר
תפס פעם ציור שהקוביות שלו לא תאמו למספרים.

| קריטריון | בדיקה |
|---|---|
| 1 — אנימציה, לא רצה לפני לחיצה | `nothing before answering; a wrong answer shows the animation, still, and none of the old pictures` · `the lesson screen shows the same animation, before any answer` |
| 2 — התמונות הסטטיות לא מוצגות | אותן שתי בדיקות (ציר, מסגרת עשר, פס 20, כדורים — 0) |
| 3 — הקוביות שוות לחשבון | `addition up to 10 …` (אדפטיבי, מספרים אקראיים) · `subtraction up to 10 …` (אדפטיבי) · `9 vs 12: the difference is exactly 3 yellow cubes` · `how much to 20 …` |
| 4 — מעבר עשרת בשתי קפיצות לפי הרמז | `8 + 5 crosses ten in two hops, +2 then +3, and the ten joins` · `15 − 8 goes down to ten first, −5 then −3, leaving 7` |
| 5 — "שוב" | `'שוב' plays it again from the start` |
| 6 — הפחתת תנועה | `with reduced motion, a tap goes straight to the last frame` |
| 7 — עברית בציור, חשבון LTR | `the drawing is left to right, its Hebrew has no letter-spacing, and caption math stays left to right` |
| 8 — כיתות אחרות ללא שינוי | `another grade is unchanged: no animation block` |
| 9 — 375px | נבדק בצילום מסך של האפליקציה האמיתית ב-375px (פאנל אחרי טעות ב-`8 + 5`); בלי בדיקה אוטומטית |

**בדיקת יחידה:** `tests/unit/cubes.test.ts` (12 בדיקות) — כללי הקוביות, כולל כל 210
הזוגות של השוואה עד 20, כל חיבור וכל חיסור עד 20.

**בדיקות שהוסרו, כי מה שהן בדקו הוחלף בהחלטת המשתמש:**
- `tests/e2e/ball-manipulatives.spec.ts` — כולה: הכדורים הוצגו רק ל-`add10`/`sub10`,
  ועכשיו האנימציה במקומם.
- `tests/e2e/mika-diagrams.spec.ts` — הבדיקות של ציר המספרים, מסגרת עשר ופס 20 בכיתה א׳.
  נשארו שלוש הבדיקות שעוסקות במילים של ההסבר.

## How to run
```bash
npm run test:unit
npx playwright test --workers=1 tests/e2e/grade1-explain-animations.spec.ts
```

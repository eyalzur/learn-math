# כדור על מדרגות ופאי שנחתך — Architecture

## Overview
שתי משפחות סצנות חדשות, פונקציות טהורות של p כמו כל הסצנות. הן מחוברות דרך `sceneFor` ו-`moreSceneFor`. אין שינוי בתוכן, בסוגי האנימציה (`explainAnimation.ts`/`moreAnim.ts`) או בנגן.

## Affected Files / Components
- `src/components/explain-anim/stairsScenes.tsx` (חדש):
  - `stairsScene(config)`: הצייר הכללי.
  - `stairsAddScene`, `stairsSubScene`, `stairsSequenceScene`.
- `src/components/explain-anim/scenes.tsx`:
  - `add` → `stairsAddScene`.
  - `sub` → `stairsSubScene`.
  - `sequence` → `stairsSequenceScene`.
  - `addScene`/`subScene` הישנים נשארים מיוצאים.
- `src/components/explain-anim/more/pieScenes.tsx` (חדש): `pieAddScene`, `pieEquivScene`, `PIE_MAX = 36`.
- `src/components/explain-anim/more/index.tsx`:
  - `fracAdd` עם מכנה משותף → פאי.
  - `fracEquiv` → פאי.
  - אם הפונקציה מחזירה `null` → הפסים.
- `src/components/explain-anim/explainAnim.css`: `.st-stair` (`on`/`mark`/`end`), `.st-num`, `.st-floor`, `.st-hop`, `.st-glow`.
- `previews/stairs-pie/`: תצוגה מקדימה (לא נבנית עם האפליקציה).

## Data / State Changes
None.

## Technical Approach
**מדרגות:**
- `layout(n, levels)` קובע את רוחב המדרגה (עד 44) ואת ההפרש בגובה בין מדרגות (עד 16).
- כל קפיצה לוקחת חצי פעימה כשהיא של מדרגה אחת, ופעימה שלמה כשהיא קפיצה ארוכה עד 10.
- **מסלול הכדור:** פרבולה. גובה השיא תלוי באורך הקפיצה. ה-`cy` מוגבל ל-12 ומעלה, גם בנפילה של הפתיחה.
- **מעיכה:** ב-15% האחרונים של כל קפיצה.

**פאי:**
- `slicePath` מצייר כל חלק כקשת. החלק מוזז החוצה מהמרכז לפי `out`.
- `PieSlices` מקבל את `look(g)`, שקובע לכל חלק צבע, הגדלה ("פופ"), עוף ושקיפות.
- `Cuts` מצייר את קווי הסכין רק בזמן החיתוך.

## Edge Cases
- **חיבור 0 או חיסור 0:** אין קפיצות, והכיתוב אומר "להוסיף 0 זה לא לזוז".
- **סדרה יורדת:** המדרגות יורדות משמאל לימין.
- **שבר עם תוצאה גדולה מ-1** (עד 3 פאים): הפאים זה לצד זה.
- **מעבר ל-3 פאים או ל-36 חלקים:** `null`, ומוצגים הפסים.

## Risks / Tradeoffs
- המדרגות מחליפות את ציר המספרים בחיבור ובחיסור. "צעד אחד" ונושאים אחרים נשארים על הציר.
- רוחב המדרגה קטן ככל שיש יותר מדרגות. ב-20 מדרגות הוא בערך 16px, צפוף אבל קריא.

## Open Questions
None.

## Implementation Notes
- נבנה לפי התצוגה המקדימה שאושרה.
- בדיקות ה-QA מצאו שבחיסור, כשמתחילים במדרגה הגבוהה, הכדור יצא מראש הציור בתחילת הנפילה. גם שם הגובה מוגבל עכשיו ל-12 ומעלה.

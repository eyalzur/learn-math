# כפתורי תשובה חדשים — Architecture

## Overview
‏`Question.options` (תוויות) ו-`Question.animValue` (המספר שהאנימציה מסתיימת בו). כש-`options` קיים, `answer` הוא האינדקס של התווית הנכונה.

## Affected Files / Components
- `src/data/curriculum.ts`: השדות `options` ו-`animValue`.
- `src/data/more/kit.ts`: אותם שדות ב-`QDef`. `generatorOf` מעביר אותם כמו שהם.
- `src/components/ChoiceButtons.tsx`: היה `TwoChoiceButtons`. עכשיו מקבל `items: {label, value}[]`.
- `src/components/Practice.tsx`:
  - `options` או `choices` מציגים את `ChoiceButtons`.
  - אין אבחון טעויות לאפשרות שנבחרה.
  - האפשרויות נקראות בהקראה.
- `src/data/answerCheck.ts`: `answerText` מחזיר את התווית.
- `src/data/adaptiveHelpers.ts`: אין בדיקת "רמז מסגיר" כשהתשובה היא אינדקס.
- `src/data/explainAnimation.ts`: שאלת אפשרויות נבדקת מול `animValue`. בלי `animValue` אין אנימציה.
- `src/App.css`: `.choice-3`, `.choice-4`, `.choice-words`.
- `tests/e2e/helpers/answerQuestion.ts`: ערך מסוג string לוחץ על התווית.

## Data / State Changes
שני שדות אופציונליים. בלעדיהם הכל עובד כמו קודם.

## Technical Approach
‏`ChoiceButtons` הוא הכללה של `TwoChoiceButtons`. לכל כפתור יש `value`, ו-`chosen` נשמר כמספר כמו היום. לכן `submitAnswer` לא משתנה: הוא בודק `value === answer`.

## Edge Cases
- ‏`options` ו-`choices` יחד: בדיקת תוכן נכשלת.
- אינדקס מחוץ לטווח: בדיקת תוכן נכשלת.
- בשאלת `<` `=` `>` שני הצדדים מחושבים מחדש מהשאלה עצמה, והתשובה חייבת להתאים להם (`content.spec.ts`).

## Risks / Tradeoffs
- התשובה נשמרת בשרת כאינדקס. השרת לא בודק תשובות, ולכן אין שינוי בשרת.

## Open Questions
None.

## Implementation Notes
- נבנה כמתוכנן.
- בתצוגה המקדימה, ההסבר לשאלת השוואה הוא שני עמודים (`chart`, `max`), כך שרואים מיד איזה צד גדול.

# הסרת האפליקציה הישנה — Architecture

## Overview
האתר נבנה פעם אחת, תחת `/learn-math/next/`, וכולל את אפליקציית הילדים ואת אפליקציית ההורים. בשורש `/learn-math/` נשאר רק `index.html` סטטי שמעביר הלאה. הקוד שרק האפליקציה הישנה השתמשה בו נמחק. את הרשימה קבע ניתוח reachability של esbuild מ-`KidsApp`, `parentsMain` ו-`DemoApp`.

## Affected Files / Components
- **`src/main.tsx`:** בלי `App`. במצב `mock` נטען `DemoApp`, ואחרת `KidsApp`. מכאן גם נטען `./App.css`. עד עכשיו `App.css` נטען רק דרך `App.tsx`, אבל מסך התרגול והרכיבים המשותפים תלויים בו.
- **`src/parentsMain.tsx`:** גם הוא טוען `./App.css`, כי הוא מציג רכיבים משותפים. `NotReady` יורד, כי אין יותר מצב `off`.
- **`src/cloud/config.ts`:** `cloudMode` מקבל `"http" | "mock"` בלבד, וברירת המחדל היא `http`.
- **נמחקים, כי רק האפליקציה הישנה השתמשה בהם:**
  - `src/App.tsx`
  - `src/components/{DeleteStudentDialog,GradePicker,History,LessonsDialog,LevelPicker,ProfileChip,ProfileDrawer,Result,StudentPicker,StylePicker,TopicLesson,TopicPicker,VersionLog}.tsx`
  - `src/data/{adaptiveProgress,interruptedSession,lessonAllowance,progress,struggleDiagnosis,studentBadge,userStore}.ts`
  - אם אחרי המחיקה מתגלים קבצים נוספים שאיש לא מייבא, גם הם נמחקים, באותה בדיקה.
- **נשאר:** `src/data/style.ts`. ה-runtime לא מייבא אותו, אבל `content.spec.ts` בודק דרכו את התוכן.
- **`redirect/index.html` (חדש):** דף ההעברה מה-design. הוא לא עובר דרך vite.
- **`.github/workflows/deploy.yml`:**
  - בנייה אחת, עם `VITE_BASE=/learn-math/next/` ו-`VITE_CLOUD=1`, ועם `VITE_API_URL`, `VITE_FIREBASE_CONFIG` ו-`VITE_KIDS_MANIFEST=manifest-kids.json`.
  - נוסף `VITE_HEBREW_TTS_SERVER_URL`, שהאפליקציה הישנה השתמשה בו. בלעדיו ילד שמגיע מהכתובת הישנה היה מקבל קול פחות טוב.
  - פלט הבנייה הולך ל-`dist/next`, ואחר כך `cp redirect/index.html dist/index.html`.
  - התנאי `if: vars.NEXT_API_URL != ''` יורד.
- **בדיקות:**
  - `tests/e2e/`: נשארים 7 ה-specs שבודקים את התוכן ישירות, בלי דפדפן:
    - `content`
    - `analogy-character-names`
    - `equations-both-sides`
    - `expressions-hard-variety`
    - `hebrew-math-speech`
    - `legacy-explain-anims`
    - `power-substitution-steps`
  - 56 ה-specs שנוסעים במסכים הישנים נמחקים, יחד עם `tests/e2e/helpers` אם כבר לא בשימוש.
  - `playwright.config.ts`: בלי `webServer` ובלי ה-env של שרת המחברת.
  - `tests.yml`: job אחד במקום 4 shards.
  - `tests/cloud/` (נוסף ב-qa): בדיקה ל-M1 ו-M2 מול `redirect/index.html`.
- **`docs/BACKLOG.md`:** שני הפריטים יוצאים, לפי M7.

## Data / State Changes
אין. ה-localStorage הישן (`progress`, `userStore` וכו') נשאר במכשיר, ואף אחד לא קורא ממנו או כותב אליו. זה M6.

## Technical Approach
דף ההעברה:
```js
location.replace(location.pathname.replace(/\/?$/, "/") + "next/" + location.search + location.hash)
```
- `replace` לא משאיר רשומה בהיסטוריה.
- ההעברה בנויה מה-pathname. כך היא נכונה גם בכתובת `/learn-math/index.html`.
- `noscript` מציג קישור, ואין meta refresh, כדי שלא תהיה העברה כפולה.

## Edge Cases
- **כתובת `/learn-math/index.html`:** ה-pathname מסתיים ב-`index.html`. מנרמלים: אם הוא מסתיים ב-`.html`, מורידים את שם הקובץ.
- **אייקון ישן במסך הבית:** ה-`start_url` שלו הוא `/learn-math/`, ו-`/learn-math/next/` נמצא בתוך ה-`scope` שלו. לכן נשאר standalone.
- **קישור הזמנה ישן (`?code=`):** הקוד עובר ל-`KidsApp`, שקורא אותו מ-search.

## Risks / Tradeoffs
- **כיסוי הבדיקות של מסך התרגול יורד.** 56 ה-specs הישנים בדקו את Practice המשותף, למשל:
  - ניקוד
  - הקראה
  - אבחון טעויות
  - הסברים ואנימציות
  - רמזים
  
  את התוכן עצמו עדיין בודקים `content.spec.ts` ובדיקות הענן. מה שלא נבדק יותר הוא ההתנהגות בדפדפן. לכן נוסף ל-BACKLOG פריט: להעביר לבדיקות הענן את הבדיקות החשובות של מסך התרגול.
- **`App.css`** עדיין מכיל סגנונות של המסכים הישנים. הם לא מזיקים. ניקוי שלהם נכנס לסבב 2 של ה-UI.
- **`dist/next` הוא עכשיו הבנייה היחידה.** בכתובת השורש לא נשאר שום נכס אחר, ולכן קישור ישן לתמונה או לאייקון בשורש יחזיר 404.

## Open Questions
None.

## Implementation Notes
- נבנה כמתוכנן. בדיקת reachability שנייה, אחרי המחיקה, לא מצאה קבצים יתומים נוספים. נשארו רק `style.ts`, ש-content.spec משתמש בו, ו-`env.d.ts`.
- **סטייה מהתוכנית:** `App.css` נטען רק ב-`main.tsx`, ולא ב-`parentsMain.tsx`. בבנייה הקודמת, עם שתי כניסות, הוא היה רק בכניסת הילדים, ולכן אפליקציית ההורים נשארת בדיוק כמו שהייתה.
- נשאר `tests/e2e/helpers/answerQuestion.ts`, כי בדיקות הענן משתמשות בו. `selectStudent.ts` ו-`fixtures/all-grades-written-levels.txt` נמחקו.
- `tests.yml`: ה-job `test` רץ אחד, ולא ב-4 shards. נוספה לו גם הרצה של `npm run test:unit`.
- ב-BACKLOG נוסף פריט: להחזיר בדיקות דפדפן למסך התרגול.
- **נמצא בבנייה:** `about.html` ו-`privacy.html` היו בשורש, ומסך ההתחברות של גוגל מקשר אליהם שם (`google-branding-pages`). לכן ה-deploy מעתיק את כל `public/` גם לשורש, ורק אחר כך שם שם את דף ההעברה. כך נשארים בשורש גם האייקונים ו-`manifest.json` הישן.

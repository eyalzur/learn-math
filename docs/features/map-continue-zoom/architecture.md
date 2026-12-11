# מפה: "ממשיכים", "מחכה לך", זום — Architecture

## Overview
השרת מחזיר את מצב השיעור שבאמצע, והמפה מציגה אותו ומוסיפה את הזום.

## Affected Files / Components
- `src/cloud/server/types.ts`: ל-`TopicLevelView` נוסף `progress?: { answered, total }`.
- `src/cloud/server/service.ts`: ממלא את `progress` משיעור פתוח (`answeredCount < questions.length`).
- `src/cloud/ChildApp.tsx`: מעביר את `progress` ל-`WorldTopic`.
- `src/cloud/SchoolWorld.tsx`:
  - ניסוחים
  - דגל
  - שורת הפרופסור
  - מצב `zoom` (מקור הזום ותזוזה), `ZOOM_MS = 420`, וחזרה מהזום אחרי 1.5 שניות אם המסך לא התחלף
- `src/cloud/world.css`: `.world-resume-flag`, `.world-school-halfway`, `.world-map-zoom`, `.world-professor-away`, הפחתת תנועה.
- `previews/map-continue-zoom/`: תצוגה מקדימה מהרכיב האמיתי.

## Data / State Changes
- `progress` הוא שדה אופציונלי. לקוח ישן מתעלם ממנו. אם השרת ישן, המפה מציגה "ממשיכים מאיפה שעצרנו".

## Technical Approach
- הזום הוא `transform` על `.world-map`: `transform-origin` במרכז הציור, ו-`translate(dx,dy) scale(2.6)` כדי להביא אותו לשליש העליון של המסך. מעבר CSS של 420ms.
- הפעולה (פתיחת הדף או `onStart`) רצה אחרי טיימר באותו אורך.

## Edge Cases
- נגיעה כפולה: לא עושה דבר בזמן הזום.
- unmount באמצע הזום: הטיימר מנוקה.
- שגיאת רשת בהתחלת שיעור: חזרה מהזום.
- `.world-school` ממוקם ב-margin, לא ב-transform (src/App.css `button:active`). הזום יושב על `.world-map`, לכן הוא לא מתנגש בזה.

## Risks / Tradeoffs
- בדיקות שחיפשו `getByText('שאלה N מתוך 10')` נשברו כי המפה מציגה עכשיו את אותו טקסט. הן מכוונות עכשיו ל-`.progress` של מסך התרגול.

## Open Questions
None.

## Implementation Notes
- הזום של כל הבתים הוחלף. נשאר זום רק לבית עם שיעור באמצע. בבית אחר:
  - הדף מונח בלי להיראות (`measure`), כדי למדוד איפה תהיה התמונה.
  - `scrollPage` גוללת את העמוד עד שהבניין בגובה הזה.
  - `fly` מזיזה עותק של התמונה (`.world-ghost`) מהמפה לדף.
  - הדף נחשף מלמטה ב-`clip-path`, כך שהתוכן שלו לא זז.
- ב-Safari הגלילה לתחתית נעצרה באמצע, כי היה layout נוסף אחרי הציור הראשון. עכשיו גוללים שוב ב-rAF כפול וגם אחרי 400ms. גוללים מחדש גם כשהפרופסור מופיע.

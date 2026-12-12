---
type: Feature
title: "פתיחת דף הבית במפה: החלפה רכה"
description: "נגיעה בבית במפת הילדים גוללת אליו בעדינות, ואז דף הבית נכנס בטשטוש-הופעה (fade) קצר. בלי קפיץ ובלי בניין שעף. הבניין נשאר במפה."
tags: [feature, kids, map, motion, ui]
x-kb-aliases: ["school-open-motion", "החלפה רכה", "פתיחת בית ספר", "world-sheet-dim", "world-sheet-in", "world-sheet-scroll", "scroll then slide", "קופץ"]
sources:
  - {id: code, title: "SchoolWorld.tsx", resource: ../../src/cloud/SchoolWorld.tsx, x-kb-hash: "7b382384"}
  - {id: docs, title: "docs", resource: ../../docs/features/school-open-motion/status.md, x-kb-hash: ""}
  - {id: test, title: "map-continue-zoom.spec.ts", resource: ../../tests/cloud/map-continue-zoom.spec.ts, x-kb-hash: ""}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T18:00:00Z"}
---
# סיכום
**הפתיחה הוחלפה ב-2026-12-12** ב[פתיחה קפיצית (באונס)](/features/school-open-bounce.md): המשתמש בחר באונס "שובב", והכלל "בלי חריגה/overshoot" שלמטה כבר לא תקף לפתיחה. הסגירה (fade + שקיעה 8px) נשארת כמתואר כאן.

החלטת המשתמש מ-2026-12-11. מחליף את הכניסה הקודמת שב[מפה: ממשיכים](/features/map-continue-zoom.md) (חלק מ[עולם בתי ספר](/features/school-world.md)). קוד: `SchoolInside`, `scrollPage`, `run` ב-`src/cloud/SchoolWorld.tsx`; סגנון: `.world-sheet-dim`, `.world-sheet-scroll` ב-`src/cloud/world.css`. תיעוד: `docs/features/school-open-motion/`.

## למה הוחלף
הפתיחה הישנה (גלילה, ואז עותק של הבניין שעף הצידה על קפיץ עם חריגה של כ-7%, בעוד הדף נחשף מלמטה והמפה מתעמעמת) הרגישה למשתמש "קופץ". אבחון סוקר ה-UX: חריגה מכוונת; שלוש אנימציות עם תזמונים שונים שמתחילות באותו פריים; גלילה cubic שנעצרת בבת אחת ואז פרץ; החלפות בין העותק לבניין האמיתי.

## הבחירה
חמש אפשרויות נבנו בדף תצוגה מקדימה זו לצד זו: grow (container transform), zoom, drawer, fade, ו-slide מרוסן (קומיט `c0eac50`). המשתמש בחר "4, החלפה רכה".

## התנועה
* **גלילה:** עד שבית הספר בכ-40% מגובה החלון. ease סינוס `cubic-bezier(0.37,0,0.63,1)`, משך `300 + 0.4·מרחק` מוגבל ל-360–700ms. מתחת ל-24px לא גוללים. אחריה השהיה של 60ms.
* **פתיחה:** שכבת העמעום (`.world-sheet-dim`, שכבה נפרדת) opacity 0→1, 260ms ליניארי. הדף: opacity 0 ו-`translateY(16px) scale(0.98)` ← בלי, 320ms `cubic-bezier(0.2,0,0,1)`, השהיה 80ms.
* **סגירה:** הדף opacity→0 עם `translateY(8px)`, 200ms `cubic-bezier(0.4,0,1,1)`. העמעום יוצא ב-220ms.
* **reduced motion:** מיידי.
* **שלבים:** `scroll` ← `in` ← `open` ← `out`. מנוגן ב-WAAPI דרך `run()` עם `fill: both`. רק opacity ו-transform זזים.
* **אין:** חריגה, בניין שעף. הוסרו `fly`, `ghost`, `SPRING`, `onLift`/`lifted`.
* **בית באמצע שיעור (המשך):** הזום הקיים לא השתנה.

## כלל שנשמר
בחירות תנועה מוצגות למשתמש כמה אפשרויות זו לצד זו בדף תצוגה מקדימה.

## בדיקה
`tests/cloud/map-continue-zoom.spec.ts` M3: שלב `.world-sheet-in` קצר, ולכן נרשם עם MutationObserver (attributes, subtree). הבדיקה מוודאת ש-`.world-art` גלוי ושאין `.world-ghost`.

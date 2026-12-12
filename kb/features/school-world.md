---
type: Feature
title: "עולם בתי ספר — מסך הבית של אפליקציית הילדים"
description: "ב-/next/ מסך הבית הוא מפה: כל נושא בית ספר שגדל עם הרמה, סגנון ארכיטקטורה לכל כיתה, פרופסור מפוזר בבועה, ובתוך בית הספר רמה/ציון/היסטוריה/כניסה."
tags: [feature, kids, ui, gamification, art]
x-kb-aliases: ["school-world", "עולם בתי הספר", "הפרופסור המפוזר", "בתי ספר שגדלים"]
status: stable
sources:
  - {resource: ../../docs/features/school-world/status.md, x-kb-hash: "4dd22e15"}
  - {resource: ../../docs/features/school-world/product-spec.md, x-kb-hash: "c49282d2"}
  - {resource: ../../docs/features/school-world/architecture.md, x-kb-hash: "3b57b08d"}
  - {resource: ../../docs/design/school-world/README.md, x-kb-hash: "75e7b52a"}
generated: {by: "claude/sonnet-5.5", at: "2026-12-05T18:55:22Z"}
---
# סיכום
באפליקציית הילדים החדשה בלבד. בנוי מעל [רמות, ציונים ובחירת כיתה](/features/cloud-levels-and-grades.md).
* **המפה:** כל נושא הוא בית ספר על שביל, והבניין לפי הרמה המומלצת. נושא שתוכנו לא מוכן, או ילד שלא חובר להורים, מוצגים כאתר בנייה נעול.
* **סגנון לכל כיתה** (החלטת המשתמש, 2026-11-29): א׳ ישראלי, ב׳ אקדמיה יוונית, ו׳ באוהאוס, ח׳ קלאסי אקדמי. ג׳ ד׳ ה׳ ז׳ נוספו ב-2026-12-05 — הרשימה המלאה ב-[kids-profile-menu](/features/kids-profile-menu.md).
* **בתוך בית הספר:** רמה, ציון בנושא, שלושת הבניינים כבחירת רמה, 5 השיעורים האחרונים, וכפתור "נכנסים לשיעור". הדף נפתח בקפיצי מאמצע המסך ([school-open-bounce](/features/school-open-bounce.md)). זה **מחליף את חלון בחירת הרמה**. שיעור שנקטע ממשיך בלי לפתוח את בית הספר (דגל "ממשיכים" וזום: [map-continue-zoom](/features/map-continue-zoom.md)).
* **הפרופסור:** בועה אחת, בסדר עדיפות: ברכה על עלייה ברמה, אחר כך הנושא הכי קרוב לעלות, אחר כך נושא שלא תרגלו עדיין ("מחכה לך"; ראו [map-continue-zoom](/features/map-continue-zoom.md)). שיעור שנעצר באמצע קודם לכולם. הוא מוסתר כשהילד לא מחובר.
* **עלייה ברמה:** בחזרה מסוף שיעור למפה, הבניין הישן שוקע והחדש קופץ.
* **סבב 2 (2026-11-30, #144), החלטות המשתמש:**
  * **"שיעור" ולא "בית ספר":** בטקסטים כתוב "שיעור", גם כשהציור הוא בית ספר.
  * **הסדר:** הנושא הראשון למטה, ליד הפרופסור. הדרך עולה, והמפה תמיד נפתחת למטה. אחרי עלייה ברמה, המפה גוללת לבניין שגדל.
  * **סוף הדרך:** הדרך נגמרת בשיעור האחרון. אזור חדש יגיע רק כשיתוכנן כמו שצריך.
  * **הכותרת:** ~~שורה אחת קבועה למעלה, בגובה 52px~~ — הוחלפה, ראו למטה.
* **הכותרת הישנה הוסרה (2026-12-05, #151):** הברכה "שלום X!", שורת הכיתות הגוללת הצידה והגלגל ⚙️ כבר אינם. מסך הבית הוא המפה בלבד, עם שלט כיתה וכפתור אווטאר שפותח תפריט. הכול ב-[kids-profile-menu](/features/kids-profile-menu.md).

# מימוש
* **קבצים:** `src/cloud/SchoolWorld.tsx`, `src/cloud/world.css`. התמונות מחולקות לפי כיתה ב-`GRADE_ART`, בקובץ `src/cloud/worldArt.ts`.
* **שרת:** `childTopics` מחזיר גם `recent`.
* **איורים:** Gemini. ההורדה נחסמה, ולכן התמונות הועברו מהעמוד דרך canvas ו-postMessage לשרת מקומי. הרקע הלבן הוסר עם `cutout.py`.
* **מלכודת — קפיצה הצידה:** ב-`src/App.css` יש `button:active { transform: translateY(5px) }` גלובלי.
  * הוא דורס כל `transform` של כפתור. הבניין היה ממורכז ב-`translateX(-50%)`, ולכן בכל נגיעה הוא קפץ 86px הצידה.
  * הפתרון: ממרכזים כפתור עם `margin`, לא עם `transform`.
* **מלכודת — כותרת sticky שלא נדבקת:** `overflow-x: hidden` על אב הופך אותו ל-scroll container, ואז `sticky` לא נדבק לחלון. משתמשים ב-`overflow-x: clip`.
* **מוקאפ ותהליך:** [docs/design/school-world](../../docs/design/school-world/README.md).

# מצב
מוזג ב-2026-11-29 ([#143](https://github.com/eyalzur/learn-math/pull/143)). סבב 2 מוזג ב-2026-11-30 ([#144](https://github.com/eyalzur/learn-math/pull/144)).

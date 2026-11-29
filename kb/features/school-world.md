---
type: Feature
title: "עולם בתי ספר — מסך הבית של אפליקציית הילדים"
description: "ב-/next/ מסך הבית הוא מפה: כל נושא בית ספר שגדל עם הרמה, סגנון ארכיטקטורה לכל כיתה, פרופסור מפוזר בבועה, ובתוך בית הספר רמה/ציון/היסטוריה/כניסה."
tags: [feature, kids, ui, gamification, art]
aliases: ["school-world", "עולם בתי הספר", "הפרופסור המפוזר", "בתי ספר שגדלים"]
status: stable
sources:
  - {resource: ../../docs/features/school-world/status.md, hash: "3a7211f2"}
  - {resource: ../../docs/features/school-world/product-spec.md, hash: "3cf90c7d"}
  - {resource: ../../docs/features/school-world/architecture.md, hash: "1805cf81"}
  - {resource: ../../docs/design/school-world/README.md, hash: "3fe35556"}
generated: {by: "claude/opus-5-5", at: "2026-11-29T15:00:00Z"}
---
# סיכום
באפליקציית הילדים החדשה בלבד. בנוי מעל [רמות, ציונים ובחירת כיתה](/features/cloud-levels-and-grades.md).
* **המפה:** כל נושא הוא בית ספר על שביל, והבניין לפי הרמה המומלצת. נושא שתוכנו לא מוכן, או ילד שלא חובר להורים, מוצגים כאתר בנייה נעול.
* **סגנון לכל כיתה** (החלטת המשתמש, 2026-11-29): א׳ ישראלי, ב׳ אקדמיה יוונית, ו׳ באוהאוס, ח׳ קלאסי אקדמי. 6 כיוונים נוספים שמורים לעתיד.
* **בתוך בית הספר:** רמה, ציון בנושא, שלושת הבניינים כבחירת רמה, 5 השיעורים האחרונים, וכפתור "נכנסים לשיעור". זה **מחליף את חלון בחירת הרמה**. שיעור שנקטע ממשיך בלי לפתוח את בית הספר.
* **הפרופסור:** בועה אחת, בסדר עדיפות: ברכה על עלייה ברמה, אחר כך הנושא הכי קרוב לעלות, אחר כך נושא שלא ביקרו בו. הוא מוסתר כשהילד לא מחובר.
* **עלייה ברמה:** בחזרה מסוף שיעור למפה, הבניין הישן שוקע והחדש קופץ.

# מימוש
* **קבצים:** `src/cloud/SchoolWorld.tsx`, `src/cloud/world.css`. התמונות מחולקות לפי כיתה ב-`GRADE_ART`, בקובץ `src/cloud/worldArt.ts`.
* **שרת:** `childTopics` מחזיר גם `recent`.
* **איורים:** Gemini. ההורדה נחסמה, ולכן התמונות הועברו מהעמוד דרך canvas ו-postMessage לשרת מקומי. הרקע הלבן הוסר עם `cutout.py`.
* **מוקאפ ותהליך:** [docs/design/school-world](../../docs/design/school-world/README.md).

# מצב
מוזג ב-2026-11-29 ([#143](https://github.com/eyalzur/learn-math/pull/143)).

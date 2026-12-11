---
type: Feature
title: "רמות, ציונים ובחירת כיתה באפליקציות החדשות"
description: "באפליקציית הילדים החדשה (/next/) שלוש רמות לנושא במקום כוכבים, שיעור של 10 שאלות ברמה קבועה, ציון מ-100, ובחירת כיתה חופשית."
tags: [feature, levels, grades, kids, parents, api]
x-kb-aliases: ["cloud-levels-and-grades", "רמות וציונים", "כוכבים ורמות ב-/next/", "קלה בינונית קשה"]
status: stable
sources:
  - {resource: ../../docs/features/cloud-levels-and-grades/status.md, x-kb-hash: "a68c38e5"}
  - {resource: ../../docs/features/cloud-levels-and-grades/product-spec.md, x-kb-hash: "85125d28"}
  - {resource: ../../docs/features/cloud-levels-and-grades/architecture.md, x-kb-hash: "e20a9ce9"}
generated: {by: "claude/sonnet-5-5", at: "2026-11-29T12:00:00Z"}
---
# סיכום
בשתי האפליקציות החדשות ([שתי אפליקציות](/features/parent-subscription.md)), לא באתר הישן (`src/App.tsx`, נמחק 2026-12-11: [הסרה](/features/remove-old-app.md)).
* **כיתה:** הילד בוחר כל כיתה מתפריט האווטאר ([kids-profile-menu](/features/kids-profile-menu.md)); האחרונה נשמרת ב-`ChildSettings.lastGradeId`.
* **רמות:** שלוש לכל נושא (קלה/בינונית/קשה) במקום כוכבים. שיעור = 10 שאלות ברמה אחת קבועה, בלי הסתגלות באמצע.
* **סוף שיעור:** ציון ≥80 עולים, ≤40 יורדים, אחרת נשארים; חסום בקצוות. חזרה על רמה נמוכה לא מזיזה את הרמה המומלצת.
* **בחירת רמה:** מאז [עולם בתי ספר](/features/school-world.md) היא נעשית בתוך בית הספר, ולא בחלון נפרד.
* **נעילה:** אפשר לתרגל כל רמה שהושגה (`reached` = הגבוהה שהומלצה אי פעם); גבוהה יותר נעולה, והשרת מחזיר 400 `bad_level`.
* **ציון:** מ-100 לשיעור ולנושא (ממוצע 5 השיעורים החדשים). הורים רואים "רמה X · ציון N · K תרגולים".
* **הוסר:** הגדרת קצב מאפליקציית הילדים (באתר החי נשאר).

# מימוש
* נושא מסתגל: טווח הקושי מתחלק ל-3 פסים רציפים (3→[1][2][3], 5→[1,2][3][4,5], 6→[1,2][3,4][5,6]) ב-`src/data/levels.ts`. קושי מסתגל ישן שמור ממופה לרמה. שיעורי 20 שאלות ישנים מסתיימים בנתיב הישן.
* Firestore: `levels/{gradeId__topicId}` = `{level, reached}`.
* API: `GET /child/topics`; `POST /child/session` מקבל `level`; סיום מחזיר `FinishResult`.
* `TopicPicker` ו-`Practice` המשותפים קיבלו רק props אופציונליים.
* מלכודת בדיקות: [מגבלת רישום ב-e2e](/traps/cloud-e2e-registration-limit.md).

# מצב
מוזג ב-2026-11-29 ([#142](https://github.com/eyalzur/learn-math/pull/142)).

# מסמכי הפיצ'ר
* [status](../../docs/features/cloud-levels-and-grades/status.md)
* [product-spec](../../docs/features/cloud-levels-and-grades/product-spec.md)
* [architecture](../../docs/features/cloud-levels-and-grades/architecture.md)

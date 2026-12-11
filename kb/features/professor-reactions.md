---
type: Feature
title: "תגובות הפרופסור לכל תשובה (אפליקציית הילדים)"
description: "בתרגול ב-/next/ הפרופסור מגיב לכל תשובה: פוזה קטנה ובועה קצרה מתחלפות לפי אינדקס השאלה (נכון/שגוי), ובמפה אחרי עליית רמה הוא קופץ ופותח 'עלית רמה!'."
tags: [feature, kids, professor, feedback, practice]
x-kb-aliases: ["professor reactions", "תגובות הפרופסור", "הפרופסור מגיב", "ProfessorReaction", "עליית רמה במפה", "level-up"]
status: stable
sources:
  - {id: react, title: "ProfessorReaction.tsx", resource: ../../src/cloud/ProfessorReaction.tsx, x-kb-hash: "152f5165"}
  - {id: practice, title: "Practice.tsx", resource: ../../src/components/Practice.tsx, x-kb-hash: "1288de87"}
  - {id: world, title: "SchoolWorld.tsx", resource: ../../src/cloud/SchoolWorld.tsx, x-kb-hash: "2a99a06c"}
  - {id: spec, title: "professor-reactions.spec.ts", resource: ../../tests/cloud/professor-reactions.spec.ts, x-kb-hash: "5c128c88"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T12:00:00Z"}
---
# סיכום
באפליקציית הילדים (`/next/`) הפרופסור ([רכיב Professor](/features/professor-component.md)) מגיב לכל תשובה בתרגול. PR #153.[^react]
* **גודל ומקום:** קטן (74px) מתחת לשורת התשובה, עם בועה קצרה. לא חלון קופץ גדול ולא לחיצה נוספת.
* **בחירה:** פוזה + שורת בועה מתחלפות לפי אינדקס השאלה — דטרמיניסטי, כך ששכנות שונות והבדיקות יציבות.
* **תשובה נכונה:** thumbs "יופי!", clap "כל הכבוד!", dance "מעולה!", point "בדיוק!", happy "איזה יופי!".
* **תשובה שגויה (אדיב, בלי האשמה):** shrug "אופס, קורה", itsok "לא נורא, נמשיך", facepalm "אוי, כמעט!", sad "נלמד מזה".
* **נגישות:** דקורטיבי בלבד (`aria-hidden`).
* **עליית רמה:** חזרה למפה ([עולם בתי הספר](/features/school-world.md)) — הפרופסור קופץ (mood `levelup`) והבועה נפתחת ב"עלית רמה! 🎉".[^world]

# איך מחובר
* `Practice` מקבל prop אופציונלי `reaction` (render-prop). רק אפליקציית הילדים מעבירה אותו; האפליקציה הישנה (נמחקה 2026-12-11) לא השתנתה, ו-`Practice` נשאר בלי ייבוא מ-`cloud`.[^practice]
* בדיקות: `tests/cloud/professor-reactions.spec.ts`.[^spec]

# החלטות המשתמש (2026-12-06)
קטן ליד התשובה (לא פופ-אפ גדול); שורות קצרות ומגוונות; רגע עליית הרמה במפה.

[^react]: src/cloud/ProfessorReaction.tsx
[^practice]: src/components/Practice.tsx
[^world]: src/cloud/SchoolWorld.tsx
[^spec]: tests/cloud/professor-reactions.spec.ts

# עדכון (2026-12-11)
מיקום התגובה בתרגול עבר לדוק תחתון עם "הבא": [עיצוב תרגול וסיום](/features/kids-practice-result-design.md).

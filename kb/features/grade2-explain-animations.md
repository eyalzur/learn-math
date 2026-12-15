---
type: Feature
title: "אנימציות הסבר לכיתה ב׳ — חמשת הנושאים, מחליפות את העמודה האנכית"
description: "ב'איך פותרים?' של כיתה ב׳ כל חמשת הנושאים (חיבור, חיסור, כפל/חילוק, צורות, שעון) מקבלים אנימציה שמתחילה בלחיצה, בכתוב ובאדפטיבי."
tags: [feature, grade2, animation, explanation, place-value, clock, shapes]
x-kb-aliases: ["grade2-explain-animations", "אנימציות כיתה ב", "placeMat", "tensMatScene"]
status: stable
sources:
  - {resource: ../../src/data/placeMat.ts, x-kb-hash: "7c0f6dd4"}
  - {resource: ../../src/data/shapeFacts.ts, x-kb-hash: "2e5d04d0"}
  - {resource: ../../src/data/questionExplanation.ts, x-kb-hash: "867361e1"}
generated: {by: "claude/sonnet-5.5", at: "2026-12-04T15:00:00Z"}
---
# מה
המשך של [כיתה א׳](/features/grade1-explain-animations.md): ב"איך פותרים?" של כיתה ב׳ כל 5 הנושאים — `add100, sub100, muldiv, shapes, clock` — מקבלים אנימציה (לחיצה להפעלה), גם בשאלות כתובות וגם באדפטיביות. PR #146 (מוזג 2026-12-04, החלטת המשתמש).

**העמודה האנכית הסטטית בפאנל מוחלפת** באנימציה: `vertical` = `null` בכל מקום שיש אנימציה (`src/data/questionExplanation.ts`) — כבר גם בכיתה א׳. **השעון** מצויר ליד השאלה (`clockSlot` ב-Practice / diagrams ב-TopicLesson), לא בפאנל, ולכן נשאר.

# חיבור/חיסור עד 100
* טבלת ערך מקום (התרגיל כתוב בעמודות, עשרות משמאל) + משטח של מוטות (עשרות) ועמודות יחידות.
* **נשיאה:** עמודת יחידות מלאה מתחברת למוט ו"גולשת" לעשרות; 1 קטן מעל העשרות.
* **פריטה:** מוט גולש ליחידות ומתפרק; ספרת העשרות נמחקת ומופחתת.
* סדר הצעדים לפי הצעדים הכתובים של כל שאלה.
* מודל: `src/data/placeMat.ts` (`matPlan/matStacks/resultKnown`), נבדק ב-`tests/unit/placeMat.test.ts` על כל a±b ≤ 99.

# כפל וחילוק
כפל: שורה לכל קבוצה עם סכום מצטבר. חילוק: סבבי חלוקה ואז `k × תשובה = n`.

# צורות
`src/data/shapeFacts.ts` קורא את הניסוח העברי (צורות ברבים, מילות מספר, attr, "יותר" = הפרש) ומחזיר `null` אם הספירה שיצאה לא שווה לתשובה — אז אין אנימציה. חלקים נדלקים ממוספרים; אפס = אצבע מקיפה; כמה צורות ← שורות קוביות.

# שעון
`ClockDial` עם מחוגים נעים: שעה עגולה, חצי שעה, וזמן שעבר בשבבים של 30 דקות.

# איפה בקוד
`src/components/explain-anim/`: `sceneKit.ts` (`Scene.h` = גובה לכל סצנה), `CubeStack.tsx`, `columnScene`, `groupScenes`, `ShapeFigure`+`shapeScenes`, `clockScenes`, `tensMatScene`. דף תצוגה: `previews/grade2-anim/` ([ארטיפקט](https://claude.ai/artifact/ABtHkpHZaM19CoCZzfwCCM)).

# קשור
[מדרגות ופאי](/features/stairs-pie-animations.md) (חיבור/חיסור/סדרות ושברים) · [חיבור וחיסור עד 100](/features/grade2-addsub-to-100.md) · [שעון](/features/grade2-clock.md) · [סילבוס כיתה ב׳](/features/grade2-syllabus.md)

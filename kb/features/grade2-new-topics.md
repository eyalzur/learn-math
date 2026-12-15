---
type: Feature
title: "ארבעה נושאים חדשים לכיתה ב׳ — מדידות וכסף, חצי ורבע, בעיות מילוליות עד 100, זוגי/אי-זוגי וסדרות"
description: "ארבעה נושאים אדפטיביים חדשים בכיתה ב׳ (סה״כ 9), רמה 1 עד 20 והעליונה עד 100, לכל שאלה אנימציה משלה בשדה anim."
tags: [feature, grade2, adaptive, measurement, money, fractions, word-problems, parity, sequences, animation]
x-kb-aliases: ["grade2-new-topics", "מדידות וכסף", "חצי ורבע", "בעיות מילוליות עד 100", "זוגי, אי-זוגי וסדרות"]
status: stable
sources:
  - {resource: ../../src/data/grade2.ts}
  - {resource: ../../src/data/adaptiveMeasure.ts}
  - {resource: ../../src/data/adaptiveHalves.ts}
  - {resource: ../../src/data/adaptiveWord100.ts}
  - {resource: ../../src/data/adaptiveParity.ts}
  - {resource: ../../src/data/explainAnimation.ts}
generated: {by: "claude/opus-5.5", at: "2026-12-04T22:00:00Z"}
---
# מה
ארבעה נושאים נוספו **אחרי** חמשת הנושאים הקיימים של כיתה ב׳ (לא במקומם): "מדידות וכסף" (`measure`), "חצי ורבע" (`halves`), "בעיות מילוליות עד 100" (`word100` — השם נבחר כדי לא להתנגש ב"בעיות מילוליות" של כיתה ח׳; ההתקדמות נשמרת לפי שם הנושא), "זוגי, אי-זוגי וסדרות" (`parity`). PR #147, מוזג 2026-12-04. תיעוד: `docs/features/grade2-new-topics/`.

# החלטות המשתמש (2026-12-04)
* מספרים עד 100, לא 1000.
* "רמות עד 20 ועד 100 בכל נושא": רמה 1 — כל המספרים עד 20; הרמה העליונה מגיעה עד 100.
* נושאים חדשים **נוספים** לקיימים, לא מחליפים ("נושאים נוספים, לא להחליף, להוסיף").

# איך זה בנוי
* כל מחולל קובע את האנימציה של השאלה בשדה `Question.anim` (אופציונלי). `explainAnimation()` מעדיף `anim` על פני ניחוש לפי `style`, ובודק אותו מול התשובה (`valid()`); אי-התאמה = בלי אנימציה.
* סוגים חדשים: `ruler`, `coins`, `countUp` (עשרת הבאה ← עשרות ← שארית, `src/data/countUp.ts`), `fractionOf`, `pie`, `halfTens`, `pairs`, `sequence` (הסצנה: כדור על מדרגות, ראו [מדרגות ופאי](/features/stairs-pie-animations.md)). סצנות: `src/components/explain-anim/{measureScenes,fractionScenes,parityScenes,lineKit}.tsx`.
* 30 שאלות כתובות לכל נושא הוקפאו מהמחולל עם seed קבוע, ולכל אחת אנלוגיה משלה (כלל ב-`content.spec`: אנלוגיה לא חוזרת על עצמה).
* רצף של סדרה בתוך משפט עברי עטוף ב-LRI/PDI (U+2066/U+2069).

# מלכודות שנתפסו
* `numberLine.ts` ציירה קו "בא אחרי" גם ל"המספר הזוגי הבא אחרי" — הוחרג (`/זוגי/`).
* מספרים ברמזים חייבים סימון `` ` `` (גם `100` ו-`0, 2, 4, 6, 8`).
* "ילד אחד" באנלוגיה נחשב placeholder גנרי (`analogy-character-names.spec`).
* עם 9 נושאים מסך הנושאים גולל בטלפון; הבדיקה של מונה השיעורים בודקת שהמונה עצמו בתצוגה.

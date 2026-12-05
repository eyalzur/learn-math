---
type: Feature
title: "אנימציות הסבר לכיתה א׳ — מחליפות את הציורים הסטטיים ב'איך פותרים?'"
description: "כל 15 סגנונות השאלות של כיתה א׳ מקבלים אנימציית הסבר שמתחילה רק בלחיצה, במקום ציר המספרים, מסגרת-העשר, רצועת ה-20 והכדורים."
tags: [feature, grade1, animation, explanation, cubes]
x-kb-aliases: ["grade1-explain-animations", "explain-anim", "אנימציית הסבר", "הראו לי"]
status: stable
sources:
  - {resource: ../../src/data/explainAnimation.ts, x-kb-hash: "1902dc08"}
  - {resource: ../../src/data/cubes.ts, x-kb-hash: "b26312c5"}
  - {resource: ../../src/components/explain-anim/ExplainAnimation.tsx, x-kb-hash: "05a930dc"}
  - {resource: ../../src/data/questionExplanation.ts, x-kb-hash: "867361e1"}
  - {resource: ../../docs/features/grade1-explain-animations/product-spec.md, x-kb-hash: "065ef6b8"}
generated: {by: "claude/sonnet-5.5", at: "2026-12-05T18:55:22Z"}
---
# מה
ב"איך פותרים?" (`QuestionExplanation`, אחרי תשובה שגויה ובמסך השיעור) כל סגנון שאלה של כיתה א׳ מקבל אנימציית הסבר. 15 סגנונות: `after, before, bigger, smaller, between, add10, sub10, add20, sub20, tens, units, tenPlusUnits, tenPlus, digitGap, toTwenty` (כולל add10/sub10 האדפטיביים).

**החלטת המשתמש (2026-12-04):** האנימציה **מחליפה** את הציורים הסטטיים (ציר מספרים, מסגרת-עשר, רצועת 20, כדורים) — לא מתווספת. PR #145. מאז PR #146 גם **העמודה האנכית** מוחלפת (`vertical` = `null` כשיש אנימציה).

# התנהגות
* מתחילה **רק בלחיצה**: "הראו לי" ← "מההתחלה" ← "שוב".
* מתמטיקה בכיתוב: בשורה נפרדת, עטופה ב-LTR-isolate + NBSP (ראו [RTL](/traps/rtl-math-direction.md)).

# שפה חזותית משותפת
* ציר מספרים LTR + שורת קוביות שמסתיימת במספר.
* עשרה מלאה מתחברת לפס "10".
* קוביות שנוספו סגולות ונשארות סגולות גם בתוך עשרה מחוברת; קוביות שהוסרו — מתאר מקווקו.
* הפרש בהשוואה — צהוב ומדויק.
* חציית עשר דרך 10 כמו הרמזים (8+5: ‏+2,+3; 15−8: ‏−5,−3).
* ערך מקום: סוגר + המספר הכתוב, הספרה שנשאלה מוקפת.

# איפה בקוד
* **נקודת ההחלטה:** `src/data/explainAnimation.ts` — טהור, מספרים פשוטים; `null` ← הציורים הישנים נשארים.
* **כללי הקוביות:** `src/data/cubes.ts`; בדיקות `tests/unit/cubes.test.ts` (`npm run test:unit`).
* **ציור:** `src/components/explain-anim/`.
* **ההחלפה מוכרעת פעם אחת** ב-`src/data/questionExplanation.ts`: יש אנימציה ← frame/strip/line/balls = `null`.
* **דף תצוגה:** `previews/numbers-anim/` מייבא מ-`src/`.

# החלטות תוכן (2026-12-04, המשתמש)
* **'כמה עשרות יש במספר'** (`g1-place-e1..e5`): עכשיו 23, 41, 17, 50, 35. הישן (11–19) תמיד ענה 1 — "זה לא חכם". המשתמש בחר "מספרים עד 50", ולכן שאלות עשרות בכיתה א׳ חורגות מ-20 (היחידות שכך). האנימציה `tensMatScene`: מוטות שנספרים, ספרת העשרות מוקפת — סגנון `tens` משתמש במוטות. אין שם מסגרת-עשר: `content.spec` מצפה ל-16 שאלות שאפשר לצייר בהן מסגרת, כיסוי 21.
* **חיבור בחציית עשר** (`g1-addsub20-m1..m10`): הצעדים הכתובים הם "משלימים לעשר: 8 + 2 = 10" ו"ומוסיפים את מה שנשאר: 10 + 3 = 13", כך שהרמז, הצעדים והאנימציה מלמדים שיטה אחת (קודם `explain.ts` חישב "התחל מ-8 וספור 5 קדימה").

# מלכודת
צבעים מועברים **במפורש**, לא דרך CSS cascade: צבע CSS של עשרה מחוברת צבע מחדש קובייה מודגשת, והופיע 10+2 במקום 9+3.

# הרחבה
`explainAnimation` קורא גם סגנונות של כיתה ב׳ ומעלה, ואנימציה שמוגדרת ב-`question.anim` (שאלות מילוליות, כסף, סדרות) קודמת לבחירה לפי סגנון. כל אנימציה נבדקת מול התשובה של השאלה; אי-התאמה = `null`, לעולם לא אנימציה שגויה. `explainAnimation.ts` מייבא מ-`curriculum` רק טיפוס ([תלות מעגלית](/traps/circular-data-imports.md)).

# הבא
כיתה ב׳ נעשתה: [אנימציות כיתה ב׳](/features/grade2-explain-animations.md).

# קשור
[כיתה ב׳](/features/grade2-explain-animations.md) · [ויזואליזציית כדורים](/features/ball-manipulatives.md) · [ציורים לשאר הנושאים](/features/more-diagrams.md)

---
type: Feature
title: "אנימציות הסבר לכיתה א׳ — מחליפות את הציורים הסטטיים ב'איך פותרים?'"
description: "כל 15 סגנונות השאלות של כיתה א׳ מקבלים אנימציית הסבר שמתחילה רק בלחיצה, במקום ציר המספרים, מסגרת-העשר, רצועת ה-20 והכדורים."
tags: [feature, grade1, animation, explanation, cubes]
aliases: ["grade1-explain-animations", "explain-anim", "אנימציית הסבר", "הראו לי"]
status: stable
sources:
  - {resource: ../../src/data/explainAnimation.ts, hash: "ae9be995"}
  - {resource: ../../src/data/cubes.ts, hash: "b26312c5"}
  - {resource: ../../src/components/explain-anim/ExplainAnimation.tsx, hash: "e82dc780"}
  - {resource: ../../src/data/questionExplanation.ts, hash: "e8dd518f"}
  - {resource: ../../docs/features/grade1-explain-animations/product-spec.md, hash: "065ef6b8"}
generated: {by: "claude/sonnet-5.5", at: "2026-12-04T12:00:00Z"}
---
# מה
ב"איך פותרים?" (`QuestionExplanation`, אחרי תשובה שגויה ובמסך השיעור) כל סגנון שאלה של כיתה א׳ מקבל אנימציית הסבר. 15 סגנונות: `after, before, bigger, smaller, between, add10, sub10, add20, sub20, tens, units, tenPlusUnits, tenPlus, digitGap, toTwenty` (כולל add10/sub10 האדפטיביים).

**החלטת המשתמש (2026-12-04):** האנימציה **מחליפה** את הציורים הסטטיים (ציר מספרים, מסגרת-עשר, רצועת 20, כדורים) — לא מתווספת. PR #145.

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

# מלכודת
צבעים מועברים **במפורש**, לא דרך CSS cascade: צבע CSS של עשרה מחוברת צבע מחדש קובייה מודגשת, והופיע 10+2 במקום 9+3.

# הבא
אותו דבר לכיתה ב׳.

# קשור
[ויזואליזציית כדורים](/features/ball-manipulatives.md) · [ציורים לשאר הנושאים](/features/more-diagrams.md)

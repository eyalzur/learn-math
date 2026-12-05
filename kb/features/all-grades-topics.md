---
type: Feature
title: "57 נושאים חדשים ו-8 כיתות"
description: "57 נושאים אדפטיביים חדשים (כיתות א׳ ב׳ ו׳ ח׳ + ארבע כיתות חדשות ג׳ ד׳ ה׳ ז׳), מקש שבר, מקש מינוס, ואנימציות השוואה."
tags: [feature, topics, grades, fractions, bidi]
x-kb-aliases: ["all-grades-topics", "כל הכיתות", "מקש שבר", "מקש מינוס", "8 כיתות"]
status: stable
sources:
  - {resource: ../../docs/features/all-grades-topics/status.md, x-kb-hash: "2bc4b533"}
  - {resource: ../../docs/features/all-grades-topics/product-spec.md, x-kb-hash: "621fd73d"}
  - {resource: ../../docs/features/all-grades-topics/design.md, x-kb-hash: "4da5ef93"}
  - {resource: ../../docs/features/all-grades-topics/architecture.md, x-kb-hash: "b1813d34"}
  - {resource: ../../docs/features/all-grades-topics/tests.md, x-kb-hash: "4313bcc5"}
  - {resource: ../../src/data/more/kit.ts, x-kb-hash: "4aeff9a2"}
  - {resource: ../../src/data/more/topicOf.ts, x-kb-hash: "a3d87018"}
  - {resource: ../../src/data/answerCheck.ts, x-kb-hash: "93ba5f7d"}
generated: {by: "claude/sonnet-5-5", at: "2026-12-05T12:00:00Z"}
---
# מה נבנה
* 57 נושאים אדפטיביים חדשים: 3 רמות, 2 רמזים שלא חושפים את התשובה, צעדים, אנלוגיה, ואנימציית הסבר בלחיצה שמאומתת מול התשובה.
* א׳ +6, ב׳ +3, ו׳ +7, ח׳ +5 (בסוף הרשימה הקיימת); כיתות חדשות ג׳ ד׳ ה׳ ז׳ — 9 נושאים כל אחת. באפליקציה 8 כיתות.
* מחוללים: `TopicDef` / `generatorOf` ב-`src/data/more/kit.ts`; `topicOf(def)` ב-`src/data/more/topicOf.ts` בונה הגדרה אדפטיבית + 3 רמות כתובות.

# החלטות (המשתמש, 2026-12-05)
* **רמות כתובות:** 10 שאלות בכל רמה מכל מחולל, בזרע קבוע (Park–Miller מ-id הנושא + הרמה), מוקפאות ב-`tests/e2e/fixtures/all-grades-written-levels.txt`. אחרי שינוי מחולל: `npx tsx scripts/more/freezeLevels.mts`.
* **מקש שבר** מחליף את "." בנושאי שברים מכיתה ד׳ (`Question.pad = "fraction"`, `answerFraction [n,d]`). הילד מקליד מונה, מקש שבר, מכנה; מוצג מוערם. שבר שקול (וגם מספר שלם שווה) נחשב נכון, חוץ משאלות `simplest` ("צמצמו"): שבר שווה לא מצומצם מקבל "נכון, אבל אפשר לצמצם עוד". מכנה חסר: "חסר המכנה — הקלידו את המספר שמתחת לקו.". השיפוט ב-`src/data/answerCheck.ts` (`judge`/`parseTyped`/`answerText`). כיתה ג׳ נשארת עם ?/מכנה, מונה בלבד. אין אבחון טעות לתשובות שבר.
* **מקש מינוס "−"** (`pad = "minus"`) רק בנושאים שתשובתם יכולה להיות שלילית (g7-neg, g7-signed, g7-coord, g8-system, g8-ineq), ורק כתו ראשון.
* **אנימציות השוואה** ("מה גדול/קטן יותר"): שני המספרים מוצמדים על ציר המספרים, הליכה מ-0 אליהם, וסיום בנימוק (`compareOnLine` ב-`kit.ts`). הילד חייב לראות את שניהם.

# מלכודת: bidi של מספרים שליליים
מספר שלילי בתוך טקסט עברי חייב בידוד, אחרת ה-"−" מצוייר בצד הלא נכון ("−6 כתוב הפוך"). `generatorOf` מריץ `markNegatives` על פרומפט עברי, אנלוגיה ותוויות צעדים, ו-`markNumbers` על רמזים; כתוביות משתמשות ב-`ltr()` (LRI/PDI); שורת המשוב עוטפת את התשובה ב-`<bdi dir="ltr">`; ה-Flag בציר כותב "−" אמיתי. כללי RTL כלליים: [rtl-math-direction](/traps/rtl-math-direction.md).

# פער ידוע
אבחון "נקודה עשרונית שנשמטה" מפרסר רק פרומפטים חשופים a±b. בעיות מילוליות עשרוניות חדשות ו-×/÷ ב-10/100/1000 מקבלות "לא נכון" פשוט. ראו [mistake-diagnosis](/features/mistake-diagnosis.md).

מוזג: PR #149, 2026-12-05.

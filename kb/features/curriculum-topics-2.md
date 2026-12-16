---
type: Feature
title: "curriculum-topics-2 — 77 נושאי תרגול חדשים לפי תוכנית משרד החינוך"
description: "77 נושאי תרגול חדשים בכיתות א׳–ח׳ (מחולל שאלות לכל נושא, שלוש רמות), רבים עם כפתורי תשובה; נוספו בסוף מערך הנושאים של כל כיתה."
tags: [feature, topics, curriculum, grades, choice]
x-kb-aliases: ["77 נושאים", "נושאי תוכנית 2", "GRADE1_EXTRA", "gradeNExtra"]
status: stable
sources:
  - {id: research, title: "דף המחקר מול תוכנית משרד החינוך", resource: "https://claude.ai/artifact/8QarwXsaqC1do6ZBM1EZHV"}
  - {id: docs, title: "docs/features/curriculum-topics-2/status.md", resource: ../../docs/features/curriculum-topics-2/status.md, x-kb-hash: ""}
  - {id: topicof, title: "topicOf.ts", resource: ../../src/data/more/topicOf.ts, x-kb-hash: ""}
  - {id: content, title: "content.spec.ts", resource: ../../tests/e2e/content.spec.ts, x-kb-hash: "82308d98"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-16T18:00:00Z"}
---
# מה
77 נושאי תרגול חדשים בכיתות א׳–ח׳, לפי תוכנית משרד החינוך (דף המחקר במקורות). הבעלים, 2026-12-16: "אי אפשר כאילו למכור משהו שהוא כזה דל בתוכן, צריך הרבה יותר". ההחלטות "הכל בבת אחת" ו"קודם כפתורים": [קודם כפתורי תשובה](/decisions/answer-buttons-before-topics.md). תיעוד: `docs/features/curriculum-topics-2/`.

# איפה בקוד
* `src/data/more/grade{1..8}Extra.ts`, כל אחד מייצא `GRADE<N>_EXTRA`.
* נפרש בסוף מערך הנושאים של כל כיתה: `grade1More.ts`, `grade2More.ts`, `grade3.ts`, `grade4.ts`, `grade5.ts`, `grade6More.ts`, `grade7.ts`, `grade8More.ts`.
* כל נושא הוא מחולל `TopicDef`: שלוש רמות, 10 שאלות כתובות עם זרע (seeded) לרמה, דרך `topicOf`.
* רבים מהנושאים משתמשים בכפתורי תשובה (`<` `=` `>`, נכון/לא נכון, בחירה מרובה) עם `animValue` — [כפתורי תשובה](/features/choice-answers.md). רקע על הנושאים הקודמים: [57 נושאים](/features/all-grades-topics.md).

# בדיקה
`tests/e2e/content.spec.ts` — סריקה "every generated question of the curriculum-topics-2 topics passes every rule and has its picture": 150 שאלות לרמה לנושא, דרך `RULES` ו-`explainAnimation`. שומר ספירת הקופסאות של ערך מקום סופר גם תוכן `existingOnly`.

# מלכודות כתיבה
[מלכודות מחוללי נושאים — תמונות ותוכן](/traps/generated-topic-pictures.md).

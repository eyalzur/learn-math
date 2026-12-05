---
type: Process
title: "בסיס הידע (kb/) — איך משתמשים"
description: "kb/ הוא bundle בפורמט OKF; שואלים עם /kb-ask, מוסיפים עם /kb-add, והכלים רצים בלי LLM."
tags: [process, kb, okf]
x-kb-aliases: ["kb", "בסיס ידע", "knowledge base", "okf"]
status: stable
generated: {by: "claude-code/claude-opus-5-5", at: "2026-12-05T16:40:00Z"}
---
* **לשאול:** `/kb-ask <שאלה>` — סוכן `kb-query` (haiku) מנווט: אינדקס ← חיפוש ← עד 3 קבצים. תשובה בעברית + מקורות.
* **להוסיף:** `/kb-add <טקסט או נתיב>` — סוכן `kb-ingest` מחפש קודם, מעדכן קובץ קיים במקום ליצור כפילות, בונה אינדקס ו-lint.
* **כלים:** `npm run kb -- index|search|lint|stale|trust|hash|log` (וגם `validate`, דרך הכלי המשותף). המקור: הכלי המשותף ב-`~/.claude/skills/kb/` (OKF v0.3), יחד עם `kb-add`, `kb-ask` והסוכנים. ב-`scripts/kb/` יש רק עותק זהה, כדי שהבדיקה ב-GitHub תוכל לרוץ. לא עורכים אותו: משנים את המשותף ומריצים `npm run kb:sync`, ו-`npm run kb:sync -- --check` בודק שהעותק מעודכן (החלטת המשתמש, 2026-12-05).
* **בכל שלב של ה-pipeline:** שואלים לפני, ורושמים אחרי. מה שואלים בכל שלב: §1 ב-`~/.claude/skills/feature/references/principles.md` (משותף לכל האפליקציות, [החלטה](/decisions/one-skill-per-role.md)).
* **כללי כתיבה:** [מבנה ה-KB](/_types.md). קובץ אחד = מושג אחד; עובדה במקום אחד.
* ה-KB הוא ידע **לפיתוח**; האתר לא נוגע בו. התוכנית המלאה: `docs/features/knowledge-base/plan.md`.
* כשסוגרים פיצ'ר: מעדכנים את קובץ ה-feature שלו ב-`kb/features/` (סטטוס) ומוסיפים החלטות/מלכודות שעלו.
* **`CLAUDE.md` לא מחזיק כללים.** הוא מסביר איך עובדים ומפנה לכאן. כלל חי בקובץ אחד ב-`kb/` — כשהוא משתנה, מעדכנים שם בלבד (עותקים הם מה שהתיישן ב-2026-11-26: עובדות על שרת מחברת שכבר הוסר).
* **מה פתוח** (רעיונות, בקשות, חסימות על המשתמש) — ב-`docs/BACKLOG.md`, לא ב-`CLAUDE.md` וגם לא ב-KB; התקדמות פיצ'ר — `docs/features/<slug>/status.md`.

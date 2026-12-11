---
type: Feature
title: "עיצוב תרגול ומסך סיום שיעור באפליקציית הילדים"
description: "ב-/next/ כפתור \"הבא\" ותגובת הפרופסור בדוק תחתון; מסך הסיום הוא כרטיס .kr עם טבעת ציון, כותרת + צעד הבא, פילים של רמות וזוהר שונה לכל תוצאה."
tags: [feature, kids, ui, practice, result, professor]
x-kb-aliases: ["kids practice result design", "LevelResult", "practice-dock", "מסך סיום שיעור", "דוק תחתון", "kr card", "professor corner"]
status: stable
sources:
  - {id: child, title: "ChildApp.tsx", resource: ../../src/cloud/ChildApp.tsx, x-kb-hash: "71c4aaeb"}
  - {id: result, title: "LevelResult.tsx", resource: ../../src/cloud/LevelResult.tsx, x-kb-hash: "b75c4c77"}
  - {id: css, title: "kid-screens.css", resource: ../../src/cloud/kid-screens.css, x-kb-hash: "b6bc379c"}
  - {id: practice, title: "Practice.tsx", resource: ../../src/components/Practice.tsx, x-kb-hash: "f0483249"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
החלטות המשתמש (2026-12-11) על תרגול וסיום שיעור ב-`/next/`. מחליף את "הפרופסור הגדול בפינה התחתונה" של `docs/features/professor-corner/`; [תגובות הפרופסור](/features/professor-reactions.md) נשארות, אבל ממוקמות בדוק.

* **דוק תחתון:** `Practice` מקבל prop `dock` — מסתיר את "הבא" משורת התשובה ומציג `.practice-dock` עם "הבא" ותגובת הפרופסור; מועבר מ-`ChildApp.tsx`, סגנון ב-`kid-screens.css`.[^child][^css]
* **כרטיס סיום `.kr`** (`LevelResult.tsx`):[^result] טבעת ציון; כותרת, והצעד הבא בשורה נפרדת; פילים של רמות; זוהר שונה לכל תוצאה — עלייה: ורוד + נצנצים, מושלם: זהב, נשארים: רגוע עם פרופסור באגודל למעלה, ירידה: לבנדר.
* **עדכון 2026-12-11 ([kids-ui-pass](/features/kids-ui-pass.md)):** בלי ציון נושא בכרטיס, הכפתור "חזרה למפה", כפתור ראשי ורוד אחד.
* **ניסוח ניטרלי למגדר** ("אלופים!") כי המערכת לא שומרת מגדר.
* **פתוח:** מעבר UI על כל אפליקציית הילדים נשאר ב-`docs/BACKLOG.md` ([תהליך](/process/ui-polish.md)).
* מסמכים: `docs/features/kids-practice-result-design/`.

[^child]: src/cloud/ChildApp.tsx
[^css]: src/cloud/kid-screens.css
[^result]: src/cloud/LevelResult.tsx

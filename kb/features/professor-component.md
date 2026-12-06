---
type: Feature
title: "רכיב Professor — פוזות הפרופסור ואיך הן נוצרו"
description: "רכיב React לשימוש חוזר עם מצבי רוח (hello, talk, happy...), פריימים מ-webp על קנבס אחד, ושיטת יצירת הציור מגיליון פוזות אחד של Gemini."
tags: [feature, kids, art, component, gemini]
x-kb-aliases: ["Professor", "Professor.tsx", "פוזות הפרופסור", "pose sheet", "poses-1", "poses-2", "הפרופסור המונפש"]
sources:
  - {id: prof, title: "Professor.tsx", resource: ../../src/cloud/Professor.tsx, x-kb-hash: "94759d8a"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T12:00:00Z"}
---
# סיכום
`src/cloud/Professor.tsx` + `professor.css`.[^prof] משמש ב-[splash](/features/app-name-splash.md) ובפרופסור של [עולם בתי הספר](/features/school-world.md).
* **מצבי רוח (moods):** hello (פריימים hello-1/hello-2: יד ופה זזים = נפנוף ודיבור), talk, happy, jump, sad, ohno (ידיים על הראש), idle.
* **מצבים מגיליון שני** (`assets/ai-art/gemini/professor/poses-2.jpg`): thumbs, clap, dance, point, shrug, facepalm, itsok, levelup (קפיצת כוכב). משמשים ב-[תגובות הפרופסור](/features/professor-reactions.md).
* **פריימים:** `src/assets/world/professor/*.webp`, כולם נחתכו מגיליון פוזות אחד של Gemini (`assets/ai-art/gemini/professor/poses-1.jpg`) על קנבס אחד 344×358 עם קו בסיס משותף — החלפת פריים לא מזיזה אותו.
* **רינדור:** כל הפריימים נשארים ב-DOM ורק הנוכחי נראה (בלי הבהוב). תנועה מופחתת = הפריים הראשון, בלי תנועה.
* **החלטת המשתמש (2026-12-06):** פוזות + תנועת CSS עכשיו; גיליון ספרייט מרובה פריימים — בהמשך.

# איך הציור נוצר (החלטה ומלכודות)
* מבקשים מ-Gemini **גיליון פוזות אחד** (רשת 4×2, אותו קנה מידה, אותו קו בסיס, רקע לבן) ולא תמונות נפרדות — עקביות בין הפוזות.
* כשכפתור ההורדה של Gemini לא מוריד: `canvas.toDataURL` + `<a download>`.
* ניקוי רקע: הלבן שנתקע בין הרגליים מנוקה רק מתחת לשולי המעיל (השורה הנמוכה ביותר עם יותר מ-30 פיקסלים לבנים). כללים רחבים יותר אכלו את המעיל.
* חיתוך גיליון: קו הבסיס של כל שורה נלקח מפריים עומד באותה שורה (לפריים קופץ אין רצפה). גם הגיליון השני נחתך על אותו קנבס 344×358, רגליים על y=350.
* `*.png` ב-gitignore של הפרויקט, ולכן גיליונות המקור של Gemini נשמרים כ-`.jpg`.

---
type: Feature
title: "רכיב Professor — פוזות הפרופסור ואיך הן נוצרו"
description: "רכיב React לשימוש חוזר עם מצבי רוח (hello, talk, happy...), פריימים מ-webp על קנבס אחד, ושיטת יצירת הציור מגיליון פוזות אחד של Gemini."
tags: [feature, kids, art, component, gemini]
x-kb-aliases: ["Professor", "Professor.tsx", "פוזות הפרופסור", "pose sheet", "poses-1", "הפרופסור המונפש"]
sources:
  - {id: prof, title: "Professor.tsx", resource: ../../src/cloud/Professor.tsx, x-kb-hash: "5d717442"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T12:00:00Z"}
---
# סיכום
`src/cloud/Professor.tsx` + `professor.css`.[^prof] משמש ב-[splash](/features/app-name-splash.md) ובפרופסור של [עולם בתי הספר](/features/school-world.md).
* **מצבי רוח (moods):** hello (פריימים hello-1/hello-2: יד ופה זזים = נפנוף ודיבור), talk, happy, jump, sad, ohno (ידיים על הראש), idle.
* **פריימים:** `src/assets/world/professor/*.webp`, כולם נחתכו מגיליון פוזות אחד של Gemini (`assets/ai-art/gemini/professor/poses-1.jpg`) על קנבס אחד 344×358 עם קו בסיס משותף — החלפת פריים לא מזיזה אותו.
* **רינדור:** כל הפריימים נשארים ב-DOM ורק הנוכחי נראה (בלי הבהוב). תנועה מופחתת = הפריים הראשון, בלי תנועה.
* **החלטת המשתמש (2026-12-06):** פוזות + תנועת CSS עכשיו; גיליון ספרייט מרובה פריימים — בהמשך.

# איך הציור נוצר (החלטה ומלכודות)
* מבקשים מ-Gemini **גיליון פוזות אחד** (רשת 4×2, אותו קנה מידה, אותו קו בסיס, רקע לבן) ולא תמונות נפרדות — עקביות בין הפוזות.
* כשכפתור ההורדה של Gemini לא מוריד: `canvas.toDataURL` + `<a download>`.
* ניקוי רקע: הלבן שנתקע בין הרגליים מנוקה רק מתחת לשולי המעיל (השורה הנמוכה ביותר עם יותר מ-30 פיקסלים לבנים). כללים רחבים יותר אכלו את המעיל.

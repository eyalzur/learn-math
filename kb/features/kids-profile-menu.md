---
type: Feature
title: "תפריט הפרופיל באפליקציית הילדים — אווטאר, שלט כיתה, בחירת כיתה"
description: "ב-/next/ מסך הבית הוא המפה בלבד, עם שלט כיתה ואווטאר שפותח תפריט: הפרופיל שלי, בחירת כיתה (8 כרטיסים), הגדרות."
tags: [feature, kids, ui, profile, grades]
x-kb-aliases: ["kids-profile-menu", "תפריט האווטאר", "KidMenu", "שלט כיתה", "הפרופיל שלי", "עדכון פרופיל", "בחירת כיתה"]
sources:
  - {id: spec, title: "kids-profile-menu docs", resource: ../../docs/features/kids-profile-menu/status.md}
  - {id: menu, title: KidMenu.tsx, resource: ../../src/cloud/KidMenu.tsx}
  - {id: world, title: SchoolWorld.tsx, resource: ../../src/cloud/SchoolWorld.tsx}
  - {id: art, title: worldArt.ts, resource: ../../src/cloud/worldArt.ts}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-06T10:00:00Z"}
---
# סיכום
באפליקציית הילדים החדשה (/next/) בלבד, מעל [עולם בתי ספר](/features/school-world.md). מחליף את הכותרת הישנה (ברכה "שלום X!", שורת כיתות גוללת, ⚙️). PR #151.

# מה על המסך
מסך הבית הוא המפה בלבד, ועליה שני רכיבים קבועים:
* **שלט כיתה** (שמאל למעלה): שם הכיתה בצבעי הכיתה; כפתור שפותח את בחירת הכיתה (מאז [kids-ui-pass](/features/kids-ui-pass.md); שם הסגנון הוסר ממנו).
* **כפתור אווטאר** (ימין למעלה, "הפרופיל שלי"): הדרך היחידה לפתוח פאנלים.

# התפריט
האווטאר פותח תפריט "שלום, {name}" עם שלוש שורות (`src/cloud/KidMenu.tsx`):
* **הפרופיל שלי** (היה "עדכון פרופיל"): שם (עד 20 תווים) ואווטאר. שרת: `PUT /child/profile` ← `childUpdateProfile` ב-`src/cloud/server/service.ts`. עובד גם לילד שלא חובר להורים.
* **בחירת כיתה:** 8 כרטיסים, כל אחד עם בניין l3 וצבעי הכיתה מ-`GRADE_THEME`/`themeOf` ב-`src/cloud/worldArt.ts`. הנוכחית מסומנת "כאן עכשיו". בחירה מובילה ישר למפה, והכיתה שנבחרה מוצגת בשלט שעליה.
* **הגדרות:** `SettingsDialog` הקיים. השורה מוסתרת כשאין מה להגדיר.

# החלטות המשתמש (2026-12-05)
* פאנלים נפתחים רק מהאווטאר.
* סגירה/ביטול חוזרים לפאנל הקודם (דיאלוג ← תפריט ← מפה).
* **אושר שוב 2026-12-13** ("להשאיר כמו היום", [kids-ui-pass-2](/features/kids-ui-pass-2.md)): לתפריט יש ✕; לדיאלוגים שבתוכו רק "→ חזרה" (צעד אחד אחורה). רשימת הכיתות שנפתחת משלט הכיתה במפה היא היוצאת מן הכלל: יש בה ✕, וכל דרך יציאה (✕, רקע, Escape) מחזירה למפה — כך לא נוחתים בתפריט שהילד לא פתח.
* אנימציה: הפאנל גדל מהאווטאר וחוזר אליו בסגירה; בין פאנלים מחליקים בכיוון הקריאה; תחת reduced motion רק fade.
* "הכיתה שנבחרה צריכה להופיע במפת הכיתות".

# סגנון לכל כיתה
א׳ ישראלי · ב׳ יווני · ג׳ בית עץ · ד׳ עץ · ה׳ ספרייה · ו׳ באוהאוס · ז׳ מצפה כוכבים · ח׳ קלאסי. ג׳ ד׳ ה׳ ז׳ נבחרו ב-2026-12-05 מגיליונות קונספט ב-`assets/ai-art/gemini/school-world/options/`.

# מלכודת
שכבות התפריט הן z-index 54/55 בכוונה — ראו [lock-panel-z-index](/traps/lock-panel-z-index.md).

# קבצים
`src/cloud/KidMenu.tsx`, `src/cloud/SchoolWorld.tsx`, `src/cloud/worldArt.ts`, `src/cloud/world.css`; תיעוד ב-`docs/features/kids-profile-menu/`.

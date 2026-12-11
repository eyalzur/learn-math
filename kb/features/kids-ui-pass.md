---
type: Feature
title: "מעבר UI ראשון על אפליקציית הילדים — כפתור ראשי אחד, ניסוח ניטרלי, שלט כיתה ככפתור"
description: "ב-/next/ תיקוני ניסוח ועיצוב אחרי ריוויו של ux-ui-reviewer: שלט כיתה הוא כפתור, כפתור ראשי אחד (#c4257a), תשובה שגויה בלי אדום, כרטיס סיום בלי ציון נושא, וניסוח בהווה סתמי."
tags: [feature, kids, ui, copy, a11y]
x-kb-aliases: ["kids-ui-pass", "מעבר UI ילדים", "ux review kids", "הווה סתמי", "world-grade-sign", "נבדוק משהו קטן"]
status: stable
sources:
  - {id: docs, title: "kids-ui-pass docs", resource: ../../docs/features/kids-ui-pass/status.md}
  - {id: kids, title: KidsApp.tsx, resource: ../../src/cloud/KidsApp.tsx, x-kb-hash: "ef55292d"}
  - {id: result, title: LevelResult.tsx, resource: ../../src/cloud/LevelResult.tsx, x-kb-hash: "3af37077"}
  - {id: kidcss, title: kid-screens.css, resource: ../../src/cloud/kid-screens.css, x-kb-hash: "8423f12c"}
  - {id: worldcss, title: world.css, resource: ../../src/cloud/world.css, x-kb-hash: "fcf1a2f9"}
  - {id: practice, title: Practice.tsx, resource: ../../src/components/Practice.tsx, x-kb-hash: "08e533ca"}
  - {id: menu, title: KidMenu.tsx, resource: ../../src/cloud/KidMenu.tsx, x-kb-hash: "26741a40"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T14:00:00Z"}
---
המשתמש אישר ב-2026-12-11 ("בואי נעשה את הכל") את המלצות ה-UX reviewer. PR #167, `feature/kids-ui-pass`; מסמכים ב-`docs/features/kids-ui-pass/`.

# מפה
* **שלט כיתה** (`.world-grade-sign`) הוא עכשיו `<button>` (aria-label "{כיתה}, החלפת כיתה") שפותח את פאנל בחירת הכיתה של `KidMenu` דרך prop `openGrade` (מונה, מ-`gradeTick` ב-`ChildApp`). מציג רק את שם הכיתה; שם הסגנון (למשל "אקדמיה יוונית") הוסר מהשלט ונשאר בכרטיסי הבחירה. מחליף את "לא כפתור" ב-[kids-profile-menu](/features/kids-profile-menu.md).
* **בועת הפרופסור** נעלמת מעצמה אחרי 6 שניות (הטיימר מתאפס בכל החלפת כיתה/חגיגה; לחיצה על הפרופסור מבטלת ומחליפה מצב). הנפנוף במפה רץ 2 חזרות.

# כפתור ראשי אחד
`.practice-dock-next` ו-`.kr-next`: רקע `#c4257a`, טקסט לבן (ניגודיות 5.39:1), רדיוס 18px, קצה `0 5px 0 #8c1a57` — זהה ל-`.world-start` במפה.

# תרגול (כש-`Practice` מקבל `dock`)
* תשובה שגויה: "התשובה היא N" בלי "לא נכון." ובצבע `var(--text-h)`, לא אדום. הסלקטור `.practice:has(.practice-dock)` כי מסך התרגול של הילדים לא נמצא תחת `.cloud-kids-scope`.
* כפתורי הקראה לפחות 44px.
* "בואי נבדוק משהו" ← "נבדוק משהו קטן", בשתי האפליקציות (ניטרלי למגדר).

# כרטיס סיום (`LevelResult.tsx`)
בלי `.kr-topic` (ציון אחד לכרטיס; ציון הנושא במפה). הכפתור "חזרה למפה" (היה "חזרה לנושאים"). בלי נקודות בסוף משפט. ראו [kids-practice-result-design](/features/kids-practice-result-design.md).

# תפריט ומסכי כניסה
* `KidMenu`: השורה "הפרופיל שלי" (היה "עדכון פרופיל"); שורת "מה חדש" בלי גרסה (הגרסה בתוך פאנל החדשות).
* **מלכודת בדיקות:** כפתור האווטאר והשורה בתפריט חולקים עכשיו את השם "הפרופיל שלי". הבדיקות בוחרות אווטאר לפי `.kid-avatar-button` ושורה לפי `.kid-menu-row`.
* נחיתה (`KidsApp.tsx`): `<Professor mood="hello">` במקום 🧮; פתיח "מתרגלים חשבון עם הפרופסור" (בלי כוכבים). חיבור מחדש: "→ חזרה".
* נעילת קוד הורים: "מקלידים את הקוד של ההורים" + כפתור 🔊; רענון "↻ בודקים שוב"; קוד מכשיר "מקלידים את הקוד שההורים נתנו".

# החלטה: ניסוח
טקסט האפליקציה לילדים בהווה סתמי ("מקלידים", "בודקים") — לא ציווי ברבים ולא צורות מגדריות. המערכת לא שומרת מגדר.

# נדחה לסבב 2 (`docs/BACKLOG.md`)
איור בניינים בפילי הרמות בכרטיס סיום; גופן אחד למילים ואחד למספרים; עקביות ✕ מול "חזרה"; מעבר שני של ux-ui-reviewer. המעבר הכולל של [ui-polish](/process/ui-polish.md) עדיין פתוח.

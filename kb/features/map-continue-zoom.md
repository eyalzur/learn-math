---
type: Feature
title: "המפה: ממשיכים משאלה N, \"מחכה לך\" וזום לבית הספר"
description: "במפת ילדים (/next/) שיעור שנעצר באמצע מסומן בדגל ממשיכים ובשאלה N מתוך M, נושא שלא תורגל כתוב \"מחכה לך\", ולחיצה על בית ספר פתוח מזיזה אליו את המפה בזום."
tags: [feature, kids, ui, map, motion]
x-kb-aliases: ["map-continue-zoom", "ממשיכים", "world-resume-flag", "מחכה לך", "עוד לא ביקרת", "זום למפה", "ZOOM_MS"]
sources:
  - {id: code, title: "SchoolWorld.tsx", resource: ../../src/cloud/SchoolWorld.tsx, x-kb-hash: "e7a47208"}
  - {id: docs, title: "status.md", resource: ../../docs/features/map-continue-zoom/status.md, x-kb-hash: "addfdb40"}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-11T12:00:00Z"}
---
# סיכום
נבנה ונשלח ב-PR #166 (2026-12-11), עדיין לא מוזג. תוספת ל-[עולם בתי ספר](/features/school-world.md). הקוד ב-`src/cloud/SchoolWorld.tsx`, תיעוד ב-`docs/features/map-continue-zoom/`. הנוסחים הוכרעו על ידי המשתמש.

## ניסוח
* נושא שלא תורגל: במפה "רמה <רמה> · מחכה לך". הפרופסור: `שלום <שם>! "<נושא>" מחכה לך. נציץ פנימה?`
* "עוד לא ביקרת" הוסר (המשתמש: "זה לא כיתוב טוב. תמציא משהו אחר").

## שיעור שנעצר באמצע
* על בית הספר דגל "▶ ממשיכים" (`.world-resume-flag`), מקפץ; כבוי תחת reduced motion.
* השלט: "שאלה N מתוך M". aria-label: "<נושא>, ממשיכים משאלה N מתוך M".
* הפרופסור, שורה ראשונה בעדיפות: `שלום <שם>! עצרנו באמצע "<נושא>" — ממשיכים משאלה N מתוך M?`
* לחיצה ממשיכה ישר, בלי החלון.
* המקור: שדה השרת `TopicLevelView.progress {answered,total}` (`src/cloud/server/types.ts`, `service.ts`). כשחסר, השלט: "ממשיכים מאיפה שעצרנו".

## זום
* לחיצה על בית ספר פתוח מזיזה את `.world-map`: `transform-origin` על האיור, הזזה לשליש העליון של המסך וסקייל 2.6, 420ms (`ZOOM_MS`).
* בתי ספר אחרים, השביל והפרופסור נעלמים בהדרגה. אז נפתח החלון או מתחיל השיעור. סגירת החלון מחזירה את הזום.
* reduced motion: בלי זום. לחיצה שנייה בזמן הזום לא עושה כלום.
* אם המסך לא השתנה תוך 1.5 שניות (אופליין), המפה חוזרת מהזום.

## מלכודת בבדיקות
המפה מציגה עכשיו "שאלה N מתוך 10" (שלט ובועה). בבדיקות ענן לוודא את מונה התרגול דרך `.progress` (`toHaveText`), לא `getByText('שאלה N מתוך 10')`: בזמן הזום המפה עוד על המסך, וזו הפרת strict mode. הבדיקות: `tests/cloud/map-continue-zoom.spec.ts`.

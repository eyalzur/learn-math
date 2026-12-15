---
type: Feature
title: "מעבר UI שני על אפליקציית הילדים — כרטיס סיום עם בניינים, גופנים, ניווט ✕ / חזרה"
description: "ב-/next/ סיבוב שני: רמות בכרטיס הסיום כבניין הכיתה, Varela Round למילים ו-Rubik למספרים, כפתורי ✕ ו-'→ חזרה' במקום כפתורי טקסט, כותרת תרגול עם פס התקדמות, וניסוח ניטרלי."
tags: [feature, kids, ui, fonts, navigation, copy]
x-kb-aliases: ["kids-ui-pass-2", "מעבר UI שני", "kid-fonts", "NavButtons", "kid-close", "kid-back", "lesson-bar"]
status: stable
sources:
  - {id: docs, title: "kids-ui-pass-2 docs", resource: ../../docs/features/kids-ui-pass-2/status.md}
  - {id: result, title: LevelResult.tsx, resource: ../../src/cloud/LevelResult.tsx}
  - {id: art, title: worldArt.ts, resource: ../../src/cloud/worldArt.ts}
  - {id: fonts, title: kid-fonts.css, resource: ../../src/cloud/kid-fonts.css}
  - {id: nav, title: NavButtons.tsx, resource: ../../src/cloud/NavButtons.tsx}
  - {id: spec, title: kids-ui-pass-2.spec.ts, resource: ../../tests/cloud/kids-ui-pass-2.spec.ts}
generated: {by: "claude-code/claude-sonnet-5-5", at: "2026-12-13T12:00:00Z"}
---
המשתמש הכריע (2026-12-13). ממשיך את [kids-ui-pass](/features/kids-ui-pass.md); בענף `feature/kids-ui-pass-2`, מסמכים ב-`docs/features/kids-ui-pass-2/`. אפליקציית ההורים לא מושפעת.

# כרטיס סיום (`src/cloud/LevelResult.tsx`)
* כפתורי הרמות מציגים את ציור הבניין של הכיתה לכל רמה (`artOf` ב-`src/cloud/worldArt.ts`).
* הרמה הנוכחית: אריח לבן עם מסגרת `#c4257a` ותווית "הרמה שלך". עברה: ✓. עוד לא הגיע: אפור.
* "🗺️ חזרה למפה": כפתור לבן מלא.
* ציון 0 נשאר כמו שהוא (הוכרע 2026-12-13). הודעת נעילת המכסה השבועית לא שונתה ("אין הגבלה שבועית"); ראו [weekly-lesson-cap](/features/weekly-lesson-cap.md).

# גופנים (`src/cloud/kid-fonts.css`, נטען אחרון ב-`src/main.tsx`)
* מילים: Varela Round. מספרים: Rubik (`.prompt-ltr`, `.answer-input`, `.number-pad-button`, `.kr-score`, ספרות ב-SVG של הסברים ועוד).
* `font-synthesis: weight` כי ל-Varela משקל אחד.
* הלוגו "חשבונדו" (`.splash-name`) נשאר Playpen (בחירת המשתמש).

# ניווט (`src/cloud/NavButtons.tsx`)
* **✕** (`.kid-close`, למעלה בצד הסוף = שמאל, aria "סגירה"): סוגר שכבה.
* **"→ חזרה"** (`.kid-back`, למעלה בצד ההתחלה = ימין): צעד אחד אחורה.
* אין יותר כפתורי טקסט "סגירה"/"ביטול" בתחתית.
* כותרת תרגול: התקדמות מימין, ✕ "יציאה מהשיעור" משמאל, ופס מקטעים `.lesson-bar` (prop `progress` של `QuestionScreenTemplate`).
* החלטת הסגירה בתפריט: [kids-profile-menu](/features/kids-profile-menu.md).

# צבעים
רקע כפתור בסיס `--accent-strong` `#c4257a` (טקסט לבן 5.39:1); מושבת `#d9cfe0` / `#6b5a78`; צבע התשובה בהסבר `#9a4300`.

# ניסוח ניטרלי
"פרופיל חדש", "איך קוראים לך?", "באיזו כיתה?", "בוחרים חיה (לא חובה)", "מראים לי", "מנסים שוב", "למי שעוד לומדים לקרוא", "הקראת השאלה" / "עצירת ההקראה".

# עתיד (לא התחיל)
מבחן שנבנה מהרמות שהילד כבר עבר, במקום מספר שאלות שההורה קובע. המשתמש, 2026-12-13: "לעתיד".

# בדיקות
`tests/cloud/kids-ui-pass-2.spec.ts`.

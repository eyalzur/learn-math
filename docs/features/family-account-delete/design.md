# Deleting the whole family account — Design

## Overview
The parents' "פרטיות" screen (a draft until now) becomes a short summary, a link to the full policy, and a
"מחיקת החשבון" section with a red button that opens a confirm dialog.

## Screens / States
- פרטיות: two short paragraphs; link "מדיניות הפרטיות המלאה"; heading "מחיקת החשבון"; explanation; red button.
- Dialog "מחיקת החשבון": "כל המשפחה תימחק, ואי אפשר לבטל." · field "כדי לאשר, כתבו: מחק" · red
  "מחקו את החשבון" (disabled until "מחק"; "מוחקים…" while working) · "ביטול" (focused; Escape too).
- After: the sign-in screen.

## Copy
"נשמרים רק: השם והאימייל של ההורים מחשבון Google, והשם, הדמות, הכיתה, ההגדרות והתרגולים של הילדים."
"אין פרסומות, אין כלי מעקב, ולא מעבירים מידע לאף אחד." · "מדיניות הפרטיות המלאה" · "מחיקת החשבון" ·
"מוחק את כל המשפחה: כל הילדים וההתקדמות שלהם, ואת הכניסה שלכם עם Google. [גם ההורים האחרים במשפחה
יימחקו.] המכשירים של הילדים יתנתקו. אי אפשר לבטל." · "כל המשפחה תימחק, ואי אפשר לבטל." ·
"כדי לאשר, כתבו: מחק" · "מחקו את החשבון" · "מוחקים…" · "ביטול".

## Interaction Flow
פרטיות → מחיקת החשבון → type מחק → מחקו את החשבון → signed out. An error shows in the screen's error line.

## Accessibility / RTL notes
The dialog is `role="dialog"` with a label, the field has a visible label, "ביטול" gets focus first.

## Acceptance Criteria Check
1 yes · 2 yes · 3 yes · 4 yes (api/scripts/delete-family.ts) · 5 yes (public/privacy.html).

## Open Questions
None.

# פתיחת בית ספר במפה: החלפה רכה — Design
## Overview
המפה נגללת ועוצרת לרגע. אחר כך הרקע מתעמעם והחלון מופיע בהדרגה, עם עלייה קטנה.

## Timing
- **גלילה:**
  - עקומה: sine ease-in-out, `cubic-bezier(0.37,0,0.63,1)`.
  - משך: 300 + 0.4 × המרחק, בין 360 ל-700ms.
  - בלי גלילה אם המרחק קטן מ-24px.
  - עצירה של 60ms לפני הפתיחה.
- **פתיחה:**
  - העמעום: opacity מ-0 ל-1, 260ms, linear.
  - החלון: opacity מ-0, `translateY(16px) scale(0.98)` עד none, 320ms, `cubic-bezier(0.2,0,0,1)`, מתחיל אחרי 80ms.
- **סגירה:**
  - החלון: opacity עד 0, `translateY(8px)`, 200ms, `cubic-bezier(0.4,0,1,1)`.
  - העמעום: 220ms.
- **הפחתת תנועה:** בלי אנימציה.

## Copy
אין טקסט חדש.

## Accessibility / RTL notes
- החלון נשאר `role="dialog"`, ו-Escape סוגר אותו.
- העמעום הוא שכבה נפרדת. רק opacity ו-transform מונפשים, ושניהם רצים על ה-compositor.

## Acceptance Criteria Check
- **M1 עד M5:** yes. נבדק בתצוגה המקדימה ב-Chromium וב-WebKit.

## Open Questions
None.

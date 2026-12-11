# הסרת האפליקציה הישנה — Tests

## Coverage
כל הבדיקות כאן נמצאות ב-`tests/e2e/remove-old-app.spec.ts`. הן מגישות את `redirect/index.html` האמיתי על כתובת מומצאת דרך `page.route`, ולא צריך שרת.
- **M1:**
  - "the main address opens the kids' app by itself"
  - "no history entry is left behind"
- **M2:** "?code= / ?device= and the #hash come along, also from index.html"
- **M3:** האייקון הישן נשאר בתחום של `/learn-math/`. זה מתועד ב-design, ונבדק בפועל רק על טלפון אמיתי.
- **M4:** "none of the old app's screens is left in the code"
- **M5:** כל `tests/cloud/`, מול אפליקציית הילדים ואפליקציית ההורים.
- **M6:** "the redirect leaves what the old app stored on the device alone"
- **noscript:** "without JavaScript, one link takes you there"
- **השורש:** "the deploy keeps about.html and privacy.html at the main address"

## How to run
- `npx playwright test`: בדיקות התוכן ודף ההעברה. בלי שרת.
- `npm run test:cloud`: המסכים.

## Status
2026-12-11:
- `npx playwright test`: 80 עברו. 73 בדיקות תוכן ו-7 של `remove-old-app`.
- `npm run test:unit`: 19 עברו.
- build ו-lint נקיים.
- `tests/cloud` עם PAYWALL=0: 81 עברו ו-1 נכשל. הכישלון היה ב-`professor-corner` AC1+AC2, וכשהרצתי אותו לבד הוא עבר (2/2), כלומר הבדיקה לא יציבה ולא שבורה. את PAYWALL=1 מריץ ה-CI.

# traps

* [אותיות סופיות בעברית שוברות חיפוש מחרוזות](/traps/hebrew-final-letters.md) - בלון אינו תת-מחרוזת של בלונים (נ סופית מול רגילה) — חיפוש מחרוזות על עברית שביר.
* [האתר החי למטה בלי שקוד נגע בו — Pages כבוי בהגדרות](/traps/github-pages-disabled.md) - workflow הפריסה נכשל ב-404: Settings → Pages → Source חייב להיות GitHub Actions. הגדרה שרק בעל החשבון משנה.
* [כיווניות (RTL) בחשבון — הבאג החוזר](/traps/rtl-math-direction.md) - עמוד עברי הוא RTL אבל חשבון חייב להיקרא שמאל-ימין; נשבר שלוש פעמים. טקסט וביטוי תמיד אלמנטים נפרדים.
* [מגבלת רישום לפי IP שוברת את e2e של הענן](/traps/cloud-e2e-registration-limit.md) - ה-API מגביל ל-20 פרופילי ילד חדשים בשעה ל-IP, וחבילת הבדיקות של הענן עוברת אותה; ובדיקות 'N השיעורים החדשים' דורשות התקדמות שעון.
* [מחוללי נושאים — מלכודות תמונה, השוואה ודימוי](/traps/generated-topic-pictures.md) - מה שובר שאלה מחוללת בנושאי curriculum-topics-2: צדי השוואה שלא מחושבים, גרפים עם ערכים שליליים, מכנה שבר גדול, דימוי כפול או גנרי, רמז שמדליף, ובדיקות על options.
* [מסך הפתיחה חוסם לחיצות בבדיקות cloud](/traps/splash-blocks-cloud-tests.md) - כל טעינת אפליקציית הילדים מציגה splash של 1.5 שניות שבולע לחיצות; בדיקה שמתחרה באפליקציה חייבת לחכות שיעלם.
* [פאנל הנעילה מכסה UI קבוע — דיאלוגים חייבים z-index מעל 50](/traps/lock-panel-z-index.md) - ב-/next/ ‏.cloud-lock-panel (z-index 40) יושב מעל UI קבוע; כל מה שילד לא מחובר צריך להשתמש בו חייב z-index מעל 50.
* [ריצות בדיקה מקבילות אינן מדידה](/traps/parallel-test-runs.md) - reuseExistingServer + workers מרובים = תחרות על שרת אחד. מריצים פעם אחת עם --workers=1.
* [תלות מעגלית בין קבצי נתונים — מסך לבן](/traps/circular-data-imports.md) - grade1.ts קרא ל-level() מ-curriculum.ts שמייבא אותו בחזרה; TypeScript לא תופס. level() יושב ב-level.ts.
* [Playwright מהדר JSX גם בקוד מיובא — צריך להמיר חזרה ל-React](/traps/playwright-jsx-in-specs.md) - בספק שמרנדר רכיבים דרך react-dom/server, JSX (גם בקובצי .tsx מיובאים) הופך לאובייקטי __pw_type ולא לאלמנטי React.
* [StrictMode + Math.random() בנושא אדפטיבי — פלייקי רק ב-dev](/traps/strictmode-random-flaky.md) - כשל e2e לא-עקבי בנושא אדפטיבי הוא כנראה תקלת dev של React StrictMode, לא רגרסיה באתר החי.

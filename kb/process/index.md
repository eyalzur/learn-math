# process

* [איך מתקשרים עם המשתמש בצ'אט](/process/chat-communication.md) - תמיד בעברית, קצר, רק שורות תחתונות — התחקיר שייך לקומיטים ולתיעוד.
* [בסיס הידע (kb/) — איך משתמשים](/process/knowledge-base.md) - kb/ הוא bundle בפורמט OKF; שואלים עם /kb-ask, מוסיפים עם /kb-add, והכלים רצים בלי LLM.
* [בקשת ריוויו — ארבעה שדות, תמיד](/process/review-request.md) - כל בקשת ריוויו חייבת איפה/איך/מה אמור לקרות/מה לשפוט, ולהיות דף תצוגה ממוקד מרכיבי האפליקציה האמיתיים, לא הדרכה באפליקציה.
* [בראנץ' ל-PR, ומיזוג רק באישור](/process/branch-pr-merge.md) - main נפרס אוטומטית לאתר החי — אין push ישיר; בראנץ' לכל פיצ'ר, העלאת גרסה פעם אחת, PR רק אחרי בדיקות ירוקות, מיזוג רק באישור מפורש.
* [ה-pipeline של פיצ'ר](/process/pipeline.md) - כל שינוי עובר product → design → architecture → implementation → tests. כאן: איפה המסמכים, התבנית של כל מסמך, ופורמט status.md והאינדקס.
* [הרצת סקילי העיצוב (שיפור UI) בלי להתנגש בכללי הפרויקט](/process/ui-polish.md) - איך מריצים את סקילי העיצוב המשותפים (app-designer ← app-design-system, motion-feedback-rewards, design-loop) על שתי האפליקציות החדשות: היקף, ענף, מה אסור לשנות, ומה דורש החלטה של המשתמש.
* [כללי תוכן כבדיקות — הערת ריוויו הופכת לכלל](/process/content-rules.md) - הערה על תוכן שמתארת תבנית (לא שאלה אחת) הופכת לכלל ב-RULES ב-tests/e2e/content.spec.ts, שרץ על כל השאלות; כלל שטועה מתקנים את הכלל, לא את התוכן.
* [מריצים בדיקות לפני שאומרים מוכן](/process/run-tests.md) - build + lint + e2e + unit; הריצה המקומית חייבת --workers=1 ופעם אחת בלבד; Playwright עם base path /learn-math/.
* [פתיחת סשן: /resume-proj ו-/status](/process/session-start.md) - מתחילים ב-/resume-proj — מה פתוח, מה חסום על המשתמש, והצעה קונקרטית אחת להתחיל בה.

---
type: Process
title: "בראנץ' ל-PR, ומיזוג רק באישור"
description: "main נפרס אוטומטית לאתר החי — אין push ישיר; בראנץ' לכל פיצ'ר, העלאת גרסה פעם אחת, PR רק אחרי בדיקות ירוקות, מיזוג רק באישור מפורש."
tags: [process, git, pr, merge, version]
x-kb-aliases: ["pr", "merge", "מיזוג", "main", "git-workflow", "bump", "גרסה"]
status: stable
sources:
  - {resource: ../../package.json}
generated: {by: "claude-code/claude-opus-5-5", at: "2026-12-05T17:30:00Z"}
---
* `main` **נפרס אוטומטית לאתר החי** (https://eyalzur.github.io/learn-math/). push ישיר אליו מפרסם קוד שאף אחד לא בדק.
* **בראנץ':** כל פיצ'ר `feature/<slug>`, כל תיקון `fix/<slug>`, עם אותו slug כמו התיקייה ב-`docs/features/`.
  * יוצרים תמיד מ-`origin/main`: `git fetch origin main && git checkout -B feature/<slug> origin/main`.
  * בראנץ' שכבר קיים: עושים לו checkout ו-pull.
* **קומיט:** כל שלב מקמט רק את מה שהוא עצמו יצר.
* **מספר גרסה** (מוצג במסך הראשון ונשמר ב-`package.json`):
  * כל שינוי ב-`src/`, `public/` או `index.html` מחייב `npm run bump:feature` (בבראנץ' `feature/`) או `npm run bump:fix` (בבראנץ' `fix/`), באותו קומיט. מוסיפים גם רשומה ל-`src/data/changelog.ts`.
  * **פעם אחת בכל בראנץ'**, גם אם יש כמה סבבים. אם בדיקת הגרסה נכשלת עם "expected: X", מחזירים את `package.json` ל-X ביד, ולא מריצים bump שוב.
  * שינוי של תיעוד בלבד פטור מהעלאת גרסה.
  * את `major` מעלים רק ביד, כהחלטה מכוונת.
* **בדיקות CI:** בכל PR ובכל push ל-`main` רצות `check` (גרסה), `test` (build, lint ו-e2e), `cloud` ו-`kb`.
  * השורה הראשונה של `check` מציגה את ה-SHA שנבדק. משווים אותו לראש ה-PR.
  * **PR בלי בדיקות בכלל נראה בדיוק כמו PR שהבדיקות שלו עברו.**
* **PR:** רק המתאם (`/feature`) פותח PR, אחרי שהבדיקות ירוקות.
  * **כותרת:** הפיצ'ר במילים פשוטות.
  * **גוף:** מה השתנה ולמה, קישור ל-`status.md`, ומצב הבדיקות. בסוף שורות הייחוס שהסשן נותן.
  * אחרי שפותחים, מבקשים [ריוויו](/process/review-request.md).
* **לא ממזגים בלי אישור מפורש של המשתמש**, ולא מפעילים auto-merge.
  * המיזוג נעשה דרך skill `merge-pr`. הוא מעדכן באותו בראנץ' את `status.md`, את השורה ב-`docs/features/README.md`, את `docs/BACKLOG.md` כשצריך, ואת ה-KB.
* **סבב נוסף** (הערות או בדיקה שנכשלה): עוד קומיטים באותו בראנץ'. לא בראנץ' חדש ולא PR חדש.
* **הגנת בראנץ'** (Settings → Branches → require `check`+`test`) עוד לא הוגדרה. רק המשתמש יכול להגדיר אותה.

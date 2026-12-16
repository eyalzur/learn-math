# עוד 77 נושאים — Design

## Overview
There are no new screens. Each grade's topic list (the kids' map) gets 9–10 more stops after the existing ones. Inside a topic, practice is the same screen as every other topic. Judgement questions show the `choice-answers` buttons instead of the number pad.

## Screens / States
- **Grade map:** new topics come after the existing ones, in the order listed below. The map grows by about ten stops per grade. The stop layout already handles any count, because the map height is `topics.length × row`.
- **Practice:** the prompt, the 2 hints, "איך פותרים?" with its picture, and the steps, as in every generated topic.
- **Answer input:**
  - Number pad for most questions.
  - The `< = >`, true/false or option buttons when the question has options.
  - Minus key in transformations (ז׳), functions, slope and function tables (ח׳).
  - Fraction key in "השבר כמנה" and "מעשרוני לשבר" (ה׳).

## Copy (topic titles, as shown on the map)
- **א׳:** ספירה בדילוגים · גדול, קטן או שווה · ראשון, שני, שלישי · קפיצות על ישר המספרים · השלמה לעשר ומה חסר · שעון — שעות שלמות · דיאגרמת עמודות · כפולים וכמעט כפולים · חיבור וחיסור עד 100 · נכון או לא נכון?
- **ב׳:** מספרים עד 1,000 · סדרות בקפיצות של 10, 20, 50 ו-100 · חיבור וחיסור במאונך · מה חסר? משוואות עד 100 · משולשים וזווית ישרה · היקף · כסף ועודף · טבלאות ודיאגרמות · חיבור בדרך הקלה · משווים תרגילים: < = >
- **ג׳:** עיגול מספרים · סדר פעולות וסוגריים · כפל וחילוק בעשרות ובמאות · סוגי זוויות ומשולשים · שטח במשבצות, סמ"ר ומ"ר · תיבות וקוביות · שעות ודקות · סדרות בקפיצות של 25, 50 ו-250 · מה חסר ומי גדול — עד 10,000
- **ד׳:** עיגול ואומדן · שבר מכמות וכפל בשבר · שברים על ישר המספרים: < = > · סימטריה ואלכסונים · יחידות מידה: אורך, משקל ונפח · לוח שנה: ימים, שבועות וחודשים · דיאגרמת עוגה · חידות ספרות · בעיות בכמה שלבים ושארית
- **ה׳:** מספרים במיליונים · פירוק לגורמים ראשוניים · השבר כמנה · מציאת השלם לפי החלק · מעשרוני לשבר · עיגול עשרוניים ואומדן · מנסרות ופירמידות · שכיחות · כסף: שקלים ואגורות · חיבור, חיסור וחילוק עד מיליון
- **ו׳:** כפל וחילוק של עשרוניים · מכונת מספרים — מגלים את הכלל · הנחה והתייקרות · אחוזים: החלק, השלם, והאחוז · מעגל: רדיוס, קוטר ומיתר · שטח של צורות מורכבות · יחידות נפח: סמ"ק, ליטר ומ"ק · ממוצע: מה חסר ומה משתנה · חידות מספרים · מידות עם עשרוניים
- **ז׳:** זוויות צמודות, קודקודיות וחוצה זווית · זוויות במשולש שווה שוקיים וישר זווית · זוויות במרובע ובמצולעים · שיקופים והזזות · שורש ריבועי · חוק הפילוג וכינוס איברים · משווים מספרים מכוונים: < = > · שכיחות יחסית וצפי · שטח פנים של תיבה וקובייה · ערך מוחלט ומרחק על הישר
- **ח׳:** אחוזים: שינוי ומחיר מקורי · גליל וחרוט · פונקציות: הצבה ונקודות על הגרף · שיפוע וקצב שינוי · ממוצע, חציון וטווח · טבלה של פונקציה — השלמה וחיזוי · זווית חיצונית · פיתגורס בעולם ובמרחב · משפטי חפיפה ומשולש שווה שוקיים

The prompts, hints, steps and analogies are in the generators: `src/data/more/grade{1..8}Extra.ts`.

## Interaction Flow
The flow is the same as for any generated topic:
1. The child taps a topic.
2. They choose a level, or the map's "continue" path.
3. They answer 20 adaptive questions.
4. A wrong answer opens the explanation and its picture.

## Accessibility / RTL notes
- All math in Hebrew sentences is in backticks (`bt`), so it keeps its direction. The generator marks every number in hints.
- Negative numbers in prompts are isolated, and option labels are isolated by `ChoiceButtons`.
- `<` and `>` labels are read aloud as words (`choice-answers`).

## Acceptance Criteria Check
1. **Yes.** 77 topics: 10 in א׳, ב׳, ה׳, ו׳, ז׳; 9 in ג׳, ד׳, ח׳.
2. **Yes.** Through `topicOf`.
3. **Yes.** Checked by `content.spec.ts` (written levels plus a sweep of 150 generated questions per tier) and by `legacy-explain-anims.spec.ts`.
4. **Yes.** Same checks.
5. **Yes.** Rules from `choice-answers`.
6. **Yes.** `pad` on those topics.

## Open Questions
None.

# Analogy setting ("דוגמאות בהסבר")

## Summary
In the kids' app (/next/), a setting decides whether the explanation after a wrong answer ends with the
💡 analogy line. Off by default from grade 6 (ו׳) up, on by default in grades 1–5; the child (or a parent
on the child's device) can switch it.

## Problem / Motivation
User, 2026-12-10, on a grade-8 question: "בשאלות של הכינוס איברים אני לא צריך את הדוגמה, זה כבר כיתה ח'",
then: "אני רוצה שבכל כיתה אחרת לא יהיה את הדוגמאות. רק הסבר." Asked about the young grades, the user
answered (2026-12-11, dictated): "אני רוצה שבעצם זה יהיה לפי ההגדרות ומי כיתה ו׳ עדיף ... בהתחלה יהיה כבוי
... ברירת המחדל" — a setting; from grade 6 the default is off.

## User Stories
- As an older student I see the steps and the animation, without a story I don't need.
- As a younger student I keep the 💡 line that ties the maths to life.
- Either of us can change it in הגדרות.

## Acceptance Criteria
1. The kids' app settings dialog has a switch "דוגמאות בהסבר".
2. A child who never touched the switch: practising a grade-6, 7 or 8 topic, the explanation after a wrong
   answer has no 💡 line, and read-aloud does not read one; practising a grade 1–5 topic, it has one.
3. The switch shows what applies to the grade currently chosen on the map.
4. After the child switches it, that choice applies in every grade, and survives reopening the app.
5. Steps, animation and hints are unchanged either way.

## Out of Scope
The old app (main URL), which keeps showing analogies; it is being retired.

## Open Questions
None.

# The professor big in the corner, the explanation plays by itself, the professor on the result card

## Summary
In the kids' app: the professor's reaction to an answer moves to the bottom-right corner and grows; after
a wrong answer the explanation's animation starts by itself a second after it appears; the end-of-lesson
card shows the professor instead of an emoji.

## Problem / Motivation
User, 2026-12-06:
- "בכל פעם שיש אנימציה, אני רוצה את הפרופסור יותר גדול בצד ימין למטה, גם בהצלחות וגם בכישלונות."
- "בכישלון אני רוצה שהאנימציה תתחיל מיד אחרי שנייה שאני רואה את ה-UI."
- On the result screen: "בתמונה של ההצלחה חסר לי הפרופסור, המורה."
- On the first preview: "הפרופסור לא צריך להסתיר את התשובה."

## User Stories
- As a child, after every answer the professor reacts big in the corner, without hiding anything.
- As a child who got it wrong, the explanation shows itself, without looking for a button.
- As a child finishing a lesson, the professor is there with me.

## Acceptance Criteria
1. After an answer (kids' app), the professor (about 104px wide) and his bubble stand in the bottom-right
   corner of the screen, right and wrong alike.
2. He never covers the answer, the explanation or a button: he stands on his own strip, and the page can
   always be scrolled so that its last line ends above it.
3. After a wrong answer whose explanation has an animation, it starts by itself about 1s after it appears;
   "שוב" / "מההתחלה" still work.
4. The result card shows the professor instead of the emoji: a star jump for a level-up or 100, happy for
   a score of 60+, calming hands ("itsok") for a lower score or going down a level.
5. Reduced motion: no movement, the animation shows its last frame.
6. The old app is unchanged (no professor, the animation waits for "הראו לי").

User decision 2026-12-06: approved the preview https://claude.ai/artifact/JXZ9DqbZNfiSnZHELJFgpc ("תמזג").

## Out of Scope
Making the professor smaller on wrong answers (offered, not asked for).

## Open Questions
None.

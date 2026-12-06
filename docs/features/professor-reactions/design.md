# The professor reacts in practice and on a level-up — Design

## Overview
A small professor (74px wide) appears under the answer line after every answer, in a pose that changes
from question to question, with a short line in a bubble beside him. On the map, after a lesson that
raised a level, the waving professor is replaced by one jumping for joy and the bubble opens with a
big "עלית רמה! 🎉". Preview: previews/professor-reactions/ (https://claude.ai/artifact/GqHf2ksh78VfEVgEJjFQ8C).

## Screens / States
- **Practice, right answer:** under "נכון מאוד! 🎉" — professor + bubble (green text). He pops in, then bobs.
  The screen moves on by itself after 2s as before.
- **Practice, wrong answer:** under "לא נכון. התשובה היא …", above the explanation — professor + bubble
  (purple text, kind). Pops in, then droops gently. Stays until "הבא".
- **Wrong answer with a diagnosis conversation:** the professor shows with the feedback line (when the
  answer line itself appears).
- **Map after a level-up:** the professor at the bottom corner jumps (star jump → jump → happy, looping),
  bubble: title "עלית רמה! 🎉" (large, accent colour) then the old line. Next visit to the map: waving again.
- **Reduced motion:** still pose, no pop, no bobbing.

Poses (from the second Gemini pose sheet, same canvas and baseline as the first):
right — thumbs (wink + thumb up), clap, dance, point, happy; wrong — shrug, itsok (hands calming),
facepalm, sad; level-up — star jump.

## Copy
Right, in order by question: "יופי!", "כל הכבוד!", "מעולה!", "בדיוק!", "איזה יופי!"
Wrong, in order by question: "אופס, קורה", "לא נורא, נמשיך", "אוי, כמעט!", "נלמד מזה"
Map bubble title: "עלית רמה! 🎉" · line: "וואו, <שם>! השיעור <שיעור> גדל — עכשיו רמה <רמה>!"

## Interaction Flow
Answer → right/wrong decided → the app's answer line and the professor appear together. No taps added.
Pose and line come from the question's position in the lesson, so neighbouring questions never repeat.

## Accessibility / RTL notes
The reaction is decorative (aria-hidden): the app's own answer line is what is read. Bubbles are Hebrew
only, no numbers. Bubble text contrast: #1f6b2e and #6b3f8a on white, both above 7:1.

## Acceptance Criteria Check
1. Right → happy pose + line, ≥3 poses and lines per lesson: yes — 5 of each, by position.
2. Wrong → sad/kind pose + line, ≥3: yes — 4 of each.
3. ≤3 words, kind: yes.
4. Covers nothing, no extra tap: yes — it sits in the flow under the answer line (checked 390×664).
5. Map level-up jump + "עלית רמה!" with lesson and level: yes.
6. Reduced motion: yes.
7. 390×664 Chromium + WebKit: yes (preview screenshots).
8. Old app unchanged: yes — only the kids' app passes the reaction.

## Open Questions
None.

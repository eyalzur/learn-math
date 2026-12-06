# Professor in the corner — Design

## Overview
A bottom strip in the page's colour holds the professor at the right and his bubble to his left (like the
map); the page gets the same room at its end. The explanation animation auto-starts after 1s. The result
card's emoji becomes the professor (130px).

## Screens / States
- Practice, right / wrong: strip appears with the answer line; on right the screen still moves on after 2s.
- Wrong with explanation: the animation starts 1s after the explanation appears (after a diagnosis
  conversation, 1s after it is revealed).
- Result card: levelup (level-up or 100) · clap (60+) · itsok (lower / level down).

## Copy
No new strings (bubble lines from docs/features/professor-reactions).

## Interaction Flow
No new taps. "הראו לי" is replaced by the running animation's "מההתחלה" / "שוב".

## Accessibility / RTL notes
The strip is decorative (aria-hidden); positioned physically (right edge) so RTL/LTR cannot flip it.
The animation caption stays aria-live.

## Acceptance Criteria Check
1 yes · 2 yes — strip + equal end padding, measured in WebKit · 3 yes · 4 yes · 5 yes (reduced-motion
rules) · 6 yes — only the kids' app passes the new props.

## Open Questions
None.

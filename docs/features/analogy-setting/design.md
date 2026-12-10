# Analogy setting — Design

## Overview
One more row in the existing settings dialog, same anatomy as "להקריא את השאלות בקול".

## Screens / States
Settings dialog (kids' app → avatar → הגדרות): rows in order — 🔊 read aloud (when speech exists),
💡 analogy. Switch on/off. The explanation panel: with the setting off, it ends after the last step (no
divider, no 💡 paragraph).

## Copy
- Title: "דוגמאות בהסבר"
- Note: "אחרי טעות: דוגמה מהחיים, מתחת לשלבים"

## Interaction Flow
Tap the switch → it flips immediately, saved to the child's settings; the next explanation follows it.

## Accessibility / RTL notes
`role="switch"` + `aria-checked`, visually-hidden label, like the read-aloud row. No numbers.

## Acceptance Criteria Check
1 yes · 2 yes (default by grade number) · 3 yes (effective value for the chosen grade) · 4 yes (stored on
the child, explicit value wins) · 5 yes (only the analogy is dropped).

## Open Questions
None.

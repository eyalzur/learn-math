# Kids practice & result — Design
Preview: https://claude.ai/artifact/7dNEa5XhxU9mSq7AQsQdkc (approved for "עלית רמה"; stayed/100 revised per notes).

## Screens / States
- Practice, wrong: white dock (radius 26 top, shadow, max 480, safe area) — professor 84px at the start
  edge rising above the dock, bubble beside, wide "הבא" under the bubble. Content gets bottom padding 170px.
- Practice, right: dock transparent, professor + bubble only.
- Result card: professor on top, ring (track + fill animated to the score), score and "N/10 נכונות" inside,
  headline, sub-line in its own line ("stay": pink pill), level pills קלה/בינונית/קשה (current marked, done ✓),
  "ציון בנושא N". Dock: "לשיעור הבא · רמה X" + "חזרה לנושאים".
- Tones: up (pink glow + 8 sparkles), perfect (gold ring, gold glow, gold sparkles), stay (soft glow, thumbs-up),
  down (lavender ring). All motion off under reduced motion.

## Copy
"עלית לרמה X!" · "נשארת ברמה X" / "8 נכונות בשיעור הבא — ועולים!" · "נשארת ברמה קלה" / "בשיעור הבא זה יהיה קל יותר!" ·
"חוזרים לרמה X" / "כדי לחזק את הבסיס." · "אלופים!" / "הצלחת ברמה הקשה ביותר." · "תרגלת ברמה X" /
"הרמה שלך בנושא נשארת Y." · "ציון בנושא N" · "N/10 נכונות".

## Accessibility / RTL notes
Ring is `role="img"` with "ציון N, C מתוך T נכונות"; `N/10` in `<bdi dir="ltr">`; level list `aria-current="step"`.

## Acceptance Criteria Check
1–7: yes (preview, WebKit + Chromium, 390×844 and 390×664, no horizontal scroll).

## Open Questions
None.

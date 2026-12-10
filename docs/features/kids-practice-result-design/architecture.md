# Kids practice & result — Architecture
- `src/components/Practice.tsx`: prop `dock` — hides the answer-row "הבא" and renders `.practice-dock`
  (reaction + button) when feedback is shown. Default off: the old app is unchanged.
- `src/cloud/ChildApp.tsx`: passes `dock`.
- `src/cloud/LevelResult.tsx`: new markup (`.kr*`), `levelMessage` → {title, sub}, `toneFor` → up/perfect/stay/down;
  stay mood `thumbs`.
- `src/cloud/kid-screens.css`: dock, result card, tones, sparkles, reduced motion.
- Preview: `previews/kids-practice-result/`.

## Implementation Notes
As planned. Version bump (feature).

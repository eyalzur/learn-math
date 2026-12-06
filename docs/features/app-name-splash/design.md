# חשבונדו — Design

## Overview
A full-screen splash over the kids' app for 1.2 seconds on every opening: the name and the professor
on the map's own sky and grass, then a short fade into the app (which loads underneath meanwhile).
The name goes into the shortcut and the title of both apps.

## Screens / States
**Splash** (kids' app, `/next/`, covers everything):
- Background: the map's campus sky (same picture as the map's top) fading into its grass.
- "חשבונדו" centred a little above the middle, very large (3–4.5rem, scales with width), bold, in the
  map's ink colour with a white outline so it reads on the sky.
- Under it the professor (≈150px wide), standing on the grass.
- Timeline: 0ms the name pops in (420ms, slight overshoot); 120ms the professor rises in; 540ms he
  waves once; 950ms everything fades (250ms); 1200ms gone, the app is there.
- Reduced motion: no pop, rise, wave or fade: the splash shows and goes.

**Home-screen shortcut and title:** kids "חשבונדו"; parents "חשבונדו — הורים".

Preview: https://claude.ai/artifact/54jgLWQLmP6Nsngt7vu6nt

### Round 2 (user, 2026-12-06)
"החשבון דו כאילו כתוב בצורה מכוערת... הספלש סקרין צריך להיות מדהים", and the professor should be
able to grab his head, jump, be happy, be sad and say hello; on the splash he waves and talks.
- **Professor poses** from one Gemini pose sheet (`assets/ai-art/gemini/professor/poses-1.jpg`,
  user's choice: poses + motion now, a full sprite sheet later): hello (two frames: hand and mouth
  move), talk, happy, jump, sad, "oh no" (hands on head), idle, cut on one canvas and baseline
  (`src/assets/world/professor/*.webp`), played by a reusable `Professor` component with a CSS
  motion per mood.
- **Wordmark:** real letters (user's choice, so the Hebrew is always right) in Playpen Sans Hebrew,
  one colour per letter, white outline and a stacked shadow; the letters drop in one after another
  and bob. Math signs drift up around it.
- **Splash:** the wordmark over the professor, who rises in, waves and talks with a "שלום!" bubble,
  standing on the grass with a shadow. 1.5 seconds (the top of the user's 1 to 1.5s).

## Copy
- Splash: "חשבונדו" · the professor's bubble: "שלום!"
- Kids' shortcut / title / manifest name: "חשבונדו"
- Parents' shortcut / title / manifest name: "חשבונדו — הורים"

## Interaction Flow
1. The child taps the app → the splash appears at once.
2. After 1.2s it fades and the app is underneath (profile creation, or the map, as before).
3. The splash is not tappable and does not come back until the app is opened again.

## Accessibility / RTL notes
- The splash is `role="status"` named "חשבונדו"; the professor image is decorative (`alt=""`).
- Hebrew in HTML (not SVG), so the WebKit letter-spacing trap does not apply; `letter-spacing: 0`
  anyway for the large type. Checked in Chromium and WebKit at 390×664.

## Acceptance Criteria Check
- 1 (name + professor on the map background): yes.
- 2 (about 1.2s, once per opening): yes — 1200ms, mounted once with the app.
- 3 (reduced motion): yes — no movement.
- 4, 5 (names): yes — manifests, `apple-mobile-web-app-title` and `<title>` of both apps.
- 6 (lands where it did before): yes — the app renders under the splash unchanged.
- 7 (fits 390×664, Chromium + WebKit): yes — checked in the preview.

## Open Questions
None.

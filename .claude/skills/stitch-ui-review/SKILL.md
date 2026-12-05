---
name: stitch-ui-review
description: Generate UI redesign mockups for a learn-math screen using Google Stitch (stitch.google.com, Gemini's AI UI-design tool) via Claude in Chrome - prompt it with the current screen plus context, iterate, show the user a before/after. First run 2026-11-22 (5 screens) - UI/flow facts are recorded in section 2a below. Use when the user asks to "use Stitch to improve the UI", "try Google Stitch on this screen", or wants AI-generated mockups specifically from Stitch (not Gemini chat - for that use gemini-ui-review).
---

# Stitch UI mockup pass

Stitch takes a text prompt (plus an optional reference image) and generates one or more UI screen mockups, lets
you iterate with follow-up prompts, and exports a chosen screen (image, and depending on the product, Figma/code).
This skill drives it the same way `gemini-ui-review` drives Gemini chat: screenshot the real screen, prompt Stitch
for an improved version, bring the result back as direction (not pixels to copy), then build the change for real
in this app's own React/CSS and show the user a before/after.

**Read `gemini-ui-review`'s header first** - the same project facts apply here: Hebrew, RTL, three real kids
(מיקה 7 still learning to read, רותם grade 6, עומר grade 8), no ads/accounts/purchases, static GitHub Pages site.
CLAUDE.md's "כיווניות (RTL)" section is non-negotiable; Stitch will not know this app's RTL rule and any layout
it proposes must be checked against it before it influences real code.

## 2a. Driving Stitch (learned on first run, 2026-11-22 - verify still true, UI may change)
- URL: stitch.google.com (not `.withgoogle.com`). Single prompt box on the homepage, with an **App/Web toggle -
  pick Web**, since this is a browser app. Send button is a round arrow, bottom-right of the box, disabled
  (lighter) until there's text.
- **Already signed in to the user's own Google account in that Chrome profile** - no account-switch UI was
  needed or tested. If no account is signed in at all, stop and tell the user (don't sign in yourself, same rule
  as Gemini chat).
- First prompt creates a named project: a generated style system (colors/type/button samples) plus the first
  screen. Each later prompt in the same project thread adds one more screen to the canvas, with 3 follow-up
  suggestion chips offered after each.
- **No reliable single "done" element.** Poll with `wait` + `screenshot` every ~8-10s; treat it as finished when
  the chat shows an "N Screens created" line (loading dots gone) and the canvas card's content has settled across
  two consecutive checks. Each generation took roughly 45-75s.
- **Image upload (the "+" menu's "Upload Files") did not work via browser automation** - clicking it leaves no
  persistent `<input type="file">` in the DOM (checked via JS query), so `file_upload` has nothing to target.
  **Fall back to describing the screen in text only** - do not spend time retrying the click. Untested
  alternatives for a future attempt, in order of promise: drag-and-drop onto the canvas, a CDP-level
  file-chooser intercept. Don't assume either works without checking again.
- **No usage limit was hit** across 5 generations in one session (unlike Gemini Pro's daily cap) - not proven
  absent, just not encountered yet. Watch for one anyway and apply `gemini-ux-review`'s stop-and-resume rule if
  it appears.
- **Export menu**: AI Studio, Figma, MCP, Netlify, Lovable - no plain "download image" or "export code files"
  option. Since output here is direction-only anyway, skip the export menu entirely and capture mockups with the
  `computer` tool's `zoom` + `save_to_disk` on the canvas card (cards taller than the viewport need "zoom to
  selection" after clicking the card first).
- **Stitch renders real coded screens, not an image-diffusion model** - unlike Gemini chat's mockups, Hebrew text
  it generates can come out correctly ordered/unmirrored. Still never copy generated text into the app (see
  section 3) - it's still Stitch's invented copy, not this app's actual data-file text, and still needs the same
  human check for RTL/layout correctness Gemini mockups get.

## 0. Ask the user first (one AskUserQuestion)
1. Scope: which screen/topic, or "whatever you think needs it most."
2. OK to upload a screenshot to Stitch (a Google service)? Same minimal-disclosure rule as `gemini-ui-review`
   section 0.3 - no real student names, nothing from `server/README.md`.
3. What to do with the result: direction only for a hand-built React/CSS change (recommended, see section 4), or
   just show the mockup to the user with no build.

## 1. Screenshot the current screen
Same as `gemini-ui-review` sections 1 and 2b: clear `localStorage` for a neutral shot, reach the screen by
clicking through React state (no URL routes), use CDP device-metrics override for a true phone render, save under
`docs/design/stitch/before/`.

## 2. Prompting Stitch
Context first, same shape as `gemini-ui-review` section 3's context line: "a Hebrew-language, right-to-left web
app that helps three kids (ages 7, grades 6 and 8) practice math," stack, and the hard constraint that math
expressions must stay left-to-right inside the RTL page even though Stitch itself will likely render everything
LTR and in English - treat its output as layout/spacing/hierarchy direction only, never as literal copy or
literal direction.
Ask for the specific screen, describe the real elements on it (don't let Stitch invent new app structure unless
that's explicitly the point), and ask for 2-3 variations rather than accepting the first one.

## 3. Bringing it back
- Save what Stitch produced under `docs/design/stitch/` (images; a Figma link if one was given, just as a link,
  not an embed).
- **Never copy generated text/Hebrew into the app.** Same rule as `gemini-ui-review` section 3 - the real Hebrew
  copy comes from this app's own data files, typed directly.
- Note in `docs/design/stitch/NN-<screen>.md` what Stitch suggested and "our filter" (take/later/skip), same
  table shape as `gemini-ui-review` section 6.

## 4. Building it
Same approach as `gemini-ui-review` section 6: rebuild the direction in this app's real HTML/CSS/React (per-area
flag via `templates/uiFlags.ts`, copied from `gemini-ui-review` if useful) rather than shipping any Stitch-exported
code or image as the final UI - it needs to work with real Hebrew/RTL content and stay in sync with the app.
Run `npm run build && npm run lint && npm run test:e2e` before calling it done.

## 5. Showing the user
Build a standalone preview page per CLAUDE.md section 3 and give the four required review fields -
**איפה / איך / מה אמור לקרות / מה לשפוט** - exactly like every other review request in this project, including a
design-exploration one. A change the user approves still goes through a feature branch and PR, never straight to
`main`.

---
name: gemini-ui-review
description: Screen-by-screen UX/UI polish pass for the learn-math app using Gemini (gemini.google.com in the user's Chrome) as an outside art director - critique per screen, full-screen target mockups, standalone icons/illustrations cut out for the app, each change behind a per-area flag with before/after sheets for the user, then made default. Adapted from a games-project skill (Nov 2026) for this Hebrew RTL kids' math app. Use when the user asks to "use Gemini to improve the UI/UX", "polish the look", or wants AI design critique and mockups for an app's screens.
---

# Gemini UI review pass

Gemini reviews each screen like an art director, draws a target mockup and standalone assets; you filter its advice,
build the changes behind a flag, and show the user before/after sheets. Results live in `docs/design/gemini/*.md`
(separate from `docs/features/` - this is a design-exploration tool, not a `feature` pipeline run; if a change from
here actually gets built, it should still go through `feature`/`designer`/`developer` so it gets a proper spec,
branch and PR like everything else in this repo).

**This app is not what the skill was learned on.** Hebrew, RTL, three real kids (מיקה 7 - still learning to read,
רותם 6th grade, עומר 8th grade), no ads, no accounts, no purchases, no app store - static GitHub Pages site plus one
small Cloud Run server. Read CLAUDE.md's "כיווניות (RTL)" section before accepting any layout suggestion from
Gemini: this project has broken left-to-right/right-to-left mixing three times already (Hebrew sentence vs. math
expression), and Gemini's mockup will not know that rule exists.

## 0. Ask the user first (one AskUserQuestion, 4 questions)
1. Scope: one screen/topic first / several in phases / a specific pain point the user named.
2. Gemini's role: critique only / critique + icons-illustrations / critique + full mockups ("a mix" is fine).
3. OK to upload screenshots to Gemini (a Google service)? Minimal disclosure only: the screenshot, that it's a
   kids' Hebrew math-practice web app, the stack (React + TypeScript + Vite), the target look. Never real student
   names in the prompt text (say "a 7-year-old student", not "מיקה"), never anything from `server/README.md`
   (service accounts, project id, endpoints).
4. Rollout: per screen behind a flag with before/after screenshots (recommended), batch per phase, or all at once.
Also ask once for permission to download Gemini images (prohibited without it). Use your own Gemini account
(Pro); check the account before every prompt; never sign in, and never buy anything.

## 1. Before screenshots
- Shoot every screen at phone size from the dev server (`npm run dev`) or a built `dist/` served over plain HTTP
  (see 2b - this app has no `?shot=` deep links, screens are reached by clicking through StudentPicker →
  TopicPicker/LevelPicker → Practice → Result/History).
- Save PNGs to `~/Downloads/learn-math-gemini/before/`; make 540x960 JPEGs inside the repo
  (`docs/design/gemini/before/`) for upload: the browser upload tool rejects files outside the session's folders.
- **A real session carries real progress data.** `localStorage` (`progress.ts`, `adaptiveProgress.ts`) remembers
  each student's history, so a used browser profile's screens show real streaks/levels reached, not a neutral
  first run. Clear `localStorage` for a fresh, neutral shot (and to see first-visit behavior); never shoot a real
  parent/teacher device without asking, and keep any "real data" screenshots out of git.
- This app has no ads and nothing to accidentally tap into a purchase - skip that whole concern.
- Crop any browser chrome out of the shot before looking at it.

## 2. Driving Gemini (Claude in Chrome)
- Account rule (user's standing instruction): use your own Gemini account (Pro); check the account before every
  prompt; never sign in, and never buy anything. Pick it with Gemini's account switcher or its
  `https://gemini.google.com/u/N/app` path, then confirm the email shown in the account menu before each prompt
  (other `/u/N` paths are other accounts: do not use them). Never sign in, sign out or type a password: if the
  account isn't signed in, stop and tell the user. Choose the Pro model in the model picker.
- Upload: click the "Upload and tools" (+) button, then tag the input whose accept is short and contains image
  (`image/*,video/*`) with an aria-label via JS, `find` it, and `file_upload` to it. The first long docs-only input
  fails with "Error code = 7 ... ProcessFile". Several images per message work.
- Type: `document.execCommand('insertText', false, text)` on `rich-textarea .ql-editor`; send with
  `button[aria-label="Send message"]` (wait ~1.5 s after an upload so the button enables).
- Read: last `model-response` innerText, in slices of ~1800 chars (tool output truncates; replace `=&?` or the
  output can be blocked as query-string data). Keep each JS call under ~25 s (CDP timeout), poll in loops.
- **The response element is not always `model-response`.** On some builds the live answer renders in
  `response-container` (with an empty `pending-response` alongside) and `model-response` stays at 0 for the whole
  generation, which looks exactly like a stall. Probe first: list tag names matching response/message/turn, then
  read whichever one exists. Poll `response-container` and treat "no Stop button + non-empty text" as done.
- **Two images per message, not four.** Four screenshots in one message can stall for minutes and produce zero
  characters; the same prompt with 2 answers in ~25 s. Split the set into pairs.
- Fresh chat every 3-5 messages (chats stall). Don't reload repeatedly: Google can show a CAPTCHA (user's job).
- If screenshots time out the Chrome window is asleep/hidden: JS still works; ask the user to wake it if needed.

## 2b. Shooting this app (no routes, React state only)
- Screens live in React state, not the URL, so every screen has to be reached by clicking. Write one CDP driver
  that takes a JSON list of steps (`{click|eval, wait, id}`) and walks the app in a single headless session;
  re-running from the top for each screen is slow but reliable.
- **Match click text exactly before falling back to `includes`.** A loose text match can hit the wrong student
  card or topic tile and silently walk the wrong screen. Also filter to `offsetParent !== null` so hidden elements
  are not clicked.
- Pick a specific student + topic + level combination per screenshot and write it down, so "the Practice screen"
  screenshot is reproducible (e.g. רותם → שברים עשרוניים → קל).
- **Headless `--screenshot` ignores the viewport meta** and lays out at desktop width, clipping every shot, and
  `--window-size` with `--force-device-scale-factor=2` double-scales it. Use CDP
  `Emulation.setDeviceMetricsOverride` (430x932, deviceScaleFactor 2, mobile true) for a true phone render.
- A dev server pinned to HTTPS with a self-signed cert breaks the browser tools ("Frame is showing error page").
  Build once and serve `dist/` over plain HTTP instead.

## 3. Prompts (verbatim shapes that worked elsewhere - adjust for this app)
Context line first: "a Hebrew-language, right-to-left web app that helps three kids (ages 7, in 1st, 6th and 8th
grade) practice math"; stack ("React + TypeScript + Vite, plain CSS, no game engine"); target "clear and
encouraging for a child, not a demo project - real kids use this daily." Mention explicitly: **the page is RTL but
any math expression inside it must read left-to-right** - this is a hard constraint, not a style choice, so ask
Gemini to treat it as a given rather than something to "fix."

Per screen: "As a UI/UX art director for a kids' educational app on a portrait phone, a short numbered list, most
impactful first: (1) what looks confusing or unclear for a child this age, (2) too small to tap / badly placed,
(3) hierarchy and composition, (4) missing elements an app like this should have. Concrete, a list. Then describe
one improved target mockup in a few lines, and list up to 3-5 standalone icons/illustrations."

Mockup: "Draw that improved target as one image: a portrait 9:16 phone screenshot of this same app (list the real
elements, but do not try to render the actual Hebrew text - use placeholder blocks or English labels instead,
since generated Hebrew text is usually wrong), friendly 2D app illustration style, no other readable text."
Asset (one per message): "one 2D app icon/illustration in exactly the style of your mockup: <object>, standalone,
centered, plain pure white background, no text, no shadow."
Second pass: after restyling several screens, send the new versions and ask only for "the 3-5 most impactful
remaining fixes" per screen.

**Never copy Hebrew text out of a generated image into the app.** Treat every mockup as layout/style/spacing
direction only - the actual Hebrew copy stays whatever the app's data files already say, typed directly, not
read off an image.

## 4. Downloads (shared ~/Downloads, several sessions may run this at once)
- `touch <scratchpad>/dl.marker` right before each download click; take only `Gemini_Generated_Image_*` files newer
  than the marker (`find ~/Downloads -maxdepth 1 -newer marker`), LOOK at the image before moving it, never move a
  file you didn't request. Downloads can lag 30-60 s.
- Download: open the image, click "Download full-sized image" (top right of the viewer, or the inline button in
  the last model-response). Full size is 768x1376 for 9:16.
- A JS `img.click()` opens the FIRST image of the chat, not the newest: use the download button inside the last
  model-response, or click the newest image by screen coordinates.
- Gemini sometimes draws a "standalone icon" with UI under it, or gets a detail wrong: crop before cutting out,
  and re-ask when a detail matters.
- If nothing arrives, Chrome blocked automatic downloads: the user allows gemini.google.com. Fallback: `zoom` with
  save_to_disk on the viewer (lower resolution, fine for small icons).
- Keep the originals in `assets/ai-art/gemini/` (mock-NN-<screen>.jpg, <area>-<object>.jpg).

## 5. Cut-outs
`python3 scripts/cutout.py in.jpg out.webp [max_px]` (copy from this skill): removes only white connected to the
image border (white details inside the object stay), soft edge ramp, trims, pads, WebP with alpha.
Check every cut-out on a dark background before use - compositing it in code and printing `max edge alpha` turns
"does it have a halo" into a number instead of a judgement call.
- **Near-white detail that touches the border survives as bright specks.** For dark artwork, clear fully-opaque
  pixels with `min(rgb) > 205` and `np.ptp(rgb) < 28` after the cutout (NumPy 2 removed `arr.ptp()`; use
  `np.ptp(arr, axis=...)`). Only safe when the art itself is dark and saturated.
- **Prefer "keep the largest connected blob" over pixel filtering** when the art has pale decoration running off
  the edge. Drop pale pixels, THEN label connected components and keep only the one touching the main object.
- **Size dilation against the gaps INSIDE the object, not the ones outside.** Always look at the result - the blob
  count the script prints does not tell you WHICH blob went.
- A "standalone" result often comes back landscape with the object centred; that is fine, the cutout trims it.

## 6. Building it
- Per-area flag: copy `templates/uiFlags.ts` (`ui2(area)`, `?ui2=practice,history` or `all`, remembered in
  localStorage, `APPROVED` list makes an area default). Old look stays untouched when the flag is off.
- **Prefer live DOM over the generated image when the asset is UI.** A generated mockup is direction, not a final
  asset: rebuild it in HTML/CSS so it translates with the app, costs no bytes, works with real Hebrew text and
  RTL, and cannot go stale against the real UI. Ship generated art only for things that are genuinely illustration
  (empty states, decorative icons) - never for anything containing text.
- **Expect to reject some of it, and write down why.** Gemini will sometimes suggest things that don't fit a kids'
  Hebrew app (a rebrand, English-only iconography, layouts that assume LTR). Keep a take/later/skip table in the
  notes so the reasoning survives.
- Filter Gemini's advice against this project's actual constraints: keep colour-blind-safe pairs (blue/red beats
  green/red); keep text short enough for מיקה to read or to be read aloud (CLAUDE.md: she's still learning to
  read); any RTL/LTR suggestion must be checked against CLAUDE.md's RTL section, not taken at face value.
- **Match the illustration's size to its container.** A full-screen empty state takes ~160px; the same image in a
  smaller slot needs ~72px or it dominates. Check the size class actually exists in the CSS used.
- **An error is not an empty state.** "No questions left" gets an illustration; a real error does not - a picture
  over a problem reads as decoration.
- Motion: CSS only, and always off under `prefers-reduced-motion`.
- Run `npm run build && npm run lint && npm run test:e2e` before calling anything done (per CLAUDE.md section 4).

## 7. Showing the user
- Build a standalone preview page per CLAUDE.md section 3 (not a guided tour of the live app) and give the four
  review fields: **איפה / איך / מה אמור לקרות / מה לשפוט** - this review-request rule has no exception, including
  for a design-exploration pass like this one.
- Before/after sheet per phase (`templates/contact-sheet.py`), inline and in the repo.
- Notes per screen in `docs/design/gemini/NN-<screen>.md`: Gemini's points, the mockup path, "Our filter"
  (take / keep / later / skip). One commit per phase.
- Nothing from this skill ships directly to `main`: a change the user approves still goes through a feature
  branch and PR like every other change in this repo (CLAUDE.md section 2).


## Downloads when other sessions use Gemini too
Gemini reuses Gemini_Generated_Image_* names across chats and other sessions download at the same time. Save from
the page instead: `a=document.createElement('a'); a.href=img.src; a.download='learn-math-<name>.png'; a.click()`
on the last response's image (Chrome may ask the user once to allow multiple downloads). Never move a
Gemini_Generated_Image_* file without looking at it; put back anything that isn't yours.

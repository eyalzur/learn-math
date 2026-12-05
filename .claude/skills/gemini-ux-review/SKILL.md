---
name: gemini-ux-review
description: Learning-experience review of the learn-math app with Gemini (gemini.google.com in the user's Chrome) acting as an outside educational-app/UX designer who has never seen it. Share a data pack plus screenshots of a practice flow, ask what it would change about the experience, drill into the best points, collect ideas for further development, then filter it and bring the user a short report with questions and options to pick from. Nothing is built until the user picks. Adapted from a games-project skill (Nov 2026). Use when the user asks for a "Gemini UX review", "ask Gemini what to change in the learning flow", or "get development ideas from Gemini" (not visual polish - for that use gemini-ui-review).
---

# Gemini UX and learning-experience review

Gemini plays the part of an experienced educational-app designer who has never seen this app. You give it
everything it needs to judge the experience (the curriculum, the adaptive-difficulty logic, the flow,
screenshots), ask focused questions, push back on vague answers, and come away with: what to change now, what to
try next, and ideas for later. The user decides; you only bring options.

Driving Gemini, the account rule, uploads, reading answers and stalls: follow `gemini-ui-review` section 2 exactly
(your own Gemini account only and checked before every prompt, Pro model, two images per message, fresh chat every
3-5 messages, never sign in, never buy, never solve a CAPTCHA). This skill makes no art, so there are no downloads.

**Pro has a daily limit.** If Gemini says the limit is reached, or switches model, stop. Save what you have and
resume after the reset time it gives, in a fresh Pro chat with a short recap. Never finish on a weaker model. Keep
prompts lean (two images per message, no re-uploads).

## 0. Defaults (ask only what the request left open)
Default: share all the non-sensitive data it can plus screenshots, ask Gemini about UX and the learning
experience itself, ask for further development ideas, and come back with questions and options. Ask only if
something is really open - e.g. whether a particular student's real difficulty data is OK to describe even
anonymized ("a 2nd-grade-level student" is fine; naming which kid is not).

## 1. Build the data pack (docs/design/gemini-ux/00-data-pack.md)
Share everything about the APP and the LEARNING DESIGN. Share nothing that identifies the real kids or exposes
server internals.
- Share: what the app is and who it's for (ages 7, grade 6, grade 8 - but describe them as "student A/B/C by
  grade," never by name), the subjects and grades covered, the core practice loop (pick student → topic/level →
  answer questions → get explained feedback → result), how adaptive difficulty works in general terms (gets
  harder after correct streaks, easier after a miss, resumes from last level reached), what "שיעור" (lesson) vs
  "תרגול" (practice) mode is, the notebook/"שלח למורה" feature and what it's for, known pain points, what was cut
  and why, and the roadmap already in CLAUDE.md's "מה פתוח".
- Never share: real student names (use "Student A, grade 1" etc.), anything from `server/README.md`
  (service account, GCP project id, endpoints, env vars), the GitHub repo URL, any identifying detail about the
  user or the kids. This follows a "Google as adversary" rule: minimal outside of the learning-design question
  itself.
- Keep it under ~1,500 words. Paste it as the first message, split in two if it's long, and ask Gemini to reply
  "ready" with 3 questions it would want answered before judging. Answer them.

## 2. Screenshots of the flow
- 8-14 shots that walk a first-time student's session in order: student picker, topic/level picker, a question
  on the practice screen, a correct answer's feedback, a wrong answer's feedback/hint, the result screen, history,
  and (if relevant to the review) the notebook "שלח למורה" screen.
- Shoot from the dev server or a built `dist/`, with `localStorage` cleared for a neutral first-run look (see
  `gemini-ui-review` sections 1 and 2b for shooting tips). Crop any browser chrome before looking at a shot.
- Put 540-wide JPEGs in `docs/design/gemini-ux/shots/` (the upload tool only takes files inside the session's
  folders). Number them in flow order and send them in pairs, each with one line of what the student is doing -
  note that most on-screen text is Hebrew, so say in English what it means rather than relying on Gemini to read
  it correctly.

## 3. The questions (in this order, one message each)
1. **First-session UX**: "Walk through these screens as a first-time student this age. Where would you hesitate,
   get confused, misread what to do, or give up? Numbered, worst first, with the screen number."
2. **Core learning loop**: "Judge the practice loop itself, not the visuals: is feedback on a wrong answer
   actually instructive (does it teach, or just announce 'wrong')? Is difficulty pacing right given this
   student's age/grade? Where is it discouraging or confusing? What would you change, smallest change first?"
3. **Motivation without gamification**: "This app has no points, streaks-as-pressure, badges, or rewards beyond
   seeing progress and correct answers. What, if anything, would make practice feel more rewarding for a child
   this age without turning into pressure or a dark pattern (no fake urgency, no loss-aversion tricks - these are
   real kids doing homework, not game-engagement targets)?"
4. **What would you change**: "If you could change only 5 things to make this better for a 7-14 year old
   learning math, what are they? Effort (S, M, L) and expected impact for each."
5. **Further development**: "Give 8-10 ideas for new features over the next months that would genuinely help a
   child learn math better (not engagement features). One line each, plus why it fits this app and this age
   group."
6. **Drill down**: pick the 3 most promising answers across 1-5 and ask for each: "Make this concrete: the exact
   screen/flow change, how a student discovers it, what could go wrong for a child this age, and how to check it
   actually helps."
Push back once on vague or generic answers ("be specific to this app and this age group: which screen, which
copy, which number").
Save every answer verbatim in `docs/design/gemini-ux/NN-<topic>.md`.

## 4. Filter (our judgement, written down)
Make a table in `docs/design/gemini-ux/review.md`: idea, Gemini's reason, our verdict (do now / try behind a flag
/ later / skip), effort, and why.
- Skip: anything that adds gamification pressure (streak guilt, fake timers, leaderboards, badges-as-currency),
  anything needing accounts, servers beyond the existing notebook server, or online/social features, anything
  that isn't age-appropriate for a 7-year-old who is still learning to read, and anything CLAUDE.md already rules
  out (API keys in the browser, the child ever waiting on the server for the existing explanation).
- Check each claim against the real app and CLAUDE.md's "מה פתוח" - Gemini often assumes something is missing
  when it already exists (e.g. adaptive difficulty, lesson-vs-practice mode).
- Keep this app's identity: quiet, no decoration competing with reading a math problem, short text for מיקה.
  Gemini drifts toward generic "gamified learning app" advice; keep what this app actually is.
- Expect to skip a fair amount of it.

## 5. Questions and options for the user
- At most 6 questions, highest impact first. Each one: the problem in one line (with the screen), and 2-4 options
  with effort, with the recommended one first, including "leave it as is" when that's fair.
- Add a short "ideas for later" list (one line each), and the skipped list with one-line reasons.
- The user is talked to directly here (no hub/team in this project) - use AskUserQuestion with the same
  questions, or a short written report if the options need more than a sentence each to compare.

## 6. After the user picks
- A picked change still goes through this repo's normal process: a product spec via the `feature` pipeline (or at
  minimum a design + architecture note) before code, a feature branch, tests, and a PR - never straight to `main`
  (CLAUDE.md sections 1-2).
- Build each picked change behind a flag (`templates/uiFlags.ts` in `gemini-ui-review` works here too), with e2e
  tests (`npm run test:e2e`).
- Note in `review.md` what was built, and what the user's own kids' reaction showed once they tried it.

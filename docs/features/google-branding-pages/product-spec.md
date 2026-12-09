# Home page and privacy policy (Google sign-in branding)

## Summary
Two public pages, so Google can verify the app's branding and show "חשבונדו" on the Google sign-in screen.

## Problem / Motivation
User, 2026-12-07, on the Google sign-in screen: "צריך שיהיה כתוב פה חשבונדו". The app name is set
(Firebase public-facing name and Google Auth Platform branding, 2026-12-07), but Google shows it only after
verifying the branding, which needs a home page and a privacy policy on the app's domain. User: "טוב, בואו
נעשה את זה." Contact email chosen by the user (2026-12-07): math.doctoric@gmail.com.

## User Stories
- As a parent signing in with Google, I see "חשבונדו", not a technical address.
- As a parent, I can read what the app keeps about my children and how to delete it.

## Acceptance Criteria
1. https://eyalzur.github.io/learn-math/about.html describes the app in Hebrew (and English), links to the
   kids' and parents' apps and to the privacy policy, and needs no sign-in.
2. https://eyalzur.github.io/learn-math/privacy.html lists exactly what is stored (parent: Google name and
   email; child: name, avatar, grade, settings, practice records; devices; payment dates and amounts), why,
   what is not done (no ads, no tracking, no sharing), where (Google Cloud; only question text to TTS), how
   to delete, and the contact math.doctoric@gmail.com — in Hebrew and English.
3. Every claim matches the code.

## Out of Scope
Google's verification itself and the domain verification (Search Console) — account steps, after merge.

## Open Questions
None.

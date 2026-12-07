# Home page and privacy policy — Design

## Overview
Two plain static pages in the app's colours, Hebrew first (RTL), an English section below (LTR) for Google's reviewers.

## Screens / States
about.html: title "חשבונדו", one-line lead, four features, two buttons (לאפליקציית הילדים / להורים), the
Google sign-in sentence, a link to the privacy policy. privacy.html: dated, sections מה נשמר · למה · מה
לא עושים · איפה המידע נשמר · מחיקה · יצירת קשר.

## Copy
As in public/about.html and public/privacy.html.

## Interaction Flow
Links only.

## Accessibility / RTL notes
`lang="he" dir="rtl"`; the English sections are `lang="en"`, LTR.

## Acceptance Criteria Check
1 yes · 2 yes · 3 yes (checked against src/cloud/server/types.ts, service.ts, ParentApp.tsx, server/src/synthesize.ts).

## Open Questions
None.

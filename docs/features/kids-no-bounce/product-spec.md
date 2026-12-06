# The kids' app does not bounce like a web page

## Summary
Scrolling in the kids' app stops at the top and bottom edges, as in an app, with no browser-style
rubber-band bounce.

## Problem / Motivation
User, 2026-12-06, with an iPhone screenshot of the map pulled past its bottom (empty grass and a pink
band under it): "הסקרול עוד עובד פה כמו בדפדפן, אני לא רוצה שזה יהיה."

## User Stories
- As a child scrolling the map, it stops at the end instead of stretching and showing an empty band.

## Acceptance Criteria
1. In the kids' app (`/next/`), the page does not overscroll (no bounce, no scroll chaining) at either
   edge, on every screen (map, practice, result).
2. Scrolling within the map still works normally.
3. The old app and the parents' app are unchanged.

## Out of Scope
Making the map itself shorter or not scroll.

## Open Questions
None.

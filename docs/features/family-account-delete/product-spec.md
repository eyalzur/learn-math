# Deleting the whole family account

## Summary
A parent can delete the whole family — every child and their records, the parents, and their Google
sign-ins — from the parents' app. On request, the same deletion can be run by an admin tool.

## Problem / Motivation
The privacy policy (docs/features/google-branding-pages) promises deletion. Only one child at a time could
be deleted. App stores require deleting an account from inside the app. User, 2026-12-08: "ברור שאפשרות
ראשונה, ואנחנו נעשה גם שבדרך השרת שאני אוכל לעשות את זה דרכך. ואז נוכל לכתוב גם וגם."

## User Stories
- As a parent, I delete my family's account myself, from the app.
- As the app's owner, when a parent emails, I have it deleted for them.

## Acceptance Criteria
1. The parents' app "פרטיות" screen says in short what is kept, links to the full policy, and has
   "מחיקת החשבון" explaining what goes (all children and progress, the Google sign-in; other parents too
   when there are; the children's devices disconnect) and that it cannot be undone.
2. Deleting takes a second step: the parent types "מחק"; until then the button is disabled; "ביטול" keeps everything.
3. After deleting: nothing of the family remains (household, children and their records, parents' links,
   open codes, the parents' Firebase users); the parent is signed out; the children's devices are back at the
   start screen; another family is untouched; signing in again starts an empty family.
4. An admin tool, given a parent's email, shows what would be deleted, and deletes it only with `--yes`.
5. The privacy policy names both ways.

## Out of Scope
Undo / a grace period.

## Open Questions
None.

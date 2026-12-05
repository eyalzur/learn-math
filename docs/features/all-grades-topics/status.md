# כל הנושאים החדשים — כיתות א׳ עד ח׳

57 נושאים חדשים: א׳ (6), ב׳ (3), ג׳ (9), ד׳ (9), ה׳ (9), ו׳ (7), ז׳ (9), ח׳ (5). כל נושא
אדפטיבי בשלוש רמות, עם רמזים, שלבים ואנימציית "איך פותרים?". אב-טיפוס:
`previews/all-topics/` (https://claude.ai/artifact/EL8dMZR6ihanLj9qynRh1Q).

## Progress
- [x] Product spec — product-manager — 2026-12-05
- [x] Design — designer — 2026-12-05
- [x] Architecture — tech-lead — 2026-12-05
- [x] Implementation — developer — 2026-12-05
- [x] Tests — qa — 2026-12-05 (551 e2e passed, unit ✓)

**Current phase:** done — מוזג ל-`main`
**Branch:** `feature/all-grades-topics`
**PR:** https://github.com/eyalzur/learn-math/pull/149 — מוזג 2026-12-05

## Decisions so far (user)
- 2026-12-05 — "כל הכיתות, כל הדברים, מה שכתבת בול ככה. תמציא אנימציות לכל דבר, אחר כך נעשה
  ריוויו להכל ביחד": the full topic list, all at once, review together.
- 2026-12-05 — grade א׳ "השוואת אורכים ומדידה": every object is measured in a unit that suits
  it (a cube train in cubes, pencils and ribbons in paper clips, rugs in steps); the picture
  draws the object in its own colour.
- 2026-12-05 — grade ב׳ "בעיות בשני שלבים": told with cubes, not a number line.
- 2026-12-05 — "מעולה. תמזג.": yes to the four recommendations below, and approval to merge once green.
- 2026-12-05 — fractions: a fraction key on the number pad (option 2), only in topics that
  need it — the user accepted the recommendation: grade ד׳ and up, fraction topics only
  (equivalence, simplifying, different denominators, comparison); grade ג׳ keeps `?/9`.
  Equivalent fractions count as right unless the question asks to simplify. Mock:
  `previews/fraction-pad/` (https://claude.ai/artifact/YRX5fHWscXPSxZDeYiBRsk).

- 2026-12-05 — negative numbers in Hebrew text are isolated ("לפני −6", reported on the preview).
- 2026-12-05 — comparison animations ("מה גדול / קטן יותר") show both numbers on the line and
  walk from 0 to them, ending on the reason (user: "צריך לראות גם את 85 על ציר המספרים").
- 2026-12-05 — screen size: with 8 grades and up to 13 topics the grade and topic screens no
  longer fit one phone screen. User: "i do not want the old app at all" — the old app (root
  address) is to be removed and `/next/` becomes the only kids' app. Until then the old app's
  grade and topic screens simply scroll (the no-scroll rule is dropped for those two screens).
  This PR merges first; removing the old app is a separate feature (BACKLOG), starting with
  the server setup.

## Open questions / blockers
None. (Settled 2026-12-05 with "מעולה. תמזג.": minus key only in topics with negative answers;
new grades ג׳ ד׳ ה׳ ז׳ on the home screen; 10 frozen questions per level; "נכון, אבל אפשר
לצמצם עוד" is wrong only in "simplify" questions.)

## Docs
- [Product spec](./product-spec.md)
- [Design](./design.md)
- [Architecture](./architecture.md)
- [Tests](./tests.md)

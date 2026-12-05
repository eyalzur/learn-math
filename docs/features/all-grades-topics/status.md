# כל הנושאים החדשים — כיתות א׳ עד ח׳

57 נושאים חדשים: א׳ (6), ב׳ (3), ג׳ (9), ד׳ (9), ה׳ (9), ו׳ (7), ז׳ (9), ח׳ (5). כל נושא
אדפטיבי בשלוש רמות, עם רמזים, שלבים ואנימציית "איך פותרים?". אב-טיפוס:
`previews/all-topics/` (https://claude.ai/artifact/EL8dMZR6ihanLj9qynRh1Q).

## Progress
- [ ] Product spec — product-manager
- [ ] Design — designer
- [ ] Architecture — tech-lead
- [ ] Implementation — developer
- [ ] Tests — qa

**Current phase:** prototype — ממתין לריוויו של המשתמש על דף התצוגה
**Branch:** `feature/all-grades-topics`
**PR:** not opened yet

## Decisions so far (user)
- 2026-12-05 — "כל הכיתות, כל הדברים, מה שכתבת בול ככה. תמציא אנימציות לכל דבר, אחר כך נעשה
  ריוויו להכל ביחד": the full topic list, all at once, review together.
- 2026-12-05 — grade א׳ "השוואת אורכים ומדידה": every object is measured in a unit that suits
  it (a cube train in cubes, pencils and ribbons in paper clips, rugs in steps); the picture
  draws the object in its own colour.
- 2026-12-05 — grade ב׳ "בעיות בשני שלבים": told with cubes, not a number line.
- 2026-12-05 — fractions: a fraction key on the number pad (option 2), only in topics that
  need it — the user accepted the recommendation: grade ד׳ and up, fraction topics only
  (equivalence, simplifying, different denominators, comparison); grade ג׳ keeps `?/9`.
  Equivalent fractions count as right unless the question asks to simplify. Mock:
  `previews/fraction-pad/` (https://claude.ai/artifact/YRX5fHWscXPSxZDeYiBRsk).

## Open questions / blockers
- Minus key for negative answers (grade ז׳, some ח׳) — recommended: shown only in topics that need it.
- New grades ג׳, ד׳, ה׳, ז׳ on the home screen — recommended: all of them.
- Written levels — recommended: freeze 10 questions per level from each generator.
- Open on the fraction mock: is "נכון, אבל אפשר לצמצם עוד" an error or only a note; does the key need a written label.

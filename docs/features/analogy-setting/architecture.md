# Analogy setting — Architecture

## Overview
`ChildSettings.analogies?: boolean` on the server; absent means "by grade". The kids' app computes the
effective value for the chosen grade and passes it to the settings dialog and to `Practice`, which drops
the analogy from the explanation bundle (screen and speech) when it is off.

## Affected Files / Components
- `src/cloud/server/types.ts` — `ChildSettings.analogies?: boolean`.
- `src/cloud/server/service.ts` — `childSetSettings` accepts a boolean `analogies`.
- `src/data/analogyDefault.ts` (new) — `analogiesOnByDefault(gradeId)`: grade number < 6.
- `src/lib/settingsVisibility.ts` — `analogies` / `onAnalogiesChange` in `SettingsValues`, `hasAnySettings`.
- `src/components/SettingsDialog.tsx` — the 💡 row.
- `src/components/Practice.tsx` — prop `showAnalogy` (default true); when false the bundle's
  explanation loses its analogy before render and speech.
- `src/cloud/ChildApp.tsx` — effective value, settings props, `showAnalogy` to `Practice`.
- `api/test/service.test.ts` — stores/ignores the field.

## Data / State Changes
New optional field on stored child settings; old records have none → by grade.

## Technical Approach
Effective = `settings.analogies ?? analogiesOnByDefault(grade.id)`. Practice: `bundle = showAnalogy ? b :
{ ...b, explanation: { ...b.explanation, analogy: undefined } }`.

## Edge Cases
Unknown grade id → on. A non-boolean patch value is ignored.

## Risks / Tradeoffs
One explicit value for all grades (not per grade): simpler, matches "by settings".

## Open Questions
None.

## Implementation Notes
Built as planned. The settings row reuses the read-aloud row's markup (`read-aloud-setting` + switch) with an
extra `analogies-setting` class. Stacked on `feature/g8-collect-terms-no-analogy` (which made `analogy`
optional). Version 1.83.0.

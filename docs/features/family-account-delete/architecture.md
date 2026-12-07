# Deleting the whole family account — Architecture

## Overview
One service function deletes a household; the parent's route and the admin tool both call it; the API then
deletes the parents' Firebase users.

## Affected Files / Components
- `src/cloud/server/service.ts` — `parentDeleteHousehold`, `familyByEmail`, `adminDeleteHousehold`, shared `deleteHousehold`.
- `src/cloud/server/types.ts`, `httpApi.ts`, `localApi.ts` — `parentDeleteHousehold()`.
- `api/src/app.ts` — `DELETE /parent/household`, optional `deleteParentLogin`.
- `api/src/auth.ts` — `firebaseLoginDeleter`; `api/src/index.ts` wires it (not in DEV).
- `api/scripts/delete-family.ts` — the admin tool (dry run unless `--yes`).
- `src/cloud/ParentApp.tsx` — `PrivacyScreen` replaces the draft privacy text.
- Tests: `api/test/service.test.ts`, `api/test/http.test.ts`, `tests/cloud/family-account-delete.spec.ts`.

## Data / State Changes
None; deletes `childIndex/<cid>` per child, `connectCodes/*` of the household, `parents/<uid>` per parent,
then `households/<hid>` with everything under it.

## Technical Approach
Children's indexes first (their devices are refused from then on), then codes, parents, the tree. The
Firebase user deletion ignores "user not found".

## Edge Cases
A second parent: deleted too (said in the copy). A failure half-way: running again finishes it (each step is idempotent).

## Risks / Tradeoffs
The Cloud Run service account needs permission to delete Firebase users (Firebase Authentication Admin).
The admin tool runs with the operator's own Google credentials.

## Open Questions
None.

## Implementation Notes
Built as planned.

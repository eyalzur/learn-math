# Power substitution — Architecture
- `src/data/legacyAnim.ts`: the `Ax² ± B` branch adds `A × x²-value ± B`; the generic `כמה זה … כאשר x`
  branch adds a powers-evaluated line and a products-evaluated line (deduplicated).
- `src/data/adaptiveExpressions.ts` (`squareSubstitution`): steps power → multiply (when A ≠ 1) → sum.
- `src/data/grade8.ts`: e7, m10, h6, h7 steps split the same way.
- Test: `tests/e2e/power-substitution-steps.spec.ts` (data-level, every fixed and 1500 generated questions).

## Implementation Notes
As planned. Version bump (fix).

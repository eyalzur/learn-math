# Expressions hard variety — Architecture
- `src/data/adaptiveExpressions.ts`: `hardMix` (5 variants); difficulty 5 = classic 25%, `hardMix` 75%.
- `src/data/legacyAnim.ts`: a general "פתחו וכנסו" branch after the classic one, using `openCollectLines`
  (reads integer or ½ multipliers, brackets with a coefficient, ± terms). The animation validator evaluates
  every line, so coefficient lines are drawn at the variable = 1 (only the variable's terms), free-number
  lines at 0 (the whole expression).
- Test: `tests/e2e/expressions-hard-variety.spec.ts` (data-level).

## Implementation Notes
As planned. Version bump (feature).

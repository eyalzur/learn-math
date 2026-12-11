# Analogy setting — Tests
- AC1+3 (the switch, default off from grade ו׳, on in ב׳) → `tests/cloud/analogy-setting.spec.ts` › "1+3".
- AC2+5 (untouched: ו׳ no 💡, ב׳ has it) → same file › "2+5".
- AC4 (switched on applies in ו׳, survives reload) → same file › "4".
- Server keeps the setting → `api/test/service.test.ts`.
Run: `npm run test:cloud`, `cd api && npm test`. Pass, 2026-12-11.

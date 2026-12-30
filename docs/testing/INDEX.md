# Testing docs index

One line per testing document. The binding test substrate/profile standard lives in
[`../contributing/testing-standard.md`](../contributing/testing-standard.md); the
measurement audits live in [`../contributing/`](../contributing/).

| Document | Scope | Status |
|---|---|---|
| [foundation.md](foundation.md) | What the CI .NET suite asserts by area; what stays out of CI (live game/Harmony) | Current |
| [web.md](web.md) | gk-web Vitest, coverage and Playwright commands and gates | Current |
| [probes.md](probes.md) | Test/probe HTTP API and snapshot assertions | Current |
| [player-pack-smoke.md](player-pack-smoke.md) | Player-pack smoke procedure | Current |
| [test-case-map.md](test-case-map.md) | gk-core test-case map: cost baseline, hot classes, selector behavior, triage rule | Baseline 2026-12-31; W2–W5 pending |
| [test-case-map/gk-core-cost-baseline.v1.json](test-case-map/gk-core-cost-baseline.v1.json) | Machine-readable project/class/top-case cost + ownership join | Generated baseline, regenerate with `tools/test-map/build_test_map.py` |

Related audits (not in this folder):

- [`../contributing/test-burden-audit.md`](../contributing/test-burden-audit.md) — 2026-09-13 suite timing and the TRX-contention trap.
- [`../contributing/test-architecture-audit.md`](../contributing/test-architecture-audit.md) — SQLite memory-VFS mutex root cause and process sharding.
- [`../gk-tests-topology-reconciliation.md`](../gk-tests-topology-reconciliation.md) — why `gk-tests` is intentionally empty.
- Program plan: [`../../tasks/test-case-map-plan.md`](../../tasks/test-case-map-plan.md).

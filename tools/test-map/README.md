# test-map tools

Read-only generators for the gk-core test-case map. They never run tests and never
edit `gk-core`; they join evidence already on disk.

## build_test_map.py

Joins:

- `gk-core/tests/**/*.Tests.csproj` and `gk-core/tools/**/*.Tests.csproj` (static
  `[Fact]`/`[Theory]` markers),
- the newest `*.trx` under each project's `TestResults/`,
- dotnet console summary logs passed with `--console-log` (including agent-loop logs
  with `=== project.csproj` markers),
- `gk-core/scripts/verification-boundaries.v1.json`,
- `gk-core/tests/core-test-projects.v1.json`.

```powershell
python tools/test-map/build_test_map.py --json `
  --console-log tasks/reports/test-case-map/agent-run-20261230-partial.log
```

Outputs:

- committed compact baseline: `docs/testing/test-case-map/gk-core-cost-baseline.v1.json`,
- local full case dump + markdown summary: `tasks/reports/test-case-map/`.

TRX per-case durations are contended wall time for Data/Guard/E2E; the baseline carries
per-project `durationTrust`. Read `docs/contributing/test-burden-audit.md` before
treating them as isolated cost.

## tests/test_build_map.py

Unit tests for duration parsing, console/TRX parsing and registry group resolution:

```powershell
python tools/test-map/tests/test_build_map.py
```

The selector itself is **not** reimplemented here. Path → test selection stays owned by
`gk-core/scripts/verify-change.py`; use its `--plan-only --format json` output for
selection analysis.

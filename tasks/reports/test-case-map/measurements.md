# Test-case map — isolated cost measurements

Program: `tasks/test-case-map-plan.md` (v2), session `test-case-map-20261230-k7m2`.

All numbers below were measured on the shared development machine on **2026-12-31**, with the real
Git for Windows on `PATH` (the scoop `git` shim is broken for guard fixtures). A concurrent lane was
committing and occasionally building, so absolute walls carry host noise; the trustworthy comparison
is **same-class isolated filtered wall before/after a change**, not TRX class sums.

## Method (read before quoting a number)

- **Isolated filtered wall is authoritative.** One `dotnet test --filter FullyQualifiedName~Class`
  invocation per class, `--no-build` after an explicit build, wall clock around the process. xUnit
  runs the tests of one class sequentially; different classes in one assembly run in parallel, so a
  full-assembly TRX class duration is inflated by contention (the archaeology measured 20–230×).
- The testhost/start floor is roughly **1.5–3 s wall** even for a 130 ms class. Small differences
  under ~1 s between two runs are noise, not a speedup.
- Config is recorded per row. The agent dev loop (`scripts/test_changed.py` → `verify-change.py`) and
  CI shards use **Release**; some early probes used Debug and are labelled.
- Full-suite and full-Guard reruns are deliberately avoided for timing; the one full Guard number is a
  regression check, not a benchmark.

## T2.1 — top Data classes, isolated (Release, `--no-build`)

| Class | Tests | xUnit duration | Wall | Result |
|---|---:|---:|---:|---|
| `ExpeditionStoreTests` | 13 | 1 s | **2.7 s** | green |
| `AtomStoreTests` | 23 | 1 s | **2.8 s** | green |
| `ItemCardStoreTests` | 24 | 3 s | **4.9 s** | green |
| `DelveAttritionSettlementTests` | 44 | 2 s | **4.2 s** | green (shared `Lazy` catalog, V2.28) |
| `SpeciesImportRunnerTests` | 5 | 3 s | **5.2 s** | green (real corpus import) |
| `CreatureSpeciesImportCliTests` | 2 | 1 s | **3.3 s** | **1/2** — launch fixed in `f97eb11`; real-import case blocked by 864 stale generated species (V2.31) |

Debug probes of the same store classes were 3.2–5.9 s — same conclusion: none is genuinely slow in
isolation. The archaeology's large TRX sums for these classes were contention inflation.

### Other corpus/content verdict classes (Debug isolated)

| Class | Tests | Wall |
|---|---:|---:|
| `ActionCorpusRealContentQualityTests` | 3 | 1.8 s |
| `ActionCorpusImporterTests` | 11 | 2.3 s |
| `DropTableStoreTests` | 15 | 2.4 s |
| `AlmanacSeedTests` | 23 | 2.8 s |

All green under the exact default filter `Category!=DiskSemantics&Category!=Heavy` (the three
originally named classes: 29/29). No corpus class reaches the ~20 s Heavy threshold in isolation, so
none was retagged.

## Data shard plane (Release, 4 concurrent shard processes)

`scripts/test_sharded.py --project tests/FusionRpg.Data.Tests/...csproj --json` after the
`collect(extra_filter)` wiring fix (`f9e4411`).

| Profile | a | b | c | rest | Total | Verdict |
|---|---:|---:|---:|---:|---:|---|
| default filter (fast) | 476 / 34.5 s | 41 / 34.5 s | 83 / 34.5 s | 1262 / 86.2 s | **1862** | **all shards exit 0** |
| `--unfiltered` (full) | 478 / 34.4 s | 42 / 34.4 s | 83 / 34.4 s | 1341 / 91.6 s | **1944** | rest exit 1 |

The profile filter excludes **82** DiskSemantics/Heavy cases. The fast remainder is green while the
full remainder is red, so the full-only failures live in the excluded file/cold/content set.

## Guard classes (Debug isolated)

| Class / group | Tests | Duration | Wall | Note |
|---|---:|---:|---:|---|
| `CiWiringGuardTests` + `WorkflowExitCheckTests` | 9 | 131 ms | 1.5 s | after TRX/cache + `--unfiltered` line |
| + `CiPytestWiringTests` (post-CiLayout) | 19 | 130 ms | 1.9 s | parser IO converged to `CiLayout` (`8f0efd2`) |
| `RepoBoundaryGuardTests` | 11 | 4 s → 2 s | 5.6 → 4.6 s | one seeded git template (`29cec14`) |
| `TuningImmutabilityGuardTests` | 11 | 4 s → 3 s | 5.7 → 5.1 s | one init/config git template (`1600e1c`) |
| both git-template classes together | 22 | 3 s | 5.2 s | green |
| `VocabRenameTests` | 35 | 3.0 s | 4.8 s | persistent Python harness deliberately skipped |
| `DocCitationAuditTests` | 13 | 0.79 s | 2.0 s | same |
| `VerificationBoundaryWorkflowTests` | 59 | 1 m 00 s (TRX sum 60.6 s) | **62.0 s** | measured-skip on spawn batching (V2.32) |
| `VerificationBoundaryMappingRepairTests` | 4 | 0.41 s | 1.7 s | kept separate (distinct contract; avoid god-file merge) |
| Full `FusionRpg.Guard.Tests` assembly | 742 | 1 m 19 s | **80.6 s** | 736 pass / 6 known cross-session failures |

### VerificationBoundaryWorkflowTests cost breakdown (TRX `..._14_19_34_...trx`)

Per-test median **0.15 s**; the class is not ~50 expensive Python spawns. Interpreter/import floor
measured separately: bare `python -c pass` ~22–29 ms, `verify-change.py --help` ~99–134 ms,
`guard-verification-boundaries.py --help` ~89–94 ms (~60 calls ≈ 6 s startup total). Three real-repo
verdict cases are **37.4 s of the 60.6 s sum (62 %)**:

| Test | Duration |
|---|---:|
| `P6_the_real_registry_resolves_seedsmith_and_tuning` | 14.46 s |
| `Integrity_guard_passes_on_the_current_registry` | 11.51 s |
| `Planner_selects_only_the_socket_group_for_source_and_its_test` (cold first planner) | 11.44 s |

Later cached planner cases run ~0.98 s each. The remaining cost is the actual registry/integrity/git
work and per-fixture temp roots, not process startup; a shared persistent worker would save only the
~6 s startup while weakening the subprocess contract (exit codes, stderr, timeout, cwd, guard-copy
resolution) the class exists to pin. The selector runs this class only when `scripts/verify-change.py`
or its boundary lib/registry changes (`guard.verification-boundaries`); ordinary product edits select
the 2-test allocation-reader seam instead.

The six full-Guard failures are the pre-existing registry/guard-wiring debt
(`EnforcementRegistry` R1/R5/R8, `Guard_exits_zero_on_current_tree`,
`Native_packaging_commands_are_each_failure_checked`, `Every_row_points_at_a_file_that_exists`),
not the workflow-parser or fixture changes.

## End-to-end dev loop (`test_changed.py`, Release)

| Changed path | Selection | Tests | Wall | Exit |
|---|---|---:|---:|---:|
| leaf Lawn area file | focused | 21 | **16.0 s** | 0 |
| `src/FusionRpg.Core/Items/AffixFamilySeedFile.cs` | `core-area-items` → Items.Tests + allocation-reader Guard seam | 1470 + 2 | **21.3 s** | 0 |
| `src/FusionRpg.Core/Stats/StatSystem.cs` (broad) | `core-area-stats-owners` (~28 projects) | ActorHub 498 + ActorSurface 34 executed, then Atoms 1365/1 | 27.7 s to stop | 1 |

The broad Stats run is blocked by two foreign content/guard breaks, both now diagnosed and handed
off: the `progression.md` doc token (fixed in root `828f8b5`, `SpecChannelClaimTests` 2/2) and the
Atoms family-expand generated drift (V2.30) plus the species generated drift (V2.31).

## Cross-lane content drift found while measuring (not speed-code defects)

1. **Atoms family-expand:** `FamilyExpandGen --check` names stale
   `_family-expand.manifest.json`, `family-expand.g-evade.json`, `family-expand.g-precision.json`
   in `gk-data`; byte-for-byte test 1365/1. Likely input change in `power-scale.v3.json` (`5e4424e`)
   without regeneration. Repair: run `dotnet run --project ../gk-forge/tools/FamilyExpandGen` from
   `gk-core`, review, commit the three files in `gk-data`.
2. **Species import CLI:** after the apphost packaging fix (`f97eb11`), the tool reports
   **864 species stale** against `gk-data/packs/fusion/data/generated/creatures` and refuses the whole
   roster. Repair: run the gk-forge `CreatureSpeciesGen` tool and commit the regenerated creatures.

# gk-core test-case map and cost baseline

Status: first baseline, 2026-12-31. Scope: **gk-core .NET suite only** (76 test
projects). The methodology, Goal Contract and wave plan live in
[`tasks/test-case-map-plan.md`](../../tasks/test-case-map-plan.md); the task graph is
[`tasks/test-case-map-todo.md`](../../tasks/test-case-map-todo.md).

This page is the human-readable map. The machine-readable baseline is
[`test-case-map/gk-core-cost-baseline.v1.json`](test-case-map/gk-core-cost-baseline.v1.json);
the full per-case dump and generated markdown summary are regenerated under
`tasks/reports/test-case-map/` (the 7.4 MB full JSON is a reproducible artifact, not
committed).

---

## 1. What this map is — and is not

It joins four existing sources; it owns no test decisions:

1. Test projects and static `[Fact]`/`[Theory]` markers on disk.
2. The newest TRX per project (case name, outcome, duration, class aggregation, run wall).
3. Console summary logs (`Passed!/Failed! … Total … Duration`).
4. The verification boundary registry and the Core split manifest.

It is **not** a reason to delete tests. It is the instrument for deciding what to
keep, speed up, merge, move to a heavier tier, quarantine or delete. Every triage
decision belongs in the later `test-triage.v1.json` (W3) with a contract and evidence.

## 2. Headline numbers (baseline 2026-12-30/31)

- **76** `*.Tests.csproj` projects (+ `FusionRpg.Bench`, not a test runner);
  **~14.6k** static test markers (14,591 in the committed JSON snapshot; the tree is
  live and the count drifts between runs); newest TRX files cover **72** projects /
  **19,909** executed cases.
- Cost is concentrated. Four projects dominate wall time; the ~66 Core satellite
  projects are mostly sub-second-to-seconds test bodies.

| Latest wall s | Source | Project | Markers | TRX cases / run wall s | TRX failed (old snapshot) |
|---:|---|---|---:|---:|---:|
| **852** (14m12) | console today | `FusionRpg.Data.Tests` | 1,933 | 1,924 / 682 | 3 |
| **575** (9m35) | console today | `FusionRpg.Guard.Tests` | 659 | 724 / 241 | 122 |
| **249** (4m09) | TRX 09-30 | `FusionRpg.E2E.Tests` | 296 | 296 / 249 | 7 |
| **179** (2m59) | console today | `FusionRpg.Server.Tests` | 884 | 899 / 179 | 6 |
| 48.5 | TRX 09-30 | `FusionRpg.Core.Tests` (residual) | 5,619 | 9,753 / 48.5 | 0 |
| 11.0 | console today | `FusionRpg.Core.ClassSystem.Tests` | 214 | 238 / 7.2 | 11 |
| 10.3 | TRX | `FusionRpg.Core.Balance.Tests` | 192 | 211 / 10.3 | 1 |
| 7.2 | TRX | `FusionRpg.Core.Dungeon.Tests` | 57 | 61 / 7.2 | 0 |
| 6.3 | TRX | `FusionRpg.Core.Items.Tests` | 1,184 | 1,470 / 6.3 | 3 |

"TRX failed" is the state of the 2026-09-30/10-01 WIP snapshot, **not** current health.
Today's console logs show Data 2 fail, Server 1 fail, Expeditions 1 fail, Guard 11
fail; several Guard failures are tree-state guards red while other sessions edit the
registry/docs. See the plan's W0.

The boundary-count column in the JSON counts every boundary whose target set contains
the project; group boundaries are therefore counted once per group member. Use
`boundaries.levels` and `groups`, not the raw count, for selection analysis.

## 3. Where the time sits inside the hot projects

TRX class sums are **contended wall time**, not isolated cost (§5). They are leads for
W2 isolated measurement.

- **Data.Tests** — top summed classes: `ExpeditionStoreTests` 436s/13,
  `DelveAttritionSettlementTests` 382s/44, `Seed.SpeciesImportRunnerTests` 362s/5,
  `AtomStoreTests` 337s/23, `AchievementRegistryTests` 307s/23,
  `AlmanacSeedTests` 301s/24, `ItemCardStoreTests` 291s/24,
  `CreatureSpeciesImportCliTests` 288s/2 (both failed; cold real-tree import).
- **Guard.Tests** — `VerificationBoundaryWorkflowTests` **240s/59 (24 failed in the old
  TRX)**, then `DocBoundaryTests` 47s/4, `SplitCoreVerificationMappingTests` 14s/3,
  `TuningImmutabilityGuardTests` 14s/11, `RepoBoundaryGuardTests` 12s/11,
  `TestSubstrateGuardTests` 12s/11. The suite grew from 248 tests/53s (2026-09-13
  audit) to 740/9m35s today; it spawns Python guard processes.
- **E2E.Tests** — `RpgSimProcessHostTests` 51s/3, `RpgSimInProcHostTests` 47s/4,
  `RpgSimClockOffsetTests` 40s/2, `RpgSimRunnerTests` 33s/4 (real process/server hosts).
- **Server.Tests** — `LawnQuickStartEndpointTests` 29s/19, `GameStateEndpointTests`
  11s/3, `DelveBattleSessionTests` 7s/7, `DelveBattleSessionManagerTests` 5s/19.
- **Core.Tests residual** — cheap overall (9,753 cases / 48.5s with assembly
  parallelization disabled); largest class `World.Turn.DistrictAssaultResolverTests`
  12.3s/20. A few cold-process cases reach ~105s individually (documented in
  `test.runsettings`).

## 4. How selection actually works (measured)

The scoped selector already exists and is narrower than a full loop. A 2026-12-30
seven-path sample (`tasks/reports/test-case-map/selection-plan-sample.json`):

- `Core/Battle/BattleEngine.cs`, `Core/Effects/EffectBag.cs` → **focused**
  `battle-effect-math`: residual Core.Tests filtered by `VerificationId` + a filtered
  Guard seam + two guards.
- `Core/Stats/StatSystem.cs` → module group `core-area-stats-owners` (a bounded area
  group, not all 68 satellites).
- `Data/Sqlite/RpgStore.cs` → `data-fallback` module → **Data.Tests via the sharded
  runner** + DAL/substrate guards + Guard seam.
- `Core.Aura.Tests.csproj` → the Aura project only.

Mechanics worth remembering:

- Focused/seam checks on a group run only members carrying the matching
  `VerificationId` trait (`verify-change.py` around lines 883–896).
- A module Data check (no `VerificationId`) delegates to `test_sharded.py` (4
  processes; measured 86–98s total vs 351s unsharded under load). The 14m12s log was a
  hand-run **unsharded** `dotnet test`, not the planner's path.
- The planner builds each project once and tests `--no-build`; a filter matching zero
  tests is a red result.
- CI is deliberately unfiltered `full`; a workflow guard rejects added `--filter`
  except the BalanceGuard step. Local speed is a selection/profile/sharding property,
  never a CI weakening.

The observed agent pain is therefore mostly: hand-rolled full loops (the pasted
`=== project ===` loop is not a repo runner), the cost of the few heavy module checks,
and repeated runs on a red tree — not missing selection for ordinary Core edits.

## 5. How to read cost without lying to yourself

Per the binding burden audit (`docs/contributing/test-burden-audit.md` §0):

- **TRX per-case durations are wall time under parallel load.** Data's top classes
  showed 53×–230× inflation (e.g. a class 222s in-suite vs 1s alone). The baseline
  marks Data/Guard/E2E `durationTrust` accordingly.
- Use TRX `Times` run wall for project-level comparison; use class/case sums only as
  **leads**.
- Confirm a slow class by running it **isolated** (`dotnet test --filter
  FullyQualifiedName~<Class>`), ideally Release on a lightly loaded machine, with a
  control class.
- Console `Duration` is xUnit's own assembly wall and is the best current project
  number; the 2026-12-30 logs are Debug local runs on a busy multi-session box, so
  compare back-to-back same-box numbers, not against CI minutes.

## 5b. Plane A command (added 2026-12-31)

Agents do not hand-loop all projects. The changed-path wrapper collects the diff and
forwards to `verify-change.py`:

```powershell
python gk-core/scripts/test_changed.py --session <session-id>   # your working-tree changes
python gk-core/scripts/test_changed.py --plan --paths <file>    # plan only
```

It refuses an automatic collection larger than 40 paths in a shared dirty worktree
unless `--session`/`--paths`/`--base` scope it or `--allow-broad` is set. Measured
2026-12-31: a leaf satellite project (`Core.Vocabulary.Tests`, 13 tests) runs in
**3.3 s wall** (`--no-build`), versus the unsharded Data assembly at **852 s**. The
wrapper and its 13 unit tests live in `gk-core/scripts/test_changed.py` and
`test_changed_wrapper.py` (gk-core commits `4d05bb6`, `98cb7e9`, `47ffff6`).

## 6. How to regenerate

```powershell
# from the Keepverse workspace root
python tools/test-map/build_test_map.py `
  --console-log tasks/reports/test-case-map/agent-run-20261230-partial.txt `
  --console-log tasks/reports/test-case-map/20261230-data-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-server-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-guard.tail.txt

# tool tests
python tools/test-map/tests/test_build_map.py
```

Outputs:

- `docs/testing/test-case-map/gk-core-cost-baseline.v1.json` — committed compact baseline.
- `tasks/reports/test-case-map/gk-core-test-map.full.json` — all cases (git-ignored).
- `tasks/reports/test-case-map/gk-core-test-map.summary.md` — generated tables.

The builder is read-only against `gk-core`; it never runs tests and never edits the
registry. New console logs can be added with more `--console-log` flags.

## 7. Triage rule (summary)

Keep contract-critical tests and make them cheaper; move inherently slow/file/cold
tests to `Heavy`/`DiskSemantics` tiers that still run in CI; merge true duplicates;
quarantine flaky tests with owner+expiry+debt; delete only dead/duplicate/obsolete
tests with cited evidence and owner approval. Full decision table and principles:
[plan §5–§6](../../tasks/test-case-map-plan.md).

## 8. Out of scope for v1

gk-forge (seedsmith ~4,988 Python tests + 5 .NET projects), gk-web (~3,230 Vitest +
207 Playwright), gk-fusion (~298 .NET + Python), and the gk-core Python suite
(~3,723 `def test_`) are inventoried in the 2026-12-30 cross-repo report summarized in
the plan, but are not in this JSON yet. The schema keeps a `scope`/future `repo` field
so the same builder can extend to them after gk-core W3.

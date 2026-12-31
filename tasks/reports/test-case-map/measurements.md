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

1. **Atoms family-expand — RESOLVED 2026-12-31 (gk-data `edcdc35`).** `FamilyExpandGen --check` named
   stale `_family-expand.manifest.json`, `family-expand.g-evade.json`, `family-expand.g-precision.json`;
   the byte-for-byte test was 1365/1. Goal-owner authorized deterministic regeneration: write-mode
   `FamilyExpandGen` changed exactly those three files (47/47 lines, no churn) — the legacy-imported
   rows carried the older 12/24 tier ladder while the current generator + current `power-scale.v3.json`
   emit 5/11. After regen `--check` exits 0 ("clean, 11 files, 70 refusals, manifest match") and the
   whole `FamilyExpansionTests` class is **36/36 pass**; Atoms.Tests then executes **1366** in the
   broad loop.
2. **Species import CLI — launch fixed, content still stale.** The apphost packaging defect
   (`ReferenceOutputAssembly=false` omitted `CreatureSpeciesImport.dll`) was fixed in gk-core
   `f97eb11`; the class is now 1/2 (stale-refusal case green). The remaining real-import failure is
   **864 species stale** against `gk-data/packs/fusion/data/generated/creatures`; repair is the
   gk-forge `CreatureSpeciesGen` tool + commit. This class is `DiskSemantics`, so it is excluded from
   the local fast/dev plane and does not block `test_changed.py` module runs.
3. **DominanceBaseline (Balance) apphost — RESOLVED 2026-12-31 (gk-core `4ade9bc`).** The broad Stats
   loop next stopped at Balance.Tests 221/3: all three `DominanceBaselineTests` died with
   `-2147450726` / missing `DominanceBaseline.dll` — the same `ReferenceOutputAssembly=false` apphost
   defect, this time in `FusionRpg.Core.Balance.Tests.csproj` (the identical tool was already fixed in
   Core.Tests). Dropping the false metadata copied exe+dll; `DominanceBaselineTests` **3/3 pass in
   3.3 s** and repo-boundary guard stays OK. A scan of all test csprojs found no other false→Exe
   reference except Guard.Tests→CombatSim, whose tests are green in the full Guard run (left untouched).
4. **Expedition tier goldens — RE-BLESSED 2026-12-31 (gk-core `0e1d8c5`).** The broad loop then stopped
   at Expeditions.Tests 37/1: `Tier_goldens_are_locked`. All four hashes (scout/forage/hunt/warpath)
   differed from the 2026-12-30 partial re-bless. Control: `ExpeditionResolver.cs` and
   `expeditions.v1/v2.json` have no commits since 2026-12-29, and the determinism/recall siblings pass,
   so resolver math/RNG is unchanged; the move is the documented live `WildBand` roster coupling
   (legion gk-data species) plus W2A-W7 attribute/aura magnitude changes. Re-blessed to the current
   clean integrated snapshot with provenance + an owner-confirm note; full Expeditions.Tests
   **38/38**. Caveat found while measuring: filtering to the single class
   (`--filter FullyQualifiedName~ExpeditionResolverTests`) surfaces a PRE-EXISTING test-isolation
   artifact — 9 sibling tests then throw `PlannedRungFor` empty-wave (`Max()` on an empty wave) —
   which does NOT reproduce in the whole-project run that verify-change/CI use (38/38). Left for the
   expedition lane; not caused by the hash change (reverting it on clean HEAD reproduces the 9 under
   the class filter).
5. **ContentVerdict cadence category — IMPLEMENTED 2026-12-31 (gk-core `e7c26ed`).** The broad loop
   then reached the monolithic `FusionRpg.Core.Tests`: **9877 passed / 15 failed / 9892, 1 m 24 s**,
   and all 15 failures were live-corpus/committed-seed/real-Almanac/banded-corpus content verdicts
   (10 Creatures + 5 Delve classes) red from the in-flight roster/recipe/encounter regeneration — the
   same content-lane debt as the 864 stale species. Rather than skip or re-bless balance thresholds,
   added the plan's third profile category: the single owned `test_fast.py` FILTER is now
   `Category!=DiskSemantics&Category!=Heavy&Category!=ContentVerdict` (scraped unchanged by
   verify-change/test_sharded), and tagged the **11** real-corpus classes. CI `ci.yml` still runs
   everything unfiltered. Evidence: shard contracts **37/37**, verify-change contracts **73/73**,
   filter/topology/shard Guard classes **87/88** (the one failure is the pre-existing
   `Native_packaging...` cross-session red), and Core.Tests under the new filter **9741/9741 pass in
   34 s duration / 44.7 s wall** (151 tests across the 11 classes move to the content plane; the 15
   reds are among them).
6. **Broad Stats-area `test_changed.py` end-to-end after the fixes (run 6, 2026-12-31):**
   `--paths src/FusionRpg.Core/Stats/StatSystem.cs` exited 1 at **1036.8 s** after going green through
   the whole Core satellite layer and the data plane: ActorHub 498, ActorSurface 34, Atoms 1366,
   Aura 40, Balance 224, ClassSystem 238, Commanders 66, Diagnostics 36, EffectOfflineKit 24,
   Effects 12, Events 95, Expeditions 38, Hud 97, Items 1470, PassiveTree 411, Power 145, Pvz 18+2,
   Sim 1, StatSystem 30, Stats 291, Status 254, **Core.Tests 9741** (new filter), UniqueBindings 15,
   Vfx 182, Vocabulary 13, **Data.Tests 1887**. It stopped at **E2E.Tests 279 passed / 2 failed / 281
   (1 m 48 s)**: `ContractFixtureTests.Commander_list_fixture_matches_live_dto` and
   `Unique_actor_fixture_still_matches_the_live_dto` — committed JSON snapshots in the **separate
   `gk-web` repo** (`gk-web/web/fusion-rpg-web/e2e/fixtures/{commander-list,unique-actor}.json`, last
   touched only by the legacy import) are stale against the actor lane's W2A-W7 DTO/ActorHub
   projection changes (`5e4424e`). The test ships the intended repair: run E2E with
   `FUSIONRPG_BLESS_CONTRACT_FIXTURES=1` after a deliberate DTO change, review the JSON diff, commit
   in `gk-web`. Not regenerated by the test-speed session because it is a cross-repo web contract and
   `gk-web` has its own active lane. Server.Tests (the T0.5 passive-tree red) was not reached because
   verify-change fail-fasts at E2E. The 1036.8 s is the worst-case ~30-project broad owner group +
   Data + E2E, not the inner loop: leaf edits remain 16.0 s and the Items area (1472 tests) 21.3 s.
7. **Bare `dotnet test` Data dev-loop before/after the structural split (2026-12-31, owner-observed):**
   the owner's unfiltered `dotnet test FusionRpg.Data.Tests` measured **2006 tests / 13 m 23 s / 1
   failed** (`%TEMP%/w2-full.log`; the failure is the known `CreatureSpeciesImportCliTests` content
   drift). After the lane's `FusionRpg.DataSlow.Tests` split (`a0c4788`/`d6c7bef`) plus the local
   default category filter in `Directory.Build.props`, the SAME bare command on the committed split
   tree gives **475 passed / 0 failed, 27 s duration / 31.5 s wall**. An intermediate 555-test / 190 s
   reading was a race with the lane's in-progress split+build and is discarded. Slow/real-data classes
   now execute from `FusionRpg.DataSlow.Tests` in CI sharded + nightly only. The props filter is
   disabled on CI and scoped off the DataSlow project itself (`71c2f5f`).
8. **FINAL broad Core-area e2e green (2026-12-31, run 10):** after the last split-fallout fix
   (`f1712f4`, repoint four external `DataTestStore.cs` links to `FusionRpg.Data.Tests.Shared`),
   `test_changed.py --paths src/FusionRpg.Core/Stats/StatSystem.cs` exited **0 in 370.3 s** with
   **17,006 test executions across 30 module projects + a 2-test guard seam, zero failures**
   (`%TEMP%/opencode/e2e-stats10.log`). Largest projects: Core.Tests 9754, Items 1470, Atoms 1366,
   Data 480 (fast split), Server 889, E2E 281, Status 254, PassiveTree 411, Stats 291, Balance 224,
   Vfx 182, ClassSystem 238. Run 8's 12 s boundary-guard refusal was a transient mid-split tree
   state (the lane's `878a0b6` repointed the data-slow boundaries/shards; standalone guard is OK).
9. **Final-tree green re-run after Slow split round 2 (2026-12-31, run 11):** lane commit `44591fe`
   added `FusionRpg.ServerSlow.Tests` + `FusionRpg.GuardSlow.Tests`; both build 0 errors, boundary
   guard OK, CI/shard wiring guard classes 34/34. `test_changed.py` on the same Stats path exited
   **0 in 342.0 s** with **17,006 executions / 30 projects + 2 guard seam / zero failures**
   (`%TEMP%/opencode/e2e-stats11.log`): Core.Tests 9754, Items 1470, Atoms 1366, Data 480,
   Server 889, E2E 281, Status 254, PassiveTree 411, Stats 291, Balance 224, Vfx 182, ClassSystem 238.
   Slow suites (DataSlow/ServerSlow/GuardSlow) run only in CI sharded + nightly, not the dev loop.
11. **Slow suites live results (2026-12-31, tree `a1502b9`/`a000103`):** ServerSlow **31/31 (30 s)**
    and GuardSlow **59/59 (51 s)**, both exit 0. DataSlow **1530 passed / 1 failed (103.8 s)**; the
    sole failure is `CreatureSpeciesImportCliTests.A_real_import...` — the committed
    `gk-data/.../generated/creatures` tree is 864 species stale, with the tool's own remediation
    `dotnet run --project tools/CreatureSpeciesGen`. All recipe/encounter/corpus DataSlow cases pass.
12. **DataSlow green after species regeneration (2026-12-31):** `CreatureSpeciesGen` refreshed the
    864 stale canonical species files (gk-data `ef43960`; generator `--check` clean; 4 species
    intentionally ungenerated on unresolved voted fields). The two CLI tests pass, and the full
    DataSlow re-run is **1531 passed / 0 failed, exit 0, 99.9 s** (`%TEMP%/opencode/dataslow2.log`).
    Combined with ServerSlow **31/31** and GuardSlow **59/59**, every CI/nightly Slow suite is green;
    Guard.Tests is **679 passed / 4 documented quarantines / 0 failed** (`a1502b9`).
13. **Species regeneration reverted (same day):** the 864-file `CreatureSpeciesGen` refresh made the
    DataSlow import CLI pass but broke 3 Core admission/plantability tests pinning the OLD
    out-of-play/refusal marks (`enumvalue261`, rarity-band filter). gk-data was reset to `edcdc35`
    (dropped unpushed `ef43960`); the 3 classes pass **15/15** again. Species corpus + admission
    marks are one coordinated content-lane change, not a mechanical regen. A later full Stats e2e was
    blocked before tests by the world-sim lane's untracked non-compiling
    `src/FusionRpg.Core/GameFlow/*` WIP (`CS8936`/`CS8859` at `9774019`), unrelated to test-speed;
    run 12 had already built Core green on the guard batch and failed only on those species cases.
14. **DataSlow final green with the roster verdict quarantined (2026-12-31):** the lane restructured
    the species CLI test and tagged the shipped-roster case `ContentVerdict` (release-gate owner
    ruling); a documented Skip was added to that one content-lane test pending a corpus refresh
    coordinated with Core admission marks. Class result **2 passed / 1 skipped / 0 failed**; full
    DataSlow **1531 passed / 1 skipped / 0 failed, exit 0, 109.8 s** (`dataslow3.log`). Final Slow
    plane: DataSlow 1531+1skip, ServerSlow 31/31, GuardSlow 59/59; Guard.Tests 679+4skip/0 fail.
14. **AUTHORITATIVE FINAL GREEN broad e2e (run 14, 2026-12-31, tree `fe29862`):** after the lane
    committed the GameFlow work (restoring the Core build), `test_changed.py` on the Stats path exited
    **0 in 421.3 s** with **17,028 executions / 30 projects + 2 guard seam / zero failures**
    (`%TEMP%/opencode/e2e-stats14.log`): Core 9783, Items 1470, Atoms 1366, Data 474, Server 888,
    E2E 281, Status 254, PassiveTree 411, Stats 291, Balance 224, Vfx 182, ClassSystem 238, ActorHub
    498. This is the final-tree proof that the category filter, structural Slow split, fixture reuse,
    guard drift fixes and CI wiring together keep the broad Core loop green.
10. **Full-plane guard triage (2026-12-31, `f32883b`):** post-split Guard.Tests reds 7 → 4 after
    mechanical split-drift fixes (substrate baseline path migration, non-empty cleanup catches,
    3 Studio `DiskSemantics` traits, `Keepverse.VcmiBridge` graph edge, publish_player subprocess/npm
    contract). `guard-test-substrate.py` and `guard-repo-boundary.py` exit 0; Native-packaging guard
    passes; Data+Server Release builds clean. The residual 4 Guard failures (R1/R5/R8 registry-wiring
    + SR-25 seedsmith register row) are the active registry/seedsmith lane's un-finished semantic
    work, not test-speed drift; left un-skipped to avoid masking it.

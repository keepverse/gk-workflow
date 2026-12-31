# Test-case map — task graph and status

Program: `test-case-map-and-speed-methodology`. Plan: [`test-case-map-plan.md`](test-case-map-plan.md).
Session: `test-case-map-20261230-k7m2`. Last updated: 2026-12-31.

Status legend: `[x]` done with evidence · `[~]` partially done · `[ ]` proposed/blocked.
This file is the durable task state; conversation memory is not.

## v2 update — 2026-12-31 (owner decisions)

The program was reframed from "slow-suite map" to a **two-plane verification system**
(dev loop vs release regression) with test lifecycle governance. See plan v2 and the
[draft ADR](../docs/architecture/decisions/test-verification-pipeline-draft.md).

- [x] **V2.1** Owner decisions recorded: fast gate + full parallel/merge-queue; PRs only on human request; data/content three-species cadence split; archaeology + freeze + governance skill; plan v2 + draft ADR.
- [x] **V2.2** Plan rewritten to v2 (`tasks/test-case-map-plan.md`).
- [x] **V2.3** Draft ADR created (not indexed/accepted): `docs/architecture/decisions/test-verification-pipeline-draft.md`.
- [x] **V2.4** Testing-governance skill created: `.agents/skills/testing-governance/SKILL.md`.
- [x] **V2.5** Read-only Test Archaeology charter created: `tasks/test-archaeology-charter.md`.
- [ ] **V2.6** Owner review of draft ADR; on acceptance merge decision rows into `docs/architecture/decisions/repo-tooling.md` + `decisions.md` index.
- [ ] **V2.7** Launch archaeology Wave A (Data + Guard) in a separate read-only session per charter; freeze enforcement begins.
- [ ] **V2.8** W2 isolated cost measurements (needs run approval) feed the archaeology register.
- [~] **V2.9** W4 Plane A wrapper + skill wiring. **Done 2026-12-31:** `gk-core/scripts/test_changed.py` + `scripts/test_changed_wrapper.py` (10 unit tests green; real `--plan` run selects `battle-effect-math`; no-arg git collection verified 149 paths) in gk-core commits `4d05bb6`+`98cb7e9`; governance skill now points at the wrapper. Remaining: wire into root/gk-core `AGENTS.md` (root `AGENTS.md` is dirty from another session; gk-core `AGENTS.md` is kvsplit-emitted — edit template, not the file).
- [ ] **V2.10** W5 data/content species split + substrate work; W6 CI artifact/topology + ADR implementation.
- [x] **V2.11** Prune 7 stale `test_fast.py` DECLARED_EXCLUSIONS rows for projects moved to gk-forge/gk-fusion; closure/reason/filter invariants verified (same gk-core commit `4d05bb6`).
- [x] **V2.12** Test Archaeology Wave A complete: 94 classes (Data 59 + Guard 35) → wave JSONs + merged `docs/testing/test-case-map/test-archaeology.v1.json` + `tasks/reports/test-case-map/archaeology/test-archaeology-report.md`. Outcome: **0 retire**, 4 merge, 16 speedup, 10 move-tier, 1 known-red (tree-state/in-flight, not stale). No test was deleted: candidates are medium-confidence C# refactors that need a build/test verification.
- [x] **V2.13a** DONE 2026-12-31: batch `DocBoundaryTests` 3 planner spawns into 1 (`gk-core` `e70e869`). Verified filtered `dotnet test`: class wall **43s/4 cases -> 21s/2 cases**, 2/2 pass; all three path assertions preserved in one combined plan.
- [x] **V2.13b** DONE 2026-12-31: narrow `DiskSemantics` from class to the single file-backed method in `ExpeditionRewardApplyTests`, `WebGameIsolationTests`, `EmpireFreeRespecTests` (`gk-core` `f12ac18`). Verified default filter **22/22** in-memory pass with the 3 file cases excluded; unfiltered **25/25** pass; substrate guard still file-satisfied (its 3 current reds are another session's untracked Studio WIP, not these files). Standard doc updated (`080916d`).
- [x] **V2.15** DONE 2026-12-31: integrity-verdict content cache in `verify-change.py` (`gk-core` `28450fc`). Every planner spawn re-ran the ~11s structural integrity guard; a GREEN verdict is now memoised per content+root digest with a 600s TTL (failures never cached; planted/temp roots bypass; `VERIFY_CHANGE_NO_INTEGRITY_CACHE=1`). Verified: 73/73 existing `test_verify_change.py` contract tests + 5 new cache unit tests pass; repeated plan-only call **11.9s -> 1.0s**; `VerificationBoundaryWorkflowTests` filtered **3m34s/214s -> 1m00s/61.5s wall**, same 57 pass / same 2 pre-existing tree-state failures. This removes the spawn cost the class refactor targeted without rewriting 59 tests.
- [x] **V2.16** DONE 2026-12-31: wire `test_changed.py` into agent instructions — `gk-core/AGENTS.md` Build-and-test subsection + kvsplit source template (`gk-core` `d1de778`, root `38ef36c`) and root `AGENTS.md` Verification section (`8be5f91`, hunk-staged so a concurrent session's uncommitted AGENTS edit was left untouched).
- [x] **V2.17** DONE 2026-12-31 (measurement-driven skip, evidence over TRX hints): `DelveAttritionSettlementTests` filtered run is **44/44 pass in 2s test duration / 4.3s wall** on the current tree — the archaeology's 381.8s TRX sum was contention inflation (audit §0), so the shared-fixture refactor was NOT done (risk > ~0.5s gain). Same for the process-spawn candidates `VocabRenameTests`+`TuningImmutabilityGuardTests`+`RepoBoundaryGuardTests`: **57/57 in 4s / 6.3s wall** once the real Git is on PATH (the broken scoop git shim caused 21 false `git init` failures). Persistent-harness/template-git refactors deferred until isolated timing proves a real cost.
- [x] **V2.18** DONE 2026-12-31 representative end-to-end dev-loop timing: `python scripts/test_changed.py --paths src/FusionRpg.Core/Lawn/LawnCoordMath.cs` from `gk-core` → exit 0 in **16.0 s wall**, executing exactly the selected checks — Lawn.Tests 15, LawnCoordMathTests 4, Guard `unique-allocation-reader` seam 2 (21 tests, all pass), with the integrity cache warm and incremental builds. Same small edit under the old hand-looped full-suite behaviour paid the measured full-assembly costs (Data 852 s + Guard 575 s + Server 179 s + E2E 249 s + Core 49 s + ~66 satellite host starts ≈ 35+ min sequential, often repeated). Caveat: cold Release build / cold integrity cache adds one-time cost; steady-state loop is the 16 s figure.
- [x] **V2.19** DONE 2026-12-31 Plane-B observability/cache: enabled the built-in `trx` logger in `gk-core/test.runsettings` (one place, applies to every test project) and added to `.github/workflows/ci.yml` a `NuGet package cache` (`actions/cache@v4` on `~/.nuget/packages` keyed by csproj/props hashes; no lock file committed) plus an `if: always()` `actions/upload-artifact@v4` step collecting `gk-core/**/TestResults/**/*.trx`. Verified YAML/XML parse and **9/9** `CiWiringGuardTests`+`WorkflowExitCheckTests` pass (the latter scans all three workflow files; new steps contain no `dotnet test`/pytest/sharded prefix so no exit-check invariant changes). Data shard TRX remain temp-and-deleted by `test_sharded.py` (known follow-up: persist shard results).
- [x] **V2.20** DONE 2026-12-31 data/content cadence split — measured, deliberately NOT retagged. Isolated filtered wall on the current build: `ActionCorpusRealContentQualityTests` 3 tests **1.8 s**, `ActionCorpusImporterTests` 11 tests **2.3 s**, `DropTableStoreTests` 15 tests **2.4 s**, `SpeciesImportRunnerTests` 5 tests **5.2 s** (real corpus import), `AlmanacSeedTests` 23 tests **2.8 s**. The archaeology TRX sums (25–397 s) were 20–40× contention inflation (audit §0). The three originally named classes run **29/29 green under the exact default filter** (`Category!=DiskSemantics&Category!=Heavy`), so the corpus verdicts are already cheap fast-plane coverage; tagging them `Heavy`/`ContentVerdict` would remove valuable coverage for no measured speed gain. The three-species cadence split remains a *future-growth governance* option (when corpus-wide cases genuinely exceed the ~20 s Heavy threshold in isolated timing), not a current cost fix. Genuinely slow cases are already tagged (`ActionUnlockGrantWiringTests` ~107 s, cold-process CLI, volume tests).
- [x] **V2.21** MEASURED 2026-12-31 full Guard.Tests after the integrity cache: **741 tests, 735 passed / 6 failed, 1 m 27 s test duration / 89.3 s wall** (real Git on PATH). The 6 failures are the documented cross-session registry/guard-wiring debt (`EnforcementRegistry` R1/R5/R8, `Guard_exits_zero_on_current_tree`, `Native_packaging_commands...`, `Every_row_points_at_a_file`) present in the concurrent registry/guard lane, not caused by the test-speed changes. Reference point only: the owner-pasted 2026-12-30 agent loop reported Guard 740 tests / 9 m 35 s under heavy multi-session load; the controlled same-class cache A/B (V2.15: 214 s -> 61.5 s) is the rigorous attribution.
- [x] **V2.22** DONE 2026-12-31 Data shard plane measured + filter-wiring bug fixed (`gk-core` `f9e4411`). **Bug:** `collect()` rebuilt each shard filter with `extra_filter=None`, so the profile filter `main` validated never reached dotnet — local sharded Data runs executed the full suite. Fix threads `extra_filter` through `collect`; added explicit `--unfiltered` for CI full; +1 regression test (37 shard contract tests pass). Measured per-shard (Release, 4 concurrent processes): **default profile** a=476/34.5s, b=41/34.5s, c=83/34.5s, rest=1262/86.2s → **1862 tests, all shards exit 0**; **`--unfiltered`** a=478, b=42, c=83, rest=1341/91.6s → **1944 tests, rest exit 1**. The profile filter excludes **82** DiskSemantics/Heavy cases; because filtered rest is green while unfiltered rest is red, the full-only failure(s) are inside the excluded file/cold/content set (the known `CreatureSpeciesImportCliTests` corpus-path red), so the local fast Data plane is green and the full plane owns those verdicts. `ci.yml` Data shard line updated to pass `--unfiltered` (restores its documented "CI full" intent now that the bare default is the fast filter); CiWiring+WorkflowExit guards 9/9.
- [x] **V2.23** DONE 2026-12-31 additive fast PR gate: `gk-core/.github/workflows/pr-fast.yml` runs `verify-change.py --allow-unscoped` over the PR `base...head` name-status paths (D paths → `--deleted-paths`), with public sibling checkouts and `continue-on-error: true` (advisory). YAML parses; WorkflowExit+CiWiring guards **10/10** (new workflow adds one Theory case); the diff-classification snippet was verified against a real `HEAD~1...HEAD` range and `verify-change` accepted the computed path. **Trigger flip handed to owner:** make the check required + remove continue-on-error, and move `ci.yml` off `pull_request` to push-main/nightly/release (documented in testing-standard §Fast PR gate and the ADR addendum).
- [x] **V2.24** MEASURED 2026-12-31 representative broad Core dev-loop probe: `test_changed.py --paths src/FusionRpg.Core/Stats/StatSystem.cs` selected `core-area-stats-owners` (ActorHub/ActorSurface/Atoms/Aura/Balance/ClassSystem/Commanders/Diagnostics/Effects/Events/Expeditions/Hud/Items/PassiveTree/Power/Pvz*/Sim*/Stat*/Status/Title/Unique*/Vfx/Vocabulary + Core.Tests + Data + E2E + Server) + the allocation-reader seam. It stopped at the first project in **33.4 s** with ActorHub **497/498 pass**; the single failure is `SpecChannelClaimTests.NoSpecClaimsAnUnregisteredChannel` caused by commit `3f76328` (actor-engine lane) adding `docs/architecture/character-universal-architecture.md` that references a non-existent `docs/architecture/progression.md` token. Pre-existing cross-lane content break, not caused by the speed work and outside this session's fence; the selector's fail-fast is correct. A green broad-area end-to-end wall is therefore blocked on that lane resolving the doc token; the green scoped reference remains the Lawn leaf run (**16.0 s**, 21 tests) and the Data fast shard plane (**1862 tests, all shards green**).
- [x] **V2.25** GREEN broad-Core dev-loop metric 2026-12-31: `test_changed.py --paths src/FusionRpg.Core/Items/AffixFamilySeedFile.cs` → `core-area-items` selects **Items.Tests (1470 tests) + the allocation-reader Guard seam (2 tests)** only (the area owner is the single Items project, not the 5-project equip seam). End-to-end wall **21.3 s, exit 0** (Release build + filtered run + guard). This is the green representative Core-area loop the Stats probe could not provide because Stats' ActorHub project was red on the foreign `progression.md` docs token. Reference points: leaf Lawn area 16.0 s / 21 tests; full hand-looped suite ≈ 35+ min.
- [x] **V2.26** VERIFIED 2026-12-31 full `FusionRpg.Guard.Tests` AFTER the CiLayout convergence: rebuild 0 errors; full assembly **742 tests, 736 passed / 6 failed, 1 m 19 s duration / 80.6 s wall** (TRX `..._12_08_20_...trx`). The 6 failures are exactly the pre-existing cross-session registry/guard-wiring set (`EnforcementRegistry` R1/R5/R8, `Guard_exits_zero_on_current_tree`, `Native_packaging_commands...` 3 subprocess sites, `Every_row_points_at_a_file`) — none in the converged workflow parsers. One transient 7th failure, `HT5_ci_runs_data_tests_through_the_sharded_runner`, was caused by this program's own ci.yml `--unfiltered` addition breaking HT5's exact-line pin; fixed in `d30b5aa` by teaching HT5 an anchored allow-list that permits only the optional `--unfiltered` token (still rejects `--filter` narrowing), after which HT5 + shard/workflow guards pass **25/25**.
- [ ] **V2.13c** Remaining implementation queue (each ships with filtered `dotnet test` evidence; build verified working 2026-12-31, 0 errors): (1) share one planner/registry invocation for `VerificationBoundaryWorkflowTests` (~50 Python spawns); (2) ~~converge the three ci.yml parsers onto `TestSupport/CiLayout`~~ DONE 2026-12-31 (`8f0efd2`): added `RepoRoot`/`WorkflowsDirectory`/`CiWorkflowPath`/`ReadCiText`/`WorkflowFilePaths`/`ReadWorkflowLines` to `TestSupport/CiLayout`; `CiWiringGuardTests`, `WorkflowExitCheckTests` (Theory now takes full workflow paths), and `CiPytestWiringTests` resolve/read the workflow tree through it while keeping their distinct rule engines/assertions. Build 0 errors; **19/19** pass (130 ms test duration; 1.5→1.9 s wall is host-start noise). Runtime gain is nil by design — this was entropy/dedup, not speed; (3) ~~merge `RpgStoreSmokeTests` <-> `RpgStoreDalSmokeTests`~~ DONE 2026-12-31 (reviewer-directed W7 redundancy): the 5 Smoke cases (hot/media existence, player round-trip, board.start run, reset, hot-only media recovery) moved verbatim into `RpgStoreDalSmokeTests`, old class deleted, substrate baseline `temp-store` line moved with the file. Verified **12/12 pass in 5.4 s** filtered; substrate guard reports no finding for the merged file (only 3 unrelated foreign Studio WIP files remain red). Runtime gain is negligible (per-test fixtures) but one duplicate class/fixture/contract surface is removed; (4) ~~merge `MemoryStoragePlanTests` into `RpgStoreStoragePlanTests`~~ DONE 2026-12-31: 5 T2 factory cases merged (18/18 pass, 3.3s), old class deleted, temp dirs moved under `AppContext.BaseDirectory` to satisfy the substrate file-plan+temp-path guard, spec pointer updated; (5) fold `VerificationBoundaryMappingRepairTests` into the planner family; (6) persistent Python harness for `VocabRename`/`DocCitation`; (7) template temp git repos for `TuningImmutability`/`RepoBoundary`; (8) `DelveAttritionSettlementTests` shared registry fixture (44 cases re-parse `dungeon.v3.json` per instance). Skipped on evidence: `ResolverCopyParity` W3 4->1 spawn (~3s, refusal-semantics rewrite risk > gain).
- [ ] **V2.14** Re-run isolated timings for the top speedup classes after the tree settles (W2); do not trust contended TRX sums.

## W0 — Stop the bleeding and fence the work

- [x] **T0.1** Confirm target repo and scope with owner (gk-core first; map + proposals only; existing logs + isolated measurement; store in Keepverse). Evidence: owner answers 2026-12-30.
- [x] **T0.2** Read binding gate docs: `DESIGN-GATE.md` repo-tooling row, `PRINCIPLES.md` §7, `session-boundary.md`, testing standard, both test audits, topology reconciliation, TVB history.
- [x] **T0.3** Create session record `tasks/sessions/test-case-map-20261230-k7m2.json`; `session-boundary-check.py --session` = clean.
- [x] **T0.4** Preserve raw evidence: owner-pasted agent loop, Data/Server/Guard console tails → `tasks/reports/test-case-map/`.
- [~] **T0.5** Triage current red tests against active session fences. Evidence collected (Guard failures are mostly tree-state guards; Data CLI import ×2, Server passive-tree ×1, Expeditions ×1). **Blocked on owner decision**: hand to owning sessions, repair lane, or `knownRed`. No registry edit by this session (file owned by `retire-stale-knownred`).

## W1 — Static map and cost baseline (no test execution)

- [x] **T1.1** Inventory gk-core projects: 76 `*.Tests.csproj` + Bench; ~14.6k static markers (14,591 at final regeneration on a live tree); 72 projects with TRX; 19,909 TRX cases.
- [x] **T1.2** Build read-only joiner `tools/test-map/build_test_map.py` (projects + markers + newest TRX + console summaries + boundary registry + split manifest), with duration-trust labels and portable relative paths.
- [x] **T1.3** Unit tests `tools/test-map/tests/test_build_map.py` (7 tests: durations, console parsing, TRX class/wall, boundary group resolution, live-registry shape) — all pass.
- [x] **T1.4** Generate committed baseline `docs/testing/test-case-map/gk-core-cost-baseline.v1.json` and local full dump + markdown summary under `tasks/reports/test-case-map/` (full 7.4 MB JSON git-ignored as reproducible).
- [x] **T1.5** Sample the real selector: 7 representative paths through `verify-change.py --plan-only`; save `selection-plan-sample.json`; correct the record that focused/area selection already works and seam checks are filtered.
- [x] **T1.6** Write durable map doc `docs/testing/test-case-map.md` and `docs/testing/INDEX.md`.
- [x] **T1.7** Cross-repo inventory from explore agent folded into plan §3 as context (gk-forge seedsmith, gk-web Vitest/Playwright, gk-fusion); out of v1 scope.

## W2 — Trusted cost validation (needs owner approval to run selected tests)

- [ ] **T2.1** Isolated wall time for top Data classes (ExpeditionStore, DelveAttritionSettlement, SpeciesImportRunner, AtomStore, ItemCardStore, CreatureSpeciesImportCli) — one class per `dotnet test --filter`, Release, idle machine; compare with TRX class sums.
- [ ] **T2.2** Isolated wall time for Guard `VerificationBoundaryWorkflowTests` and top Guard classes; identify Python child-process count and reuse opportunities.
- [ ] **T2.3** End-to-end `verify-change.py` timing on 5 paths (Core focused, Core area module, Data module, Server focused, guard script): build / test / guard split.
- [ ] **T2.4** Measure Core Release build + dependent test-project build cost after a one-line Core edit (the hidden inner-loop cost).
- [ ] **T2.5** Re-measure Data through `test_sharded.py` locally vs the 14m12s unsharded log; confirm the shard path the planner chooses.
- [ ] **T2.6** Record machine load and a control project for every before/after number; append to `tasks/reports/test-case-map/measurements.md`.

## W3 — Value classification and triage proposals

- [ ] **T3.1** Annotate every top-30 hot class with protected contract (ADR/spec/guard/player loop/incident), owner boundary, and overlap/duplication notes.
- [ ] **T3.2** Produce `docs/testing/test-case-map/test-triage.v1.json` rows: action ∈ keep/speedup/merge/move-tier/quarantine/delete/known-red, with reason + evidence + owner.
- [ ] **T3.3** Owner review per class group; no deletion before approval.
- [ ] **T3.4** Identify tests that only restate generated data and can become structural assertions (validation-SSOT).

## W4 — Loop and substrate actions (each its own approved change)

- [ ] **T4.0** Clean the 7 stale `test_fast.py` exclusion paths (moved to gk-forge/gk-fusion after the split) and consider making its closure check bidirectional.
- [ ] **T4.1** Add `test-changed.py` wrapper: git/session fence paths → `verify-change.py`; one command for agents; fail closed with the same refusal codes.
- [ ] **T4.2** Wire the wrapper as the default agent loop in root/gk-core `AGENTS.md` and relevant skills (owner approval; instruction-file change).
- [ ] **T4.3** Red-tree cleanup / `knownRed` entries with debt ids (coordinate with `retire-stale-knownred`).
- [ ] **T4.4** Data substrate quick wins from W2 evidence (shard default for module checks, honest `Heavy`/`DiskSemantics` tagging, fixture reuse).
- [ ] **T4.5** Guard suite process/fixture reuse and safe parallelization without weakening assertions.
- [ ] **T4.6** Server/E2E host-startup and polling-delay reductions proven by unchanged assertions.
- [ ] **T4.7** Approved merge/delete groups, one group per commit with contract/rationale.

## W5 — Continuous map and regression protection

- [ ] **T5.1** CI uploads TRX + duration summary artifact (none today) and caches NuGet; report top outliers vs baseline (report-only first).
- [ ] **T5.2** Persist `verify-change` receipts and `test_sharded` wall JSON to a history dir (temp TRX is currently deleted); map refresh after structural test changes; consider a CI freshness check.
- [ ] **T5.3** Quarantine register (owner/expiry/debt) if W3 finds flaky tests (none exists; `knownRed` is empty).
- [ ] **T5.4** Extend the map to gk-forge/gk-web/gk-fusion and the gk-core Python suite using the same schema after gk-core W3.

## Delivery record

- **W0/W1 landed 2026-12-31** in root-repo commit `9773ab9` ("W2 status: T2.1-T2.4
  landed…", another active session's commit). A shared-index race swept this
  program's 17 staged files into that commit together with
  `tasks/legion-gui-completion-plan.md`; the content is the final W0/W1 state and the
  commit is already on `origin/main` (pushed by that session, not by this one). No
  history rewrite was attempted because other sessions are active in the same
  worktree. Verify with `git show 9773ab9 -- tools/test-map docs/testing/test-case-map.md`.
- The full 7.4 MB case dump stays local (git-ignored); regenerate via the command in
  [`docs/testing/test-case-map.md`](../docs/testing/test-case-map.md) §6.

## Discovered work / open points

- The 2026-12-30 Guard redness is largely tree-state guard failure while multiple sessions edit the registry/docs; do not "fix" by weakening guards.
- `verify-change.py` has no prune/retire command for `knownRed` (recorded by session `retire-stale-knownred`); W4 may add one if that session does not.
- The full 7.4 MB case dump is intentionally not committed; regenerate with the documented command.
- TRX corpus is 2026-09-30/10-01; counts drifted since (Data 1,259→1,958). Treat class ranking as leads, not current truth — W2 re-measures.

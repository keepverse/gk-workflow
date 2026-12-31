# DRAFT ADR — Two-plane verification pipeline and test lifecycle governance

Status: **Draft for owner review, 2026-12-31.** This is a proposal, not a locked
decision. It does **not** modify [`decisions.md`](../decisions.md),
[`repo-tooling.md`](repo-tooling.md), CI workflows, the verification registry or any
guard. On acceptance, its decision rows must be merged into the category file
[`repo-tooling.md`](repo-tooling.md) and the index [`decisions.md`](../decisions.md) in
the same change that implements the CI/guard updates.

Program plan: [`../../../tasks/test-case-map-plan.md`](../../../tasks/test-case-map-plan.md).
Archaeology charter: [`../../../tasks/test-archaeology-charter.md`](../../../tasks/test-archaeology-charter.md).

---

## Context

gk-core carries ~15k .NET test methods plus thousands of Python tests; the newest local
TRX set contains 19,909 executed cases. The suite is not uniformly expensive: the
2026-09 audits and the 2026-12-31 map show cost concentrated in
`FusionRpg.Data.Tests` (14m12s unsharded local log), `FusionRpg.Guard.Tests` (9m35s
full hand loop), Server/E2E hosts, while the 66 Core satellite projects are mostly
sub-second-to-seconds unit tests.

The repository already owns strong pieces of the answer:

- path-owned selection (`gk-core/scripts/verify-change.py`, 556 boundaries, 142 project
  targets, focused `VerificationId` filtering, Data process sharding);
- a local category profile (`test_fast.py`: excludes `DiskSemantics`/`Heavy`);
- an unfiltered CI/nightly/release gate with a guard that rejects added CI filters;
- substrate standards, a ratchet baseline, `knownRed`, the Core split manifest and the
  Roslyn production map.

The remaining failure is organizational, not engine architecture:

1. Development-time verification and release regression are not treated as different
   products. Everything is "a test", and agents hand-run whole project loops after
   small edits.
2. Data tests mix three species with different cadences: store/state behavior,
   real-corpus content verdicts, and cold/file/process tests. Only five category traits
   exist in Data.Tests, so the local profile excludes almost nothing there.
3. Test generation by agents has no lifecycle governance: tests accumulate without a
   recorded protected contract, duplicate review, retirement path or cost budget
   (verification entropy).
4. CI is one 60-minute sequential job with no TRX/result artifacts, no duration history
   and no staged fast/regression topology.

The owner directed (2026-12-31): separate the two planes; split the data/content
species by cadence; run read-only Test Archaeology with a new-test freeze and a
governance skill; and keep PR creation human-gated.

## Decision

### D1. Verification is two planes with explicit budgets

- **Plane A — Development verification:** L0 static checks + impact-selected L1 units +
  L2 contracts + selected L3 integration, invoked through `verify-change.py` /
  `test_fast.py` / `test_sharded.py`. Target: leaf area ≤60 s, module ≤3 min. This is
  the only default agent loop.
- **Plane B — Release regression:** unfiltered L3/L4, real-corpus content verdicts,
  balance/sweep harnesses, Python suites, Playwright, migration/legacy-save and live
  smoke. Runs in nightly, release tags, merge queue and human-requested PRs.

A PR is created only when a human explicitly requests it. Agents verify locally and
follow the existing session/commit rules; they do not open PRs.

### D2. Five layers, one vocabulary

Tests and checks are labeled L0–L4 (static, unit, contract, integration, E2E/system)
in the archaeology register and, where useful, as test traits. Layer labels describe
purpose; the existing xUnit `Category` traits describe substrate/cost and remain the
filter mechanism. The two axes are not merged.

### D3. Data/content tests split into three species and cadences

1. **Store/state behavior** stays in the development plane using small in-memory
   fixtures and synthetic rows; the store substrate is optimized (shared schema/fixture
   with safe reset, sharding for the mutex-bound remainder).
2. **Generator mechanism** uses small deterministic seeds and invariants in the
   development/PR plane; generator `--check` staleness guards remain.
3. **Real-corpus content verdicts** (full import, hashes, balance/drop-rate/scale) run
   in Plane B and additionally on PRs that change `gk-data`/content/generator paths.
   Code-only PRs use a small pinned representative fixture for content smoke, not the
   full pack. Cold/file/process tests carry `DiskSemantics`/`Heavy`.

### D4. Selection stays graph/registry-driven; unknown expands

Impact selection reuses the verification registry, production map and
`VerificationId` traits. No agent may drop tests from a diff by prose judgment alone.
Missing ownership, changed shared contracts/fixtures or unknown impact expand scope
(area group → module → relevant full slice).

### D5. CI topology migrates in two steps

- **Step 1 (no policy reversal):** keep the unfiltered push/PR gate, but add result
  artifacts (TRX/JUnit + duration summary), NuGet cache, shard/receipt persistence and
  the duration trend report.
- **Step 2 (requires updating the current "no CI filter" guard and this ADR's
  acceptance):** add a fast required PR gate (impact + mandatory critical contract
  suite) and run the full regression as a parallel job / merge-queue requirement.
  Nightly and release remain unfiltered authorities. The exact mandatory contract set
  and job graph are defined in the implementation wave, not here.

### D6. Test lifecycle governance

A new testing-governance skill binds agents: purpose/contract statement, duplicate
search, minimality, fixture doctrine, layer/tier/ownership, determinism, lifecycle and
evidence. A **freeze on new tests** applies until Test Archaeology produces the
classified baseline; exceptions require an explicit contract statement and owner
approval. Retirement follows the evidence gate in the program plan §6.

### D7. Governance mechanisms have their own entropy budget

The map, baseline, archaeology register and dashboards are governed artifacts: each has
an owner, refresh cadence, purpose, self-check and retirement path. The boundary
registry remains the single selection/ownership SSOT; the map is a measurement view and
the archaeology register is a case-level purpose view linked to registry/contract ids.
Neither forks selection or ownership.

## Consequences

**Positive**

- Small edits get minute-level evidence while release confidence stays exhaustive.
- Content drift gates remain real for content changes and nightly/release, without
  taxing every code edit with corpus-scale cases.
- Test growth becomes visible and reversible; agents stop adding redundant tests by
  default.
- Duration artifacts enable data-driven sharding/tagging instead of anecdotes.

**Costs / risks**

- The fast/full CI split reverses a deliberately locked anti-filter decision; the
  replacement guard must prove the fast gate cannot silently drop critical coverage.
- Content cadence split can delay detection of corpus drift on code-only PRs; mitigated
  by the pinned content smoke, generator `--check`, nightly full corpus and content-path
  PR gates.
- Fixture/shared-store optimization can weaken isolation; each substrate change needs
  the existing store/concurrency tests as a control and before/after timings.
- Archaeology is a large read-only effort; its register can itself rot — D7 applies.
- Multi-session worktree races (already observed at commit time) can mix commits;
  session fences and explicit pathspec commits remain necessary.

## Alternatives considered

- **Delete the whole suite and start over:** rejected. The guard/contract/save/
  migration/incident tests are the project's regression memory; deletion loses them
  without identifying duplicates, and the engine architecture is not the failure.
- **Keep one full suite, only buy more CI minutes:** rejected. It does not fix the
  agent inner loop (the actual hours-per-fix complaint) or verification entropy.
- **Move all content tests to fixtures and drop real-corpus gates:** rejected. The
  project has recorded drift incidents where fixture-only gates stayed green while the
  real corpus was wrong; the real-corpus verdict is preserved at Plane B cadence.
- **Build a new selector/dependency graph:** rejected for now. The registry, production
  map and `VerificationId` traits already implement selection; extend them with
  case-level coverage metadata rather than creating a competing system.
- **Big-bang test rewrite by layer:** rejected. Migrate subsystem by subsystem with
  old/new comparison and retire only on proven equivalence.

## Migration path (high level)

1. Approve/revise this draft; record the decision in `repo-tooling.md` + index.
2. Run Test Archaeology (read-only) and publish `test-archaeology.v1.json`.
3. Implement Plane A wrapper and governance wiring; clean stale `test_fast` entries and
   red/knownRed state.
4. Tag and split Data/content species; optimize the store substrate with controls.
5. Add CI result persistence/cache/trend (Step 1).
6. Implement staged CI/merge-queue topology and replace the anti-filter guard with an
   equivalent coverage-completeness guard (Step 2).
7. Migrate subsystems progressively; retire/merge with evidence; extend the map to
   gk-forge/gk-web/gk-fusion and the Python suites.

## References

- Program plan v2: [`../../../tasks/test-case-map-plan.md`](../../../tasks/test-case-map-plan.md)
- Archaeology charter: [`../../../tasks/test-archaeology-charter.md`](../../../tasks/test-archaeology-charter.md)
- Map doc: [`../../testing/test-case-map.md`](../../testing/test-case-map.md)
- Testing standard: [`../../contributing/testing-standard.md`](../../contributing/testing-standard.md)
- Burden audit: [`../../contributing/test-burden-audit.md`](../../contributing/test-burden-audit.md)
- Architecture audit: [`../../contributing/test-architecture-audit.md`](../../contributing/test-architecture-audit.md)
- Topology decision: [`../../gk-tests-topology-reconciliation.md`](../../gk-tests-topology-reconciliation.md)

---

## Implementation status addendum (2026-12-31)

Landed without reversing the locked "full CI on PR" policy:

- `scripts/test_changed.py` (+13 unit tests) is the agent-facing scoped entry point; the agent guides
  and root/gk-core `AGENTS.md` point at it.
- `scripts/verify-change.py` integrity verdict is content-cached (GREEN only, short TTL, temp roots
  bypass) — measured `VerificationBoundaryWorkflowTests` **214 s → 61.5 s** and a repeated planner
  call **11.9 s → 1.0 s**, same pass/fail set.
- `scripts/test_sharded.py` filter-wiring bug fixed: the profile filter now reaches the dotnet shard
  processes (it was validated but passed as `None` to `collect`); added explicit `--unfiltered`.
  Measured Data plane: default profile **1862 tests / 4 shards green** vs `--unfiltered`
  **1944 tests / remainder red on the known file/cold corpus cases**. `ci.yml` Data shard passes
  `--unfiltered` to preserve the documented full CI intent.
- `ci.yml` gained the NuGet package cache and an always-on TRX artifact upload (TRX logger enabled
  once in `test.runsettings`); CI wiring + exit-check guards pass.
- `.github/workflows/pr-fast.yml` is the additive path-selected fast gate, shipped **advisory with
  `continue-on-error`**.

**Owner decision still required for the actual topology split:** (1) make `PR fast (scoped)` a
required check and remove its `continue-on-error`, and (2) change `ci.yml` triggers from
`pull_request` to `push` on `main` plus the existing nightly/release schedule. Until then `ci.yml`
remains the authoritative full PR gate and `pr-fast.yml` is early feedback only.

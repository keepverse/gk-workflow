# Test verification system — map, archaeology and two-plane rebuild plan

Status: **v2, 2026-12-31** (supersedes the v1 "slow-suite map" framing; the v1
evidence and numbers in §2 remain valid and are retained). Session
`test-case-map-20261230-k7m2`.

Owner decisions recorded 2026-12-31:

1. **CI direction:** fast required gate + full regression in parallel / merge queue;
   **a PR is created only when a human explicitly requests one** — agents do not open
   PRs, to prevent PR inflation. The default agent path stays local scoped verification
   plus the existing session/commit rules.
2. **Data/content tests:** split the three test species by cadence (store behavior vs
   real-corpus content verdict vs cold/file process).
3. **Governance:** run read-only **Test Archaeology**, impose a **freeze on new tests**
   until the archaeology baseline exists, and add a **testing-governance skill**.
4. **Documentation:** write this plan v2 and a **draft ADR**
   ([`../docs/architecture/decisions/test-verification-pipeline-draft.md`](../docs/architecture/decisions/test-verification-pipeline-draft.md)).

This program does **not** rewrite the game engines. It rebuilds the **verification
system** — its layers, cadence, selection, data strategy and governance — while
preserving the trusted regression guard.

---

## 1. Goal Contract (v2)

### Objective

Turn the accumulated, undifferentiated test mass into a governed **Verification
System** with two planes: a seconds-to-minutes development loop and an exhaustive
release/nightly regression plane. The immediate instrument is the case-level map and a
read-only archaeology; the end state is impact-selected verification, explicit
test-purpose metadata, controlled test generation, and durable cost evidence.

### Required outcomes

1. Every gk-core test project/class is mapped to layer, species, owner boundary, cost
   and (after archaeology) protected contract and lifecycle action.
2. Development verification for an ordinary area edit completes in **≤2–3 minutes**
   with the correct scoped checks; full evidence remains owned by CI/nightly/release.
3. Data/content tests are separated by species and cadence; developer tests use small
   fixtures and a cheap store substrate; full-corpus verdicts run in the regression
   plane.
4. A Test Archaeology report classifies the suite (critical/contract/regression/
   duplicate/redundant/invalid/obsolete/unknown) with evidence; retirement happens
   only after an approved, stronger replacement exists.
5. A testing-governance skill and freeze rule stop uncontrolled agent test growth;
   every new test states the contract it protects and passes a duplicate/minimality
   check.
6. Cost and result evidence persists (TRX/JUnit/shard receipts) so trends replace
   anecdotes.

### Success criteria

- A developer/agent can answer "what is the smallest sufficient evidence for this
  diff?" with one command, and the answer is derived from the registry/dependency
  graph — never from LLM intuition alone. Unknown impact expands scope.
- Local loop targets: L0+L1+relevant L2 under ~60 s for a leaf module; module-level
  L3 under ~3 min (Data via shards). These are design targets, not measured promises.
- The release plane still runs every current test (or a proven stronger replacement);
  **no coverage is deleted to make local numbers green**.
- Test count and verification cost per subsystem stop growing without a matching
  retirement/justification record.
- The map and governance mechanisms themselves have an owner, refresh cadence and
  retirement path (meta-entropy budget, §7).

### Constraints

- Reuse the existing verification plane: `verify-change.py`,
  `verification-boundaries.v1.json`, `test_fast.py`, `test_sharded.py`,
  `core-test-projects.v1.json`, `knownRed`, traits, `test.runsettings`, CI/nightly.
  Do not create a competing selector or ownership registry.
- W2+ execution waves need owner approval for test runs beyond the existing logs and
  a few isolated measurements.
- No production-code or test-code edits in the archaeology/freeze wave; no deletion
  without the §6 evidence gate and owner approval.
- The current CI rule "unfiltered `full`, no `--filter`" is a locked decision enforced
  by a guard. Changing it is an explicit ADR + guard change in the implementation wave,
  not a silent edit.
- Keepverse workspace rules: English docs/code tokens, Python tooling with named
  refusals/`--json`/tests, explicit-path git adds, push only when the owner asks,
  session fences respected.

### Non-goals

- Rewriting Core/Data/Server/Combat engines or the SQLite architecture in this program.
- Big-bang test rewrite or bulk deletion.
- Mapping gk-forge/gk-web/gk-fusion in the first archaeology pass (same schema later).
- Replacing xUnit/Vitest/pytest or introducing a new CI vendor.

---

## 2. Evidence baseline (measured 2026-09-13 → 2026-12-31)

### 2.1 Cost concentration (gk-core .NET)

| Project | Latest wall | Cases | Evidence |
|---|---:|---:|---|
| `FusionRpg.Data.Tests` | **14m12s** unsharded Debug | 1,958 | `.tmp-data-tests.log` 2026-12-30 (2 fail) |
| `FusionRpg.Guard.Tests` | **9m35s** full hand loop | 740 | owner-pasted agent loop 2026-12-30 (11 fail) |
| `FusionRpg.E2E.Tests` | ~4m09s | 296 | TRX run wall 2026-09-30 |
| `FusionRpg.Server.Tests` | 2m59s | 912 | `.tmp-server-tests.log` 2026-12-30 (1 fail) |
| `FusionRpg.Core.Tests` residual | 48.5s | 9,753 | TRX 2026-09-30 (parallelization disabled by design) |
| 66 Core satellites | mostly 0.1–11s body; ~2–5s testhost floor | 3–1,470 each | baseline JSON |

Static totals: 76 `*.Tests.csproj` (+ Bench), ~14.6k `[Fact]/[Theory]` markers,
19,909 cases in the newest TRX set. Full data:
[`../docs/testing/test-case-map.md`](../docs/testing/test-case-map.md) and
`docs/testing/test-case-map/gk-core-cost-baseline.v1.json`.

### 2.2 Data.Tests is mostly store behavior, not content volume

Heuristic class-name split of the 1,924 TRX cases (class names are fixed identifiers,
so pattern bucketing is valid; durations are contention-inflated):

| Species | Classes | Cases | Summed TRX s (hint only) |
|---|---:|---:|---:|
| Store/state behavior (`ExpeditionStore`, `DelveAttrition`, `ContainerStore`, `UniqueActorStore`, `Cargo*`, `PowerStore`…) | 155 | 1,374 (71%) | 14,219 |
| Content/corpus verdict (`SpeciesImport*`, `AlmanacSeed`, `ItemCardStore`, `DropTable*`, `ContentHash`…) | 49 | 454 (24%) | 5,321 |
| Cold/file/process (`CreatureSpeciesImportCli`, `ColdArchiveCompaction`, migration/purge) | 16 | 96 (5%) | 1,311 |

Only **5 `[Trait("Category",…)]` occurrences exist in all of Data.Tests** — the
`Heavy`/`DiskSemantics` tier system is almost unused in the heaviest project. Only
**17 files (36 marker lines) couple to the real corpus/gk-data**. The 2026-09 audits
root-caused the store cost: ~58 ms first-time schema init per store plus the
process-global SQLite in-memory VFS mutex; process sharding measured 2× and 4-shard
total wall 86–98 s vs 351 s at 32 threads.

**Conclusion:** the user's "generated content tested forever" concern is real for the
24% content-verdict slice and wrong as an explanation of the whole Data cost. The
majority is a test-substrate cost over state behavior that must remain protected.

### 2.3 Selection already exists and is narrower than agent behavior

A seven-path `verify-change.py --plan-only` sample
(`tasks/reports/test-case-map/selection-plan-sample.json`):

- `Core/Battle/BattleEngine.cs`, `Core/Effects/EffectBag.cs` → focused
  `battle-effect-math` (filtered residual Core.Tests + filtered Guard seam + guards).
- `Core/Stats/StatSystem.cs` → bounded area group `core-area-stats-owners`.
- `Data/Sqlite/RpgStore.cs` → `data-fallback` module → **sharded** Data + DAL/substrate
  guards + Guard seam.
- `Core.Aura.Tests.csproj` → Aura project only.

Focused/seam checks run only group members carrying the matching `VerificationId`
trait; module Data delegates to `test_sharded.py`; builds happen once with
`--no-build`; zero executed tests is a red `ZERO-TESTS`. The 14m12s Data log was a
hand-run **unsharded** `dotnet test`, not the planner path. The observed hours-long
loops come from agents hand-rolling full project loops (the pasted `=== project ===`
format is not a repo runner), repeated on a red, concurrently-edited tree.

### 2.4 Pipeline and persistence gaps (the real "no pipeline" complaint)

- One `windows-latest` CI job, 60-min cap, ~76 sequential `dotnet test` lines + Data
  shards + web/Playwright + generators/guards; **no staged fast/regression split**.
- CI uploads **no TRX/results** and caches no NuGet packages (npm only).
- Nightly runs Data **unsharded**; release re-runs the 68 Core lines.
- `verify-change` deletes its temp TRX/JUnit after reading counts; shard wall JSON is
  stdout-only. No duration history, no flaky/quarantine register (`knownRed: []`, zero
  `Skip=`).
- `test_fast.py` has **7 stale exclusion paths** moved to gk-forge/gk-fusion after the
  split; its closure check is one-directional.
- Today's Guard redness is mostly tree-state guards (registry/integrity/stub/substrate)
  while multiple sessions edit the tree — a red-tree tax, not proven product defects.

---

## 3. Diagnosis: verification entropy, not engine failure

The quoted "test-suite entropy" pattern matches this repo's agent history: each session
adds tests to prove its change; old tests are rarely re-evaluated; the suite grows
faster than anyone's understanding; every small fix pays the accumulated cost. Two
entropy kinds amplify each other:

- **Product entropy** in production code (the engines are comparatively well-owned:
  1,414/1,414 production `.cs` files resolve to a narrow registry owner; ADRs and
  single-writer/contract boundaries exist).
- **Verification entropy** in the test mass: unknown purpose, duplication,
  implementation-coupled tests, corpus-scale cases in the dev loop, missing lifecycle.

The dangerous agent-specific failure is **correlated error**: model-written code and
model-written tests can share the same wrong assumption and both pass. A green
agent-authored test is evidence only when it asserts an externally defined contract
(ADR, spec, receipt, recorded incident, golden behavior) and is shown to fail when the
contract is broken.

Therefore: **do not rebuild the engines; rebuild the verification system.** Do not
big-bang rewrite tests either — preserve the trusted guard/contract/regression core and
retire the rest only through archaeology evidence.

---

## 4. Target architecture: two planes × five layers

### 4.1 Planes and cadence

| Plane | When | Contents | Time budget (design target) |
|---|---|---|---|
| **A. Development verification** | Every edit, before commit; agent default | L0 static + L1 impacted units + L2 impacted contracts + selected L3 | leaf area ≤60 s; module ≤3 min |
| **B. Release regression** | Human-requested PR, merge queue, nightly, release tag, pre-deploy | Full L3/L4, full corpus/content verdicts, balance/sweep harnesses, Python suites, Playwright, legacy-save/migration, live smoke | tens of minutes; sharded, cached, artifacted |

A PR is a **human-gated event**. Agents verify locally with Plane A and follow the
existing session/commit rules; they do not open PRs. When a human requests a PR, CI
runs the fast required gate (impact + critical contract suite) and the full regression
in parallel; merge-queue/release requires the full plane. Push-to-main CI keeps the
current broad safety net until the staged topology is proven, then the ADR's CI
migration flips it.

### 4.2 Layers mapped to existing assets

| Layer | Purpose | Existing Keepverse assets | Plane |
|---|---|---|---|
| **L0 Static** | compile, schema, lint, guards, generated-tree staleness, registry integrity | `dotnet build`, `guard-*.py` (~35), audit-overflow/magic-numbers, generator `--check`, `guard-test-substrate`, `guard-verification-boundaries`, TypeScript/vite build | A (seconds) |
| **L1 Unit** | isolated domain logic | 66 `FusionRpg.Core.*` satellites, most of residual Core.Tests, Vitest unit | A, impact-selected |
| **L2 Contract** | ownership, boundaries, receipts, idempotency, fail-closed, registry/guard behavior | `FusionRpg.Guard.Tests`, verification-boundary workflow tests, DAL/single-writer/funnel guards, `knownRed`, contract/schema tests | A always for touched boundary; full in B |
| **L3 Integration** | real store/server/module lifecycle | `Data.Tests` (sharded), `Server.Tests`, selected Core.Tests, gk-core Python `tests/tools` | A selected (persistence/API edits); B full |
| **L4 E2E/System** | gameplay loop, process hosts, browser, balance, live | `E2E.Tests`, Playwright, `SquadHarness`, balance/prove tools, seedsmith corpus, live smoke | B; a tiny critical smoke subset may run in A/PR |

Not every change runs every layer: a damage-formula edit runs L0 + impacted L1 +
combat L2 + selected L3; a persistence edit runs L0–L3 plus migration/save L4; an
authority-boundary edit runs the full contract/integration set, never unit-only.

### 4.3 Data/content: three species, three cadences

1. **Store/state behavior (fixture-driven, Plane A).** Schema, constraints,
   upsert/watermark, idempotency, ledger and transition tests construct small
   in-memory stores through `DataTestStore` and synthetic rows via
   `StructureCorpusOverlay`/fixture builders. No shipped-corpus copy (the substrate
   guard already bans it). Optimize the per-test store cost: shared schema/fixture with
   explicit reset, transaction rollback or row cleanup where isolation allows; keep
   process sharding for the mutex-bound remainder.
2. **Generator/mechanism correctness (small deterministic fixtures, Plane A/PR).**
   Generator logic is tested on tiny pinned seeds with invariants/property checks;
   `--check` staleness guards stay because they are generator gates, not per-record
   content tests.
3. **Real-corpus/content verdict (Plane B; also PR when content paths change).**
   Full import, corpus hash, balance/dominance, drop-rate and scale tests run against
   the real pack in nightly/release/content-PR, sharded by class/namespace with a
   record budget and sampling for scale properties. A code-only PR does not run the
   million-record verdict; a content PR does. The "gate over a fixture proves nothing
   about content" concern is preserved by keeping the real-corpus gate — at the cadence
   where content is actually reviewed.

Cold/file/process tests stay tagged `DiskSemantics`/`Heavy`; the missing tagging pass
is an implementation task, not a new category system.

### 4.4 Impact selection and the dependency graph

- Selection stays registry/graph-driven: path → owner boundary → level → targets,
  with the Core `ProductionMap` area ownership and `VerificationId` trait filtering.
- **No agent may decide by prose intuition which tests are safe to skip.** If the
  registry has no owner, the dependency is unknown, or a shared contract/fixture
  changed, scope **expands** (area group → module → relevant full slice), never
  shrinks.
- The future Test Impact Analysis extends the existing graph with case-level
  `covers`/contract metadata from archaeology; it does not replace the registry.

### 4.5 Verification-cost metrics (replace coverage-only thinking)

Track per diff and per plane: local feedback wall, selected-check wall, build wall,
full-plane wall, flaky count, red-tree reruns, tests added vs retired, and
verification cost per subsystem. Coverage remains a diagnostic, not the goal.

---

## 5. Test Archaeology (first execution program)

Charter: [`test-archaeology-charter.md`](test-archaeology-charter.md). One read-only
session/program classifies the existing suite before any rebuild or retirement:

- Freeze new test creation (exception process in §6).
- Produce `test-archaeology.v1.json` + a markdown report: per class (and per hot case)
  species, layer, protected contract, evidence, duplication, cost, proposed action.
- Start with Data/Guard/Server/E2E and the largest Core classes; satellites follow.
- Unknown-purpose tests are **quarantined**, not deleted.

---

## 6. Governance: stop entropy at the source

The testing-governance skill lives at
[`../.agents/skills/testing-governance/SKILL.md`](../.agents/skills/testing-governance/SKILL.md).
Binding rules for agents and humans:

1. **Purpose first:** every new test states the behavior/contract/invariant it
   protects and why existing tests do not already cover it.
2. **Duplicate check before creation:** search the owning project, class and contract
   id; extend an existing parameterized/fixture test instead of adding a parallel one.
3. **Minimality:** fewest cases that prove the contract; one concept per test;
   parameterize data, do not copy methods.
4. **Fixture doctrine:** in-memory/synthetic by default; real files/processes/corpus
   only when that boundary is the subject, tagged `DiskSemantics`/`Heavy`.
5. **Layer and ownership:** place the test in the correct layer/project and register
   it; a new test project needs a registry row and CI wiring (guards already enforce).
6. **Determinism:** no wall-clock races, random seeds fixed, no order dependence, no
   network unless the test owns that boundary.
7. **Lifecycle:** when a contract changes, update/merge/retire its tests in the same
   change; a test without a current contract is a quarantine candidate.
8. **Evidence:** a test must be seen to fail when its contract is broken (mutation or
   fault injection for critical paths); green alone is not evidence.
9. **Entropy budget:** each subsystem has a soft test-count and wall-time budget;
   exceeding it requires either retirement/merge or an explicit owner-approved
   justification. Adding a test is not automatically an improvement.

### Retirement evidence gate (unchanged from v1)

Delete/retire only when one is proven: duplicate of a stronger test; contract no longer
exists (cite ADR/freeze); assertion is meaningless; test locks unstable implementation
detail; behavior is better protected at another layer; or the test is dead with no
owner. Quarantine (owner + expiry + debt id) is the default for *unknown* value.
Deletion is a separate reviewed commit stating the removed contract.

### Meta-entropy: govern the governance mechanisms

Every mechanism added to control entropy — this map, the baseline JSON, the archaeology
register, the governance skill, future dashboards — must have: an owner, a refresh
cadence, a stated purpose, a self-check, and a retirement path. Concretely:

- `build_test_map.py` and its baseline are **measurement snapshots**, not a second
  registry; the boundary registry remains the SSOT for selection/ownership.
- The baseline is regenerated after structural test changes; if W2–W4 do not consume
  it, the snapshot is deleted rather than left to rot.
- The archaeology register becomes the only case-level purpose store; it must link to
  registry/contract ids, not invent a parallel ownership model.

---

## 7. Revised waves

| Wave | Objective | Exit criteria | Status |
|---|---|---|---|
| **W0** | Fence, evidence, red-tree ownership | Session clean; logs preserved; red tests owned/registered | artifacts done; red ownership pending owner |
| **W1** | Case map + cost baseline + selector sample | 76 projects mapped; tool tests green; baseline committed | **done 2026-12-31** |
| **W2** | Trusted cost + archaeology seed | Isolated top-class timings; scoped-loop/build wall; worksheet generated | proposed, needs run approval |
| **W3** | **Test Archaeology** (read-only) + freeze enforcement | Class/case classification for hot projects; `test-archaeology.v1.json`; no production edits | charter ready; execution pending |
| **W4** | Plane A adoption | `test-changed` wrapper over `verify-change`; governance skill wired into agent instructions; stale `test_fast` exclusions removed; red/knownRed cleanup | proposed |
| **W5** | Data/content cadence + substrate | Three-species split, fixture/shared-store work, honest tagging, content-verdict stage definition | proposed after ADR acceptance |
| **W6** | Plane B pipeline + persistence | ADR implemented: staged CI/merge-queue, TRX/JUnit + shard receipts persisted, NuGet cache, duration trend, quarantine register | proposed |
| **W7** | Subsystem migration + retirement | Per-subsystem layer migration; approved merges/retirements with before/after evidence; map extension to forge/web/fusion/Python | proposed |

---

## 8. Decisions and open points

**Decided by owner (2026-12-31):** two-plane direction; three-species data cadence;
archaeology + freeze + governance skill; plan v2 + draft ADR; PRs only on human
request.

**Still open:**

1. Exact fast-gate contents (which L2/critical L4 smoke are mandatory for every diff).
2. Whether code-only PRs keep any real-corpus smoke (recommended: tiny pinned fixture
   corpus, not the full pack).
3. Owner of the current red tests and the Guard tree-state failures.
4. Where archaeology results live long-term (proposed:
   `docs/testing/test-case-map/test-archaeology.v1.json` + markdown report).
5. Entropy-budget numbers per subsystem (set after archaeology, not guessed now).
6. Whether the governance skill is referenced from root/gk-core `AGENTS.md` in W4
   (instruction-file edit needs explicit approval).

---

## 9. References

- Map: [`../docs/testing/test-case-map.md`](../docs/testing/test-case-map.md)
- Draft ADR: [`../docs/architecture/decisions/test-verification-pipeline-draft.md`](../docs/architecture/decisions/test-verification-pipeline-draft.md)
- Archaeology charter: [`test-archaeology-charter.md`](test-archaeology-charter.md)
- Governance skill: [`../.agents/skills/testing-governance/SKILL.md`](../.agents/skills/testing-governance/SKILL.md)
- v1 evidence: `tasks/reports/test-case-map/` (baseline JSON, summary, logs, selector sample)
- Existing binding docs: `docs/contributing/testing-standard.md`,
  `test-burden-audit.md`, `test-architecture-audit.md`,
  `docs/gk-tests-topology-reconciliation.md`,
  `docs/architecture/test-verification-boundary-ideal.md`,
  `tasks/test-verification-boundary-todo.md` (TVB6.1–6.5 done).

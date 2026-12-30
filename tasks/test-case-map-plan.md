# Test-case map and slow-suite methodology — plan

Status: W0/W1 in progress, 2026-12-30/31. Session `test-case-map-20261230-k7m2`.
Scope decision (owner, 2026-12-30): **gk-core first**; this session builds the map and
proposes triage only — **no test deletion, quarantine, runner or registry edits**.
Measurement budget: existing TRX/console logs plus isolated re-measurement of a few
suspect classes when a later wave approves it.

This is the durable plan for the program the owner framed as: *Keepverse tests are so
slow that agents run the full suite after every few-line fix and wait hours; the team
has no map of where time goes, so it cannot decide what to fix, move, merge or delete.*

---

## 1. Goal Contract

### Objective

Build a case-level test map of `gk-core`, then use it to restore a fast, trustworthy
verification loop: an agent or developer changes a few lines, runs the **smallest
check that owns that change**, gets feedback in seconds-to-minutes, and leaves
unfiltered full evidence to CI/nightly. The map is the instrument for every later
fix/delete decision; it is not itself a deletion program.

### Required outcomes

1. Every gk-core test project, class and (where TRX exists) test case is inventoried
   with framework, traits, ownership boundary, selection level and measured cost.
2. Cost evidence is stored with its measurement method and trust level, so contended
   TRX durations are never mistaken for isolated cost.
3. The actual selection path (`verify-change.py` → focused/module/seam/full, sharding,
   trait filtering) is documented and measured on representative paths.
4. A cost/value triage framework lets the owner decide keep / speed-up / merge /
   move-tier / quarantine / delete with evidence per class.
5. A prioritized, dependency-aware wave plan produces measurable loop-time wins
   without reducing CI's unfiltered coverage.

### Success criteria

- A map artifact exists in-repo and regenerates from disk with one command.
- For a representative Core area edit, the planned check is one area project or a
  filtered residual run (seconds), not the whole solution; for a Data edit, the
  planned run uses the sharded runner.
- The current red tests are owned: fixed, registered `knownRed`, or handed to the
  session that owns the dirty tree — agents stop re-running full suites to rediscover
  them.
- Every later deletion/quarantine cites the map row, the contract the test protected,
  and the replacement/stronger test. No bulk delete by age or slowness.
- Before/after wall time is recorded with the same method and a control project.

### Constraints

- Read-only against `gk-core` source/tests/registry in W0–W1. The registry
  `verification-boundaries.v1.json` is owned by another active session
  (`retire-stale-knownred`); this program reads it only.
- Reuse the existing verification plane — `verify-change.py`, `test_fast.py`,
  `test_sharded.py`, the boundary registry, the Core split manifest, `knownRed`,
  `test.runsettings`, CI/nightly. Do not build a competing runner, filter string or
  ownership registry.
- CI stays the unfiltered `full` profile. Local speed comes from selection, profiles,
  sharding and test-substrate fixes — never from weakening CI.
- New tooling is Python (workspace rule), fail-closed, `--json`, named refusals,
  unit-tested. Docs and code tokens are English.
- Session fence and explicit-path git adds apply; no push unless the owner asks.

### Non-goals (this program, first wave)

- gk-fusion/gk-forge/gk-web/gk-data suites (the cross-repo inventory exists in the
  2026-12-30 explore report and is folded into §3 as context; mapping them is a later
  wave using the same tool).
- Rewriting the SQLite memory-VFS architecture, replacing xUnit, or changing CI
  topology before the map proves the bottleneck.
- Deleting tests to make numbers green.
- Fixing unrelated red trees owned by other active sessions.

### Assumptions

- The owner's pasted run and the two `.tmp-*-tests.log` files are representative of
  the agent inner loop, not of CI hardware. CI runs Release on `windows-latest`; local
  logs are Debug on a busy multi-session machine.
- TRX files dated 2026-09-30/10-01 are structurally representative even where case
  counts drifted (Data grew 1,259→1,958 cases between the audit and today).
- Agents run full loops because the scoped path is not the path of least resistance
  for them yet (hand-rolled `dotnet test` loops observed), not because selection is
  missing. Evidence: §4.

### Unknowns to resolve in W2

- Real wall time of `verify-change.py` focused/module checks end-to-end (build +
  filtered test) on a clean tree, including the Guard seam filter.
- Isolated class cost for the top Data/Guard classes (TRX class sums are contended).
- How much of today's Guard redness is cross-session tree drift vs real regressions.
- Build time of Core + dependents after a Core edit (the hidden inner-loop cost).
- Whether the agent harness/AGENTS instructions actually invoke `verify-change.py`
  or still suggest `dotnet test` per project.

### Authority boundaries

- W0–W1 (this session): write map tool, reports, plan/todo and the map doc only.
- W2+: any edit to tests, traits, runners, registry, CI or AGENTS instructions needs
  owner approval per wave; deletions/quarantine are approved per class/group.

---

## 2. Why this is not "delete tests"

The 2026-09-13 burden audit already proved the cost is concentrated, not uniform:
**Data.Tests was 96.7% of summed test time**, while Core's 13,369 tests summed to
~61 s. The 2026-12-30 evidence repeats the same shape at larger size:

| Project | Cases (latest) | Latest wall | Evidence |
|---|---:|---:|---|
| FusionRpg.Data.Tests | 1,958 | **14m12s** | `.tmp-data-tests.log` 2026-12-30 (unsharded single process, 2 fail) |
| FusionRpg.Guard.Tests | 740 | **9m35s** | owner-pasted agent loop 2026-12-30 (11 fail) |
| FusionRpg.E2E.Tests | 296 | ~4m09s | newest TRX run wall 2026-09-30 |
| FusionRpg.Server.Tests | 912 | **2m59s** | `.tmp-server-tests.log` 2026-12-30 (1 fail) |
| FusionRpg.Core.Tests (residual) | 9,753 | 48.5s | TRX 2026-09-30 (parallelization disabled by design) |
| 66 Core satellite projects | 3–1,470 each | mostly 0.1–11s test body; ~4–5s testhost floor in old TRX | map baseline JSON |

The map therefore separates three different problems that a single "slow suite" label
conflates:

1. **Wrong loop granularity** — agents hand-run every project (the pasted loop
   includes Guard, which the local default profile deliberately excludes). The
   sanctioned selector already exists and is much narrower (§4).
2. **Genuinely expensive substrates** — Data's SQLite memory-VFS process-global mutex
   (root-caused in `test-architecture-audit.md`), Guard's dozens of Python child
   processes, E2E/Server host startup, cold-process CLI import tests.
3. **A red, concurrently-edited tree** — today's Guard failures are mostly
   "guard exits non-zero on the current tree" (registry/stub/power/substrate/integrity
   drift while several sessions edit). Re-running full suites to rediscover these is
   pure waste; ownership and `knownRed` are the answer, not deletion.

Deleting the cheap Core tests would save almost no time and remove the densest
contract coverage in the repo. The map exists to target the real cost and to protect
coverage while doing it.

---

## 3. Evidence baseline and existing assets (do not rebuild)

The workspace already owns most of the instrument layer. The map joins it; it does not
replace it.

- `gk-core/scripts/verification-boundaries.v1.json` — schema v5; **142 project keys,
  556 boundaries** (304 module, 195 focused, 33 seam, 24 full), `knownRed: []`.
- `gk-core/tests/core-test-projects.v1.json` — the 67-project Core split manifest
  with per-project include globs, references, links and content.
- `gk-core/scripts/test_fast.py` — local default profile, single owner of
  `Category!=DiskSemantics&Category!=Heavy`; closed-set project list with declared
  exclusions and `UNDECIDED-PROJECT` refusal.
- `gk-core/scripts/test_sharded.py` + `test-shards.v1.json` — Data runs as 4
  disjoint processes; measured 86–98 s total wall vs 351 s unsharded under load.
- `gk-core/scripts/verify-change.py` — path → plan/run; builds once, tests
  `--no-build`; focused runs filter by `VerificationId`; module Data delegates to the
  sharded runner; zero-match filters are red.
- `docs/contributing/test-burden-audit.md`, `test-architecture-audit.md`,
  `testing-standard.md` — measurement trap, SQLite root cause, profiles and traits.
- `docs/architecture/test-verification-boundary-ideal.md`,
  `docs/architecture/verification-boundaries/spec-*.md` — the locked design the
  selector implements. TVB6.1–6.5 (per-area production owners, re-keyed focused
  boundaries) are **done**; do not re-propose them as new work.
- `test.runsettings` — 30 min session cap, 10 min per-test hang cap, blame.
- CI `ci.yml` — 76 `dotnet test` lines (one filtered BalanceGuard step; Data runs via
  the sharded runner), unfiltered `full` by construction with a guard refusing added
  `--filter` except `Category=BalanceGuard`; nightly repeats the **unsharded** Data
  suite + leak alarm; release re-runs the 68 Core lines. CI uploads **no TRX/results
  artifact** and caches no NuGet packages (npm only).
- `test_fast.py` exclusion list has **7 stale paths** post-split (AtomImporter,
  ElementEnumGen, ItemSeedValidator, PassiveTreeRosterGen, TreeBinder, Launcher,
  Injector now live in gk-forge/gk-fusion); its closure check is one-directional
  (disk→declared), so stale entries do not fail it. W4 cleanup.
- `verify-change.py` writes its TRX/JUnit evidence to a temp dir and deletes it after
  reading the executed-count; `test_sharded.py` prints per-shard wall JSON to stdout
  only. Neither persists timing — the main reason trend data is missing.
- Cross-repo inventory (explore agent, 2026-12-30): gk-core ~15.1k .NET methods +
  ~3.7k Python tests; gk-forge seedsmith ~4,988 Python tests; gk-web ~3,230 Vitest +
  207 Playwright; gk-fusion ~298 .NET. Out of v1 scope but the map schema already
  allows a `repo` field.

New artifact this program adds:

- `tools/test-map/build_test_map.py` (+ `tests/test_build_map.py`) — read-only join of
  disk projects, newest TRX, console logs, registry and split manifest.
- `docs/testing/test-case-map/gk-core-cost-baseline.v1.json` — compact committed
  baseline (76 projects, class heat, top cases, boundary counts).
- `tasks/reports/test-case-map/` — full 7.4 MB case dump (git-ignored), generated
  summary, raw logs and the sampled selector plan.

---

## 4. What the selector actually does today (measured sample)

`verify-change.py --plan-only --allow-unscoped --format json` over seven representative
paths (full JSON: `tasks/reports/test-case-map/selection-plan-sample.json`):

| Changed path | Owner boundary | Level | What the plan runs |
|---|---|---|---|
| `Core/Battle/BattleEngine.cs` | `battle-effect-math` | focused | residual `FusionRpg.Core.Tests` filtered by `core.battle-effect-math` + filtered Guard seam + 2 guards |
| `Core/Effects/EffectBag.cs` | `battle-effect-math` | focused | same shape |
| `Core/Stats/StatSystem.cs` | `core-area-stats` | module | `core-area-stats-owners` group (ActorHub/ActorSurface/Atoms/…) + Guard seam |
| `Data/Sqlite/RpgStore.cs` | `data-fallback` | module | **Data.Tests through the sharded runner** + Guard seam + dal/substrate guards |
| `Server/Program.cs` | `actor-hud-player-preferences` | focused | Data.Tests focused filter + seam |
| `scripts/guard-dal.py` | `dal-guard` | module | guard script check |
| `Core.Aura.Tests.csproj` | `core-aura` | module | Aura test project only |

Two corrections to the first hypothesis, recorded so the next session does not repeat
it:

1. **Selection is not "every Core change runs 68 projects".** TVB area ownership and
   focused `VerificationId` filtering landed. A residual/area run is the normal Core
   cost. The coarse `core-fallback` glob still exists for unmapped Core paths, but the
   sampled real files resolve narrowly.
2. **A Guard seam check is not the 9m35s full Guard run.** For a focused/seam
   `verificationId`, the runner selects only group members carrying that trait
   (`verify-change.py:890-892`). The 9m35s figure is the owner's hand-rolled full loop
   / CI full profile, not the scoped seam.

The remaining loop problems are therefore adoption and the cost of the few genuinely
heavy module checks (Data even sharded; Guard when its module/full suite is selected;
E2E/Server), plus the red-tree tax. W2 must measure the real end-to-end scoped time to
prove the adoption fix is enough for ordinary edits.

---

## 5. Methodology — Measure → Map → Classify → Act → Guard

### Phase 0 — Stop the bleeding (no deletion)

1. Triage the current red tests against active session fences. Today's sample:
   Data `CreatureSpeciesImportCliTests` (2), Server
   `PassiveTreeEndpointsTests` (1), Expeditions (1), Guard ~11 — several Guard failures
   are tree-state guards (registry/integrity/stub/substrate) expected while other
   sessions edit those files.
2. For reds that reproduce on a clean tree and are not owned by an active session:
   fix or register one `knownRed` row `{project, test, debt}` pointing at a stub/issue
   record. The list only shrinks; a passing `knownRed` is itself a failure.
3. Give agents the one-command scoped loop (W4 wrapper around `verify-change.py`
   over the session fence / git diff) and make it the default in the relevant
   AGENTS/skill text. Do not edit those instruction files in W0–W1 without approval.

### Phase 1 — Static map (done in W1)

Run the map builder; it counts markers, joins TRX and registry, and emits the
committed baseline. No test execution. Re-run after each structural change so the map
never becomes a one-off document.

```powershell
python tools/test-map/build_test_map.py `
  --console-log tasks/reports/test-case-map/agent-run-20261230-partial.txt `
  --console-log tasks/reports/test-case-map/20261230-data-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-server-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-guard.tail.txt
```

### Phase 2 — Cost validation (W2, needs approval to run selected tests)

- Project wall: prefer console/CI timestamps; TRX `Times` wall is second best.
- Class/case cost: **isolated re-run only** for the top ~20 suspect classes. The
  burden audit proved full-suite TRX class sums inflate 53–230× for Data.
- Measure the scoped loop itself: `verify-change.py` on 3–5 representative paths,
  timing build vs test vs guard, on a tree whose reds are owned.
- Measure the hidden build cost after a Core edit (one Release build of Core +
  dependents).
- Record machine load; comparative same-box back-to-back numbers beat absolute ones.

### Phase 3 — Value classification (W3)

For each hot class, answer: what contract does it protect (ADR/decision, guard, spec,
player loop, incident)? Then assign one action from §6. Tests are classified by the
contract they verify, never by speed alone.

### Phase 4 — Action, smallest ROI first (W4)

1. Adoption: scoped wrapper + instruction/skill wiring; agents stop hand-rolling full
   loops. (Biggest immediate win; no test changes.)
2. Red-tree ownership and `knownRed` hygiene.
3. Data: keep the 4-process shard as the local module path; extend sharding only if
   isolated class data shows remaining concentration; move genuinely cold/volume
   cases to `Heavy`/`DiskSemantics` where the trait is honest (never just to hide
   slowness).
4. Guard: audit why the suite grew 248→740 cases and 53s→9m35s; share Python
   fixtures/processes, parallelize independent guard processes, keep every guard
   assertion. Do not weaken guards to gain time.
5. Server/E2E: reduce host startup and polling sleeps only where behavior is
   unchanged; keep the in-memory host and existing collections.
6. Merge/delete only through the §6 evidence gate, one reviewed group per commit.

### Phase 5 — Prevent regression (W5)

- CI uploads TRX + a duration summary artifact (today it uploads none); a small report
  compares project/class wall against the baseline and flags new >threshold outliers
  (reporting first, blocking later). Add NuGet cache to cut restore time.
- Persist `verify-change` receipts and `test_sharded` per-shard wall JSON into a
  history directory instead of deleting temp TRX / stdout-only output; the map's
  isolated-cost store then has a durable source.
- Map freshness: a guard/test asserts every test project and test file is mapped in
  the registry (the registry integrity guard already covers files/projects; extend to
  the map baseline only if needed — do not duplicate the registry).
- New slow test rule: a test ≥20s or cold-process/file-bound carries `Heavy` or
  `DiskSemantics` at authoring time (the standard already says this; add a
  review/guard signal if enforcement is missing).
- Flaky/quarantine register with owner, expiry and debt id; no silent skip (none
  exists today: zero `Skip=` and `knownRed: []`).
- Clean the 7 stale `test_fast.py` exclusion paths and decide whether the closure
  check should also refuse declared-but-absent projects.

---

## 6. Triage decision table (the fix/delete rule)

| Evidence about the test | Action | Requirements |
|---|---|---|
| Protects a locked invariant/guard, save/migration, ledger, player loop, or a real incident | **Keep**, optimize substrate if slow | Never delete for speed; measure isolated cost first |
| Slow because of setup/IO/process, assertions are valuable | **Speed up** | In-memory/shared fixture, process shard, reuse host; before/after wall + same assertions |
| Same contract covered by a stronger/faster test | **Merge** into the stronger test | Name the surviving test; show the overlapping input class; one commit |
| File/cold/long-run by nature, valuable in full | **Move tier** (`DiskSemantics`/`Heavy` → nightly/CI) | Trait honest to the standard; still runs unfiltered in CI; never green-skip |
| Flaky or environment-dependent, owner can fix later | **Quarantine** | Owner + expiry + debt id + tracked issue; auto-fails when expired; not a bare `Skip` |
| Red on current tree due to another session's WIP | **Hand off / `knownRed`** | Session fence evidence; never delete to make the lane green |
| Tests removed/frozen behavior with no remaining consumer (cite ADR/freeze) | **Delete** | Separate commit; state the removed contract; owner approval; map row updated |
| Pure implementation mirror (private call sequence/mock interactions), no observable contract | **Replace then delete** | First add the behavior-level test that catches the same regression class |
| Duplicate/golden restatement of generated data with no invariant | **Collapse to structural assertion** | Per validation-SSOT: assert envelope/closed enum/join, not a population count/text |
| Dead/skipped with no owner and no issue for >1 release | **Delete after review** | Search history/incidents first; record rationale in the map |

Deletion is the last row, not the first. The expected outcome of a correct map is that
**most slow tests are kept and made cheaper or moved to the right tier**, and only a
small tail is deleted.

---

## 7. Principles (binding for this program)

1. Evidence before verdict; a number carried from an old report is a claim — re-derive
   or date it.
2. The TRX contention trap is real: full-suite per-case durations are not cost for
   Data/Guard; isolate suspects.
3. Map before delete; every decision cites a map row and a contract.
4. Value is contract-based, not count-based; coverage counts are not evidence.
5. Cost is multi-dimensional: build, testhost floor, substrate, child processes,
   browser, contention, flakiness, and repeated agent runs.
6. Selection before full; full evidence belongs to CI/nightly/release and
   cross-module/feature-finish moments.
7. Move tiers rather than delete coverage; CI stays unfiltered.
8. Deletion/quarantine are separate, reviewed, reversible-in-history changes with
   owner, reason and expiry.
9. Reuse one verification plane; the map reads the registry/manifest, it never forks
   them.
10. Fix the agent loop as product: the correct scoped command must be the easiest
    command; a methodology agents do not invoke has not shipped.
11. Measure before/after with the same method and a control; no optimization claim
    without a number.
12. Respect session fences and the live multi-session tree; another session's red is
    information, not permission.
13. Durable state lives in these files and the map JSON, not conversation memory.
14. Tooling follows workspace Python rules: fail closed, named refusal, `--json`,
    unit tests, no machine-local paths in committed output.

---

## 8. Waves and exit criteria

| Wave | Content | Exit criterion | Status |
|---|---|---|---|
| W0 | Session fence, evidence capture, Goal Contract, red-tree triage plan | Session check clean; logs preserved; plan/todo committed | **done for artifacts; red triage pending owner** |
| W1 | Static map + cost baseline + selector sample + tool tests | 76 projects mapped; baseline JSON + map doc; `python -m unittest` green; one-command regeneration | **done 2026-12-31** |
| W2 | Approved isolated timing of top Data/Guard classes; scoped `verify-change` end-to-end; build cost | Cost table with trusted isolated numbers; scoped-loop wall recorded | proposed, needs approval to run tests |
| W3 | Contract/value annotation for hot classes; triage proposals | Every top-30 hot class has contract + proposed action + evidence | proposed |
| W4 | Adoption wrapper + instruction wiring; approved quick wins (shard/trait/fixture/Guard process reuse) | Typical Core edit verifies in ≤2–3 min; Data module via shard; no CI coverage lost | proposed |
| W5 | CI duration artifact/trend; map freshness; quarantine register | Nightly publishes durations; new unmapped/slow test is visible; register exists | proposed |

---

## 9. Decisions needed from the owner

1. Approve W2 test execution budget (isolated class runs + a few scoped
   `verify-change` runs; no full suite).
2. Who owns the current red tests (Data CLI import, Server passive-tree endpoint,
   Expeditions, Guard tree-state guards) — the active sessions or a repair lane?
3. Where the future `test-triage.v1.json` decisions live (proposed:
   `docs/testing/test-case-map/` beside the baseline) and whether triage rows need
   owner sign-off per class or per group.
4. Whether W4 may edit agent instruction files (root/gk-core `AGENTS.md`, skills) to
   make `verify-change.py`/the wrapper the default loop.
5. Whether the map program extends to gk-forge/gk-web/gk-fusion after gk-core W3.

---

## 10. References

- Map doc: [`docs/testing/test-case-map.md`](../docs/testing/test-case-map.md)
- Baseline data: `docs/testing/test-case-map/gk-core-cost-baseline.v1.json`
- Generated evidence: `tasks/reports/test-case-map/`
- Tool: `tools/test-map/build_test_map.py`
- [`../docs/contributing/test-burden-audit.md`](../docs/contributing/test-burden-audit.md)
- [`../docs/contributing/test-architecture-audit.md`](../docs/contributing/test-architecture-audit.md)
- [`../docs/contributing/testing-standard.md`](../docs/contributing/testing-standard.md)
- [`../docs/gk-tests-topology-reconciliation.md`](../docs/gk-tests-topology-reconciliation.md)
- `tasks/test-verification-boundary-todo.md` (TVB6.1–6.5 done; do not redo)

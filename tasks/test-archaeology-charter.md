# Test Archaeology Charter — gk-core (read-only classification program)

Status: **Ready to run, 2026-12-31.** This is a task brief for a dedicated session (or
sequential lanes). It is deliberately separate from the map-building session
`test-case-map-20261230-k7m2`. The archaeology session classifies; it does **not**
change production code, test code, CI or the registry, and it does **not** delete tests.

Parent plan: [`test-case-map-plan.md`](test-case-map-plan.md) §5.
Governance rules: [`.agents/skills/testing-governance/SKILL.md`](../.agents/skills/testing-governance/SKILL.md).

---

## 1. Objective

Produce an evidence-backed classification of the gk-core test mass so the owner can
decide what to keep, speed up, merge, move tier, quarantine or retire — without losing
the regression guard. The unit of classification is the **class/fixture** first and the
individual test case only for hot, duplicate or ambiguous classes.

## 2. Hard constraints

- **Read-only against `gk-core/`** source, tests, scripts, CI and registry. The only
  writes are this program's outputs under
  `tasks/reports/test-case-map/archaeology/` and the final register under
  `docs/testing/test-case-map/`.
- No deletion, no `[Skip]`, no trait changes, no "quick fix" to a red test. Record
  findings; fixes are later approved waves.
- Respect other active sessions: read their session records; do not touch their files.
- English in all outputs. Cite `file:line`, ADR/spec/guard ids, or incident evidence.
- Do not trust full-suite TRX per-case durations as isolated cost
  (`docs/contributing/test-burden-audit.md` §0). Cost fields carry the source
  (`trx-contended`, `console-assembly`, `isolated`, `unknown`).
- A class name or keyword is a lead, not a verdict. Value requires reading the test and
  the contract it exercises.

## 3. Inputs already available

- Committed baseline:
  `docs/testing/test-case-map/gk-core-cost-baseline.v1.json` (76 projects, class heat,
  top cases, boundary counts).
- Local full per-case dump (regenerable, git-ignored):
  `tasks/reports/test-case-map/gk-core-test-map.full.json` (19,909 cases).
- Generated summary:
  `tasks/reports/test-case-map/gk-core-test-map.summary.md`.
- Selector sample:
  `tasks/reports/test-case-map/selection-plan-sample.json`.
- Ownership SSOT: `gk-core/scripts/verification-boundaries.v1.json`; split manifest
  `gk-core/tests/core-test-projects.v1.json`.
- Contract sources: `docs/architecture/decisions/*.md`, `docs/architecture/**/spec-*.md`,
  guard scripts and their docstrings, `docs/contributing/testing-standard.md`,
  the two test audits, `docs/testing/foundation.md`.
- Raw evidence logs in `tasks/reports/test-case-map/*.txt`.

Regenerate the map if the tree moved:

```powershell
python tools/test-map/build_test_map.py `
  --console-log tasks/reports/test-case-map/agent-run-20261230-partial.txt `
  --console-log tasks/reports/test-case-map/20261230-data-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-server-tests.tail.txt `
  --console-log tasks/reports/test-case-map/20261230-guard.tail.txt
```

## 4. Classification method per class

For each class/fixture, in priority order (hot/expensive first):

1. **Identify the subject:** open the test file and the production type/endpoint/script
   it exercises. Note layer (L0–L4) and data species where relevant.
2. **Name the protected contract:** ADR/decision row, spec section, guard invariant,
   command receipt/idempotency/cas rule, save/migration compatibility, or recorded
   incident. If none exists, mark `contract: unknown` and say what observable behavior
   the test actually pins.
3. **Judge validity:** does it assert observable behavior/state/receipts, or only
   private implementation/mock interactions? Would it catch a real regression? Is it
   correlated with the implementation's own assumptions?
4. **Find overlap:** same input class + same contract in another class/project? Note
   the stronger/faster survivor candidate. Linked files and shared fixtures count.
5. **Record cost:** use baseline class sum as a lead; mark contended; propose isolated
   timing only for the top suspects (requires owner approval to run tests).
6. **Assign one lifecycle action** from §5 and a confidence (`high|medium|low`).
7. **Note data/fixture shape:** in-memory vs file vs process vs real corpus; whether it
   could use a smaller fixture or shared store reset.

Do not classify a test as redundant merely because it is slow, or critical merely
because it is large.

## 5. Required taxonomy

- `value`: `critical | contract | regression | feature | duplicate | redundant | invalid | obsolete | unknown`
- `layer`: `L0-static | L1-unit | L2-contract | L3-integration | L4-e2e`
- `species` (data tests only): `store-behavior | generator-mechanism | corpus-verdict | cold-file-process`
- `action`: `keep | speedup | merge | move-tier | rewrite | quarantine | retire | known-red`
- `tier` (proposed execution plane): `dev-fast | dev-module | pr-contract | regression-full | nightly | release | live`
- `confidence`: `high | medium | low`

Retirement evidence gate (from plan §6): duplicate of stronger test; contract gone
with cited ADR/freeze; meaningless assertion; unstable implementation coupling; better
protection at another layer; or dead ownerless test. Unknown → `quarantine`, never
auto-retire.

## 6. Outputs

### 6.1 Worksheet (machine-generated seed, scratch)

A class-level CSV/JSONL seeded from the map: project, class, cases, TRX seconds,
failed count, heuristic species, boundary ids, then empty columns for human/agent
classification. A small builder may be added under `tools/test-map/`; its output stays
under `tasks/reports/test-case-map/archaeology/` and is regenerable.

### 6.2 Register (authored, committed)

`docs/testing/test-case-map/test-archaeology.v1.json`:

```json
{
  "schemaVersion": 1,
  "generatedAt": "UTC ISO",
  "scope": "gk-core",
  "method": "read-only class-first archaeology; cost source labeled per row",
  "classes": [
    {
      "project": "FusionRpg.Data.Tests",
      "class": "FusionRpg.Data.Tests.ExpeditionStoreTests",
      "file": "gk-core/tests/FusionRpg.Data.Tests/ExpeditionStoreTests.cs",
      "cases": 13,
      "cost": { "trxSummedS": 436.1, "isolatedS": null, "source": "trx-contended" },
      "layer": "L3-integration",
      "species": "store-behavior",
      "contracts": ["<adr/spec/guard/incident id + short cite>"],
      "value": "critical|contract|...",
      "overlapWith": [],
      "fixtureShape": "in-memory|file|process|real-corpus",
      "action": "keep|speedup|merge|move-tier|rewrite|quarantine|retire|known-red",
      "tier": "dev-module|regression-full|...",
      "rationale": "evidence, file:line, measured numbers",
      "confidence": "high|medium|low",
      "owner": null,
      "reviewedBy": "session id / human"
    }
  ],
  "caseOverrides": []
}
```

### 6.3 Report

`tasks/reports/test-case-map/archaeology/test-archaeology-report.md`:

- coverage: projects/classes/cases classified vs remaining;
- counts by value/action/layer/species/tier;
- the hot-list decisions (Data/Guard/Server/E2E first) with evidence;
- proposed merge/retire/quarantine groups, each as a separate future change set;
- proposed fixture/substrate speedups with before/after measurement plan;
- gaps: missing contracts, unowned tests, correlated-error risks;
- explicit list of tests that must stay in the release plane.

## 7. Sequencing

1. **Wave A (this charter's first lane):** Data.Tests + Guard.Tests — the two cost
   centers; classify every class, isolate only if approved.
2. **Wave B:** Server.Tests + E2E.Tests + SquadHarness + cold/process Core fixtures.
3. **Wave C:** residual Core.Tests largest classes and the 66 satellites (mostly quick:
   keep/merge candidates).
4. **Wave D (later program):** gk-core Python `tests/tools`, then gk-forge seedsmith,
   gk-web Vitest/Playwright, gk-fusion.

Each wave ends with a report and a diff of the register; it does not edit tests.

## 8. Definition of Done for the archaeology program

- Every class in the scoped projects has a register row with value/action/confidence
  and at least one contract or an explicit `contract: unknown`.
- Every proposed retire/merge cites evidence and a surviving/stronger test or removed
  contract.
- No production/test/CI/registry file was modified by the archaeology session
  (`git status` proves only archaeology outputs and its session record changed).
- The owner can approve action groups directly from the report without re-reading every
  test.
- The freeze held: any new test added during the program has a recorded exception.

## 9. What this charter deliberately does not decide

- CI topology implementation (draft ADR D5; owner approval pending).
- Exact `Heavy` tagging and fixture refactors (W5 implementation wave).
- Deletion commits (separate approved waves).
- Cross-repo test architecture beyond gk-core (later waves).

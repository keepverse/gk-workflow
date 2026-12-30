---
name: testing-governance
description: Govern how tests are added, selected, layered and retired in Keepverse
  (gk-core and sibling repos). Use before writing a new test, choosing what to run for
  a change, classifying slow/duplicate tests, or proposing test deletion/quarantine.
  Enforces contract-first minimal tests, fixture/data doctrine, impact-based selection,
  the archaeology freeze, and test entropy budgets. Does not replace the repo testing
  standard or verify-change.py; it makes agents follow them.
---

# Testing Governance

## 1. The rule this skill exists for

**Adding a test is not automatically an improvement.** Every test adds permanent
execution, maintenance, cognitive and coupling cost. In agent-built suites the dominant
failure is accumulation without re-evaluation: code → tests → more tests → nobody knows
what the suite protects → every fix waits on the whole suite.

A test is valuable only when it protects a **current, named contract** and can actually
fail when that contract breaks. Coverage count and green color are not evidence.

This skill binds test *creation, selection and retirement*. The binding substrate
rules remain `docs/contributing/testing-standard.md`; selection remains owned by
`gk-core/scripts/verify-change.py` and `verification-boundaries.v1.json`. This skill
never introduces a second selector, registry or filter string.

## 2. Before writing a test — answer in order

1. **What contract?** Name it: ADR/decision id, spec section, guard invariant, command
   receipt/idempotency rule, save/migration compatibility, or recorded incident. If no
   current contract exists, do not encode an implementation detail as a test; propose
   the contract first.
2. **Is it already covered?** Search the owning project, sibling area projects, the
   boundary registry and existing `VerificationId`/trait tests. Prefer extending an
   existing parameterized/fixture test over a new method/class/file.
3. **Which layer and species?**
   - L0 static/guard · L1 pure unit · L2 contract/boundary · L3 integration · L4 E2E.
   - For data: store-behavior (fixture) · generator mechanism (tiny seed/invariants) ·
     real-corpus verdict (regression plane) · cold/file/process (`DiskSemantics`/`Heavy`).
4. **What is the smallest proof?** Fewest cases, deterministic data, no corpus-scale
   loops in the development plane. One behavior per test.
5. **Can it fail?** For critical contracts, verify the test goes red when the contract
   is violated (fault injection, mutation, or temporarily breaking the rule). A test
   that cannot fail proves nothing.

If any answer is missing, stop and ask or record the gap instead of writing a
speculative test.

## 3. Test creation checklist

- [ ] Contract/invariant named in the test or its class doc/comment.
- [ ] Duplicate search done; existing test extended where possible.
- [ ] Correct project/layer; new test project registered in the verification registry
      and CI wiring (guards enforce this — an unregistered project is a defect).
- [ ] xUnit traits used honestly: `DiskSemantics` only when the file/process boundary is
      the subject; `Heavy` for ≥20 s / cold-process / long-running; `VerificationId`
      when it belongs to a scoped contract check.
- [ ] Data tests use the in-memory store and synthetic rows
      (`DataTestStore`, `StructureCorpusOverlay`); no copied shipped corpus, no
      per-record full-corpus loops in dev tests.
- [ ] No empty `catch` around cleanup; failed cleanup fails the test (R3).
- [ ] Deterministic: fixed seeds, no real wall-clock races, no network unless the test
      owns that boundary, no dependence on test order or machine-wide state.
- [ ] No new `Skip`/quarantine without owner, expiry and debt id.
- [ ] The test is run once and observed to pass for the right reason; a zero-test
      filtered run is a failure (`ZERO-TESTS`), not success.

## 4. Choosing what to run (do not hand-roll a full loop)

For a changed path, use the owned selector through the thin wrapper (it collects git
changes and forwards to `verify-change.py`; it never runs a full suite on an empty diff):

```powershell
# after editing: verify everything you changed (session fence recommended)
python gk-core/scripts/test_changed.py --session <session-id>

# plan only (safe, no test execution); explicit paths when the shared tree is dirty
python gk-core/scripts/test_changed.py --plan --paths <changed files>

# equivalent direct selector
python gk-core/scripts/verify-change.py --plan-only --allow-unscoped --format json `
  --paths <changed files>
```

In a shared multi-session worktree, prefer explicit `--paths` or `--session`: a no-arg
git diff collects every session's dirty files.

- Leaf area edit: expect L0 + one area/filtered project (seconds).
- Persistence/API edit: expect the module check; Data goes through the sharded runner.
- Authority/boundary edit: run the full selected contract/integration set — unit-only
  is insufficient.
- **Never decide by prose intuition which tests are safe to skip.** Unknown owner,
  changed shared fixture/contract, or ambiguous impact → expand scope (area group →
  module → relevant full slice), never shrink.
- The unfiltered suite is CI/nightly/release evidence, not the per-edit loop. Do not
  run all 76 projects after a few-line change.
- A red tree is not a reason to re-run everything: identify the owning session or
  `knownRed` entry first.

## 5. Freeze during Test Archaeology

While `tasks/test-archaeology-charter.md` is active, **no new test files/projects or
broad new test cases** are added unless the change cannot be verified otherwise and the
session record/owner approves the exception. An approved exception still follows §2–§3
and is recorded in the archaeology input. Fixing an existing test to match a corrected
contract is allowed; adding parallel coverage "for safety" is not.

## 6. Classifying, merging, quarantining, retiring

Every existing test is eventually classified: `critical · contract · regression ·
duplicate · redundant · invalid · obsolete · unknown`.

- **Keep:** protects a current invariant/contract/incident.
- **Merge:** same input class and contract as a stronger/faster test; name the survivor.
- **Rewrite (invalid):** asserts implementation detail/mock calls instead of observable
  behavior; replace with a behavior test first, then remove the old one.
- **Move tier:** valuable but slow/file/cold → `Heavy`/`DiskSemantics`/regression plane;
  it still runs unfiltered in CI/nightly.
- **Quarantine (unknown/flaky):** owner + expiry + debt id; visible, auto-expiring;
  never a silent `Skip`.
- **Retire/delete only with proof:** duplicate, contract gone (cite ADR/freeze),
  meaningless assertion, unstable implementation coupling, or better protection at
  another layer. Deletion is a separate reviewed commit stating the removed contract.
- **Unknown value is quarantined, never auto-deleted.**

## 7. Entropy budget and meta-rule

Every verification mechanism — this skill, the test map, baseline JSON, archaeology
register, dashboards, new guards — must have: an owner, a refresh cadence, a stated
purpose, a self-check, and a retirement path. A report nobody uses after one wave is
deleted rather than left to rot. The boundary registry stays the single selection and
ownership SSOT; maps and registers are views linked to it.

Prefer extending an existing tool/guard/test over creating a parallel system. If a new
mechanism cannot state what problem it removes and how it will itself be retired, do
not add it.

## 8. Anti-patterns seen in this workspace

- Hand-running every `*.Tests.csproj` after a one-line edit.
- Treating contended full-suite TRX per-case durations as true cost (re-measure suspects
  isolated; see `test-burden-audit.md` §0).
- Adding a test that restates generated data/population counts instead of an invariant.
- Copying the real corpus into a temp folder "to have enough data".
- Re-running a red full suite to rediscover failures owned by another session.
- Weakening or filtering CI to make local runs look green.
- Committing a new test project without registry/CI wiring.

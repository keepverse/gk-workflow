---
name: seedsmith-delegated
description: >-
  Operate Seedsmith in delegated mode: a harness sub-agent authors (and may hand-edit)
  seed content instead of a local LLM endpoint, while deterministic Seedsmith tools
  plan the work and validate every result. Use when the owner explicitly asks for
  delegated/sub-agent authoring, when no local LLM endpoint should be called, or when
  repairing generated seeds by judged edits. This is the second authoring mode beside
  the API mode of the `seedsmith` skill — the two modes share one seam and never fall
  back into each other. Not for API-mode generation (use `seedsmith`).
---

# Seedsmith — Delegated Mode (sub-agent authoring, deterministic validation)

`seedsmith` (the API-mode runbook) generates content by calling a local OpenAI-compatible
endpoint. **Delegated mode replaces that call with a sub-agent on the agent harness**: the
Lead plans with deterministic Seedsmith commands, a bounded sub-agent authors or hand-edits
the assigned slice, and deterministic tools — never the author's own judgement — decide
whether the result is legal.

This skill is not a third transport and not a fork of the pipeline. It is the harness-level
operating procedure for the delegated implementation that already exists behind the one
authoring seam (`gk-forge/tools/seedsmith/seedsmith/plumbing/authorer.py`,
`DelegatedAuthorer`): *agent authors, Seedsmith plans and validates, `ItemSeedValidator`
stays the sole authority on whether a row or a name is legal.*

## The two modes (read this boundary first)

| | API mode (`seedsmith` skill) | Delegated mode (this skill) |
|---|---|---|
| Who answers a brief | Local endpoint (`SEEDSMITH_LLM_ENDPOINT`) | Harness sub-agent, or `opencode run` via the CLI path |
| Default? | **Yes.** The default everywhere | Only on explicit request (this skill invoked, `--mode delegated`, or `SEEDSMITH_LLM_MODE=delegated`) |
| Hand-editing generated seed | **Forbidden** — fix the generator, regenerate | **Allowed for the assigned slice** — that is the point of this mode |
| Shape enforcement | Constrained decoding at the server | Schema stated in the brief, parsed + checked locally afterwards |
| Fallback between modes | **None.** Missing endpoint ⇒ `AUTHORING-NO-ENDPOINT`, never a sub-agent | **None.** Missing charter ⇒ refusal, never the endpoint |

Full boundary rules, the charter, and what stays forbidden even here:
[references/modes-and-boundaries.md](references/modes-and-boundaries.md).

## Roles

Four roles, and the author is never its own validator:

- **Lead** (the main agent) — owns the loop end to end: measures, plans, briefs, spawns,
  runs every validator itself, accepts or escalates, and writes the run record. An
  author's report is never evidence; validator output is.
- **Author sub-agent** — one bounded subject/partition per sub-agent. Authors identity,
  may hand-edit the assigned files, returns the result contract. Never invents magnitudes.
- **Deterministic tools** — `seedsmith check` / domain validators / `--check` modes / tests.
  These plan and judge; they are run by the Lead, not trusted from the author's transcript.
- **Reviewer sub-agent** (optional, read-only) — samples OPEN-loop quality (flavour,
  tone, duplication smell). Never the author of the batch it reviews.

Detail: [references/roles-and-loop.md](references/roles-and-loop.md).

## The loop (always in this order)

1. **Gate** — confirm this is an explicit delegated request. CLI path: charter resolves to
   exactly one model (`SEEDSMITH_MODEL_CHARTER`). Harness path: the Lead is the harness
   session that spawns sub-agents; record session/model honestly (`unrecorded` is a legal
   sentinel, a guessed model id is not). No endpoint is configured, probed, or needed.
2. **Measure** — deterministic, zero model calls:
   `python -m seedsmith check <corpus> --adapter <domain>` (`--gate` for CI-shaped exits).
3. **Plan** — deterministic, zero model calls: the domain's plan/dry-run command
   (`items fill --dry-run`, `trees plan --emit`, …). Deterministic-first: if a derive/repair
   command can close the finding, run it instead of spawning anyone (details in
   [references/roles-and-loop.md](references/roles-and-loop.md)).
4. **Brief** — one brief per job following the brief contract (inlined vocabularies,
   constraints, id template, target; content-addressed). Never brief with citations an
   agent cannot follow. Template: [references/brief-contract.md](references/brief-contract.md).
5. **Author** — spawn author sub-agent(s), concurrency ≤ 4, each with exactly one brief.
   The sub-agent may hand-edit its assigned seed files directly, or return JSON for the
   Lead to persist — either way the acceptance gate below is identical.
6. **Validate** — the Lead (not the author) runs the domain validator set
   ([references/validation-gates.md](references/validation-gates.md)). Failures are defects
   with names, not opinions.
7. **Repair or escalate** — send the named defects back to the **same** sub-agent session
   (resume, do not restart cold), max 3 repair rounds by default. `blocked` with a reason is
   a legal answer; after the budget, escalate with a record. A sub-agent crash/timeout is a
   *transient* failure: resume the brief, do not treat it as a quality defect (and lower
   concurrency if the machine is exhausted).
8. **Accept and record** — re-run the full validator set fresh, then write the run record
   (mode, authorer, brief hash, commands + exits, findings before/after, files changed,
   blocked/escalated subjects). Nothing is "done" on the author's word.

## Non-negotiables (delegated mode does not lift these)

1. **Identity from the agent, magnitude from tables.** Names, flavour, concept picks: yes.
   Numbers, weights, curve points: resolved by `numerics`/`budget`/tuning only — an
   invented magnitude is a defect even if every validator passes.
2. **Append-only stays append-only.** Bound registries (e.g. `themes.v1.json`) are never
   rewritten in place; publish `v{n+1}` and migrate readers, per the standing decisions.
3. **Provenance honesty.** Record `delegated` + the real authorer/session. Never fake API
   provenance (`_meta.model` of a local endpoint) for a sub-agent's work.
4. **`data/tuning/**` is never edited in place** — it is gk-core's, published as `v{n+1}`.
5. **No silent taxonomy/provenance change.** Re-bucketing entries or widening output with a
   different provenance is an owner decision, not a repair.
6. **Validators are the acceptance test.** `--ignore-ledger`, force-write, or editing a
   validator to go green are never repair strategies. If the generator cannot express the
   intended result, fixing the generator is the deliverable — in API mode. In delegated
   mode the judged hand-edit within the brief is the deliverable, still validator-gated.

## CLI path (existing implementation, same loop)

When the harness has no sub-agent tool, or a scripted batch is wanted, the same mode runs
through Seedsmith itself — no new code needed:

```powershell
cd gk-forge/tools/seedsmith
$env:SEEDSMITH_LLM_MODE = "delegated"               # or pass --mode delegated
$env:SEEDSMITH_MODEL_CHARTER = "<path>/allowed-models.json"   # exactly one model
python -m seedsmith items fill --limit 1 --dry-run  # plan first, zero model calls
python -m seedsmith items generate --kind set --write --mode delegated
python -m seedsmith check gk-data/packs/fusion/data/seed/items --adapter items
```

Probe without authoring anything (refusals are named, exit 3):
`python -m seedsmith.plumbing.authorer --mode delegated`.

## References

- [Modes & boundaries](references/modes-and-boundaries.md) — API vs delegated, charter, the scoped hand-edit lift, what stays forbidden.
- [Roles & loop](references/roles-and-loop.md) — Lead/author/validator/reviewer duties, deterministic-first, resume-vs-repair, concurrency, run record.
- [Brief contract](references/brief-contract.md) — brief anatomy, sub-agent assignment template, result contract.
- [Validation gates](references/validation-gates.md) — the deterministic validator matrix per domain, exit codes, acceptance rule.

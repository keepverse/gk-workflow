# Roles & loop — who does what, in what order

The pipeline/planner/briefkit machinery is shared with API mode and unchanged. This file
only fixes who operates it when the authoring call is answered by a sub-agent on the
harness instead of an endpoint.

## Roles

### Lead (main agent) — owns the loop and the evidence

- Runs measurement and planning commands (zero model calls) and reads their output itself.
- Writes briefs, spawns authors, and **runs every validator itself**. The author's
  transcript is a claim; validator output is evidence. Never accept on a self-report.
- Owns repair-vs-escalate decisions, concurrency, and the run record.
- Reuses its author sessions on repair rounds (same session/thread), exactly as the CLI
  delegated path reuses `--session`.

### Author sub-agent — one subject, one brief, identity only

- Receives exactly one brief (see [brief-contract.md](brief-contract.md)) and works only
  its assigned slice: named files/partitions/subjects. No opportunistic neighbouring edits.
- May hand-edit assigned seed files directly (delegated mode only), or return JSON per the
  result contract for the Lead to persist. Both shapes face the identical gate afterwards.
- Deterministic-first applies to the author too: if the brief names a derive/repair
  command, run the command — do not re-derive by judgement what code derives exactly.
- Returns the result contract, including honest `blocked` answers with reasons. A blocked
  subject is a result, not a failure to hide.
- Never runs the acceptance validators as its own proof, never invents magnitudes/vocab,
  never edits registries/tuning outside its brief.

### Deterministic tools — plan and judge

- **Measure/plan:** `seedsmith check`, domain plan/dry-run commands, `planner` demand
  declare/fulfil. Zero model calls by construction; if a "plan" command would call an
  endpoint, it is not a plan command — stop and use the domain's real dry-run.
- **Judge:** `seedsmith check` findings, domain validators (`items validate --deps`),
  `ItemSeedValidator`, generator `--check` modes, and the touched package's tests.
  See [validation-gates.md](validation-gates.md) for the matrix and exit codes.

### Reviewer sub-agent (optional) — open-loop sampling only

- Read-only, independent of the author (never review your own batch).
- Samples output the way the operating model prescribes (`--sample N`, deterministic seed):
  closed-loop metrics prove presence; a human-shaped read judges whether flavour is any
  good. Reviewer findings are NOTE-grade until the Lead promotes them.
- A miss found here becomes a new metric/check permanently — not a one-off hand-fix —
  unless the fix is inside an already-briefed delegated slice.

## The loop, with failure handling

1. **Measure** — `check`/`report`. Findings carry `assertion` + `remedy` (closed-loop) or
   go to the review queue (open-loop). No finding, no brief.
2. **Deterministic-first pass** — for each finding, ask in order:
   (a) can a derive/repair command close it (name repairs, motif-derive, trophyplan,
   reconciliation commands)? Run it; re-check.
   (b) does the planner's declare/fulfil already cover it from existing content? Reuse
   beats authoring by construction.
   (c) only the genuine shortfall becomes a generation job. This ordering is the lesson
   the whole toolkit encodes: script-closed gaps took seconds; agent-closed ones took
   three runs because a constraint lived in prose.
3. **Plan** — domain plan/dry-run. Feasibility problems (arithmetically unsatisfiable
   allocations) are refused here, before any sub-agent is spawned.
4. **Brief** — one brief per job per the contract; content-hash recorded.
5. **Author** — spawn authors, **concurrency ≤ 4** (the workflow runner's `MAX_WORKERS`;
   measured: 16 concurrent delegated agents produced resource-exhaustion failures —
   page-file/WinError 1450/1455 — that look like flaky models and are not).
6. **Validate (Lead-run)** — full validator set for the touched domain. Parse findings;
   each defect is named with its subject and reason.
7. **Repair vs resume — never conflated:**
   - *Quality defect* (validator rejected the draft): repair round to the **same**
     sub-agent session, defects named verbatim. Default budget: 3 rounds (mirrors
     `max_heal`). Regenerating on a network blip burns budget; replaying a cached bad
     answer loops forever — the two paths stay separate.
   - *Transient failure* (crash, timeout, resource exhaustion): resume/retry the same
     brief; if the machine is exhausted, lower concurrency first. Do not record it as a
     quality defect, and do not let one subject's crash abort the batch.
   - *Exhausted budget*: subject is `escalated` (or `blocked` if the author declared it),
     recorded in the run record and ledgered where the domain has one. Escalation advances
     the batch; it never silently drops the subject.
8. **Accept** — fresh full validator run by the Lead, counts before/after compared,
   run record written (below). Only now is the slice done.

## Run record (one per delegated batch)

Write it next to the domain's existing run artifacts (or the task's session records);
fields:

```json
{
  "mode": "delegated",
  "authorer": "harness-subagent | delegated[<model>]",
  "sessionIds": ["<author sessions, one per subject>"],
  "briefHashes": {"<job>": "<content hash>"},
  "planCommands": ["<exact commands, with exits>"],
  "validatorCommands": ["<exact commands, with exits>"],
  "findingsBefore": {"<metric>": 0},
  "findingsAfter": {"<metric>": 0},
  "filesChanged": ["<repo-relative paths>"],
  "blocked": {"<subject>": "<reason>"},
  "escalated": {"<subject>": "<reason>"}
}
```

Provenance in the seed files themselves follows the domain's existing `_meta` discipline;
the run record is where the mode/authorer truth lives. Never write API-mode provenance
for delegated work.

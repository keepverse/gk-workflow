# Brief contract — what a sub-agent is given, and what it must return

A delegated brief follows the same rules `briefkit` enforces for API pipelines, because
the failure mode is identical: an agent that cannot follow a reference invents the missing
fact (51 invented tags, historically, from "tags come from `tags.v1.json`").

## Brief anatomy (every element mandatory unless marked optional)

1. **Subject & slice** — the exact kind/partition/subjects assigned, and the exact files
   the author may edit (delegated mode) or the exact JSON shape to return (text mode).
   Anything not named is out of scope.
2. **Inlined vocabularies** — every legal set written out in full, sorted: tags, elements,
   frames, motif tokens, id template + sequence start. *Inlined, never cited.* A brief
   containing "see `registries.v1.json`", "defined in …", "consult …" is refused
   (`briefkit` greps for exactly these citation shapes and raises `BriefRefusal`).
3. **Constraints** — every rule the entries must satisfy, as checkable statements
   (role/frame/band cells, quotas, one-per-(role,band,axis), naming grammar), not prose
   intentions. If a constraint lives only in a lane document, it is not in the brief and
   therefore not enforceable — promoting it into a check is separate work.
4. **Target / budget row** — how many entries, for which cell, against which declared
   budget (actual vs target), when the job is closing a measured gap.
5. **Magnitude source** — where every number must come from (named tuning table, band,
   `numerics` resolver output). The brief states the source; the author never supplies
   the value. If no source is named for a numeric field, the brief is defective — refuse
   it before spawning.
6. **Exemplars** — one validated exemplar of the kind, inlined or in the assigned slice.
   A brief built on a known-bad exemplar must not be emitted (the exemplar gate).
7. **Deterministic-first instructions** — derive/repair commands to run before judging,
   and the expected output shape (JSON Schema when text-mode; stated as instruction —
   there is no grammar sampling on the harness path, and the Lead's local parse/validate
   is the enforcement).

Content-address the brief (hash over sorted inputs, `briefkit._hash_inputs` shape) and
record the hash in the run record: identical inputs must be provably identical briefs.

## Sub-agent assignment template (harness path)

```text
You are an AUTHOR sub-agent in Seedsmith delegated mode. Work only this brief.

BRIEF:
<brief text, per the anatomy above>

MODE RULES (non-negotiable):
- Author identity only (names, flavour, concept picks). Every magnitude comes from the
  brief's named source. Inventing a number, tag, or id outside the inlined sets is a defect.
- You may hand-edit exactly these files: <paths>. Nothing else.
- Run the named deterministic derive/repair commands before judging anything derivable.
- Append-only registries and data/tuning/** are never edited in place.
- If a subject cannot be satisfied, answer blocked with the reason. Never guess silently.

RETURN exactly the result contract below, as one JSON object and nothing else.
```

On repair rounds, reuse the **same sub-agent session** and prepend only the new material:

```text
REPAIR ROUND <n>/<max>. The Lead's validators rejected part of the previous answer.
Named defects (fix these; change nothing else):
- <subject>: <defect, verbatim from the validator>
Return the corrected result contract (full replacement for the affected subjects).
```

## Result contract (what the author returns)

One JSON object. Text-mode authors return authored rows; file-mode authors return the
same structure describing what they edited. Either way the Lead re-validates from disk.

```json
{
  "subjects": {
    "<subject-id>": {
      "status": "authored | blocked",
      "reason": "<required iff blocked>",
      "filesChanged": ["<repo-relative paths edited>"],
      "rows": {"<row-id>": { "<authored fields per the brief schema>" }},
      "basis": "<what evidence the judgement rests on, e.g. text|name|enriched>",
      "derivedByCommand": ["<deterministic commands run, if any>"]
    }
  }
}
```

Contract rules:

- `blocked` is a first-class answer (the pipeline treats a declared block as an answer,
  never a defect, never persisted). A guessed row is worse than an honest block.
- `basis` honesty is load-bearing: synthetic/enriched context is recorded as such, never
  dressed as observed evidence — downstream sharing/coverage metrics trust that field.
- No extra fields beyond the brief's schema in text mode (local schema validation rejects
  them); in file mode the validator set is the equivalent gate.
- The author does **not** claim validation. "Done" is determined by the Lead's fresh
  validator run, not by this object.

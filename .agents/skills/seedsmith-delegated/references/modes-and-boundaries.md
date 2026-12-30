# Modes & boundaries — API vs delegated

Source of truth: owner ruling 2026-10-02 (`docs/architecture/decisions/content-gen.md`,
"Seedsmith authors in two modes") and the seam it built
(`gk-forge/tools/seedsmith/seedsmith/plumbing/authorer.py`). This file summarises the
boundary; it does not amend it. If this file and the code disagree, the code and the
decision win — fix this file in the same change.

## One seam, exactly two implementations

Every authoring call resolves through `resolve_authorer(mode)`. There is no third authorer
and no per-callsite transport choice:

- `ApiAuthorer` — OpenAI-compatible endpoint (the pre-existing path; LM Studio judged too
  weak for seed authoring, but remains the API mode's transport when configured).
- `DelegatedAuthorer` — a sub-agent. Two ways to reach the *same* mode:
  1. **CLI path** (implemented in Seedsmith): `opencode run --format json --model <chartered>
     --agent general [--session <id>]`, output read as JSONL `text` events, parsed by the
     same tolerant `extract_json` both modes share.
  2. **Harness path** (this skill's primary route): the Lead spawns a sub-agent with the
     harness's own sub-agent tool. Same brief in, same validation out; the sub-agent may
     additionally hand-edit files directly, which the CLI path's text-return cannot.

Unknown mode strings are refused by name (`AUTHORING-UNKNOWN-MODE`), never defaulted.

## Selection rules (both directions are one-way doors)

- Default is `api` everywhere: `DEFAULT_MODE = "api"`, config default `mode="api"`.
- Delegated requires an explicit act: this skill invoked by the owner, `--mode delegated`,
  `SEEDSMITH_LLM_MODE=delegated` in `.env`, or `mode="delegated"` in `seedsmith.toml`.
  A typo must not select it, and a missing credential must not select it either.
- **No fallback in either direction.** API mode with no endpoint raises
  `AUTHORING-NO-ENDPOINT`; it never quietly reaches for a sub-agent, because delegated
  mode may edit the corpus and entering it by accident is the exact failure the ruling
  exists to prevent. Delegated mode with no charter raises `AUTHORING-NO-CHARTER`; it
  never quietly uses the endpoint or a guessed model.
- `--mode` at the CLI becomes process config (`SEEDSMITH_LLM_MODE`) at the boundary so
  passthrough child modules inherit it; an absent flag sets nothing.

## The charter (CLI path)

Model identity for delegated authoring is configuration, never a literal in code or skill:

- `SEEDSMITH_MODEL_CHARTER` points at the owner's `allowed-models.json`.
- The charter must name **exactly one** model. Zero ⇒ `AUTHORING-NO-CHARTERED-MODEL`;
  more than one ⇒ `AUTHORING-AMBIGUOUS-CHARTER` (refusing to guess is the behaviour).
- Missing/unreadable/malformed charter ⇒ named refusal. There is deliberately no built-in
  location and no default model id; `tests/test_no_model_literal.py` keeps model literals
  out of the package body.
- Harness path: the harness owns model selection. Record what the harness actually ran
  (session id, and model id if the harness exposes it); `unrecorded`/`none` are the legal
  sentinels when it does not. Never invent a chartered id you did not run.

## The hand-edit lift — exact scope

Standing rule (gk-forge `AGENTS.md`/`README.md`): *generated seed data is never hand-edited;
fix the tool, regenerate.* Owner ruling 2026-10-02 lifts it **in delegated mode only**:

- ✅ The delegated sub-agent **may hand-edit seed data** within its assigned brief —
  creating/editing rows directly is a legitimate authoring act in this mode.
- ✅ Seedsmith makes it safe by planning and validating, not by forbidding: plan first
  (deterministic), validate after (deterministic), `ItemSeedValidator` remains the sole
  authority on whether a row or a name is legal. The agent's judgement never substitutes
  for the validator.
- ✅ Hand-authored shapes were never under the ban: `**/_registry/**`, `**/_exemplars/**`,
  and hand-authored kinds remain hand-authored in both modes.
- ❌ API mode: the ban holds in full. A hand-edit produced while running API mode is a
  defect, whatever this skill says — this skill only governs delegated runs.
- ❌ "Every other generated tree" the ruling excludes keeps generate-and-regenerate: do
  not carry delegated hand-edits into trees the brief did not assign.

## What delegated mode does NOT lift

1. **Magnitudes.** Identical in both modes: the model/agent writes identity only; every
   number comes from `numerics` bands, the rarity ladder, budget weights, or tuning
   tables. A plausible-looking invented number that passes review is the original defect
   this rule exists to prevent.
2. **Append-only registries.** Published snapshots bound by existing keys (the
   `themes.v1.json` lesson: 844 set entries bound to `creature.*` keys) are not rewritten
   in place to fix a field. Publish `v{n+1}`, migrate this program's readers, keep v1.
3. **Tuning ownership.** `data/tuning/**` belongs to gk-core and is published `v{n+1}`
   through its publish tool — never edited in place from a delegated brief.
4. **Provenance honesty.** A regeneration/hand-edit run may not silently change content
   provenance, and a wider output on changed provenance is an owner decision
   (2026-10-04 rulings). Record mode + authorer; never present sub-agent work as
   endpoint output.
5. **Closed vocabularies.** Invented tags/elements/ids outside the registries are illegal
   in both modes; the brief inlines the legal sets and the validator enforces them.
6. **Generator --check reproducibility for deterministic generators.** Pure-function
   generators (no model anywhere, e.g. trophyplan) stay byte-identical under `--check`;
   hand-editing their output to pass is still a defect — fix plan/tuning inputs instead.
   The lift covers judged authoring slices, not deterministic derivations.

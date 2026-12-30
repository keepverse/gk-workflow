# Validation gates — deterministic acceptance, per domain

Acceptance is a set of deterministic commands run **by the Lead, fresh, after the author
finishes** — never the author's own run quoted back. A slice is done when every applicable
gate below exits clean (or its findings are all NOTE/NOT_MEASURED with the reason recorded).

## `seedsmith check` contract (all domains)

Exit codes are a stable CI contract:

| Exit | Meaning |
|---|---|
| 0 | Clean — no GAP findings (with `--gate`: no GAP from a `gates=True` metric) |
| 1 | GAP findings exist — defects to repair or escalate |
| 2 | Could not run (corpus unreadable, unknown adapter) — a tooling failure, not content |
| 3 | Refused (e.g. unsatisfiable plan; authoring refusals in delegated CLI path) |
| 4 | Escalated subjects present in a batch result |

Findings are typed: `severity` GAP/NOTE/NOT_MEASURED, `loop` CLOSED (verifiable fix —
may gate) vs OPEN (review queue only, may never gate; registration enforces this),
`needs` unmet ⇒ NOT_MEASURED, never a pass. Silence and success stay distinguishable.

```powershell
python -m seedsmith check gk-data/packs/fusion/data/seed/items --adapter items
python -m seedsmith check gk-data/packs/fusion/data/seed/items --adapter items --gate   # CI-shaped
```

## Gate matrix (run every applicable row; Lead-run)

| Domain / slice | Deterministic gates |
|---|---|
| Any corpus | `seedsmith check <corpus> --adapter <domain>` (+ `--gate` when a metric family is promoted) |
| Items (rows, names, sets, deps) | `python -m seedsmith items validate --deps`; C# `ItemSeedValidator` (sole referential authority: ids, closed vocab, naming, computed-field absence); `items combo-budget --report` when the brief touched combination budgets |
| Items (deterministic generators) | the generator's own `--check` (byte-identical drift gate, e.g. trophyplan) — hand-edits to such output are defects, fix inputs |
| Creatures | `creatures contract`, `creatures preflight`, `creatures metrics`; anchor audit via the creatures run; C# consumers (`AnchorRowReader` contract) when anchors changed |
| Actions | `seedsmith check <actions corpus> --adapter actions`; the staged pipeline's own validate-heal gates for the touched stage |
| Passive trees | `python -m seedsmith check --family PassiveTree --gate`; `trees plan --check` drift; `trees census` |
| Dungeon / narrative / structures / effects | the domain's `check --adapter …`, contract/audit subcommands, and `--check` modes from the `seedsmith` skill's cheatsheet |
| Fantasy pack (legion slice) | `python -m seedsmith check gk-data/packs/fantasy/data/seed/legion --adapter fantasy`; C# consumer `LegionUnitCatalog` (`LegionUnitCatalogTests`, real pack under `FANTASY_PACK_DIR`); pack loading `PackManifestTests` + `SeedImportRunner` regression; battle `LegionBattleTests` (deterministic replay) — pack selection via `FUSIONRPG_PACK`, manifest in `gk-data/packs/fantasy/pack.json`; consumer map: `docs/architecture/legion-build/consumer-map.md` |
| Code touched (not content) | the touched package's tests: `python -m pytest gk-forge/tools/seedsmith/tests/<relevant> -q` (authorer seam: `test_authorer_seam.py`, `test_mode_plumbing.py`, `test_transport_seam_wiring.py`) |
| Cross-cutting | `scripts/guard-seedsmith-lf.py` (every writer pins LF) when a new writer/path was added |

## Acceptance rule

1. Run the matrix fresh. Record exact commands + exits in the run record.
2. GAP findings attributable to the slice ⇒ repair round (named defects, same author
   session, ≤3 rounds) or escalate. Never edit the validator, never `--ignore-*` past a
   gate, never fix by editing *expected* values to match output.
3. NOT_MEASURED on a metric the brief claimed to close ⇒ the claim is unproven: either
   supply the missing `needs` input or downgrade the claim to the run record. An absent
   check is never a pass.
4. OPEN-loop quality (flavour present but generic, names legally distinct but clustered)
   ⇒ review queue with deterministic sampling (`--sample N`, fixed seed), verdict by the
   independent reviewer/Lead read. It does not block the closed-loop acceptance, and it
   is never reported as a pass.
5. Counts before/after travel with the report: findings closed, rows authored/blocked/
   escalated, files changed. "Validators pass" without the numbers is not evidence.

## What validators cannot do (state it, don't paper over it)

- Schema-constrained decoding exists only on the API path. On the harness path the schema
  is an instruction in the brief; enforcement is `extract_json` + local schema/domain
  checks + this gate matrix. The two modes differ in enforcement strength — a comparison
  of their outputs is only meaningful with that difference stated.
- Validators prove legality and sufficiency against declared budgets. They do not prove
  taste. That residue belongs to the reviewer/sample step, permanently.

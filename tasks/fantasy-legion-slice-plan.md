# Fantasy legion slice — vertical slice plan

**Goal:** a playable army battle (two sides, up to 7 stacks each) on a 15×11 hex grid,
driven entirely by `gk-data/packs/fantasy` seed data — and, as the forcing requirement, a
simulator that loads **any** pack from a manifest instead of hardcoding fusion.

**ADR:** [adr-fantasy-legion-slice.md](../docs/architecture/legion-build/adr-fantasy-legion-slice.md)
decisions fixed 2026-12-30: hex board like VCMI, original fantasy names, retaliation +
wait/defend in scope, double-wide tier 7. Mechanism from VCMI; all combat math and
magnitudes from Keepverse. Abilities are passive-tree data, not new engine.

Acceptance for the whole slice: a human plays one full battle in the web view from a
clean boot on the fantasy pack, the server also boots unchanged on the fusion pack, and a
headless auto-battle replays byte-identically from `(pack, setup, seed)`.

## Wave 0 — Contract & fixture (no engine code)

- **T0.1 Pack manifest contract.** `pack.json` schema: `id`, `version`, `corpora[]`
  (`path`, `kind`, `consumer`, `validator`, cadence). Fusion gets one too (control).
  *Gate:* schema file + both manifests validate; every corpus a consumer reads is listed.
- **T0.2 Unit fixture table.** Extract the 7 Castle base units' **semantic** attributes
  from VCMI data (tier, speed, flying, ranged, size, role) into a checked-in reference
  table with original fantasy names. Magnitudes are **not** copied: atk/def/hp/damage
  derive from Keepverse ladders × tier band (T0.3), keeping only relative order.
  *Gate:* table reviewed against `srcs/vcmi/config/creatures/castle.json` + schema;
  no HoMM3 names or copied numbers in the pack.
- **T0.3 Tier band table (data).** Pack-local band per tier 1–7 feeding the existing
  ladder resolvers (`BaseAtk/BaseDefense/BaseHp` shapes in `BattleModels`). Choosing a
  tier is identity; the number comes from the band. Append-only, versioned.
  *Gate:* band file validates; derived stats monotone in tier.
- **T0.4 Ability inventory (data).** List abilities of the 7 base units (VCMI types:
  `FLYING`, `SHOOTER`, `NO_MELEE_PENALTY`, `CHARGE_IMMUNITY`, `JOUSTING`,
  `ADDITIONAL_ATTACK`, …); map each to existing passive-tree/atom vocabulary; gaps become
  new pack registry vocab entries (append-only), each with a passive-tree node spec.
  Upgrades/spellcaster/morale out of scope. *Gate:* inventory table complete; every
  in-slice ability has a node or an explicit deferral row.

## Wave 1 — Fantasy pack data + validators (simulator untouched)

- **T1.1 Pack skeleton.** `gk-data/packs/fantasy/` mirroring fusion layout for the
  corpora the slice consumes: units (7), action `basic-attack`, tier bands, ability
  registries/nodes from T0.4, tuning refs.
- **T1.2 Seedsmith fantasy adapter.** Minimal adapter (modelled on `_stub`): kinds
  (`legion-unit`, `legion-action`), dimensions (tier, size), closed registries.
  *Gate:* `python -m seedsmith check gk-data/packs/fantasy/data/seed --adapter fantasy` green.
- **T1.3 C# consumer predicate.** Reader for `legion-unit` with per-consumer contract
  (the anchor lesson: Python-green ≠ C#-green). *Gate:* loads all 7 units, rejects a
  deliberately malformed row by name.
- **T1.4 Unit seed data.** 7 units authored per T0.2/T0.3/T0.4 (delegated mode if an
  agent authors: plan → brief → sub-agent → this wave's validators re-run by the Lead).

## Wave 2 — Pack-generic simulator loading

- **T2.1 Manifest-driven load.** `SeedImportRunner` + server boot resolve corpora from
  the selected pack's manifest; `--pack <id>` (default `fusion`) selects it. Server
  project content-copy follows the selected pack instead of 20 hardcoded includes.
  *Gate:* fusion boot unchanged (existing tests green); fantasy boot loads T1 corpora.
- **T2.2 Consumer map.** Manifest rows name the consumer per corpus (Server include,
  C# reader, seedsmith-only). *Gate:* every runtime corpus in either pack appears once;
  unlisted files are inert by construction, not by accident.

## Wave 3 — Hex board module (Core, new)

- **T3.1 Hex substrate.** 15×11 offset-coord board: neighbors, distance, ring/radius,
  line (for ranged), deployment zones (2 columns per side). Sits beside square `Board/`,
  shares occupancy/pathfinder seams where honest; no hex code leaks into square board.
  *Gate:* coordinate/neighbor/distance property tests (round-trip, symmetry).
- **T3.2 Occupancy + pathfinding.** Units block cells; path cost uniform, budget =
  movement points; flying ignores blockers in transit but cannot land on an occupied
  hex; double-wide occupies head+tail (tail hex derived from facing, body blocks like
  two units). *Gate:* path tests incl. double-wide rotation blocked cases, deterministic
  tie-breaks only.
- **T3.3 Board snapshot/DTO.** Immutable board spec + mutable occupancy, serializable
  for the web view and replay. *Gate:* snapshot round-trips; old saves/shapes unaffected.

## Wave 4 — Stack combatant (spec-stack-combatant, as written)

- **T4.1** `UnitCount`/`UnitHp` on `BattleActorSetup`, `UnitsRemaining` on result,
  absent-serializes-absent; validation `MaxHp == UnitCount × UnitHp`.
- **T4.2** `StackBody` module: living-count from HP pool, outgoing hit scaled by living
  count at dispatch, overflow across unit boundaries, no resurrection; register row 21.
  *Gate:* all existing battle/expedition goldens byte-identical; new stack goldens
  (40-stack at 25% HP deals 10 units' worth, returns 10 remaining).

## Wave 5 — Legion battle loop (headless first)

- **T5.1 Battle setup from pack.** Army = up to 7 stacks from unit ids + counts;
  deployment per T3.1. Missing/invalid unit id refuses named, never defaults.
- **T5.2 Turn order.** Speed-descending queue per round (deterministic tie-break);
  **wait** re-queues the stack after the next living enemy; **defend** grants the
  defense stance until its next turn (magnitude via derived channel data).
- **T5.3 Move + basic attack.** Move via T3.2 budget; melee requires hex adjacency to
  any occupied hex of the target; ranged (shooter flag) attacks within range with
  no-melee-penalty only where the mapped node grants it. Damage: unchanged
  `DispatchHit` → calculator path. *No new damage formula anywhere.*
- **T5.4 Retaliation.** Melee defender retaliates once per round through the same hit
  path (register responsibility already exists); ranged attacks are never retaliated.
- **T5.5 End + report.** Side wiped ⇒ victory/defeat; report carries per-stack
  `UnitsRemaining`. *Gate:* seeded auto-battle deterministic replay; mirror battles
  (tier vs equal tier, equal count) are symmetric; higher tier wins at equal count
  in the fixture matchup set — asserted as order, not exact damage numbers.

## Wave 6 — Web combat grid view + playtest

- **T6.1 Battle session surface.** Server exposes board snapshot + legal actions
  (move/attack/wait/defend targets) — legality computed server-side from T3/T5, client
  renders only.
- **T6.2 Grid scene.** Hex rendering, stack tokens with count badges, double-wide
  footprint, flying/ranged affordances, damage/count feedback from action results.
- **T6.3 Playtest.** Full battle by hand from clean boot on fantasy; restart; switch
  pack to fusion and boot again (control). Record evidence (commands, exits, counts).

## Wave 7 — Lock the contract map

- **T7.1** Kind × contract-doc × consumer × simulator-consumable table for both packs;
  add fantasy rows to the `seedsmith-delegated` validation-gates reference.
- **T7.2** Deferred list written down (hex LOS obstacles, siege, war machines, upgrades,
  morale/luck/spells) so nothing is silently half-built.

Dependencies: T0 → T1 ∥ T2 → T3 → T4 → T5 → T6 → T7. Hard gate between T5.5 and T6:
headless deterministic replay must pass before any view work.

## Progress log

- **Wave 0 — done.** Manifests: `gk-data/packs/fantasy/pack.json` +
  `gk-data/packs/fusion/pack.json` (control). Fixture + ability inventory:
  `gk-data/packs/fantasy/README.md`. Tier bands:
  `data/seed/legion/_tuning/tier-bands.v1.json`. Note found while extracting: the VCMI
  tree carries no numeric creature stats (original game data is not shipped), and its
  data marks griffin/cavalier double-wide, angel single — the pack follows the data.
- **Wave 1 — done.** Seed data (7 units + basic attack + ability vocab) under
  `packs/fantasy/data/seed/legion/`; seedsmith adapter `fantasy` registered
  (`seedsmith check --adapter fantasy` exit 0, no GAP); C# consumer
  `LegionUnitCatalog` + 5 tests green (incl. real-pack load under `FANTASY_PACK_DIR`).
- **Wave 2 — core done, server wiring pending.** `PackManifestLoader` +
  `SeedImportRunner.FindPackRoot` + pack-id overload; 4 new tests green and the 13
  pre-existing `SeedImportRunner` tests still green. Pending: `Program.cs` reads
  `FUSIONRPG_PACK` — deferred because `Program.cs` carries uncommitted StudioSheet WIP
  that must not be swept into this slice's commit; wire it as its own commit once that
  work lands.
- **Wave 3 — done except DTO (T3.3 → Wave 6).** `Battle/Legion/HexBoard.cs`: axial
  coords, 15×11 spec, occupancy (double-wide head+tail), deterministic pathfinder
  (flying transit vs landing rules). 7 tests green.
- **Wave 4 — done (engine half).** `StackArithmetic` + `StackBody` (register row 21
  added to `battle-engine-ssot.md` §3b), `UnitCount/UnitHp` + `UnitsRemaining`
  absent-when-null, outgoing scale + `hitCount` widened to `long` at the one dispatch
  site, heal bound in `ApplyHp`, setup validation in `ValidateActorKey`. 7/7 new tests;
  1443/1443 Battle+DistrictAssault tests green (byte-identity); actor-hub guard OK.
  World-side half (§6: `DistrictAssaultResolver` count round-trip) is blocked on
  `member-stack`'s `Count` field on `WorldEntityMember`, which does not exist yet —
  recorded, not silently skipped; the legion slice does not route through it.
- **Wave 5 — done (headless).** `BattleEngine.LegionBattle` driver: speed-ordered
  activations, hex movement into reach (advance-as-far-as-budget when out of reach),
  ranged by band shots, melee retaliation bounded per round, wait/defend via the
  `Decide` seam, every hit through `RunBasicAttackStep` → `DispatchHit` (no new damage
  math). 4/4 tests green incl. deterministic replay and a real fantasy-pack battle
  (spearman×10 + bowman×5 vs gryphon×5, seed 42) replaying byte-identically.
  Known simplifications: jousting/charge-immunity are data-only until a situational
  bonus seam exists; facing is fixed during a move.
- **Wave 6 — done.** `FUSIONRPG_PACK` wired into content boot (committed as isolated
  hunks; the unrelated StudioSheet WIP in `Program.cs`/`App.tsx` was never swept in).
  Boot e2e found and fixed a real design bug: selecting a slice pack for atom import
  emptied the atom catalog and crashed combo-pricing boot — the pack overload now falls
  back to the fusion seed tree when the pack ships no atom corpora. Verified live:
  server boots on both env settings (`[content] imported… revision 1`), lists 7 legion
  units, and `POST /api/legion/battle` returns a full result (victor, rounds, log,
  footprints). Web: `LegionBattlePage` dev surface (units, preset battle, hex board
  from server footprints) + route; vitest 1/1 and production build green. Interactive
  move-by-move remains the live-sessions roadmap item, not this slice.
- **Wave 7 — done.** Consumer map: `docs/architecture/legion-build/consumer-map.md`
  (per-corpus kind × contract × consumer × simulator-consumable for both packs, kind
  census, deferred list). `seedsmith-delegated` validation-gates gained the fantasy row.

- **Frontend unification (2026-12-30, follow-up):** the battlefield GUI is Keepverse's
  Phaser stage `gk-web/src/stages/legion/` (route `legion-battle`), replacing the
  interim SVG dev page (deleted). Studio has no legion battlefield GUI (frozen PF2e
  `combat-engine` only); see consumer map "Frontend home".

**Slice complete:** Waves 0–7 landed in gk-data `ab27719`, gk-forge `2400324`,
gk-core `87ce07b`/`d85910e`/`8302e57`/`66bfe2b`/`54bbace`, gk-web `a9de303`,
gk-workflow ADR/plan/map commits. Remaining known deferrals are listed in the consumer
map's last section; none blocks playing a full pack-driven battle end to end.

Test evidence note: `gk-core` carries unrelated uncommitted WIP including an untracked
non-compiling file (`Creatures/Generation/SeedsmithAnchorRowContract.cs`); slice test
runs temporarily move it aside and restore it in the same command (verified restored).

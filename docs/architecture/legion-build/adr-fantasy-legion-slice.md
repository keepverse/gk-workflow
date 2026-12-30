# ADR: Fantasy legion slice — VCMI mechanism in, Keepverse math stays

**Status:** Accepted 2026-12-30 (owner decisions below). **Plan:**
[tasks/fantasy-legion-slice-plan.md](../../../tasks/fantasy-legion-slice-plan.md).

## Context

The simulator (`FusionRpg.Server` + `FusionRpg.Core.Battle`) currently consumes exactly one
content pack: `gk-data/packs/fusion` is hardcoded in `SeedImportRunner` and in 20
`Content Include` lines in the server project. There is no pack-generic loading, so new
data cannot be proven against a real consumer. Separately, legion/stack combat is
specified (`spec-stack-combatant.md`, `BattleBoard` square grid) but unshipped: no
`UnitCount`/`StackBody` in `BattleModels`, no hex board, no army deployment.

VCMI (vendored in the Studio tree) is a complete reference for **army combat structure**:
hex battlefield, stacks, speed-ordered turns, movement points, melee/ranged, retaliation,
double-wide creatures, and creature data (`config/creatures/castle.json`,
`config/schemas/creature.json`, `lib/battle/`). Its damage stack
(`scripts/damage/damageCalculator.lua`, bonus DAG) is a different, weaker system than
Keepverse's (`DispatchHit` → calculator → derived channels → `DamageApplyPipeline`).

## Decision

1. **Build the vertical slice in Keepverse.** Home: `gk-data/packs/fantasy` (data),
   `gk-core` (simulator), `gk-web` (combat grid view). Not Studio `combat-engine`
   (frozen PF2e, ADR-0057) and not the VCMI vendor fork (thin hooks only).
2. **Simulator becomes pack-generic.** A pack manifest (`pack.json`: id, version,
   corpora with kind + consumer + validator) replaces hardcoded fusion paths.
   Fusion becomes pack #1 and the regression control: pack-generic loading is accepted
   only when fusion behaviour is unchanged.
3. **Port mechanism, never math.** From VCMI: hex board, stack-as-combatant, speed turn
   order, movement points, deployment, wait/defend, retaliation, flying, double-wide.
   All damage keeps the existing path (`BattleEngine` → `DispatchHit` → calculator →
   channels/ladders). No Lua damage factor, bonus DAG, morale or luck is ported.
4. **Abilities are data, not engine.** The passive tree already covers ability-shaped
   content; the slice's ability work is an inventory mapping VCMI ability types to
   existing passive-tree/atom vocabulary, with new vocabulary added as pack registry
   data (append-only), magnitudes from Keepverse ladders.
5. **Owner decisions (2026-12-30, asked explicitly):**
   - Board: **hex 15×11 like VCMI** (new hex board module in Core; square `Board/`
     stays for district/siege).
   - Names: **original fantasy names**; HoMM3 Castle tier 1–7 is the semantic fixture
     (relative strength order, speed, flying/ranged/size), never copied magnitudes or IP.
   - Scope extras: **retaliation + wait/defend included** in the slice.
   - Large units: **double-wide as in the original** (tier 7 occupies 2 hexes).

## Consequences

- New engine surface is bounded and named: hex board module, `StackBody` (register
  row 21 per `spec-stack-combatant.md`), pack-manifest loading. Both extend the closed
  battle-engine responsibility register; they do not fork it.
- Non-stack battles must stay byte-identical (goldens unmoved) — `UnitCount` absent
  serializes absent, so existing setups are untouched by construction.
- Cost accepted: hex pathfinding with occupancy (incl. double-wide heads/tails) is
  written before the first playable battle; the square board does not shortcut it.
- Deferred on purpose: VCMI spells/morale/luck, upgraded unit variants, siege/catapult,
  war machines. Upgrades stay out of the base-7 fixture.
- Fusion pack remains the default load until the fantasy pack passes the same gates;
  removing the hardcode is proven by the fusion control case, not by assertion.

## References

- Plan: `tasks/fantasy-legion-slice-plan.md`
- `legion-build/spec-stack-combatant.md` (stack body), `battle-engine-ssot.md` (register)
- VCMI reference (Studio tree): `srcs/vcmi/lib/battle/` (`BattleHex`, `CBattleInfoCallback`),
  `srcs/vcmi/config/creatures/castle.json`, `srcs/vcmi/config/schemas/creature.json`
- ADR-0051 (Studio): VCMI native legion combat stays on the adventure map; Keepverse
  legion combat is a separate, later surface — this slice is that surface's first build.

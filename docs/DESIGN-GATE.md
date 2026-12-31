# Design lookup

Where the documentation of each subsystem is, and the invariants a change must respect. Nothing here is
mandatory reading: open a row when you need it, and trust the code over the document.

## 1. Topic index

| Topic | Documents |
|---|---|
| **Product vision / what the game is / which loops exist** | [repo-tooling](design-gate/repo-tooling.md) |
| **How the injector talks to the game** | [game-host](design-gate/game-host.md) |
| **Where logic may live (server vs injector)** | [game-host](design-gate/game-host.md) |
| **Combat damage / HP** | [combat](design-gate/combat.md) |
| **Stats** | [stats](design-gate/stats.md) |
| **Anything that changes what an actor's numbers ARE — a new stat source, a species/race trait, a title, an aura, a buff, a progression axis, an empire-wide bonus** | [stats](design-gate/stats.md) |
| **Any cap, ceiling, limit or throttle** | [power-caps](design-gate/power-caps.md) |
| **Any tunable number (costs, rates, yields, chances)** | [power-caps](design-gate/power-caps.md) |
| **Any numeric magnitude (types, widths, overflow)** | [power-caps](design-gate/power-caps.md) |
| **Power / scaling / any magnitude from a level** | [power-caps](design-gate/power-caps.md) |
| **Effects (Foundation)** | [combat](design-gate/combat.md) |
| **The atom / Secondary effect layer** | [combat](design-gate/combat.md) |
| **Affix/container authoring, rolled instances, the L1-L4 resolution model** | [combat](design-gate/combat.md) |
| **Item rarity, the ten-rung ladder, creature rarity** | [progression](design-gate/progression.md) |
| **Actions, skills, targeting, action costs or the action corpus** | [combat](design-gate/combat.md) |
| **PvZ mechanics, the host game's own systems, or "how do other games do X"** | [game-host](design-gate/game-host.md) |
| **Creature species generation / seedsmith's creature pipelines** | [content-gen](design-gate/content-gen.md) |
| **General creature vs. unique creature; Commander vs. Patron vs. a Delve party member** | [progression](design-gate/progression.md) |
| **Economy / currencies / yields** | [progression](design-gate/progression.md) |
| **Resources / actor pools** | [progression](design-gate/progression.md) |
| **Status effects** | [combat](design-gate/combat.md) |
| **Elements** | [combat](design-gate/combat.md) |
| **Data / SQL / schema** | [persistence](design-gate/persistence.md) |
| **Match / actor lifecycle** | [world](design-gate/world.md) |
| **Performance** | [repo-tooling](design-gate/repo-tooling.md) |
| **Anything that changes what happens in a BATTLE — damage, elements, status, shields, targeting, resources, procs, actions, death, capture, or a new battle mode** | [combat](design-gate/combat.md) |
| **Anything that decides what an actor does — AI, intent sources, target or action choice** | [combat](design-gate/combat.md) |
| **Battle / turns** | [combat](design-gate/combat.md) |
| **World map** | [world](design-gate/world.md) |
| **Anything a player sees (UI)** | [presentation](design-gate/presentation.md) |
| **Player menus (band-2 layer bodies, ActorSheet tabs, filter/inspect panels)** | [presentation](design-gate/presentation.md) |
| **Lawn stage chrome (match HUD, cell stack, occupancy dock, spawn tray, commander combat book, ActorCollection)** | [presentation](design-gate/presentation.md) |
| **Standalone / web RPG** | [world](design-gate/world.md) |
| **Proving a feature works live / any `/api/debug/*` or Injector `debug.*` call used as evidence** | [repo-tooling](design-gate/repo-tooling.md) |

`docs/design/spec-*.md` covers how a number or a screen reaches the player. Everything else:
[README.md](README.md).

## 2. Load-bearing invariants

Settled. If a change contradicts one, say so before building it.

1. **Two async systems.** The RPG and PvZ do not share a clock and do not wait for each other. The RPG
   works from **past events**, never current game state, and never guesses it.
2. **Record-then-drain.** Hooks record and return. Decisions happen in a later budgeted drain.
   **Delay is the designed degradation mode**, not a failure to engineer around.
3. **Deltas, not absolutes.** Overlay mutations are signed deltas through the Funnel. Absolute HP/ATK
   from an overlay snapshot is rejected by contract.
4. **Single writer.** All combat writes go through `EntityStatWriter`.
5. **The Funnel is the only Secondary → Bag path.**
6. **SQL only inside `FusionRpg.Data`.**
7. **The game is the simulation, not a thin client** — but that does *not* make the overlay
   latency-bound. See invariant 2. Both halves of this sentence matter.
8. **Foundation is sealed** at its contract version. Secondary builds on top; it does not edit it.
9. **Standalone-first (capability).** Every RPG feature must be playable with the game closed. The
   injector may *enrich* a feature, never *permanently gate* one. This is a **capability and CI**
   rule, not a claim that the lawn is optional flavor — product loops (lawn first core, idle,
   empire, …) live in [guide/the-loops.md](guide/the-loops.md). See `decisions.md` Standalone-first
   and Product vision rows.
10. **Perf is a main-thread problem.** Settled by measurement in 2026-08.
11. **No hard progression ceilings.** Endless grind is the SSOT; caps on magnitudes are removed or
    made configurable soft caps, and absolute bounds throw rather than clamp
    ([architecture/power/ssot-power-scale.md](architecture/power/ssot-power-scale.md) §11).
12. **The balance surface is data.** A number a balance pass would change lives in
    `gk-core/data/tuning/<domain>.v{n}.json`; a structural constant stays a `const` and says why it is not
    tunable ([architecture/tunables-ssot.md](architecture/tunables-ssot.md)).
13. **Magnitudes fit their type's range.** The power ladder is quadratic; per-mille `int` exceeds its
    range at an index reachable in normal play (3,213), so integer magnitudes are `long`. Widen before
    multiplying, divide by 1000 last in integer per-mille math, let integer overflow throw.
    Floating-point is allowed (owner ruling 2026-09-15) — precision is not overflow.
14. **One power ladder.** Every magnitude derives from `P(Θ)` and every contest from `Θ`
    ([architecture/power/ssot-power-scale.md](architecture/power/ssot-power-scale.md)). No subsystem
    owns a private level curve. Contests are decided by *differences*, which is why the contest read
    must stay linear — a geometric curve makes a fixed level gap unboundedly decisive.
15. **SOLID.** One source of truth per responsibility; extend by contribution, never by a parallel
    fork. A decision that locks a SOLID violation is a defect to fix, not a precedent.
16. **An event-refreshed cache lists every trigger that invalidates it, with a test for each** —
    including the edge where its *key set* changes (an entity entering the state the cache is keyed
    by), which is the one that gets forgotten. Where play can reach both orders, test both.

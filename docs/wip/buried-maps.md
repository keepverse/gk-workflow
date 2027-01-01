# Buried, not dropped: the node world map and the delve

Owner's record, 2027-01-01. Both are kept for the future. **Nobody deletes them, and nobody builds on them now.** Whoever digs one up
rewrites this page first. The state below was read in the code that day at `gk-core` `edded08`; paths are under `src/FusionRpg.Core`.

**How they fit together later.** The adventure map of [keepverse-world.md](keepverse-world.md) is **one region**. The node map joins regions: each
node opens a region, or a delve. The small web of places in [nomad-band.md](nomad-band.md) is the first need for such a map. Build that web so that
the node map can take its place, and look here before writing its movement, sight or rivals again.

## The node world map (`World/`, about 15,000 lines)

| | |
|---|---|
| Works | A turn as a pure step with a state hash and a log that replays (`Turn/TurnEngine.cs`); commands with reasons for refusal; lanes with costs; supply; sight, memory and belief for each side (`Intel/`); an enemy that plans from what it knows (`Ai/`); loam, fading, sieges; saving |
| Why no one plays it | A world is created only by a test route in simulation mode, and the shipped pack has no structures, so `/api/world` answers 404 |
| Half built | Of 28 buildings 11 have numbers; buildings meant to give souls and essence give loam; slots wear out but nothing heals them; stored fields that nothing sets |
| Only designed | Trade, clans, diplomacy, worlds that go on without you: `architecture/trade-network/`, `empire-economy-ssot.md`, `world-continuity/` |
| First to fix | A way to start a world from the game; what land pays; regions as nodes instead of sectors with slots |

## The delve (`Delve/` and `Dungeon/`, about 14,000 lines)

| | |
|---|---|
| Works, in tests | Rolling a graph of rooms with one random stream each, and checking it (`Roll/`); encounters by climate; objects with verbs; events with choices; quests read from facts; wear on the party; boss builds |
| Why no one plays it | Starting one ends in 501; ten pieces of the offer only throw; nothing calls the importer of domains, so the list is empty (`FusionRpg.Server/DelveEndpoints.cs`) |
| Content | In the pack `sunpetal`: 55 events, 53 of them with stray Chinese text; layouts that roll well |
| First to fix | A caller for the importer; the price and the rungs of an offer; one fight engine, which is now `Keepverse.Rpg` |

Both fight with the old battle engine. Digging one up means giving it the new one, not keeping two.

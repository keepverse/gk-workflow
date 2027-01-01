# Debt of the legion, and what is frozen until there is land

Owner's record, 2027-01-01. Nothing here is built now, and [legion.md](legion.md) waits for none of it. Delete a part when it is paid.

## Owed: how the species of one legion feel about each other

Morale as in VCMI: who stands together matters. Angels hate devils, so a legion that holds both is less steady.

What VCMI does (`lib/mapObjects/army/CArmedInstance.cpp`, `config/creatures`): troops of one faction only give +1 morale; of several, 2 less their
number, so three factions are -1; any undead is another -1. Artifacts can make alignments count as one. **Hatred is something else there:** it adds 50%
damage against the hated kind (angels and devils, genies and efreet, black dragons and titans, opposed elementals), and does not touch morale.

Here, the owner wants relations between species to lower morale. To design: a record of who bears whom; what it does to control, which is the one
number morale acts on (legion.md 5); whether the hated are also hit harder; how it stands beside cohesion, which counts elements. No dice: VCMI rolls
morale, this game fills a meter.

**Paid when** the same stacks with and without one hated species fight differently, and the screen named the quarrel before the fight.

## Owed: how a commander becomes a hero

Only a commander can become a hero, and nobody has an idea yet how. Until then the player has one hero and a legion split off has commanders only.

## Owed: defeat mode

When the hero dies, the game enters defeat, and the story engine (Marinara) judges how the story goes on. It is **not wired now** (owner, 2027-01-01).

The contract exists in the old code: `propose_defeat_outcome` in `gk-core/src/FusionRpg.Contracts` (`MapBridgeContracts.cs`, `StoryToolContracts.cs`),
where the story engine proposes one of `respawn_hero`, `suspend_map` or `end_session` for a defeat event, and the game decides if it may.

Until then the hero follows the rule of every unique actor: a wound left to the end kills. The fact of the death is recorded, the hero's place is
empty, and the legion goes on with its commanders.

**Paid when** a hero dies in the new game, the story engine is asked once, and its answer happens in the game or is refused with a reason.

## Owed: a stack that leaves for another player

A stack that rebels becomes neutral or hostile (legion.md 5). It could also go over to another player's side. Which one, why that one, and what they
pay for it are hard questions, so this is a technical debt of the owner's.

## Frozen until the age of land

Not built and not deleted. Each needs ground that is owned.

| Frozen | Why | What does its work now |
|---|---|---|
| Recruits that arrive each week; raising from sectors | They need a people on the land to come from | the altar, wild creatures who join, people hired at strongholds |
| Loam: what a legion carries and burns | Loam comes from land | food and water, in nomad-band.md |
| Workshop, Armory, Foundry, Standard Hall | Buildings | making in camp from parts, and barter |
| Daily tribute to the bound | It needs a steady income, which land gives | food on the road |
| Titles of an empire | They need an empire | - |

## Dropped

| Dropped | Why |
|---|---|
| Souls for discovering a species, for a milestone, for a win or a loss as such | From nowhere. Souls are of the fallen |
| Loyalty that decays by real days | The owner's law: no punishment for being away |
| Bearers as a role | The owner ruled since that anyone can carry |

# Debt of the legion, and what is frozen until there is land

Owner's record, 2027-01-01. Nothing here is built now, and [legion.md](legion.md) waits for none of it. Delete a part when it is paid.

## Owed: how the species of one legion feel about each other

Morale as in VCMI: who stands together matters. Angels hate devils, so a legion that holds both is less steady.

What VCMI does (`lib/mapObjects/army/CArmedInstance.cpp`, `config/creatures`): troops of one faction only give +1 morale; of several, 2 less their
number, so three factions are -1; any undead is another -1. Artifacts can make alignments count as one. **Hatred is something else there:** it adds
damage against the hated kind (50% for angels and devils, genies and efreet, black dragons and titans; 100% between opposed elementals), and does not
touch morale.

Here, the owner wants relations between species to lower morale. To design: a record of who bears whom; what it does to control, which is the one
number morale acts on (legion.md 5); whether the hated are also hit harder; how it stands beside cohesion, which counts elements. No dice: VCMI rolls
morale, this game fills a meter.

**Nerve belongs here too.** The old delve has fear in stages, unsettled, shaken, afflicted, from elites, bosses and retreats, cured by rest
(`architecture/decisions/combat.md`; `FusionRpg.Core/Delve/Attrition/NerveLadder.cs`, `NervePolicy.cs`, built and tested, used by the delve only). Here it would be one
more giver to `control`. Keep its law: a stage may not slow its own cure.

**Paid when** the same stacks with and without one hated species fight differently, and the screen named the quarrel before the fight.

## Owed: how a commander becomes a hero

Only a commander can become a hero, and nobody has an idea yet how. Until then the player has one hero and a legion split off has commanders only.

## Owed: what follows when the player dies

Owner, 2027-01-02: **heroes are many, the player is one.** When a hero or a commander dies, one goes on; their place is empty and their grave is a grave
like any other. Only when the player's own character dies does the tale stop. What then follows is for the story engine (Marinara) to judge, and it is one of three:
- **born anew** into a new world, with the old soul;
- **rescued**, and the tale goes on;
- **dead for good.**

Keepverse builds none of the three now, for each belongs to the story. Until the engine is wired the tale waits (`RunState.Over`): everything stays in the
save and can be read, so a later judgement can act on it. Who the player is, is asked by `RunState.Player`, never by who stands in the hero's place.

**What an old soul brings along** (owner, 2027-01-02): **what was learned goes along, and what belongs to the body stays.** It was paid for in the life before, so it does not come out of thin air, and it
makes the next life begin faster, no more. **How much of it is lost is chance and story, never a formula:** two deaths are not alike.

| May go along | Always stays |
|---|---|
| A part of the experience, to be spent anew on the new body | The body: species, traits, stars, what fusion gave |
| Actions and nodes that were learned and are bound to no species. They sleep until the new body has the scores they ask for | Actions, nodes and trees of the old species |
| What is known: creatures, recipes, who was met (the lead's addition) | Gear, goods, people, pacts |

| Who | Does |
|---|---|
| **The story engine** (LLM) | Judges what this death cost: reads the wounds, what struck them down and the story, chooses a preset, and may name what is lost or kept and why |
| **The GM machine** | Offers the presets, each with a least and a most for every part (how much experience, how many skills), and draws within them from the seed. It judges nothing |
| **The game** | Carries it out or refuses it with a reason: nothing outside the range of the preset, nothing bound to the old species. What was lost, and why, goes into the chronicle |

Until the engine is wired nobody is reborn, and nobody invents the judgement. Later the cultivation system may widen the ranges. *Ready for it since V1 of [depth](depth.md):* `Person.Paid` keeps the nodes somebody
has paid for apart from those that are open, and a node in it opens for nothing once its scores are there.

The old contract `propose_defeat_outcome` in `gk-core/src/FusionRpg.Contracts` (`MapBridgeContracts.cs`, `StoryToolContracts.cs`) knows `respawn_hero`,
`suspend_map` and `end_session`. None of them says "a new world with the old soul"; that is owed with the rest.

**How a commander becomes a hero** stays owed as well, and matters more with many heroes.

**Paid when** the player dies in the new game, the story engine is asked once, and its answer happens in the game or is refused with a reason.

## Owed: what a contract is likely to cost

A contract called Safe took five of six from a named stack, left to fight by themselves under heavy packs, and nothing had said so. What one will probably lose is not told before a contract is taken. Chance is rolled now, so it can only be said as
likely, from a few fights on a copy.

**Paid when** the board says for each contract about how many of one's own fall, and it is true on the average.

## Owed: a stack that leaves for another player

A stack that rebels becomes neutral or hostile (legion.md 5). It could also go over to another player's side. Which one, why that one, and what they
pay for it are hard questions, so this is a technical debt of the owner's.

## Owed: smaller mechanisms of the old design

None of these is dropped. Each has its document, and where it says so its code.

| Owed | Where | Note |
|---|---|---|
| Expeditions: send some away and wait for what they bring | `docs/guide/the-loops.md` ("core forever"); `FusionRpg.Core/Expeditions`, shipped and tested | Ran on real hours. Here a legion split off for days of the map, its result drawn from who went, where, and the seed (owner, 2027-01-01) |
| Titles of one actor, and the survivor's title that gives numbers | `architecture/achievement-title*`, `gameplay-tiers-ideal.md` 161; three places for titles are built | With the titles program |
| Variants beside the shining one: ancient, mutated, corrupted, blessed, cursed | `gk-core/data/tuning/variant-shifts.v1.json`; `Effects/Atoms/VariantShift.cs`, tested | Nothing rolls them yet |
| Where a stack was trained stays with it | `architecture/creature-scope-ideal.md` 6 | For people hired at a stronghold |
| An escort that joins its charge's fight | `architecture/legion-build/spec-escort-stance.md` | Must agree with the 13 places: it waits in reserve |
| A species' gifts rolled for each game, so that two saves differ | `FusionRpg.Core/Creatures/Materialise` | Does it fit few and deep records? To judge |

## Frozen until the age of land

Not built and not deleted. Each needs ground that is owned.

| Frozen | Why | What does its work now |
|---|---|---|
| Recruits that arrive each week; raising from sectors; garrisons, wardens, caravans and their crews, sector storage, dowsing | They need a people and a place on the land | the altar, wild creatures who join, people hired at strongholds |
| Loam: what a legion carries and burns | Loam comes from land | food and water, in nomad-band.md |
| Workshop, Armory, Foundry, Standard Hall | Buildings | making in camp from parts, and barter |
| Titles of an empire | They need an empire | - |
| Defending a base: waves, even legions, a reserve that enters | It needs a base | ordinary fights |

## Dropped

The list with its reasons is the last table of [legion-sources.md](legion-sources.md).

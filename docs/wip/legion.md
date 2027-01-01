# The legion: who marches, who manages them, and how they are won

Written 2027-01-01, before any of it was built. Delete this file when the goal is met. Only the next wave is planned in
detail; after each wave, play it and rewrite the rest. It takes in the summoning goal. What is owed for later is in
[legion-debt.md](legion-debt.md).

**Words.** The **player** gives every order, to every actor on their side. No actor orders another. A **hero** and a **commander** are unique actors,
stacks of one body. To **manage** a stack is to carry it: they bring the mastery it asks for and the gifts they have for troops, nothing else. A
**stack** is nameless troops of one species.

## 1. What the owner decided

- **One fight: legion against legion.** At most 1 hero, 4 commanders and 8 stacks on each side, 13 fixed places like the 7 of VCMI. Going after
  beasts is not a mode or a concept. War machines, tents, ammo carts and summoned stacks are outside the 13.
- **Every species is an actor, and any actor may be hero, commander or stack.** The game keeps no list of who may be what. One thing only sets a
  unique actor apart: what is unique, its own growth and unique gear. A stack carries general gear by number, bought in bulk, and there is not
  always money for it.
- **Everyone starts at level 1**, unique actors by their own experience and stacks by theirs.
- **Orders are given by hand**, as in Heroes of Might and Magic. Fighting by itself is a switch, auto play.
- **The 1 and the 4 are for unique actors only.** A legion without them has its 8 stack places and nothing more.
- **A hero or commander is a stack of one, and no rule makes it heavier.** What it is worth comes from its build through the ActorHub (section 6).
- **The player controls the units; units do not control units.** A hero or commander gives gifts and bonuses to troops, never orders.
- **The hero fights on the board.** When the hero falls the legion is shaken and fights on.
- **Buffs are the old design's auras** (section 6). Nothing new is made for them.
- **A commander manages 2 stacks; the hero may manage all 8.**
- **Mastery.** Each of the 12 aptitudes, by its absolute value, gives management points of that aptitude; skills and items change it. What a stack
  asks is fixed by its species and never grows with its level, gear or tree.
- **Too little mastery never removes a stack.** It is punished as in Heroes of Might and Magic 3: it disobeys, acts alone, turns on you.
- **Legions split and join**, at most 10 split off. Splitting is free, promotion is not. The first 80 bodies, counted over all stacks, need no
  commander and ask nothing; what is counted begins with the 81st. **From tier 5 up a unit always needs to be managed.** Wild creatures need nobody
  and are never punished for it.
- **No gift for being alone.** A legion of one is allowed and plays by the same rules. The game does not tell a party from a legion: more people
  mean more to feed, manage and equip, as in life, and that is what limits them.
- **Under 50% control a stack may leave**, the likelier the lower its control, and become a neutral or hostile legion of its own, to be won back or
  killed like any other.
- **How many enemies there are is the map's business:** the land and its zone, as in VCMI. It is a question of resources.
- **A body of a stack can be promoted to commander, never to hero.** Joined again it goes back into a stack; when it dies, what made it unique is gone. It starts at level 1, whatever its stack had.
- **The dead stay dead.** A unique actor who falls is wounded, in tiers, and only a wound left to the end kills. The hero is a unique actor like any
  other, with the same rule.
- **One turn on the map is one day**, and in it the player plays all their legions, as fleets in Endless Space.
- **Nothing waits for another system** (section 3). **Nothing comes from nowhere** (section 8).
- **The old design is kept**, its three ladders of ten included. A mechanism goes only when it is too tangled and truly does not fit.

Numbers and formulas below are the lead's, and change when playing shows something better.

## 2. What the player asks here

**Who comes with us, who manages whom, and who gets what we won?** The map asks where to go and whom to fight; the road asks where next and
what to carry ([nomad-band.md](nomad-band.md)). Keep the three apart.

1. A fight is won. The souls of the fallen are ours. Six Spearmen did not come back.
2. At the altar: refill the Spearmen, try for a new commander, or save for a fusion.
3. A Mighty Dragon answers. It asks 1000 Might each. You can manage two; a belt with Might mastery would make it three.
4. Or take the third anyway, and watch the strip: every few turns it will do as it likes.

## 3. The twelve aptitudes, and who knows what

```
 aptitudes (records)  ---> |          | <---  legion: each aptitude gives mastery; control is a gift to a stack
 effects in a fight   ---> | ActorHub |
 gear, tree, bond     ---> |          | --->  battle, sheet and screens read numbers
```

- **An aptitude is a declared score: an id, a name, a sentence.** That is all the legion knows of it. It knows neither how many
  there are nor what one does in a fight. An aptitude that does nothing in a fight yet is already complete for managing.
- **The legion owns one rule:** every declared score gives 100 points of `mastery.<score>`. It lives in the legion's own file, not in
  the aptitude's record.
- **The battle knows no mastery.** Control reaches it as ordinary numbers: less `damage`, less `speed`, and `unruly`, how fast a stack
  loses patience. Anything else may give `unruly` later, a curse for example, and the battle does not change.
- **Effects in a fight belong to `combat-depth-debt.md`.** Dodge, critical, guard, reflection and piercing arrive there one by one, in any
  order, whenever. Nothing here changes when one comes.

The twelve take over what the five do today, with the channels that exist. The others manage, and wait for nothing.

| Posture | | | | |
|---|---|---|---|---|
| Force | **Might** melee damage | **Fortitude** armour | **Vigor** health | **Onslaught** manages |
| Finesse | **Agility** acts sooner | **Composure** ticks hurt less | **Pierce** manages | **Focus** elements, statuses |
| Bastion | **Bulwark** manages | **Retribution** manages | **Precision** ranged damage | **Ferocity** manages |

Command has no heir: managing is what every aptitude does now. Until its effect comes, the sheet says of Pierce only that it manages.

**Points.** 12 choices need more points than 5 did: 3 each level instead of 2, as a starting value. Levels have no hard
end, as the old design ruled; the loop stops at 10 for its first release and L5 opens it.

## 4. Mastery and requirement

```
mastery[a]      = aptitude[a] x 100 x (1 + increases%) + flat          for each declared aptitude
requirement[a]  = price of the species x share of a in its base aptitudes      per body, fixed
need[a]         = bodies beyond the free 80 x requirement[a]                   for each stack
```

- **Linear on purpose.** Might 100 gives 10,000 and an aptitude of 1 gives 100. A square would give the same at 100 but would halve
  the sum of a 50/50 build, and everyone would have to put all in one.
- **Mastery is a hub channel**, the family `mastery.*`, fed by the per-point rule the platform already has. Skills, nodes and gear raise it,
  and the sheet explains it, like any number.
- **Share** is the species' base aptitudes above 1. If the ones counted, a dragon would also ask 100 of each of the other eleven.
- **Price** is the `cost` the enemy's budget already uses, x 20: Spearmen 20, Lancers 40, Seraph 60, Mighty Dragon 1000. On top of the
  free 80, all in Might manages 20 more Spearmen at level 1, 80 more at level 5, 155 more at level 10.
- **The free 80** covers bodies of tier 1 to 4 in the order of the player's stacks. Tier 5 and up are never covered and use none of it.
- **All of it is data in the pack:** points for an aptitude, prices, shares, the 80, the tier that must be managed. Nothing is written in code.
- **Tier** is the old threat ladder as it stands: 1 nuisance, 2 pest, 3 marauder, 4 raider, **5 warden**, 6 scourge, 7 tyrant, 8 harbinger,
  9 cataclysm, 10 calamity, placed by the old score (toughness 600, damage 400, price 400 per mille). Only the edges are fitted again to this
  pack's numbers. Rarity, ten rungs, says how hard a species is to call; rank, ten rungs, is its name and standing, never a strength.

| Species | Price | Base aptitudes | Asks for each body |
|---|---|---|---|
| Mighty Dragon | 1000 | all Might | 1000 Might |
| A two-sided unit | 400 | half Might, half Focus | 200 Might and 200 Focus |

Might 100 and the rest 1 manages ten dragons, and not one of the second. Turning a stack into another species changes what it asks, and the
screen shows that first.

**Who pays.** A stack is paid for by the one who manages it. Of one manager's stacks the upper is paid first, and the order is the player's. What the hero
has left makes up what a commander is short of.

## 5. Control

```
control = (bodies covered by the 80 + bodies paid for) / bodies,     by the aptitude it lacks most,  never under 25%
```

| Control | Blows | Acts on its own |
|---|---|---|
| 100% | full | never |
| 75% | 25% less, and last in the round | 1 turn in 4 |
| 50% | 50% less | 1 turn in 2 |
| 25% | 75% less | 3 turns in 4, and **hits whoever is nearest, you too** (from below 50%) |

Control is the **player's** control: how surely a stack does what the player orders.

- It is set when the fight starts. A fallen commander halves it for their two stacks; a fallen hero takes a quarter of it from all. With nobody to manage it, nothing is paid for. The other side is under the same law, so the back row is worth reaching.
- **Wild creatures serve no player:** they fight by their own mind at full strength, whatever their tier. Once
  called or joined they are somebody's.
- Blows are multiplied by control. `unruly` is `1 - control`: each of its turns adds it to a meter, and a full meter takes that turn.
  No dice, so every preview stays exact, and the strip shows the turn it will disobey **before** it comes.
- **Leaving.** A stack that is still alive when the fight is over, and had less than 50% control, may walk away with its gear. The chance is twice what
  it lacks of 50%: none at 50%, 20% at 40%, 50% at 25%. Drawn from the seed once, after the fight, like spoils, and shown before the fight.
  It becomes neutral, or hostile if it struck its own side, and is then a legion like any wild one, where the fight was.
- Morale is this one number. Whatever raises or lowers morale later changes control, and nothing else.

## 6. The field, and what a unique actor is worth

- **Radius 6, 127 hexes** (now 4 and 61). Stacks in front: the column holds exactly 8. Hero and commanders behind: the column holds 7, so 2 places
  are left for machines. For more of them, radius 7 has 9 and 8.
- **A unique actor is one body of its species.** At level 1 with nothing worn it is worth what one of its kind in a stack is worth. The rest is
  its build, in the layers the old actor design settled (`actor-layer-compose-ideal.md`): it shares the species' base with the troops, and adds its own
  progression, gear, tree, titles, auras and statuses. Troops have their species' progression and legion gear instead. In the old words: a unique with
  no equipment is literally a general unit of the same level (`creature-system-map.md`). A full build may be worth a hundred bodies, and none of that is
  a rule of this plan.
- **The game of today breaks this rule in its records.** `species.json` holds three peoples that can only be heroes, `units.json` eight kinds that can
  only be stacks; the hero's body is a third record (`tuning.json`, `hero`); only units have a mind; only heroes earn skills; a troop takes its
  captain's level. One record for a species replaces them, and every branch on "hero or unit" in `Build`, the contributors, `Minds` and the pages
  goes. It is done first, before others add records (section 12).
- **Builds are not deep enough yet.** A build of today grows about fourfold in health and fivefold in blows by level 10:
  the gear that makes a hundred (sets, sockets) is owed in [combat-depth-debt.md](combat-depth-debt.md). Until it comes, stacks stay as large as a
  build can answer (section 13).
- **The player orders all 13 in turn**, move, skill, wait, as the game already does for the hero and the troop: the engine stops at every actor of the
  player's side (`Resolver.Turns.cs`). **Auto play** is a switch that lets each actor's own mind play it, for one fight or for the rest of it, and
  can be turned off at any turn. The minds exist, for the enemy. What is missing is the switch.
- **Buffs: the aura of the old design** (`decisions/combat.md`, 2026-12-30; `aura-skill-ideal.md`; `aura-content.v1`). Twelve, one for each
  aptitude: your side hits harder, takes less, is shielded, blocks, is hard to hit, and so on; Focus is for the actor's own pace. An aura is a skill an
  actor owns, a switch in one of its five skill places. It grows with the absolute aptitude and its own rung, and costs qi while it is on.
- **Nothing is forbidden among auras** (owner, 2027-01-01; this replaces the old limits of one active aura and no adding of equals). Any actor may
  have one on, aura on aura counts, the same kind twice counts twice, and two that clash may leave a side weaker than none. It is a sum: each aura is a
  row of plus and minus over the channels, and a channel gets the total. So a record may hold minuses, auras give flat and percent amounts that add
  up and never a multiplier of their own, and the sheet lists every row behind a total. What limits them is their price and the skill place.
- **Next to the aura**, also old: the patron's element, the standard, and gifts for the troops one manages (`troop:` today). Reach is said the way
  the old scope says it: self, one target, a species, own side (`buff-debuff-scope-ideal.md`), with the stacks one manages as one more. `troop:`
  becomes the last of these; today a drum adds a body to **every** stack, and it must add one in all.
- **The new game has no aura and no qi yet.** An aura is a record and a contributor, so it comes with L5; those whose aptitude has no effect in a fight
  yet come with that effect. Its price is a field of the record: until pools exist it costs its place and the Quick action that switches it on.
- **How many stand on the other side** comes from the place, as VCMI does it (`ObjectManager::chooseGuard`): what is guarded has a value; the zone's
  strength, one of five, turns it into the strength of the guard; that, divided by the price of one body, is the count, give or take a quarter.
  Wild stacks grow a tenth each week, and enemies grow with the story (the map plan, 3.4). The count is not fitted to the legion that comes: the
  player goes where the gain pays for the loss. An enemy legion with a hero or commanders is
  under the same mastery. Zones and values are the map plan's; price is the shared number.

## 7. Splitting and joining

**Everything the player owns stands in some legion.** What does not march stays in camp as a legion of its own, and eats there.

| | Rule |
|---|---|
| Split | Anywhere outside a fight, free. Any commanders, stacks or part of a stack. At most 10 besides the hero's legion |
| Managers | Up to 4 commanders, each for 2 stacks. The hero's place stays empty: there is no second hero yet ([legion-debt.md](legion-debt.md)) |
| Promotion | Costs souls, by the unit's price and its stack's level. A full unique actor with a name, gear, tree and aptitudes of its own, of the lowest rarity, and it starts its own way at level 1 |
| Left alone | A promoted commander stays one. Its legion is simply another legion |
| Join | Where both stand in the same place. The promoted may go back into a stack of its species as a **veteran**: a body like the others that keeps its name and can be called out again without paying twice |
| Death | In a place of its own it is a unique actor: it falls wounded like any other (section 9). As a veteran it is a body, and bodies die: then the unique part is gone. Veterans stand at the back of their stack and fall last, and the screen says how many bodies stand before them |
| Small | Up to 80 bodies of tier 1 to 4 obey the player fully, managed or not. Of 100 with no manager, 80 are covered and 20 are not. Tier 5 and up always ask |
| The list | All legions in one list: where each stands, its size, who manages it, what it is doing. Splitting and joining are done there |

Orders on the map, the day and the movement are the map plan's ([keepverse-world.md](keepverse-world.md) 4.1).

## 8. What comes in, and from where

**Nothing comes from nowhere.** Each thing has a source in the world and a use, and both are shown.

| | Comes from | Goes to |
|---|---|---|
| **Souls** | the fallen of a fight, by their price | calling, refilling, promoting, fusing, a place for one more commander, a ritual |
| **Bodies** | the altar, for souls; wild creatures who choose to join; people hired at a stronghold for goods | the fight |
| **Essences**, six | fallen creatures of that element; gear broken down | fusion |
| **Shards**, ten | gear broken down; whoever is given to a fusion | fusion, raising rarity |
| **Legion gear** | made in camp from parts and ore, or bartered | worn by a stack, lost with its bodies |

A player who has lost everyone still has the hero, and a Safe contract one hero can win.

## 9. Who joins, and how they grow

The old design decided most of this in detail. **It is taken as it stands** and its numbers are the starting values.

| | Unique actors, the hero too | Stacks |
|---|---|---|
| Come from | the altar, rarely; promotion; a survivor; the player makes the first | section 8 |
| The same again | stars, by fusion | more bodies |
| Grow by | level, gear, tree, bond, stars | experience, the tree of their species, one of two paths, legion gear |
| Lost by | a wound left to grow worse; the player's choice | dying |

| Mechanism | As it was decided (`docs/architecture`, `gk-core/data/tuning`) | Wave |
|---|---|---|
| Altar | Ten rarities with shown rates; a sure Heirloom by call 25 and a sure Sunwoven by call 55, likelier from 41; ten at once with a floor; a rite that leans to one element; a rare shining kind (`summoning.v1`) | L2 |
| Pact | Loyalty from 0 to 1000 in five ranks, each stronger than the last; below the floor it will not march; wins raise it, losses lower it, a ritual mends it; five characters: loyal, stoic, proud, calculating, feral; places at a rising price (`contracts.v1`) | L3 |
| Patron | One unique actor whose element colours the legion; changing it costs souls (`patron.v1`) | L3 |
| Wounds | **One rule for every unique actor, hero, called or promoted:** who falls is wounded, in tiers, each weaker; rest and care heal; a grave wound left alone grows worse and can kill. Then the gear lies where they fell and can be fetched (`deployment-hierarchy-ideal.md`) | L3; fetching with the map |
| Fusion | Stars to 10 with the reward tied to the cost; recipes found by trying; one trait chosen and the rest from the parents; rarity raised once (`fusion.v2`) | L4 |
| Experience of stacks | Decided in the old design and never built: starts at level 1; won only in fights beside a hero or commander; joining averages it, so new bodies thin it, and so do losses (`creature-scope-ideal.md` 7) | L5 |
| Passive tree of a species | Shared by every stack of that species (`creature-scope-ideal.md` 5.2) | L6 |
| Two paths for a stack | One of two upgrades; changing later costs more each time; joining two paths forces one | L6 |
| Survivors | A stack that came near death, lived and levelled may, rarely, send one body up to unique, for nothing. Drawn from the seed after the fight (`creature-scope-ideal.md` 8) | L6 |
| Legion gear | Fixed pieces in tiers, no rolls, sets or sockets, weaker than a unique's; a stack of 30 wears 30 (`legion-build/spec-legion-equipment.md`) | L6 |
| Standard, traditions, doctrine, cohesion | One banner with a bearer; ranks for what this legion has done; one way of war with a price on the road; one element gains, three or more lose | L7 |
| Stances, standing orders | March, scout, hold, escort; an order that repeats itself | L7, on the map |
| War machines, tents, ammo carts | One of each kind, outside the 13 places (the owner's list) | L7 |
| A price for each further legion | On a curve, not a wall | in food, with nomad-band.md |

A standard goes where its bearer goes, traditions stay with the legion that keeps its hero or first commander, a new legion starts with none, and a legion joined into
another ends. Joining is a real choice.

**Few species, about 10, each deep.** The 8 drawn units are the spirits of soldiers; wild creatures are units like any other and can be called too.

## 10. Hard rules

1. Every number of an actor comes from the ActorHub. No one composes beside it, and no rule here makes an actor stronger than its build.
   **No code or record asks whether something is a hero, a commander or a stack to decide what it can do.** Those are places in a legion. What a
   place adds is only how many stacks it may manage. A test fields every species in all three, and wounds, heals and levels them alike.
2. Nothing but its species changes what a body asks. A test raises a stack far up in the best gear and finds the same number.
3. **No system waits for another or names it.** The legion depends on `Keepverse.Actor` and its own ports, never on `Keepverse.Rpg`, on a
   combat rule, or on a list of aptitudes written in code. A thirteenth aptitude would be a record.
4. Prices, shares, orders, rates and recipes are records in the pack. One battle engine, no dice, every preview the real call on a copy.
5. Same seed and commands, same calls, same fights. Loading a save changes no call. No real money, no real time.
6. `Keepverse.Legion` holds mastery, control, altar, pact and fusion as pure functions. It never works out a stat or a fight.
7. Every gain names its source (section 8). One without a source fails when content loads.

## 11. Who else works here

Own worktree, never the shared checkout. Waves L1 to L4 add new folders only and wait for nobody. L5 joins them to the game after W0 and W1 of the
map plan ([keepverse-world.md](keepverse-world.md)), because L5 and W1 both change the battle and go one after the other.

| Shared thing | Owner |
|---|---|
| What an aptitude does in a fight; the six pairs of defence and break; sets and sockets | `combat-depth-debt.md`. Neither goal waits for the other |
| A fight with stacks on both sides; a field of any size; the `board` folder | The map plan's W0, tasks 2, 3 and 5. 1 hero, 4 commanders and 8 stacks a side, radius 6 |
| Prepared blows that keep their aim, leaving the field alive, losses carried out of a fight | Taken from the old design; built in the map plan's W1. Anyone may use them |
| Wild legions: their drawings, where they stand, how many (zone and value), whether they join, how far a legion is heard | The map plan |
| Several legions in one world, one day for all | The map and nomad-band's road keep their places; splitting and joining are here |
| `load`, `slots`, food, wounds that last, hiring | nomad-band.md, which the owner gives to another agent later |

## 12. Waves

One wave is one branch per repository, one pull request, one playtest by an auditor who uses only the screen. L1 to L4 play on a
fixture, as every screen of the client can.

| Wave | The player can | Built |
|---|---|---|
| **One actor** | nothing new, and make a Gryphon their hero | One record for a species; no branch on hero or unit. As soon as the loop is on `main`, before W1 and L5 add records |
| **L1 Manage** | fill the 13 places, give stacks to those who manage them, overreach, split a party off, promote its commander, join again | Mastery, requirement, control, order of payment, splitting, promotion, veterans, the list, the legion screen |
| **L2 Altar** | call commanders and bodies with souls | Souls, rites, rates and the sure call, the reveal, refilling |
| **L3 Bond** | know a commander by name, and fear for them | Pact, characters, loyalty, patron, wounds in tiers |
| **L4 Fusion** | make the commander they want | Preview, stars, recipes, inheritance, raising rarity; changing a stack's species |
| **L5 Join** | take the whole legion into a real fight, and be disobeyed | The legion registers with the hub; twelve records; large field; auras and the reach of a gift; auto play; `unruly`; stacks that leave; experience of stacks; souls of the fallen; levels past 10 |
| **L6 Veterans** | raise a stack they would hate to lose | Trees of species, two paths, survivors, legion gear |
| **L7 Colours** | tell one legion from another | Standard, traditions, doctrine, cohesion, stances, standing orders, machines |
| **L8 One more** | not want to stop | First ten minutes, balance, sound, the dullest point of every wave fixed |

**L5 comes next as soon as the map plan's W0 and W1 are on `main`, whatever wave is running here.** If W1 grows long or stops, L5 does not wait for
it. Systems that are deep and joined to nothing are what this project suffered from before.

**If a wave grows too big, move a part to the next; do not drop it.** Never late: a warning before disobedience, the fixed requirement, saving, shown
rates.

**L1 in detail**
1. `Keepverse.Legion` references `Keepverse.Actor` and nothing else. It is given the scores a host declares and answers with its channel, its
   per-point rules and its contributor.
2. `legion.json` in the pack: mastery per point, the share of each species, orders. The price is read through a port.
3. Mastery, requirement, payment in the player's order, control, `unruly`: pure functions, and the contributor that gives a stack its control.
4. Its tests use three made-up scores, not the twelve, so that the code cannot learn them.
5. Splitting and joining, as functions from one set of legions to the next. Nothing is ever lost or doubled by them: tested over random splits.
6. The list of legions, and the legion screen: unique actors behind, stacks in front, as they will stand. Drag to give a stack another manager; the price
   shows at once: "Mighty Dragon: 3 of 2, it will act alone every third turn".

**One actor in detail**
1. One file of species with body, gifts, skills, mind, price, tier and share. The three peoples get what units have; the eight units get what peoples have.
2. A starting legion is a choice of the creation page, not a field of a people (`troop` today).
3. A test: a bare level 1 hero and one body of its kind in a stack have the same numbers. Another fields every species as hero, commander and stack.
4. The same seeds give the same fights for what already exists, apart from the hero's own body. Putting an actor together is
   already one path (`Build` and the contributors); the split is in the records. Merging them moves the balance, so `BalanceTests` runs with
   `KEEPVERSE_BATTLES=150` and is compared with the table on `main`.

**L5 in detail**
1. The legion registers its contributor, `mastery.*`, `unruly` and its per-point rule with the hub. The map plan's W0, task 4, opens `RpgRules` for
   that; the hub still refuses to start when a named system is missing.
2. Twelve records replace five. This is moving data, not new rules: 9 skills, 15 nodes, 6 affixes, 3 presets. Old saves open with their points
   given back. Three postures of four on the creation, hero and tree screens.
3. A stack has its own level and experience; it no longer takes its captain's.
4. The balance test of the real pack runs again: Even won 85-99%, Bold 45-75%.

## 13. Measured before writing

Greedy player on a throwaway copy of the real rules. A hint, not proof.

| Question | Found | So |
|---|---|---|
| Can the engine hold a full fight? | 13 against 13, 16 fights: 5.9 rounds, 198 commands, 1 ms each; 12 against 12: 7.4 and 211 | Size is no problem for the machine; for the player it is long, today a fight is about 28: hence auto play |
| Does overreaching pay when nothing punishes it? | 4 times the bodies: won 13% and 23% became 83% and 93% (40 fights each) | It must be punished |
| How hard? | Blows x control: 13% and 18%. Its square gave nothing more | Linear, and disobedience comes on top |
| What does one more stack do? | Three stacks of 3 instead of one: Bold won 94-100% instead of 68-78% (50 fights each) | More stacks are a real gain, and must cost food, mastery and gear |
| Can one manage while no aptitude does anything in a fight? | On the real hub: Might 100 manages ten dragons, twelve with a belt of 20%. Adding dodge afterwards changed no legion code | Nothing waits for the combat debt |
| How large may stacks be for a build of today? | Level 10, Even, bodies x5: the hero fell in 96% of fights and 6% were won (30 fights each) | Lands must differ in strength, so that there is always one a build can answer |

## 14. Evidence that closes the goal

1. **Played.** A fresh auditor, from a new save with only the screen: fights, calls, gives stacks to managers, overreaches, sees the disobedience coming and says
   why, fuses, fights harder. Pictures. The dullest and the ugliest point were fixed and played again.
2. **Joined to nothing it should not know.** All legion tests pass with no aptitude having an effect in a fight. One effect is then added, and
   `git diff --stat` shows no file of `Keepverse.Legion`.
3. **Mastery.** The owner's two examples give ten and none. A stack raised far in the best gear asks what it asked at first.
4. **Overreach never pays.** At 2 and 4 times what can be led, no build wins more often than at 1.
5. **Alone and together.** A legion of one can live on lands of its size, with no gift for being alone; a full legion eats more than it gains there.
6. **Two commanders, one fight,** two clearly different courses. **One commander, bare and fully built:** the same fight, and the difference in numbers.
7. **Altar.** 100,000 calls match the shown rates and nobody passes the sure call. Over 50 fights souls neither pile up nor run out.
8. **Length.** A full fight by hand is timed with a player, and auto play finishes the same fight without a hand.
9. **Clean.** Every screen mounts in an empty page. Merged, pushed, branches deleted, `git status` clean.

## 15. Risks

| Risk | Answer |
|---|---|
| Built apart, never joined | L5 jumps the queue the day the map plan's W1 is on `main`, or sooner if W1 drags |
| An aptitude that only manages feels empty | The sheet says so plainly; species that ask for it make it worth points from the first day |
| Ten legions are ten times the work | None must be split; what is not wanted stays in camp; small ones need no commander |
| Twelve numbers frighten a new player | Presets; three postures; one sentence each; the sheet shows only what has points |
| Losing troops spirals | Souls of the fallen pay for a part; wild ones may join; a hero alone can win a Safe contract; 50 fights simulated |
| One best species per aptitude | Price by what it does in a fight; the balance test plays each species at equal mastery |

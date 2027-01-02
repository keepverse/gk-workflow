# The legion: who marches, who manages them, and how they are won

**Built, and on `main`.** This is what holds: the owner's decisions, the rules as they are in the game, and what playing them taught. What is owed or frozen is in
[legion-debt.md](legion-debt.md); what the fight engine, gear and trees still add is in [depth.md](depth.md); food, load and the road in [nomad-band.md](nomad-band.md).

**Words.** The **player** gives every order, to every actor on their side; no actor orders another. An **actor** is anything on the board; a **unique**
actor is a stack of one body with a growth and gear of its own; a **stack** is nameless troops of one species. **Hero**, **commander** and **stack** are
**places** in a legion, not kinds of actor. To **manage** a stack is to bring the **leadership** it asks for, and nothing else; what strengthens troops is an aura or an item. Leadership is the word of King's Bounty for how many
troops a hero can hold, and of the old design (`aura-skill-ideal.md` 3.4). The owner first called it mastery, which already means how long one has used an element.

## 1. What the owner decided

- **One fight: legion against legion**, at most 1 hero, 4 commanders and 8 stacks on each side, 13 fixed places. The 1 and the 4 are for unique actors;
  without them a legion has its 8. War machines, tents, ammo carts and summoned stacks stand outside the 13. Wild creatures are stacks.
- **The actor is universal.** Any species may stand in any place. Only what is unique sets a unique actor apart: its growth and its gear, through the
  ActorHub. No rule makes it heavier; bare at level 1 it equals one body of its species. Everyone starts at level 1, stacks by stack experience.
- **Orders are given by hand**; auto play is a switch. Units never control units.
- **Leadership** comes from each of the 12 aptitudes by its absolute value. What a stack asks is fixed by its species. The first 80 bodies of a legion ask
  nothing; counting starts with the 81st. **From tier 5 up a unit always asks.** Too little leadership never forbids a stack; it punishes.
- Under 50% control a stack **may leave**, the likelier the lower. Wild creatures are never punished for having nobody.
- **Legions split and join**, at most 10 split off. Splitting is free, promotion is not. A body is promoted to commander, never to hero, and starts at
  level 1. Joined again it goes into a stack; when it dies there, what made it unique is gone.
- **Nothing forbidden among auras:** anyone may run one, they stack, clashing ones may weaken; a sum of plus and minus.
- **No buff out of nothing:** none for being alone, and none for a stack because of who manages it; auras do that. An item may say what it likes. People are a burden: food, leadership, gear.
- **Wounds in tiers for every unique actor, the hero too.** The dead stay dead. Heroes are many, the player is one: only the player's own death
  stops a tale, and what follows is for the story engine to judge ([legion-debt.md](legion-debt.md)).
- **How many enemies there are** is the land's business, as in VCMI: a question of resources. **Nothing falls from the sky.**
- One turn on the map is one day, in which the player plays all their legions.
- **No old mechanism is dropped without a reason**, and the three ladders of ten stay. Numbers live in the pack, never in code. Nothing waits for another
  system: all 12 aptitudes are declared from the start, whatever they do in a fight.

Everything below is the lead's, built on the old design, and changes when playing shows something better.

## 2. What the player asks here

**Who comes with us, who manages whom, and who gets what we won?** The map asks where to go and whom to fight; the road asks where next and
what to carry. Keep the three apart.

1. A fight is won. The souls of the fallen are ours. Six Spearmen did not come back.
2. At the altar: refill the Spearmen, try for a new commander, or save for a fusion.
3. A Mighty Dragon answers. It asks 1000 Might each. You can manage two; a belt with Might leadership would make it three.
4. Or take the third anyway, and watch the strip: every few turns it will do as it likes.

## 3. The twelve aptitudes

An aptitude is a declared score: an id, a name, a sentence. The legion knows nothing else about it. What each does in a fight keeps its old meaning
(`class-system-ideal.md` 4: an aptitude feeds a mechanism, never a flavour such as an element), as far as a channel exists; the rest comes with
[combat-depth-debt.md](combat-depth-debt.md), one by one.

| Posture | | | | |
|---|---|---|---|---|
| Force | **Might** all blows | **Fortitude** armour, ticks hurt less | **Vigor** Ward and health | **Onslaught** later: breaks guard, reflection |
| Finesse | **Agility** speed, move; later dodge | **Composure** later: no criticals, ticks end sooner | **Pierce** later: armour, Ward | **Focus** cooldowns |
| Bastion | **Bulwark** later: guard | **Retribution** later: reflection | **Precision** later: accuracy | **Ferocity** burns and bleeds; later critical |

"Later" means it manages and nothing more, and the sheet says so. **Points** as decided: 12 at creation, 3 a level. Respec is always possible and always
priced. Levels have no hard end.

## 4. Leadership

```
leadership[a]   = (aptitude[a] x 100 + flat) x (1 + increases%)        the hub's own order, channel leadership.<a>
requirement[a]  = price of the species x share[a]                      for each body, fixed
```

- **Linear on purpose:** Might 100 gives 10,000, a 1 gives 100. A square would halve a 50/50 build and force everyone into one number.
- **Share** is the old vector of a species' aptitudes, adding up to 1000; aptitudes below a small share are left out. One without a share fails to load.
- **Price** is the `cost` in the species' record x 20: Spearmen 20, Mighty Dragon 1000. From tier 5 the pack names another factor (`mighty`): Lancers, Korrin and Ashlings 200, Seraph 390, so that the first three who want
  to come along are already more than a leader of another kind can hold. With twelve aptitudes and 40 for a Lancer nobody met disobedience in twelve contracts.
- **Tier** is the old threat ladder as it stands, 1 nuisance to 10 calamity, 5 is warden; placed by the old score, edges fitted again to this pack. VCMI runs
  to 7 with a few at 8 and 10; ten leaves room. Rarity says how hard to call; rank is name and gates.

| | Price | Share | A body asks | With Might 100 and the rest 1 |
|---|---|---|---|---|
| Mighty Dragon | 1000 | Might | 1000 Might | 10 |
| A two-sided unit | 400 | half Might, half Focus | 200 Might and 200 Focus | none |

**Paying.** In whole bodies: a body is paid in everything it asks, or not at all, and nothing is spent on one that stays unpaid.
1. The free 80 cover bodies of tier 1 to 4, in the player's order of stacks. It is 80 for each legion.
2. Each manager pays for the stacks they manage, the upper first.
3. What the hero has left pays for the rest, in the player's order.

Example: a commander with Might 31 and Focus 1 has 3100 and 100. Ten two-sided bodies need 200 Focus each, so none is paid and nothing is spent; the
155 Spearmen below them are all paid.

## 5. Control

**One number, the channel `control`: 100 when a stack obeys, 10 at least.** It is how surely a stack does what the player orders. The battle reads only that and knows
neither leadership nor places. Whatever touches morale later (nerve, a curse, quarrels between species) gives to the same channel.

```
led     = (bodies covered + bodies paid) / bodies
unrest  = 75% of what is missing in the whole legion, weighed by what the unled ask
control = led x (1 - unrest)
```

**Unrest is new, found by measuring.** With the stack's own share alone, leading twice as many as one can won 92% instead of 58% against the same enemy: the surplus stood in
the way of blows. Now everybody feels it when some have nobody to lead them, a dragon more than a spearman, and a stack that does not obey also takes more harm by the same share.

| Control | What it gives and takes | On its own |
|---|---|---|
| 100% | whole | never |
| 75 to 99% | harm, burns and healing less by its share, harm taken more by the same | 1 turn in 4 at 75% |
| 50 to 74% | the same | 1 turn in 2 at 50%: goes for the nearest enemy with a plain Strike, and acts last |
| under 50% | the same | 9 turns in 10 at 10%: strikes **the nearest body, yours too** |

- Each of its turns adds `100 - control` to a meter; a full one takes that turn. No dice; the strip shows it **before** it comes. A lost turn is the same for
  any side and under auto play, so auto play is no way round it.
- **When a leader falls**, on either side, those they led obey 15% less until the fight ends, by the status `leaderless`. So killing a captain matters.
- **Leaving.** A living stack that began the fight under 50% may walk away when it is over. The chance is twice what it lacked of 50%: 20% at 40, 80% at
  10. Drawn from the seed once, like spoils, and shown before the fight. Neutral, or hostile if it struck its own side. It takes its gear and is then a
  wild legion; until the map exists it comes back on the contract board.
- **Wild creatures** serve no player: always 100%, also beside a wild commander. Once called or joined the table holds.

**Places are three records**, so that no code names them:

| Place | Manages | What is left pays for others | When it falls |
|---|---|---|---|
| hero, 1 | 8 | yes | what it paid counts half; all are shaken |
| commander, 4 | 2 | no | what it paid counts half |
| stack, 8 | 0 | - | - |

## 6. The field

- **Radius 6, 127 hexes**, stacks in the front column of 8, the 1 and the 4 in the column of 7 behind, which leaves 2 places for machines. Radius 7 when all
  three machines come. Large creatures stand on two hexes as in the original (owner, 2026-09), so nothing may assume one hex for an actor.
- **Auto play** lets each actor's own mind play it; off again at any turn. Today only the enemy's units have a mind.
- **A stack holds any number.** Nothing caps it but souls, food, leadership and gear.
- **Healing mends the living and never raises the dead** (old rule, `StackBody`). The new game's `Heal` raises them today; it changes with lasting losses.
- **Auras.** Twelve, one for each aptitude; a skill an actor owns, in one of five skill places, switched on with a Quick action and paid from a pool while it is on
  (stamina until qi exists). It reaches its owner's side, and a record may reach the enemy. It grows with the owner's own scores and the aura's rung.
  Every running aura is a row of plus and minus; a channel gets the sum, never a product, and has a least and a most, so that thirteen cannot turn a burn
  into healing. **An aura never feeds an aptitude or leadership**, or managers and stacks would raise each other without end. It ends when its owner falls.
- **How auras travel:** as in the old host on this same hub (`AurasGiver`): an actor is told which auras reach it, by owner, record and strength; nobody resolves
  anybody else. The set is part of what the battle remembers an actor by, so switching one on is felt at once.
- **How many stand on the other side** comes from the land (`chooseGuard` in VCMI): the value guarded and the zone's strength give the strength of the guard; divided by
  the price of a body, the count. A wild legion is one count on the map and splits into stacks when the fight begins, more of them against a weak
  legion (7) and fewer against a strong one (2). The numbers are the map plan's.

## 7. Splitting and joining

Everything the player owns stands in some legion; what does not march stays in camp as one, and eats.

| | Rule |
|---|---|
| Split | Outside a fight, free, by commander, stack or number of bodies, at most 10 besides the hero's legion. The hero's place stays empty: there is no second hero yet |
| Promotion | Souls, by the unit's price and its stack's level. A unique actor of its species' rarity, at level 1 |
| Join | Where both stand. A promoted one may stay commander, or become a **veteran**: a body of its species' stack that keeps its name, returns its gear, sleeps its own level, and can be called out again without paying twice. Not while wounded; not without a stack of its species |
| Death | In a place of its own it falls wounded (section 9). Veterans stand at the back of their stack and fall last; the screen says how many stand before them |
| Standard, traditions | Go with the legion that keeps the bearer; reset when a legion is routed or joined away |

## 8. What comes in, and from where

Each gain names its source, and one without fails to load.

| | Comes from | Goes to |
|---|---|---|
| **Souls** | enemies who fall, by their price, also in a fight that is lost | calling, refilling, promoting, a place for one more, a ritual, a change of patron, tending a wound, offers to the wild; never for anything that makes somebody stronger |
| **Bodies** | the altar; the beaten who lay down their arms; the wild who join; capture in a fight; hiring at a stronghold | the fight |
| **Goods**, in place of the old essences and shards | the creature or the place that has them | fusion: rising a rung, being sure of a trait |
| **Gear** | parts and ore made in camp, barter, spoils | actors; stacks by number |

**Species and rarity.** About 10 species, deep. They must fill the rungs the sure calls promise, or the promise cannot be kept (an auditor ran it: with none at
Heirloom it failed in 99.99% of calls). Four Chaff, three Cultivated, two Heirloom and one Sunwoven work and give six recipes. The rates shown are the
delivered ones.

## 9. Who joins, and how they grow

Taken from the old design as it stands; where each came from, and who still owes what, is in [legion-sources.md](legion-sources.md).

| | Unique actors | Stacks |
|---|---|---|
| Grow by | level, gear, tree, bond, stars | experience, the tree of their species, one of two paths, legion gear |
| The same again | stars, by fusion | more bodies |
| Lost by | a wound left to the end; the player's choice | dying |

Traits belong to unique actors; a species' record lists which. A **lock** keeps an actor from being fused, joined away or released. Every act that cannot be undone
shows first what it gives and what it takes.

## 10. Hard rules, and what holds each

| Rule | Held by |
|---|---|
| Every number of an actor comes from the hub | Leadership and control are channels; no function beside the hub works them out |
| No code or record asks hero, commander or stack | The tags `Hero` and `Troop` leave the word list, so content with them does not load; a test resolves every species in all three places |
| What a body asks never grows | `Requirement.Of(species)` takes no build, level or gear |
| No system names another | The pinned project graph in `gk-core/scripts/guard-repo-boundary.py` |
| No aptitude is named in code | The test that battle code names no content covers aptitudes and the new projects |
| Auras only add, and feed no score | The loader refuses anything else |
| Nothing from nowhere | A gain cannot be written without a source id |
| Chance in a fight comes from the seed of the fight, with pity, and no preview or mind sees the roll (owner, 2027-01-02, [depth.md](depth.md) "Time and chance"; before that there were no dice) | By depth.md V2. Nothing of the legion rolls in a fight: what is drawn (captives, survivors, who leaves) is drawn after it |
| A preview is the real call on a copy; same seed, same result | As today; where chance is rolled it shows what can happen and how likely |
| Nothing is built apart | A wave is done only when its command goes through `Keepverse.Server` |

## 11. Projects, and who owns what state

Two projects, by their reason to change. Neither names the other; both plug into the game as parts (`IActorPart`, `IGamePart`).

- **`Keepverse.Legion`**: places, who manages whom, leadership, paying, control, splitting, joining.
- **`Keepverse.Roster`**: who we have, how they come, grow and are lost: altar, pact, patron, wounds, fusion, souls. Mostly old code moved here, with one copy for
  both engines.

| State | Holds |
|---|---|
| Roster, by actor id | species, experience, scores, nodes, gear, skills chosen, rarity, stars, traits, loyalty, wounds, lock, lineage |
| Stack | species, bodies, front wound, experience, path, gear by number, ids of its veterans |
| Legion | places, who manages whom, order of paying, where it stands, standard, traditions |
| Battle | the meter, which auras are on. Veterans are settled after the fight, by survivors against veterans |

Shared with the neighbours:

| Thing | Owner |
|---|---|
| A fight of 1, 4 and 8 a side, a field of any size, the kernel (random, content reader), lists that modules join | Map plan |
| Lasting losses, leaving the field, rout, wild legions, standing orders and stances, the codex | Map plan |
| Food, load, stamina, hiring, the price of one more legion | nomad-band.md, |
| Wounds in tiers and who may heal them | Here. The `hp` pool on the road is nomad-band's |
| Effects of aptitudes, six elements, sets, sockets | combat-depth-debt.md. Nobody waits |

## 12. Everything else, as it is in the game

**Wounds, trust and the dead** (`WoundPart`, `PactPart`, `RenownPart`, `PatronPart`, `CapturePart`)
1. **Wounds** in three steps for everybody with a name, the hero too. A fall is two steps, ending a fight near death one; nine nights on the march (three contracts) make it worse, nights in camp make it better, souls at once. Only who is at
   death's door dies of a fall. Each rest (three nights) loses the best contract of the board to somebody else, so a wound is a choice. When the player dies the tale waits for the story engine (legion-debt.md).
2. **The dead** have a grave with their name, their level and who struck them. What they wore comes home after a win; otherwise **the next captain wears it**, and beating that one brings it home without taking the place of a prize.
3. **Pacts** as in the old design: 0 to 1000, four ranks that pay a little, five tempers from the seed, six places and more at a rising price. A ritual mends what defeats took and buys nothing more: trust is won by marching. Whoever lost too many fights will not march.
4. **Deeds:** fights, those they felled, captains by name, who struck them down. Nothing depends on them; they are why one of them is not just anyone.
5. **The patron:** somebody in camp who lends the hero part of what they strike with. Place for who is too wounded, or too dear.
6. **Taken alive:** a seal on a captain; if they fall under it they may serve, as they were. The chance is on the page before the blow, likelier after each who got away, and drawn after the fight.

**Fusion** (`FusionPart`; the owner's law of 2027-01-02: each growth asks for its own things, and there is no common resource)
1. **A star** takes people of the same rung, each one more than the last. Nothing else. Their names stay with whoever got it.
2. **Two make a third** by nine recipes; the book shows who it takes once both kinds are known, and what comes of it once it was made. It costs the two.
3. **To be sure of a trait** asks for what one creature leaves: Swift a gryphon's pinion, Steadfast a boar's hide, and so on. Unpicked traits come by chance from the same list.
4. **Rising a rung**, once in a life and with every star, asks for what is rarest on the land, moon caps and star iron, in small numbers. The stars stay, and a trait comes with it.
5. **Five places for learned skills**, and beginning anew for souls: what was learned stays learned.
6. Who is held fast, marches or stands behind the hero is never taken. What they wore comes back.

**Stacks as somebody, and the standard** (`OutfitPart`, `CompanyPart`, `StandardPart`)
1. **By number.** A stack has a path and gear for arms, coats and kit. Each costs goods for every few bodies, works only when everybody has it, and goes down with those who fall. Other gear puts the old into store.
2. **Two paths** for every species, from level 5 of the stack. They change what it does (a skill, reach, shelter, run-up) more than how hard it hits. Leaving one for the other costs souls, dearer each time.
3. **A name and deeds.** The player may name a stack. Fights, wins, those they felled, the narrowest return. One that nobody came back from is remembered.
4. **A survivor.** A stack of six or more, a won fight, a quarter or fewer left: one of them may step forward with a name, at level 1. The page says at how many, and how likely. When it was the last one, the stack is that person now.
5. **The standard** is an item of the whole legion: cut for one of four ways of marching, each with a price; carried by one of its people, and flying only while they march. Six deeds are counted under it, and for enough of them a ribbon can be
   sewn on, for goods, up to five ranks. Its bearer falls in a lost fight: the enemy has it and the ribbons are gone. The cloth comes home when one of their captains is beaten.

## 13. What measuring and playing taught

- **Overreach must cost the whole legion.** With the stack's own share of leadership alone, twice as many as one can lead won 92% instead of 58%. With unrest, two to sixteen times too many win less and lose 3 to 60 times as much,
  by hand and by themselves (`GreedBalanceTests`).
- **A person beside large stacks dies in one blow,** so `crowd` limits how many bodies can get at one, and `sweep` says how many one body strikes at once. Four commanders bare or fully built, the same fights: won 50% against 100%.
  Still open: in a blow one person beside a stack of 14 hardly counts. Auras (depth.md V5) must answer it.
- **Splitting was always right** as long as a stack of n hit like (n + 1) / 2. Now n bodies hit like n.
- **A rule nobody was told is a cheat of the game.** What one cannot lead, who will leave, what a fall does, whom the nights of a contract would kill, what a rest costs: all of it is said before, and a preview is the real call on a copy.
- **What is free is no choice.** Resting was, and nobody decided anything about a wound; now others take the best contract meanwhile. Trust could be bought in an evening; now it is won by marching.
- **The first ten minutes need somebody with a name.** The first call asks for half and brings nobody common.
- **Mopping up is the dullest part;** whoever acts can decide for themselves, for a turn or to the end.
- **What a stack was given belongs to it.** One newcomer made gear and path of twenty useless; newcomers stand apart now until the player joins them.
- **Souls neither pile up nor run out** over 50 fights, in whole games by a simple player who uses everything (`tools/Balance -- campaign`): 38 to 146 held from the first to the last, with 91 to 937 gained a fight.
- **Independent of what an aptitude does:** the twelve aptitudes came (depth.md V1), and no file of `Keepverse.Legion` or `Keepverse.Roster` changed for them.
- **The last audit, by mouse from a new tale** (13 contracts): "the best of it is excellent … I wanted the next fight." Seven people remembered by name; afraid twice; three fusions, "it hurt; worth it". Nobody too mighty to hold had come in 13 contracts,
  so kinds from tier 5 up ask for a leader like them now. In a second new tale a Lancer came after the fifth win: the card said "Spearmen obey 100% to 46%, Lancer may leave 80%", the player took it, and their own Spearmen struck the hero down.
- What players remember: the plans that name who will fall; the captain who kneels; "ONE MORE FALL KILLS"; the press that runs back when one lets go.

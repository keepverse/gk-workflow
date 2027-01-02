# The legion: who marches, who manages them, and how they are won

Written 2027-01-01, rewritten after six audits and again after each wave. **One actor, L1 to L4, the legion's share of L5, and the rules of L6 and L7 are on `main`; the screens of L6 and L7 follow (`colours`).** Delete this file when the goal is met. Only the
next wave is planned in detail. It takes in the summoning goal. Beside it: [legion-sources.md](legion-sources.md), where each old mechanism and each
piece of old code goes (**read it before building**), and [legion-debt.md](legion-debt.md), what is owed or frozen.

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
- **Price** is the `cost` in the species' record x 20: Spearmen 20, Lancers 40, Seraph 60, Mighty Dragon 1000.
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

**Prices are fitted to this income before L2**: at 20 souls a Spearman, five dead ones would buy a call of 100, far faster than the old pace.

**Species and rarity.** About 10 species, deep. They must fill the rungs the sure calls promise, or the promise cannot be kept (an auditor ran it: with none at
Heirloom it failed in 99.99% of calls). Four Chaff, three Cultivated, two Heirloom and one Sunwoven work and give six recipes. The rates shown are the
delivered ones.

## 9. Who joins, and how they grow

Taken from the old design as it stands; details, documents and code in [legion-sources.md](legion-sources.md).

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
| A fight of 1, 4 and 8 a side, a field of any size, the kernel (random, content reader), lists that modules join | Map plan, W0 |
| Lasting losses, leaving the field, rout, wild legions, standing orders and stances, the codex | Map plan |
| Food, load, stamina, hiring, the price of one more legion | nomad-band.md, by another agent later |
| Wounds in tiers and who may heal them | Here. The `hp` pool on the road is nomad-band's |
| Effects of aptitudes, six elements, sets, sockets | combat-depth-debt.md. Nobody waits |

## 12. Screens

One wave, its screens. Each on the real rules through `Keepverse.Server`; the fixture is recorded from it, never written by hand.

| Screen | Must show or do (most existed before: the old client or its specs) |
|---|---|
| **Legions** | The list: where, size, who manages, what it does; the wounded, overreaching and idle on top |
| **Legion** | 13 places; drag, keys and touch; fill for me, as last time; split by number; control and its price before and after. One screen with nomad-band's load as a second tab |
| **Before a fight** | Control, who may leave, wounds, in one look |
| **After a fight** | Dead, wounded, left, joined, souls and shards by source, experience |
| **People** | Every unique actor everywhere: search, filter, sort, lock, name, wounds, bond, a line of life |
| **Any actor's sheet** | The hero page, for anyone; skill and aura places; own presets, auto-assign, a draft of points that can be taken back |
| **Species** | What a body asks, tier, path, tree, who manages it; one book with the map's codex |
| **Altar** | Delivered rates, both counters, ten at once, reveal that can be skipped, name and lock at the reveal |
| **Bond** | Loyalty, rank, character, why one refuses, places used and the next price, release |
| **Fusion** | Have and need, what it gives and takes, picks with prices, the recipe book with its hints |
| **Outfit a stack** | By number; "28 of 30, not working yet" |
| **Stocks** | Souls, essences, shards, gear: each with sources and uses |

The new client lacks dragging, long lists with search and filter, a number stepper, a confirmation sheet, a settings page and ten rarity rims. A missing drawing must fail,
not fall back to a Spearman. To draw: dress and arms for the 8 units, the altar, a dragon, a banner, stack gear.

## 13. Order of work

**Nothing plays on a toy.** The first plan had four waves on fixtures before they met the game; the audit called it the old disease, deep systems joined to nothing.
Each wave is now joined when it ends. One branch per repository, one pull request, one playtest by screen only.

| | The player can | Built | Needs |
|---|---|---|---|
| **One actor** | make a Gryphon their hero | On `main` | the loop on `main` |
| *W0, tasks 2 to 4* | - | Map plan | One actor |
| **L1 Manage** | manage several stacks in a real fight, overreach, see and suffer disobedience, split and join | Built; screen and playtest left | W0 tasks 2 to 4 |
| *W1* | - | Map plan: lasting losses, leaving the field, wild stacks who join | L1 |
| **L2 Altar** | call commanders and bodies with the souls of the fallen | `Keepverse.Roster`; altar, traits, capture, prices, species over the rungs | W1 |
| **L3 Bond** | know a commander by name, and fear for them | Pact, characters, loyalty, patron, wounds, the gear of the dead | L2 |
| **L4 Fusion** | make the commander they want | Stars, recipes and their book, picks, raising rarity, lock, lineage | L3 |
| **L5 Depth** | build five people, not one | Skill places, stack experience and auto play here; twelve aptitudes, points, presets, auras and levels without end by [depth.md](depth.md) V1 to V8 | L1 |
| **L6 Veterans** | raise a stack they would hate to lose | Two paths, survivors, a name and deeds, legion gear; trees of species by depth.md V8 | L4 |
| **L7 Colours** | tell one legion from another | The standard: its pattern (doctrine), its ribbons (traditions), its bearer. Machines and creatures on two hexes need the fight engine: depth.md | L6 |
| **L8 One more** | not want to stop | First ten minutes, balance, sound, the dullest point of each wave | all |

If a wave grows too big, move a part to the next; do not drop it. L5 may go before L2 if the fights want it more. If L1 grows
long, W1 goes first and brings the healing rule with it, for it needs nothing else of L1. The order is the lead's (owner) and agreed with the map plan.

**Built so far, and what it taught.**

- **One actor** (on `main`). A species is one record for everybody. One growth for all bodies and all gear; numbers, not levels, make an enemy strong. A captain is a built person: level, points by its
  species' share, nodes, skills, one item it chose, a trait, and its men. Nobody strikes before the other side has had an order. The announced blow counts what it throws you against.
- **L1** (on `main`). `Keepverse.Legion` plugs in as a part and names no attribute and no species. Ids for stacks, `Build.Known` for what a system knows of an actor, `IGamePart.Heard` for
  whoever keeps something by stack. Losses last. Of the beaten, 40% lay down their arms and ask to come along. **A contract is written for a warband of the worth that marches**, so small and large
  legions find an even fight by one formula; what lives on the land is never fitted to who comes (map plan). Splitting and joining keep every body over 2,400 random orders.
- Measured: leading two to sixteen times too many wins no more often against the same enemy (56% falls to 31-50%) and loses 2.5 to 20 times as much (`GreedBalanceTests`).
- A level 9 hero with Might 1 was offered 10 Lancers, could lead one, and seven walked off after the fight. Overreach comes by itself at about the 15th contract.

- An auditor on screen said before the fight who would not obey and why, and cured a disobedient legion of 110 by the order of its stacks alone. What was missing: why the hero fell
  in one volley, where the dead are told after a lost fight, and who an announced line is meant for when seven enemies plan at once.
- **A person beside large stacks dies in one blow.** With 60 bodies on a side the hero fell in 58 to 83% of fights and 2.8 of 4 commanders did. So two channels were added: `crowd`, how many bodies can get at
  each of one's own (5), and `sweep`, how many bodies of a stack one body strikes at once (1; a dragon 6). Then the hero falls in about one fight in four and 0.9 of 4 commanders.
- Two who answer every blow answered each other until one was dead. An answer is never answered now.
- A gift of "one more body" gave a body to each half of a split stack, and a second dragon. What is lent is a percent of the stack.
- Four commanders bare or fully built, the same fights: 50% won against 100%, and 40 damage of theirs against 1126.

- **L2** (on `main`). Souls of the fallen in one purse; the altar with both sure calls in sight; bodies at a price; somebody out of a body; people with the hero first among them, four of whom march, lead two
  stacks each and pay for those first. On screen the altar is a linen in the gate of the dead: shadows of those who fell, light that climbs the rungs before a face is seen.
- A player in text, 15 contracts: dressing their people in old prizes was "the best camp evening", and the friend who avenged the hero is remembered by name. What was wrong, and is mended:
  - **Stacks had their hero's level**, so a fresh person was worth half a nameless body. Stacks learn by themselves now (taken from L5): called bodies begin at level 1, beaten enemies come as they were.
  - **The first call was a common bowman after five fights.** A call costs 200 and not 300, and the very first who answers is Cultivated at least.
  - **Nobody met disobedience in 15 fights.** Korrin, Ashling and Lancers are of tier 5 now and always ask.
  - **Who lost everybody stayed down.** No captain waits for them on Safe and Even.
  - Captains changed their kind from board to board. A name is one person now.
- **Splitting was always right**, because a stack of n hit like (n + 1) / 2. On branch `even-blows`, after the nomads' B1: n bodies hit like n, with health and weapons 1.6 times as large. Fights stay as long
  as they were (48 cells before and after), and splitting neither gives nor takes.
- **L3**, as a player in text found it: three people remembered by name, afraid twice, no grief. The fear came from the plans, which name who will fall. What was wrong, and is mended:
  - **Resting was free**, so a wound was no choice, and it wrote a new board each time. A rest now loses the best contract to somebody else.
  - **Trust was a shop:** eight rituals took somebody from stranger to Devoted in an evening. A ritual only mends now.
  - **Nobody had said what a fall does.** It stands on the page of wounds, on the board and on the field now.
  - A relic was one prize among three; it comes home by itself now. Names changed their kind when theirs ran out; heirs follow the fallen now.
  - Mopping up was the dullest part. An order `auto` lets whoever acts decide for themselves, for a turn or to the end.
  - Left open: **one person beside a stack of 14 hardly counts in a blow** (48 against 635). Auras and growth of depth.md must answer it.
- A player by mouse on L2 and L3: "I would play another evening." Best of it: somebody near death laid the seal on a captain, was struck down, and the captain knelt. Nobody was hurt or killed unwarned. Misled by: one step of healing
  told as "well", two healing times, a lost skill told as a gain. Resting was "hardly a price"; food on the road (nomad-band.md B2) makes it one.
- **Somebody died between two fights, of a wound, and no page had said that three nights would do it.** Whoever would not live through the nights of a contract is named before it is taken now.
- **L4** (on `main`). The press of a bookbinder: two sheets go in, one comes out; the bar is held and runs back when it is let go, and the names and deeds of whom one gives are told meanwhile. No soul is asked.
- **Souls over 50 fights**, six whole games by a simple player who uses everything (`tools/Balance -- campaign`): 27 to 261 held from the first fight to the last, 85 to 1534 gained a fight. They neither pile up nor run out.
- **The twelve aptitudes came** (depth.md V1), and no file of `Keepverse.Legion` or `Keepverse.Roster` changed for them.
- Overreach by hand and by `auto`, two heroes of level 8, 16 fights each: twice as many as can be led win 6 to 63% in place of 56 to 88%, four times 0 to 13%, and lose 3 to 60 times as much.

**L3 in detail**
1. **Wounds** in three steps for everybody with a name, the hero too. A fall is two steps, ending a fight near death one; nine nights on the march (three contracts) make it worse, nights in camp make it better, souls at once. Only who is at
   death's door dies of a fall. Each rest (three nights) loses the best contract of the board to somebody else, so a wound is a choice. When the player dies the tale waits for the story engine (legion-debt.md).
2. **The dead** have a grave with their name, their level and who struck them. What they wore comes home after a win; otherwise **the next captain wears it**, and beating that one brings it home without taking the place of a prize.
3. **Pacts** as in the old design: 0 to 1000, four ranks that pay a little, five tempers from the seed, six places and more at a rising price. A ritual mends what defeats took and buys nothing more: trust is won by marching. Whoever lost too many fights will not march.
4. **Deeds:** fights, those they felled, captains by name, who struck them down. Nothing depends on them; they are why one of them is not just anyone.
5. **The patron:** somebody in camp who lends the hero part of what they strike with. Place for who is too wounded, or too dear.
6. **Taken alive:** a seal on a captain; if they fall under it they may serve, as they were. The chance is on the page before the blow, likelier after each who got away, and drawn after the fight.
7. Screens: wounds and graves, the pact on a person's page, a captive's moment after the fight. Days of the land heal and hunger cools once the nomads count them.

**L4 in detail** (the owner's law of 2027-01-02: each growth asks for its own things, and there is no common resource)
1. **A star** takes people of the same rung, each one more than the last. Nothing else. Their names stay with whoever got it.
2. **Two make a third** by nine recipes; the book shows who it takes once both kinds are known, and what comes of it once it was made. It costs the two.
3. **To be sure of a trait** asks for what one creature leaves: Swift a gryphon's pinion, Steadfast a boar's hide, and so on. Unpicked traits come by chance from the same list.
4. **Rising a rung**, once in a life and with every star, asks for what is rarest on the land, moon caps and star iron, in small numbers. The stars stay, and a trait comes with it.
5. **Five places for learned skills**, and beginning anew for souls: what was learned stays learned.
6. Who is held fast, marches or stands behind the hero is never taken. What they wore comes back.

**L6 and L7 in detail** (rules on `main`; three parts of their own, `OutfitPart`, `CompanyPart`, `StandardPart`)
1. **By number.** A stack has a path and gear for arms, coats and kit. Each costs goods for every few bodies, works only when everybody has it, and goes down with those who fall. Other gear puts the old into store.
2. **Two paths** for every species, from level 5 of the stack. They change what it does (a skill, reach, shelter, run-up) more than how hard it hits. Leaving one for the other costs souls, dearer each time.
3. **A name and deeds.** The player may name a stack. Fights, wins, those they felled, the narrowest return. One that nobody came back from is remembered.
4. **A survivor.** A stack of six or more, a won fight, a quarter or fewer left: one of them may step forward with a name, at level 1. The page says at how many, and how likely. When it was the last one, the stack is that person now.
5. **The standard** is an item of the whole legion: cut for one of four ways of marching, each with a price; carried by one of its people, and flying only while they march. Six deeds are counted under it, and for enough of them a ribbon can be
   sewn on, for goods, up to five ranks. Its bearer falls in a lost fight: the enemy has it and the ribbons are gone. The cloth comes home when one of their captains is beaten.

## 14. Evidence that closes the goal

1. **Played.** A fresh auditor, from a new save with only the screen: fights, calls, manages, overreaches, sees the disobedience coming and says why, heals, fuses, fights harder. Pictures.
2. **Independent.** An aptitude gets an effect in a fight, and `git diff --stat` shows no file of the two projects.
3. **Leadership.** The owner's examples give ten and none. A stack raised far in the best gear asks what it asked at first. 80 bodies ask nothing, the 81st does.
4. **Overreach never pays**, at 2, 4, 8 and 16 times, by hand and by auto play.
5. **One actor.** Every species in all three places, wounded, healed and levelled alike. One commander bare and fully built: the same fight, the difference in numbers.
6. **Auras.** Five different, five equal and two that clash: three sheets that add up, and one that weakens.
7. **Altar.** 100,000 calls match the shown rates, nobody passes a sure call. Over 50 fights souls neither pile up nor run out.
8. **Leaving.** 10,000 fights at 40% and 10% control match the chance shown.
9. **Kept.** Every row of legion-sources.md is built, moved to another plan by name, or in its last table with a reason.
10. **Clean.** Old files that were moved exist once. Merged, pushed, branches deleted, `git status` clean.

Measured on a throwaway copy of the rules, greedy player, a hint and not proof: 13 against 13 takes 5.9 rounds, about 200 commands and 1 ms each (today about 28 commands), hence auto play.
At four times the bodies nothing punished gave 83-93% wins instead of 13-23%; blows by control brought it back to 13-18%. At level 10 with bodies five times as many the hero of today
falls in 96% of fights: stacks can grow no faster than builds do, so lands must differ in strength.

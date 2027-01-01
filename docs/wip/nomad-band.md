# The nomad band: logistics, what it burns, and trade

Written 2027-01-01, before any of it was built. Delete this file when the goal is met. Only the next wave is planned in
detail; after each wave, play it and rewrite the rest.

## 1. What the owner decided

- **This release is the nomad age.** The player leads a band with no nation and no land. They hunt, grow rich in
  materials, and trade with strongholds that belong to others, in the spirit of Monster Hunter. Empire building comes
  later and grows out of this. Loam would only be an optional mode, later.
- **Anyone can carry; there is no porter kind.** Room and weight are limited, and both are resources. Carrying has a
  price. The question is who suits it, and what they pay.
- **Load and slots are data in layers**: a base from the species, raised by level and skills, raised or lowered by
  equipment, used up by supplies. Also by: bodies still alive, their condition, the leader, the ground and weather, the
  way of carrying, the nature of the goods.
- **Everything burns resources.** A band that moves must eat, drink and rest. Actions burn stamina, in a fight too.
- **The six resources of the old design are a debt that must be paid** (`architecture/resource-hub-ssot.md`).
- **Qi and cultivation were only a comparison.** Nothing of them is built now.
- **One rule for every size.** Under about 20 bodies each unit is one member. There is no party mode.

Everything below is the lead's design, and may change if playing shows something better.

## 2. What the player does

**Where next, what do we take, and what will it be worth there?** The map asks another question (which creatures, and how to get at them), and
empire building will ask a third (which land to hold). Keep them apart.

1. Load the band: food, water, bait, room left for spoils. Someone has to carry it, and will fight worse for it.
2. Take the road. Days pass, food and water shrink, the pack gets lighter.
3. Fight, other bands or wild creatures alike. The Lancers are loaded, so they cannot run up. Drop the packs and fight free, or keep them safe.
4. More spoils than room. Ore is heavy, hides are bulky, meat is both, a gem is neither. Choose.
5. Reach a stronghold that craves what your last land was full of. Barter, rest, hear what the next one wants.
6. Go on, because this land is hunted thin and this market has had enough of your tusks.

## 3. One closed circle

```
 LAND --forage, hunt, draw water--> PACK --eat, drink, rest--> BODY --every action--> spent
   ^                                 ^                                                  |
   |  heals with time                +------------- spoils and bartered goods <---------+
```

| | Answers | Why it is not the same as another |
|---|---|---|
| **Food** | How long can we stay out? | Fills hunger. Many days fit in a pack |
| **Water** | Which way can we go? | Needed to win stamina back. Heavy, so roads follow rivers and wells |
| **Stamina** | How much can we do today? | Returns only with rest, and rest eats and drinks |
| **Health** | How many more fights? | Wounds stay on the road; rest heals slowly, a stronghold heals well |

**Pools are one mechanism with records, and this pays the first part of the six-resource debt.** A pool has a most, a way
back, and what being empty does, all through the ActorHub. This goal uses `hp`, `stamina` and `hunger`. `poise` needs
guarding and `spirit` needs status resistance, which are the combat debt; `qi` waits with cultivation. Each must be able to
arrive later as a record. Water is a supply, not a seventh pool.

**What a body eats is data of its species.** Grazers feed themselves on grass and starve on snow; hunters eat the kill;
people need food and water. Who you bring decides where you can go.

## 4. Carrying

- Each good has a weight and how many fit in a slot. Each living body gives `load` and `slots`, two numbers from the hub.
- Losing bodies, wounds and hunger lower them, so a bad fight can leave you with more than you can carry.
- The player packs by stack, never by body. The game packs by itself; the player moves things only when they care.

**The price is a table in the pack, written like a status.** Four levels, set by the larger of weight and room used:

| Level | Price |
|---|---|
| Light | none |
| Laden | a little slower on the road |
| Heavy | acts later, no ambush, and **what flies cannot fly** |
| Overloaded | crawls, and fights badly |

Who suits carrying then comes from the build. Lancers live by their run-up and lose a part of their blow; Bowmen stand and
shoot, and lose less. Nobody needs the label.

**Drop the packs** is a Quick action. The goods lie on that hex: picked up after a win, lost after a defeat.

**Two laws, checked when content loads:** a level of burden may not change `load` or `slots`, and an empty pool may not
slow its own return or the finding of food. Otherwise heavy makes weak and weak makes heavy, without end.

## 5. The road and the strongholds

- A seed makes a small web of places: wild lands and strongholds, joined by roads with a length, a kind of ground and
  water or none. It is a web, not a hex map. What happens inside a wild land is the map plan's work; until it is
  there, a wild land opens the contracts the game already has.
- The web is the first small piece of the node world map the owner keeps for later. Build it so that map can take its place, and read
  [buried-maps.md](buried-maps.md) before writing movement or sight again.
- **Barter only.** No gold, no sell price, no currency to hold. Goods have a worth the game knows and the player sees as a
  scale that tips. What you give too much becomes standing, never change.
- **Distance makes value.** A stronghold craves what its land lacks. **A market tires like a hunted land**: each unit of the
  same good is worth less, and it recovers with the days. One law for both.
- Giving something and taking it back at one place always loses.
- **A part of a creature you have never beaten cannot be bartered for** (the owner's rule: a part comes from the right creature only).
- **People can be hired, for goods**: a few bodies of those who live there, on the same scale as any barter, and fewer are left for a while after. It is
  one of the three ways a legion fills up again ([legion.md](legion.md) 8). They eat from the first day.
- **Standing** opens, step by step: more goods, more people to hire, requests for a creature's parts, rare makings. The last step, being given land, is
  where the next age starts. It is not built and not shown.

## 6. Hard rules

1. Every number of an actor comes from the ActorHub. Burden and condition are contributors, and no one composes beside it.
2. Goods, species needs, levels of burden, pools, places, strongholds are records in the pack `fantasy`.
3. A seed and commands give the same road, markets and fights. Ten days at once equals one day ten times: store the
   amount and the day, compute on reading.
4. **Empty makes weak and slow, never stops play.** No real-time waiting, no gate on playing. Foraging always finds a little.
5. Every preview is the real call on a copy, for a skill's stamina, a day on the road and a barter.
6. One battle engine. This goal may add stamina costs, starting wounds, burden and dropping packs to it. It may not touch
   dodge, crit, parry or elements; that is `combat-depth-debt.md`.
7. Not built: owning land, buildings, loam, caravans that run alone, treaties, gold, qi.
8. Do not build on `FusionRpg.Core/Trade` (a shop for the story engine) or on the old loam supply (only bearers carry).
   The old rule that fits is the owner's of 2026-09-13 in `architecture/scoped-inventory-hierarchy-ideal.md`.

## 7. The screens

In the pop-up book the game already is, each reading in ten seconds. Three numbers always in sight: days of food, days of
water, strength.

- **The band, packed.** The stacks stand in line and visibly carry what they carry. Drag to move; the price shows at once:
  "Lancers: Heavy, their run-up is gone".
- **The road.** Places, days, water on the way, what each wants as far as you know, and how far you can go and still return.
- **The stronghold.** A scale. Your goods on one side, theirs on the other, and why each weighs what it does.

## 8. Who else works here

The map plan is [keepverse-world.md](keepverse-world.md): what happens **inside** one land, with its wild creatures. This plan is what happens
**between** lands, and what the band carries and spends everywhere. [legion.md](legion.md) is who joins the
band, who leads whom, and how they grow.
None waits for another. What several need is built once, by whoever arrives first after the loop is on `main`, as its own
small change.

| Shared thing | One meaning | Owner |
|---|---|---|
| A band of several stacks (`Run/Offer.cs` allows one hero and one troop) | A hero, up to 4 commanders and 8 stacks, and at most 10 legions split off, as [legion.md](legion.md) defines them, in fights and on the road | First to arrive |
| The clock | One turn is one day, and in it the player plays all their legions, each with its own effort, in any order, until they end the day, as the map plan defines it (4.1). On the road the same | First to arrive |
| Commands and pages that register themselves | The map plan's W0, task 4 | First to arrive |
| The screen's `board` folder (field, figures, labels, picking) | The map plan's W0, task 5 | First to arrive |
| A wild land on the road | It opens one forged page of the map plan, chosen by the land of the place | The road here, the page there |
| Camp | It travels with the band. On a page it stands where the band stopped | The map plan draws it, this plan moves it |
| Effort | The one cost of moving and working. Each legion has its own for the day, and it is paid from stamina once that pool exists. There is no second count of steps | The map plan counts it; burden, which lowers it, is here |
| Stamina | How long the band can go on | Here |
| Losses and wounds that last | The fallen stay fallen, and health is kept between fights. The map plan needs it first (its W1); it becomes the `hp` pool here | First to arrive |
| Goods | One kind of record with weight and size. Parts of creatures, fire pots and other keys are goods and take room | The record here; the map plan adds its own |
| A merchant met on a page | The same barter as a stronghold | Here |
| Species | Who joins and where they stand is legion.md's; hiring at a stronghold is here; `load`, `slots` and what they eat are here | Split |
| Folders | `gk-core/src/Keepverse.Band` and its tests; the screens `band`, `road`, `stronghold` in `gk-web/web/keepverse-game`; new files in the pack. An own worktree, never the shared checkout | Here |

## 9. Waves

One wave is one branch per repository, one pull request, one playtest by an auditor who uses only the screen.

| Wave | The player can | Built |
|---|---|---|
| **B0** | play the loop as before, with more than one stack | The loop on `main`; several stacks; the clock; commands and pages that register themselves, if still missing |
| **B1 Load** | choose which spoils to take, see who carries them, fight loaded, drop the packs | Goods, `load` and `slots`, levels of burden, packing, the band screen |
| **B2 Burn** | spend stamina on skills, tire, rest, eat, drink, run short and limp on | Pools; stamina in the fight; the road with three places; needs by species; foraging |
| **B3 Trade** | sell what one land is full of where it is craved, and plan the next trip by it | Strongholds, barter, tiring markets, standing, requests |
| **B4 Worth another trip** | want to go once more | First ten minutes, balance, the dullest point of each wave fixed and played again, sound |

**Cut in this order if a wave grows:** requests; the fourth stronghold; foraging by kind of ground. Never cut: the price of
carrying in the fight, dropping packs, saving, the rule that empty never stops play.

**Content budget:** about 14 goods, 4 levels of burden, 3 pools, 4 kinds of road ground, 4 strongholds, 3 steps of standing.

**B0 and B1 in detail**
1. The warband becomes a list of stacks. Old saves open. Existing battle tests pass unchanged for one hero and one troop.
2. `load` and `slots` are hub channels with a base per species and unit, and one skill node, one piece of gear and one
   leader gift that change them.
3. A `burden` contributor reads the level and gives its gifts. Capacity is resolved first.
4. Spoils of a fight are goods with weight and size; the drop page becomes: take, leave, or swap.
5. Packing is a pure function: same band, same goods, same result.
6. The band screen, and dropping packs in the fight.

## 10. Evidence that closes the goal

1. **Played.** A fresh auditor, from the title page with only the screen, makes a round trip: load, road, fight, choose
   spoils, barter, return richer. Pictures of each step. The dullest point of each wave was fixed and played again.
2. **The price is felt.** One fight, the same band light and heavy: different boards and numbers, and the auditor says why.
3. **Suited, without a label.** For three kinds of goods, a different stack is the best carrier, and the screen shows it.
4. **Who you bring decides where you go.** Two bands, one road: one arrives, the other must turn back.
5. **Stamina matters in a fight.** A fight won by resting at the right moment, with the numbers.
6. **Distance makes value.** One good, two strongholds, two worths; sold ten times it tires; ten days later it recovers.
7. **Honest over 1,000 seeds, under 60 seconds:** no barter at one place gains; no band is ever stuck; ten days at once
   equals ten times one day; a command sent twice is done once.
8. **Data, not code.** One good, one species need, one level of burden and one stronghold are added as records only.
9. **Debt.** The pool mechanism accepts a fourth pool by record alone, and `combat-depth-debt.md` says what is still owed.
10. **Clean.** Everything merged and pushed, branches deleted, `git status` clean.

## 11. Risks

| Risk | Answer |
|---|---|
| Logistics becomes bookkeeping | Packing by itself, three numbers, prices in words. The auditor counts the clicks between two fights |
| Too poor to recover | Foraging, and a stronghold that feeds you on your standing |
| One best trade route for ever | Markets tire, lands thin out, each seed makes another web |
| Stamina upsets a balanced fight, or only repeats the cooldowns | Strike stays cheap; if both say the same, try stamina as the price of using a skill before it is ready; costs are data; the balance test of the real pack is run again |
| Two agents change the battle at once | Section 8, and rule 6 |

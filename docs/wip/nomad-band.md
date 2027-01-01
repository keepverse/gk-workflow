# The nomad band: logistics, what it burns, and trade

Written 2027-01-01, rewritten the same day after the rules were measured on a throwaway model and audited. Nothing of it is built. Delete this file when the
goal is met. Only the next wave is planned in detail; after each wave, play it and rewrite the rest. Where this file and [legion.md](legion.md)
differ, legion.md is right.

## 1. What the owner decided

- **This release is the nomad age.** The player leads a band with no nation and no land. They fight, grow rich in
  materials, and trade with strongholds that belong to others. Empire building comes
  later and grows out of this. Loam would only be an optional mode, later.
- **Anyone can carry; there is no porter kind.** Room and weight are limited, and both are resources. Carrying has a
  price. The question is who suits it, and what they pay.
- **Load and slots are data in layers**: a base from the species, raised by level and skills, raised or lowered by
  equipment, used up by supplies. Also by: bodies still alive, their condition, the ground and weather, the
  way of carrying, the nature of the goods. **A leader changes them only through an aura or an item** (legion.md 1).
- **Everything burns resources.** A band that moves must eat, drink and rest. Actions burn stamina, in a fight too.
- **The six resources of the old design are a debt that must be paid** (`architecture/resource-hub-ssot.md`).
- **Qi and cultivation were only a comparison.** Nothing of them is built now.
- **One rule for every size**, and one record for a species, whatever place it takes (legion.md 1). There is no party mode.
- **Barter only, never gold.** Burden is the second tab of the Legion screen.

Everything below is the lead's design, and may change if playing shows something better.

## 2. What the player does

**Where next, what do we take, and what will it be worth there?** The map asks another question (which creatures, and how to get at them), and
empire building will ask a third (which land to hold). Keep them apart.

1. Load the band: food, water, room left for spoils. Someone has to carry it, and will fight worse for it.
2. Take the road. Days pass, food and water shrink, the packs get lighter.
3. Fight. The Lancers are Heavy, so they cannot run up. Put the packs down and fight free, and guard them; or keep them on, and be slow.
4. More spoils than room. Ore is heavy, hides are bulky, an amber is neither. Choose.
5. Reach a stronghold that craves what your last land was full of. Barter, rest, hear what the next one wants.
6. Go on, because this land is thin and this market has had enough of your tusks.

## 3. One closed circle

```
 LAND --fight, forage, draw water--> PACK --eat, drink, rest--> BODY --every action--> spent
   ^                                   ^                                                 |
   |  heals with time                  +------------- spoils and bartered goods <--------+
```

| | Answers | Why it is not the same as another |
|---|---|---|
| **Food** | How long can we stay out? | Fills hunger. Many days fit in a pack |
| **Water** | Which way can we go? | Needed to win stamina back. Heavy, so roads follow rivers and wells |
| **Stamina** | How much can we do today? | Returns only with rest, and rest eats and drinks |
| **Health** | How many more fights? | Wounds stay on the road; rest heals slowly, a stronghold heals well |

**Pools are one mechanism with records, and this pays the first part of the six-resource debt.** A pool has a most, a way
back, what spends it (from a closed list of occasions: a day's march, a skill, a day without food), and **levels like those of burden**: what it does to be
low, under half, and what it does to be empty, all through the ActorHub. A pool that bites only at zero costs nothing until it is too late.
This goal uses `hp`, `stamina` and `hunger`. `poise` needs guarding and `spirit` needs status resistance, which are the combat debt; `qi` waits with cultivation. Each must be able to arrive later as a record. Water is a supply, not a seventh pool.

**What a body eats is data of its species.** Grazers feed themselves on grass and starve on snow; fliers drink little;
people need food and water. Who you bring decides where you can go.

**Nothing waits for free, and nobody is ever stuck.** The model needed all of this:
- **Hunger is a store of four days' food, and only food fills it.** A stronghold's kitchen feeds who has nothing left to give, up to a third and no further; whoever has goods pays
  with them. Otherwise waiting ten days for a market to recover is free and always right.
- **A day without water takes stamina besides giving none back.**
- **Worn out, a band walks only towards the nearest place that helps**, water when tired, a stronghold when starving, at half pace, and turns round on the road if that lies behind. There
  it rests first. Any other order is refused, with this reason. So a badly packed band comes back, and a dry road is a true choice.
- **A dry place always has water one road away**, and one road in each web is the great dry one, five days long, a short cut for those who can. The web is forged again until both hold.

## 4. Carrying

- A good has a weight and how many fit in a slot. Each living body gives `load` and `slots`, two numbers from the hub; a stack has its bodies' sum.
- **Who carries what well is a gift with a scope**, as `cost` on a ground is today: `heft` (what a good weighs on this back) and `fits` (how many go in a slot), for
  goods with a tag. Long things hang on a Spearman's shaft; a Reed Witch's reeds hold water. Nobody needs the label of a carrier.
- Losing bodies, wounds and hunger lower load and slots, so a bad fight can leave you with more than you can carry. Hunger takes a fixed part once, so it cannot
  feed on itself, and leaving something behind always ends it.
- The player packs by stack, never by body. **The game packs by itself**: heaviest and bulkiest first, onto the back that
  holds most of it, everyone up to Light before anyone goes on to Laden; a stack that has something the next level takes away, such as wings or a run-up, comes last. What the
  player moved by hand stays there. Same band and goods, same packs.

**The price is a table in the pack, written like a status.** Four levels, set by the larger share of load and slots in use:

| Level | Up to | On the road | In a fight |
|---|---|---|---|
| Light | 50% | may slip past those who roam there | nothing |
| Laden | 80% | a tenth slower | speed 4 less |
| Heavy | 100% | a third slower, tires nearly twice as fast | speed 8 less, a fifth less harm, no run-up, and **what flies cannot fly** |
| Overloaded | over | crawls | the same, and half the harm |

- **Nobody can be loaded past 100% by choice.** Overloaded only happens to a stack that lost bodies or went hungry. Without this, all goods go on one body and the price is gone.
- **The level is set when a fight begins** and changes only when a pack is put down. Bodies that fall in it do not make the living heavier before it is over.
- Heavy takes no movement: a Swordsman has two hexes, and with one could not enter water.

**Packs on the back or on the ground.** Before a fight the player chooses, for all or for one stack; in it, putting a pack down costs the stack its turn.
- A pack on the ground lies on that hex. **An enemy that ends its turn on it spoils half of each good there.** After a win what is left is picked up; after a defeat what lies on the
  ground is lost, and what is on a back goes home with it. So it is a wager: a light band wins far more often and risks the pack, and how much that is worth depends on the pack.
- Packs must be guarded, and they are **bait**: a species' mind says how much it wants them. A Boar comes for the meat, into the line you chose.
- A stack that falls leaves its pack where it stood. One that leaves the field, or leaves the legion for good, takes its pack with it.
- **The other side carries too.** What can be won is on their backs, seen before the fight. Foes are never more than Laden, and what they carry counts in the
  strength of a contract; or the richest enemy would be the easiest.

**Two laws, checked when content loads:** a level of burden may not change `load`, `slots`, `heft` or `fits`, and an empty pool may not
slow its own return or the finding of food. Otherwise heavy makes weak and weak makes heavy, without end.

## 5. The road and the strongholds

- A seed makes a small web of places: five wild lands and four strongholds, joined by about 13 roads of one to three days and the great dry one, each with a kind of ground, and water
  or none. What happens inside a wild land is the map plan's work; until it is there, a wild land opens the contracts the game already has.
- The band asks only four things of it: what places there are, which roads leave one, how long and on what ground, and what is known of a place. The node world
  map the owner keeps for later can answer the same four. Read [buried-maps.md](buried-maps.md) before writing movement or sight again.
- **Who roams a road is known beforehand**, as a rumour at the places it joins: how many, what they carry, until when. A short road with a band on it, or a long
  one without. Light, one may slip past.
- **Raw goods come only from the land.** A stronghold gives its own makings, supplies and people, and never parts with ore or hides. In the model this is what keeps a
  band fighting: otherwise one that never fights earns three quarters of what the best earns; with it, a tenth.
- **Barter only.** No sell price, no currency to hold. Goods have a worth the game knows and the player sees as a
  scale that tips. What you give too much becomes standing, never change.
- **Distance makes value.** A stronghold is full of what the nearest lands give and of what it makes itself, and craves what the far lands give. Full counts half, craved nearly double.
  **Where a good goes must matter more than which good it is:** what a full back is worth may differ between goods by less than from one market to another. Checked at load, or choosing
  spoils is a fixed list with amber on top.
- **A market tires like a land does.** Every step of one good is worth a tenth less than the one before; each day gives a step back. A
  step is a few units in a small hold and many in a city, so a growing band must look further. Written as an amount and the day it was written.
- **Giving and taking back at one place always loses**, by proof and not by tuning: worth depends only on how full the market is, they ask a quarter more than
  worth, and what a place wants never changes. A new wish is a request, met once and with something from elsewhere.
- **A part of a creature you have never beaten cannot be bartered for** (the owner's rule: a part comes from the right creature only).
- **People can be hired, for goods**: a few bodies of those who live there, on the same scale as any barter, and fewer are left for a while after. It is
  one of the three ways a legion fills up again ([legion.md](legion.md) 8). They eat from the first day.
- **Make it even** is a button: it adds or takes the least of what was chosen until the scale stands level.
- **Standing** opens, step by step: more goods, more people to hire, requests for a creature's parts, rare makings. The last step, being given land, is
  where the next age starts. It is not built and not shown.

## 6. Hard rules

1. Every number of an actor comes from the ActorHub. Burden and condition are contributors, and no one composes beside it.
2. Goods, species needs, levels of burden, pools, places, strongholds are records in the pack `fantasy`.
3. A seed and commands give the same road, markets and fights. Ten days at once equals one day ten times: store the
   amount and the day, compute on reading. Whole numbers only.
4. **Empty makes weak and slow, never stops play.** No real-time waiting, no gate on playing.
5. Every preview is the real call on a copy, for a skill's stamina, a day on the road and a barter.
6. One battle engine. This goal may add stamina costs, starting wounds, burden and packs on the ground to it. It may not touch
   dodge, crit, parry or elements; that is `combat-depth-debt.md`.
7. Not built: owning land, buildings, loam, caravans that run alone, treaties, gold, qi.
8. Do not build on `FusionRpg.Core/Trade` (a shop for the story engine) or on the old loam supply (only bearers carry).
   The old rule that fits is the owner's of 2026-09-13 in `architecture/scoped-inventory-hierarchy-ideal.md`: a list limited by slots **and** weight, both added
   up from the troops.

## 7. The screens

In the pop-up book the game already is, each reading in ten seconds. Three numbers always in sight: days of food, days of
water, strength.

- **Burden, the second tab of Legion: the line of march.** The stacks stand in line and visibly carry what they carry; a pack grows with its level. Drag to move; the price shows at
  once: "Lancers: Heavy, their run-up is gone". A chosen good lights the backs it suits best. Not a grid to puzzle in (dozens of
  bodies would make it a chore), nor a table of bars (nobody would feel it).
  Tried as a picture with the game's own figures: a roll, a sack and a tall frame behind the back tell Light, Laden and Heavy apart at a glance. Thirteen fit in two rows, leaders behind and
  higher, as on the field; then only what is lost is said in words, "no run-up", "cannot fly".
- **After a fight.** What they carried and what their bodies give, on one side; your line on the other. It is packed already; the player only changes it. What stays behind is shown last.
- **The road.** Places, days, water on the way, who roams, what each wants as far as you know, and how far you can go and still return.
- **The stronghold.** A scale. Your goods on one side, theirs on the other, and why each weighs what it does.

## 8. Who else works here

The map plan is [keepverse-world.md](keepverse-world.md): what happens **inside** one land, with its wild creatures. This plan is what happens
**between** lands, and what the band carries and spends everywhere. [legion.md](legion.md) is who joins the
band, who leads whom, and how they grow. What several need is built once, by whoever arrives first, as its own small change.

| Shared thing | One meaning | Owner |
|---|---|---|
| Legions and stacks | `Keepverse.Legion` gives a stack a lasting id; packs and pools are kept here by that id. Split: the new part takes its share by bodies. Joined: packs add up, and food of two ages stays two lots, the older eaten first. Legion tells when either happens | legion.md, L1 |
| The clock | One turn is one day, and in it the player plays all their legions, in any order, until they end the day (map plan 4.1). On the road the same | First to arrive |
| Commands, pages, channels, contributors and tags that register themselves | `IActorPart` and `IGamePart`, on `main` since W0; what a part keeps in a save is in `RunState.Kept` | Map plan, done |
| A tab on the Legion screen | The seam comes with L1; the tab Burden is here | Split |
| A good | `id`, `name`, `text`, `only`, and for a part `from`, its species: whoever needs the good writes these. `weight`, `perSlot`, `worth`, `tags`, `keeps`, `feeds`: here. One unit is what one fallen body gives | Split, agreed |
| What a land gives | `Keepverse.World` declares a port, "this legion is given these", and gets back what it took; the host joins it to the packing here. What is left lies on the hex | Port there, answer here |
| A wild land on the road | It opens one forged page of the map plan, chosen by the land of the place | The road here, the page there |
| Camp | It travels with the band. On a page it stands where the band stopped | The map plan draws it, this plan moves it |
| Effort | The one cost of moving and working. Each legion has its own for the day, and it is paid from stamina once that pool exists. There is no second count of steps | The map plan counts it; burden, which lowers it, is here |
| Losses and wounds that last | The fallen stay fallen, and health is kept between fights. The map plan needs it first (its W1); it becomes the `hp` pool here | First to arrive |
| A merchant met on a page | The same barter as a stronghold | Here |
| Species | Who joins and where they stand is legion.md's; hiring at a stronghold is here; `load`, `slots` and what they eat are here | Split |
| `Battle` | One session at a time. Ask the other two first; nothing here touches it before the map plan's W1 is on `main` | - |
| Folders | `gk-core/src/Keepverse.Band` and its tests; the screens `road` and `stronghold` and the tab; new files in the pack. An own worktree, never the shared checkout | Here |

`Keepverse.Band` stands on `Keepverse.Actor` and `Keepverse.Kernel` and names neither `Keepverse.Rpg` nor the two others; the game joins them. Its contributors
are handed one function, "what does this actor carry, and how is it", as the one for `control` is in legion.md.

## 9. Waves

One wave is one branch per repository, one pull request, one playtest by an auditor who uses only the screen. Nothing starts before legion L1 is on `main`.

| Wave | The player can | Built |
|---|---|---|
| **B1 Load** | choose which spoils to take, see who carries them, fight loaded, put the packs down, and barter on market day | Section 10 |
| **B2 Burn** | spend stamina on skills, tire, rest, eat, drink, run short and limp on | Pools; stamina in the fight; the road with three places; needs by species; foraging; who roams |
| **B3 Trade** | sell what one land is full of where it is craved, and plan the next trip by it | The whole web, strongholds, tiring markets, standing, hiring, requests |
| **B4 Worth another trip** | want to go once more | First ten minutes, balance, the dullest point of each wave fixed and played again, sound |

B0 is gone: several stacks, registering and the clock come with W0 and L1. If something is missing then, it is the first task of B1.

**Cut in this order if a wave grows:** requests; the fourth stronghold; foraging by kind of ground. Never cut: the price of
carrying in the fight, packs on the ground, saving, the rule that empty never stops play.

**Content budget:** 12 goods besides the parts of creatures, 4 levels of burden, 3 pools, 5 kinds of road ground, 4 strongholds, 3 steps of standing.

## 10. B1 in detail

**A load is no choice until it is worth something.** So B1 is already a whole small loop, in the real game: a nomad has no storehouse, and a **peddler**
comes to camp after every third contract fought (not every third day, or one would wait for them). Between two market days all you win is on your backs. The peddler is the first
stronghold record, and B3 keeps its code.

| | Done when |
|---|---|
| 1. Goods as records, with the tags and the checks: an `only` line, a weight, someone who carries or gives it, a worth inside the spread of section 5. **Spare gear weighs too**; what is worn does not | A good without a source fails to load. An old save with a full bag opens Overloaded and says so |
| 2. `load`, `slots`, `heft`, `fits` as channels; a base in every species; one node, one piece of gear and one item that reaches the whole side change them | The sheet shows each with its sources |
| 3. Packs by stack id: packing, what was moved by hand, split, join, a stack that falls or leaves. In the save, and old saves open | Over 1,000 random bands nothing is lost or doubled, nobody is loaded past 100% by choice, and packing twice changes nothing |
| 4. Levels of burden as records, and the contributor `burden`. The actor is resolved once without it, for its capacity; the level goes into its `Build`, as what this part knows of it (seam asked of L1); the contributor reads only that | A level that touches `load` does not load. The sheet names the burden as the source |
| 5. Foes carry. A contract's stacks get packs from the seed and the land's list, seen on the board and counted in its strength; the spoils are what they carried. The seams are on `main`: `Foe.Kept`, and `IGamePart.Ended`, told of every settled fight with its `FightStory`. The pick of one item in three stays | No good appears that was on no back and is no part of a body that fell; a part is never in the pack of another species |
| 6. The peddler: wants, worth, tiring, a barter with its preview, for supplies and gear; spare gear is taken too. People only once the dead stay dead (W1), a few each time | 1,000 seeds of random barters, over days: none ends with as much of everything and more of one |
| 7. The tab, the page after a fight, the scale; packs on the figures in the fight; the text client's words for all of it (`scripts/play.py`) | Each mounts alone |
| *From here on `Battle`: after the map plan's W1, and after asking both sessions* | |
| 8. Heavy grounds a flier and stops a run-up. The level is in the `Build`, so it is fixed as the fight begins and replays from a save | The table of section 4, seen in one fight |
| 9. Packs on the ground: before the fight and for a turn; spoiling; minds that want them; picking up. Both sides | An enemy leaves its line for a pack, and the preview said it would |
| 10. Measured again on the real game, with several stacks, then the auditor | The fight light and heavy. Of packs down and packs on, each is the better wager in at least a quarter of the contracts of a run. Clicks between two fights, 12 at most; on a market day 25 |

Tasks 1 to 7 touch no file of `Battle`. All seven need only L1. Nothing of B1 is merged
before they stand together, for a pack without goods or goods without a use are a system nobody plays. `RunState.Goods`, where the map plan keeps parts until then, gives way to packs in task 3,
and its recipes take from them.

**Numbers to start with.** One body holds this much of a good before it is Heavy; the best is bold.

| Good | Weight | In a slot | Worth | Spearmen | Bowmen | Swordsmen | Lancers | Gryphons | Reed Witches | Clerics |
|---|---|---|---|---|---|---|---|---|---|---|
| `load`, `slots` | | | | 10, 4 | 9, 6 | 15, 3 | 12, 4 | 10, 2 | 7, 4 | 8, 4 |
| ore | 5 | 2 | 11 | 1.6 | 1.4 | **2.4** | 1.9 | 1.6 | 1.1 | 1.2 |
| hides, cloth | 2 | 1 | 5, 7 | **4.0** | 3.6 | 2.4 | 3.2 | 1.6 | 2.8 | 3.2 |
| water, oil | 4 | 2 | 1, 9 | 2.0 | 1.8 | 3.0 | 2.4 | 2.0 | **3.5** | 1.6 |
| plume | 1 | 1 | 10 | 3.2 | **4.8** | 2.4 | 3.2 | 1.6 | 3.2 | 3.2 |

Long goods go three to a slot with Spearmen; liquids weigh 40% and go twice as many to a slot with Reed Witches. Korrin 14, 3; Ashling 9, 5; Fenner 11, 4; Seraph 10, 2. The other goods, as weight,
in a slot, worth: grain 1, 4, 2 (four days for a body); meat 2, 2, 2 (the same, keeps 4 days); salt 3, 4, 7; timber 4, 1, 9; herbs 1, 2, 4 (keep 8 days); amber 1, 4, 4; tools 4, 2, 10;
Boar Tusk 3, 2, 9; Bramble Hide as hides. Tusk, hide and plume are parts of the Boar and the Gryphon and come with them. Made by strongholds: cloth, tools, oil.

## 11. Evidence that closes the goal

1. **Played.** A fresh auditor, from a new save with only the screen, makes a round trip: load, road, fight, choose
   spoils, barter, return richer. Pictures of each step, and the clicks between two fights. The dullest point of each wave was fixed and played again.
2. **The price is felt.** One fight, the same band light and heavy: different boards and numbers, and the auditor says why.
3. **Suited, without a label.** For three kinds of goods, a different stack is the best carrier, and the screen shows it.
4. **Who you bring decides where you go.** Two bands, one road: one arrives, the other must turn back.
5. **Stamina matters in a fight.** A fight won by resting at the right moment, with the numbers.
6. **Distance makes value.** One good, two strongholds, two worths; sold ten times it tires; ten days later it recovers.
7. **Honest over 1,000 seeds, under 60 seconds:** no barter at one place gains; no band is ever stuck; ten days at once
   equals ten times one day; a command sent twice is done once.
8. **Data, not code.** One good, one species need, one level of burden, one stronghold and a fourth pool are added as records only.
9. **Debt.** `combat-depth-debt.md` says which of the six resources are still owed.
10. **Clean.** Everything merged and pushed, branches deleted, `git status` clean.

## 12. Measured, and risks

Measured on throwaway copies on 2027-01-01, as hints and not as proof. Fights: the rules of that day, a hero and one stack of three, levels 3, 5 and 8, a greedy player.
Road and market: 1,000 webs, and seasons of 100 days for a player who takes the best trip in sight, wins every fight and has a purse to buy from.
- **Even fights won**, 360 for each: Light 85%, Laden 81%, Heavy 64%. Laden at 2 less speed cost nothing, and so nobody would ever have been Light. Species lose about alike, 5 to 10
  points with the stack alone Heavy (540 each, under an earlier and much like price), so what suits a stack is what it can hold, and its wings or run-up.
- **Packs on the ground**, 108 or 144 fights each, unguarded, with enemies that want them: spoiling a quarter at a time left 84 to 90% of the goods after a win, which is no price; a half leaves 76 to
  82%, and with the defeats about 70% over all fights.
- **Load**: a Laden season earns two to three times as much as a Light one for a dozen bodies and one and a half to two times for sixty. Heavy adds a tenth.
- **Size**: a band of 180 earns about half of what 60 do for each body: markets hold size back without a rule about size.
- **Stuck**: the most careless band, which packs at random and never thinks of food, was worn out for 18 days at the longest in 1,000 seeds, the great dry road in each web. With a simpler rule it could be turned back to the same
  dry place without end.
- **The great dry road**: people without water turn back; with water for half the way they arrive worn out, and Gryphons with Reed Witches arrive fit on the same water.

| Risk | Answer |
|---|---|
| **One best trade route for ever.** In the model the favourite route is still about four trips in ten, six for the largest band, whether a market tires slowly or fast | Open, for B3: thinner lands, who roams, requests. Measure it again there |
| Logistics becomes bookkeeping | Packing by itself, three numbers, prices in words. The auditor counts the clicks between two fights |
| Waiting beats travelling | Hunger is filled by food only, and being low is felt. Measure a player who waits, in B3 |
| Too poor to recover | Kitchens to a third, foraging, and markets that take anything |
| Stamina upsets a balanced fight, or only repeats the cooldowns | Strike stays cheap; if both say the same, try stamina as the price of using a skill before it is ready; costs are data; the balance test of the real pack is run again |
| Packs down is always right, or never | Measured in B1, task 10. The levers: what is spoiled, and how much minds want it |
| Leaving the loaded stack out of the fight, as a legion of its own | It costs its strength, and nobody carries more than a full back. Watch it in B1 |
| Two agents change the battle at once | Section 8, and hard rule 6 |

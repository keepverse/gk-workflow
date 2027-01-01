# The legion: who marches, who leads them, and how they are won

Written 2027-01-01, before any of it was built. Delete this file when the goal is met. Only the next wave is planned in
detail; after each wave, play it and rewrite the rest. This plan takes in the summoning goal: `Keepverse.Summon` is not a
separate goal any more.

## 1. What the owner decided

- **1 commander, 4 member slots and 8 stack slots** in one legion. In the player's own legion the commander is the hero. A member leads 2
  stacks; the commander may lead all 8. A member is an actor with a stack of 1. A stack is nameless troops. No named leader of a pack.
- **The hero fights on the board and is the only one who gives commands.** When the hero falls the whole legion is shaken and fights on.
- **Legions split and join** (section 7). A legion needs a commander, so a unit may be promoted to unique for it. Joined again, the unit goes
  back into a stack; when it dies, what made it unique is gone for good. Fewer than 80 units need no commander and pay no penalty for having
  none (first 20, raised because 20 are useless against strong stacks in dangerous lands); they are counted as bodies in the stacks, not by worth. **From tier 5 up a unit has a will of its own and
  always needs to be led,** however few there are. At most 10 split off. Splitting is free; only promotion has a cost.
- **All 12 aptitudes, from the start,** not the 5 attributes the loop has now. **And nothing here waits for what they do in a
  fight:** making one system wait for another was ruled out as a break of SOLID.
- **Mastery.** Each aptitude, by its absolute value, gives management points of that aptitude. Skills and items change it.
- **The requirement is fixed by species.** Stacks have gear, a passive tree and levels, and none of them raises it. What you
  could lead yesterday you can lead tomorrow.
- **Too little mastery never removes a stack.** It is punished as in Heroes of Might and Magic 3: morale falls, it disobeys,
  it acts alone, it turns on you.
- **13 places, fixed:** 1 hero, 4 members, 8 stacks, like the 7 of VCMI. **The 1 and the 4 are for unique actors only:** a legion with no
  hero and no member has its 8 stack places and nothing more, however few its bodies are. War machines, tents, ammo
  carts and summoned stacks are outside the 13. Commander and members deploy behind, stacks in front.
- **There is one fight: legion against legion.** At most 1 hero, 4 commanders and 8 stacks on **each** side. Going after beasts is not a mode, a
  concept or a set of rules. Wild creatures are a legion too: stacks of one body or more, mostly with nobody to lead them.
- **The dead stay dead.** That a unique member called at the altar is
  only wounded is an older ruling of the owner's, kept here as a proposal.

The numbers and formulas below are the lead's, and change when playing shows something better.

## 2. What the player asks here

**Who comes with us, who leads whom, and who gets what we won?** The map asks where to go and whom to fight; the road asks where next and
what to carry ([nomad-band.md](nomad-band.md)). Keep the three apart.

1. A fight is won. Souls come in. Six Spearmen did not come back.
2. At the altar: refill the Spearmen, try for a new member, or save for a fusion.
3. A Mighty Dragon answers. It asks 1000 Might each. You can lead two; a belt with Might mastery would make it three.
4. Or take the third anyway, and watch the strip: every few turns it will do as it likes.

## 3. The twelve aptitudes, and who knows what

```
 aptitudes (records)  ---> |          | <---  legion: each aptitude gives mastery; control is a gift to a stack
 effects in a fight   ---> | ActorHub |
 gear, tree, bond     ---> |          | --->  battle, sheet and screens read numbers
```

- **An aptitude is a declared score: an id, a name, a sentence.** That is all the legion knows of it. It knows neither how many
  there are nor what one does in a fight. An aptitude that does nothing in a fight yet is already complete for leading.
- **The legion owns one rule:** every declared score gives 100 points of `mastery.<score>`. It lives in the legion's own file, not in
  the aptitude's record.
- **The battle knows no mastery.** Control reaches it as ordinary numbers: less `damage`, less `speed`, and `unruly`, how fast a stack
  loses patience. Anything else may give `unruly` later, a curse for example, and the battle does not change.
- **Effects in a fight belong to `combat-depth-debt.md`.** Dodge, critical, guard, reflection and piercing arrive there one by one, in any
  order, whenever. Nothing here changes when one comes.

The twelve take over what the five do today, with the channels that exist. The others lead, and wait for nothing.

| Posture | | | | |
|---|---|---|---|---|
| Force | **Might** melee damage | **Fortitude** armour | **Vigor** health | **Onslaught** leads |
| Finesse | **Agility** acts sooner | **Composure** ticks hurt less | **Pierce** leads | **Focus** elements, statuses |
| Bastion | **Bulwark** leads | **Retribution** leads | **Precision** ranged damage | **Ferocity** leads |

Command has no heir: leading is what every aptitude does now. Until its effect comes, the sheet says of Pierce only that it leads.

**Points.** 12 choices need more points than 5 did: 3 each level instead of 2, as a starting value. With today's cap of level 10
one aptitude then ends near 30, so the owner's example of 100 needs gear or a higher cap.

## 4. Mastery and requirement

```
mastery[a]      = aptitude[a] x 100 x (1 + increases%) + flat          for each declared aptitude
requirement[a]  = price of the species x share of a in its base aptitudes      per body, fixed
need[a]         = bodies x requirement[a]                                      for each stack
```

- **Linear on purpose.** Might 100 gives 10,000 and an aptitude of 1 gives 100. A square would give the same at 100 but would halve
  the sum of a 50/50 build, and everyone would have to put all in one.
- **Mastery is a hub channel**, the family `mastery.*`, fed by the per-point rule the platform already has. Skills, nodes and gear raise it
  like any number, and the sheet explains it like any number.
- **Price** is the `cost` the enemy's budget already uses, x 20: Spearmen 20, Lancers 40, Seraph 60. It says what a body is worth in a
  fight. One number for both sides; the loader refuses a unit without it. A hero who puts all in Might leads 20 Spearmen at level 1, 80 at
  level 5 and 155 at level 10, so mastery begins to matter just when a legion outgrows the 80 that need nobody.
- **Tier** is how strong a species is, and it is the old engine's threat ladder as it stands (owner: keep the ten): 1 nuisance, 2 pest,
  3 marauder, 4 raider, **5 warden**, 6 scourge, 7 tyrant, 8 harbinger, 9 cataclysm, 10 calamity. VCMI runs to 7 with a few at 8 and 10; ten
  leaves room to grow, because a rung added later means balancing everything again. A species is placed by the old score (toughness 600,
  damage 400, price 400 per mille); only its edges are fitted again to this pack's numbers, when there are species enough to fit them.
- **The other two ladders of ten stay as well**: rarity (chaff to almanac) is how hard a species is to call; rank is its name and standing,
  read from the old grid of threat and rarity, a name and a gate, never a strength.
- **Share** is the species' base aptitudes above 1. The ones are left out: if they counted, a dragon would also ask 100 of each of the
  other eleven, and a pure Might hero could lead a single one.

| Species | Price | Base aptitudes | Asks for each body |
|---|---|---|---|
| Mighty Dragon | 1000 | all Might | 1000 Might |
| A two-sided unit | 400 | half Might, half Focus | 200 Might and 200 Focus |

Might 100 and the rest 1 leads ten dragons, and not one of the second. Only the player's own choice changes what a stack asks:
turning it into another species. The screen shows the new requirement first.

**Who pays.** A stack is paid by the member who leads it, up to 2 each; the commander leads the rest. Of one leader's stacks the upper one is
paid first, and the order is the player's. What the commander has left then makes up what any other leader is short of: with four
members the hero may lead no stack at all and still hold the legion together. **Alone is a real way to play:** each empty member slot
gives the commander 50% more mastery. To be measured.

## 5. Control

```
control = the smallest of  (points it was given) / (points it needs),  over the aptitudes it asks for,  at most 1
```

It is set when the fight starts. If a stack's leader falls, its control is halved until the fight ends. If the commander falls, every stack
loses a quarter of its control, and a hero's commands stop. The enemy's commander is under the same law, so the back row is worth reaching.
With nobody to lead it a legion has 25%, unless it is small enough to need no one (section 7).

**Control is about obeying a leader.** Wild creatures serve nobody, so nothing is asked of them: they fight by their own mind at full strength,
whatever their tier. Once called or joined they are somebody's, and the table holds.

| Control | Blows | Acts on its own |
|---|---|---|
| 100% | full | never |
| 75% | 25% less, and last in the round | 1 turn in 4 |
| 50% | 50% less | 1 turn in 2 |
| 25% | 75% less | 3 turns in 4, and **hits whoever is nearest, you too** (from below 50%) |

- Blows are multiplied by control. `unruly` is `1 - control`: each of its turns adds it to a meter, and a full meter takes that turn.
  No dice, so every preview stays exact.
- The strip shows the turn it will disobey **before** it comes, and the preview shows where it will go.
- Morale is this one number. Anything that raises or lowers morale later changes control, and nothing else.

## 6. The field

- **Radius 6, 127 hexes** (now 4 and 61). The front column holds exactly 8 stacks. The column behind holds 7: 5 leaders and 2 places
  for machines. If all three kinds are wanted later, radius 7 has 9 and 8.
- **A unique actor weighs as much as a stack.** Stacks will hold dozens, and a hero is one body: today its blows and its health are
  one body's, and it dies at once among them (section 13). `stature` is a hub number that grows with level: health is multiplied by it and
  blows land as if that many struck. The hero and the commanders of either side have it. A wild creature needs none: it comes as a stack, and its count does that work. It is a curve in the pack, not a second
  rule for heroes.
- **Stacks fight by themselves.** Each leader gives one order to its stacks (advance, hold, guard, focus on this one) and they follow
  it with the mind their unit already has. The player may take any stack over at any time. Without this a full fight is far too long.
- **Commands are the hero's alone,** as the hero of Heroes of Might and Magic 3 acts from beside the board. Once a round, in the turn of anyone on
  the hero's side, over the whole board, without spending the hero's own turn. First four: **Charge** (one leader's two stacks strike now),
  **On that one** (all stacks turn to one target), **Change places** (two friends swap), **Heel!** (empties one stack's `unruly` meter). Rally
  moves here from the skills. How many a round is a hub number. A legion without the hero has none.
- **The enemy is built by the same formula**: members with aptitudes, stacks they can pay for. A contract shows how large a band it is
  meant for. Both sides then grow at one pace, and there is one thing to balance.
- What counts for nothing still has a limit: one machine of each kind, and a summoned unit leaves when the fight ends.
- `troop:` gifts reach only the stacks that leader leads. Today a drum adds a body to **every** stack; it must add one in all.

## 7. Splitting and joining

What the owner decided of this is in section 1. So is the row on orders. The rest of this section is the lead's proposal until the owner has said yes.

**Everything the player owns stands in some legion.** There is no reserve and no store: what does not march stays in camp as a legion of
its own, and eats there. A small party sent out is a small legion, by the same rules.

| | Rule |
|---|---|
| Split | Anywhere outside a fight, free. Any members, stacks or part of a stack. At most 10 besides the hero's legion |
| Commander | A member, or a unit **promoted** out of one of the stacks |
| Promotion | Costs souls, by the unit's price and level. It becomes a full unique actor with a name, at its stack's level, with gear, tree and aptitudes of its own, and of the lowest rarity: what the altar calls is rarer, with more traits and a higher cap of stars |
| Left alone | A promoted commander stays one. Its legion is simply another legion |
| Join | Where both stand in the same place. It goes back into a stack of its species as a **veteran**: it counts as a body, keeps its name, and can be called out again without paying twice. Stacks that join average their experience; if they chose different paths, one is chosen for both |
| Death | A promoted unit that dies is gone, in command or as a veteran. Veterans stand at the back of their stack and fall last, and the screen says how many bodies stand before them |
| Small | Under 80 bodies in all stacks of the legion together, units of tier 1 to 4 need no commander and obey fully, led or not. Tier 5 and up always ask for their mastery, and without a leader have 25%. 40 and 39 are small; 40 and 40 are not. Without a leader it has the 8 stack places only |
| Orders | As fleets are led in Endless Space (owner): one turn is one day, and in it the player plays all their legions, in any sequence, and may take one up again. A long path and standing orders go on by themselves; then the player ends the day. No legion thinks for itself. The day and the movement are the map plan's ([keepverse-world.md](keepverse-world.md) 4.1) |
| The list | All legions in one list: where each stands, its size, who leads it, what it is doing. Splitting and joining are done there, between legions that stand in one place |

## 8. Who joins, and how they grow

The old design decided most of this in detail. **It is taken as it stands** and its numbers are the starting values; nothing is cut because it
is much. What changes is only what needs land, which a band of nomads has not.

| | Members | Stacks |
|---|---|---|
| Come from | the altar, promotion, a survivor | the altar, as bodies of one species; the road |
| The same again | stars, by fusion | more bodies |
| Grow by | level, gear, tree, bond, stars | experience, the tree of their species, one of two paths, legion gear |
| Lost by | a wound left to grow worse; the player's choice; a promoted one simply by dying | dying |

**Taken from the old design** (documents under `docs/architecture`, tuning under `gk-core/data/tuning`)

| Mechanism | As it was decided | Wave |
|---|---|---|
| Altar | Ten rarities with shown rates; a sure Heirloom by call 25 and a sure Sunwoven by call 55, likelier from 41; ten at once with a floor; a rite that leans to one element; a rare shining kind (`summoning.v1`) | L2 |
| Pact | Loyalty from 0 to 1000 in five ranks, each stronger than the last; below the floor it will not march; wins raise it, losses lower it, a ritual mends it; five characters: loyal, stoic, proud, calculating, feral; places for members at a rising price (`contracts.v1`) | L3 |
| Patron | One member whose element colours the legion; changing it costs souls (`patron.v1`) | L3 |
| Wounds of a member | In tiers, each weaker; healed by rest and care; a grave one left alone grows worse and can kill. Then its gear lies where it fell and can be fetched (`deployment-hierarchy-ideal.md`) | L3; fetching with the map |
| Fusion | Stars to 10 with the reward tied to the cost; recipes found by trying; one trait chosen and the rest from the parents; rarity raised once; shards and six essences (`fusion.v2`) | L4 |
| Experience of stacks | Won only in fights with a leader; joining averages it, and losses thin it (`creature-scope-ideal.md` 7) | L6 |
| Passive tree of a species | Shared by every stack of that species (`creature-scope-ideal.md` 5.2) | L6 |
| Two paths for a stack | One of two upgrades; changing later costs more each time | L6 |
| Survivors | A stack that came near death, lived and levelled may, rarely, send one body up to unique, for nothing. Drawn from the seed after the fight (`creature-scope-ideal.md` 8) | L6 |
| Legion gear | Fixed pieces in tiers, no rolls, sets or sockets, weaker than a hero's; a stack of 30 wears 30, and the fallen take theirs with them. Made in camp and bartered for, where it was made in buildings (`legion-build/spec-legion-equipment.md`) | L6 |
| Standard | One for a legion, carried by a member, lost with its bearer | L7 |
| Traditions | Earned from what this legion has done, in ranks without a top | L7 |
| Doctrine | One for a legion: a gift in the fight, a price on the road (march, hunger, sight or load) | L7 |
| Cohesion | One element gains, three or more lose | L7 |
| Stances, standing orders | March, scout, hold, escort; an order that repeats itself | L7, on the map |
| War machines, tents, ammo carts | One of each kind, outside the 13 places (the owner's list) | L7 |
| A price for each further legion | On a curve, not a wall | in food, with nomad-band.md |
| Titles | A lasting one for a survivor | with the titles program |

Splitting and the old rule that a standard and traditions end with their legion fit together: the standard goes where its bearer goes, traditions
stay with the legion that keeps its commander, a new legion starts with none, and a legion joined into another ends. Joining is a real choice.

**Not taken, and why**

| | Why |
|---|---|
| Daily tribute and loyalty that decays by the day | The owner's own law for summoning: no chore, no punishment for being away. Food on the road does that work |
| Bearers as a role | The owner ruled since that anyone can carry |
| Raising from sectors, loam supply, buildings | They need land. They wait for the age after this one |

- **Souls** come from fights. Rivals for them: call, refill, promote, fuse, a place for one more member, a ritual.
- Loading a save changes no call. No real money, no real time.
- **Few species, about 10**, each deep: the mechanisms are many, the records are not. The 8 drawn units are the spirits of soldiers; wild
  creatures of the map plan are units like any other and can be called too.
- **Nobody is ever stuck.** Camp always has a few plain bodies for free, and a lone hero can win a Safe contract.
- Where souls and recruits come from is a port, so that the map and the road can add sources. Each member and stack says where it is.
- **Levels have no hard end**, as the old design ruled. The loop stops at 10 for its first release; L5 opens it, and then 100 Might is a real number.

## 9. Hard rules

1. Every number of an actor comes from the ActorHub: aptitudes, mastery, control, bond, stack gear. No one composes beside it.
2. Nothing but its species changes what a body asks. A test raises a stack to the last level in the best gear and finds the same number.
3. **No system waits for another or names it.** The legion depends on `Keepverse.Actor` and its own ports, never on `Keepverse.Rpg`, on a
   combat rule, or on a list of aptitudes written in code. A thirteenth aptitude would be a record.
4. Prices, shares, orders, rates and recipes are records in the pack, in the legion's own files. One battle engine, no dice, every preview the real call on a copy.
5. Same seed and commands, same calls, same fights.
6. `Keepverse.Legion` holds mastery, control, altar, pact and fusion as pure functions. It never works out a stat or a fight.

## 10. Who else works here

Own worktree, never the shared checkout. Waves L1 to L4 add new folders only: `Keepverse.Legion` and its tests, its screens with their
fixtures, its files in the pack. They wait for nobody. L5 joins them to the game after W0 and W1 of the map plan
([keepverse-world.md](keepverse-world.md)),
because L5 and W1 both change the battle and go one after the other.

| Shared thing | Owner |
|---|---|
| What an aptitude does in a fight; the six pairs of defence and break | `combat-depth-debt.md`. Neither goal waits for the other |
| A fight with stacks on both sides | The map plan's W0, task 2. It must take 5 leaders and 8 stacks a side |
| The `board` folder and a field of any size | The map plan's W0, tasks 3 and 5. Radius 6 is asked for here |
| `load`, `slots`, food, wounds that last | nomad-band.md. Every member and stack eats and carries, so a large legion has its price there, not as a tribute here |
| Wild legions: where they stand, what they want, how far a party is heard | The map plan. The fight itself is the one of this plan |
| Prepared blows that keep their aim, leaving the field alive, losses carried out of a fight | Taken from the old design; rules of the one combat, built in the map plan's W1. Anyone may use them, and L5 finds them there |
| Several legions in one world, one day for all | Each has a place. The map and nomad-band's road keep them; splitting and joining are here |
| Wild units and their drawings | The map plan. They are records like any unit: price, tier, share, mind |

## 11. Waves

One wave is one branch per repository, one pull request, one playtest by an auditor who uses only the screen. L1 to L4 play on a
fixture, as every screen of the client can.

| Wave | The player can | Built |
|---|---|---|
| **L1 Lead** | fill 1, 4 and 8 slots, give stacks to leaders, overreach, split a party off, promote its commander, join again | Mastery, requirement, control, order of payment, splitting, promotion, veterans, the legion screen |
| **L2 Altar** | call members and bodies with souls | Souls, rites, rates and the sure call, the reveal, refilling |
| **L3 Bond** | know a member by name, and fear for it | Pact, characters, loyalty, patron, wounds in tiers |
| **L4 Fusion** | make the member they want | Preview, stars, recipes, inheritance, raising rarity, essences; changing a stack's species |
| **L5 Join** | take the whole legion into a real fight, and be disobeyed | The legion registers with the hub; twelve records; large field; commands; stacks that fight by themselves; `unruly`; enemies by the same formula; souls from wins |
| **L6 Veterans** | raise a stack they would hate to lose | Experience, trees of species, two paths, survivors, legion gear |
| **L7 Colours** | tell one legion from another | Standard, traditions, doctrine, cohesion, stances, standing orders, machines |
| **L8 One more** | not want to stop | First ten minutes, balance, sound, the dullest point of every wave fixed |

**L5 comes next as soon as the map plan's W0 and W1 are on `main`, whatever wave is running here.** If W1 grows long or stops, L5
does not wait for it. Systems that are deep and joined to nothing are what
this project suffered from before.

**If a wave grows too big, move a part to the next wave; do not drop it** (owner: the old mechanisms stay, unless one is too tangled and truly
does not fit). Never late: a warning before disobedience, the fixed requirement, saving, shown rates.

**L1 in detail**
1. `Keepverse.Legion` references `Keepverse.Actor` and nothing else. It is given the scores a host declares and answers with its channel, its
   per-point rules and its contributor.
2. `legion.json` in the pack: points of mastery per point, the share of each species, orders. The price is read through a port.
3. Mastery, requirement, payment in the player's order, control, `unruly`: pure functions, and the contributor that gives a stack its control.
4. Its tests use three made-up scores, not the twelve, so that the code cannot learn them.
5. Splitting and joining, as functions from one set of legions to the next. Nothing is ever lost or doubled by them: tested over random splits.
6. The list of legions, and the legion screen: commander and members behind, stacks in front, as they will stand. Drag to give a stack another leader; the price shows at once:
   "Mighty Dragon: 3 of 2, it will act alone every third turn".

**L5 in detail**
1. The legion registers its contributor, `mastery.*`, `unruly` and its per-point rule with the hub. The map plan's W0, task 4, opens `RpgRules` for
   that; the hub still refuses to start when a named system is missing.
2. Twelve records replace five. This is moving data, not new rules: 9 skills, 15 nodes, 6 affixes, 3 presets. Old saves open with their points
   given back. Three postures of four on the creation, hero and tree screens.
3. The balance test of the real pack runs again: Even won 85-99%, Bold 45-75%.

## 12. Evidence that closes the goal

1. **Played.** A fresh auditor, from a new save with only the screen: fights, calls, leads, overreaches, sees the disobedience coming and says
   why, fuses, fights harder. Pictures. The dullest and the ugliest point were fixed and played again.
2. **Joined to nothing it should not know.** All legion tests pass with no aptitude having an effect in a fight. One effect is then added, and
   `git diff --stat` shows no file of `Keepverse.Legion`.
3. **Mastery.** The owner's two examples give ten and none. A stack at the last level in the best gear asks what it asked at first.
4. **Overreach never pays.** At 2 and 4 times what can be led, no build wins more often than at 1.
5. **Alone and together.** A lone hero with 8 stacks and a full legion both win Even contracts 85-99%.
6. **Two members, one fight,** two clearly different courses.
7. **Altar.** 100,000 calls match the shown rates and nobody passes the sure call. Over 50 fights souls neither pile up nor run out.
8. **Length.** A full fight takes no more than twice the commands of today's.
9. **Clean.** Every screen mounts in an empty page. Merged, pushed, branches deleted, `git status` clean.

## 13. Measured before writing

Greedy player on a throwaway copy of the real rules, heroes of level 5. A hint, not proof.

| Question | Found | So |
|---|---|---|
| Can the engine hold 12 against 12? | 8 fights: 7.4 rounds, none ran out of rounds, 1 ms a command, 110 ms at worst | Size is not a problem for the machine |
| And 13 against 13? | 16 fights each: 198 commands, 5.9 rounds; 12 against 12: 211 and 7.4 | One more leader does not lengthen a fight |
| Can the player? | About 208 commands a fight; today about 28 | Stacks fight by themselves |
| Does overreaching pay when nothing punishes it? | 4 times the bodies: won 13% and 23% became 83% and 93% (40 fights each) | It must be punished |
| How hard? | Blows x control: 13% and 18%. Its square gave nothing more | Linear, and disobedience comes on top |
| What does one more stack do? | Three stacks of 3 instead of one: Bold won 94-100% instead of 68-78% (50 fights each) | The enemy must grow by the same formula |
| Can one lead while no aptitude does anything in a fight? | On the real hub: Might 100 leads ten dragons, twelve with a belt of 20%. Adding dodge afterwards changed no legion code | Nothing waits for the combat debt |
| Does a hero live among dozens? Level 10, Even, 30 fights each | Bodies x5: the hero fell in 96% of fights and 6% were won. Letting only 6 bodies strike one helped too little: it fell in 73-86% | One body is not enough |
| And with the weight of a stack? | Bodies x5 and x20: the hero fell in none, won 96-100%, dealt 77-88% of the damage; today 3-6%, 93-100%, 70-81% | `stature` keeps today's balance at any size |
| Does the scale fit? | One aptitude raised alone gives 400 at level 1, 1600 at level 5, 3100 at level 10 | `cost` x 20 |

## 14. Risks

| Risk | Answer |
|---|---|
| Built apart, never joined | L5 jumps the queue the day the map plan's W1 is on `main`, or sooner if W1 drags |
| An aptitude that only leads feels empty | The sheet says so plainly; species that ask for it make it worth points from the first day |
| Ten legions are ten times the work | None must be split; camp holds what is not wanted; small ones need no commander and no care |
| Small parties dodge mastery | Tier 5 and up ask for it at any number |
| Twelve numbers frighten a new player | Presets; three postures; one sentence each; the sheet shows only what has points |
| Losing troops spirals | Free plain bodies, a Safe contract a lone hero can win, 50 fights simulated |
| One best species per aptitude | Price by what it does in a fight; the balance test plays each species at equal mastery |

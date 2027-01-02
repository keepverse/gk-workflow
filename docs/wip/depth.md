# Bringing the depth back: master plan

Written 2027-01-02. The small game was built fast, and many of the owner's decisions were lost in it without a word. This plan puts them
back, one playable wave after another. **It restores; it does not design anew.** Delete this file when the last wave is done.

## What was lost

Five readers compared every old decision with the code. Their tables are in [old-decisions/](old-decisions/), one row a decision: what was
decided and by whom, where the old code is, what the new game does, and what stands in the way.

| Table | Rows | Kept | Made weaker | Lost, written nowhere | Owed by name | Overruled since | Documents disagree |
|---|---|---|---|---|---|---|---|
| [growth](old-decisions/growth.md) | 130 | 29 | 16 | 42 | 27 | 12 | 4 |
| [combat](old-decisions/combat.md) | 162 | 35 | 20 | 60 | 36 | 5 | 6 |
| [actions](old-decisions/actions.md) | 151 | 38 | 28 | 48 | 24 | 12 | 1 |
| [items](old-decisions/items.md) | 136 | 24 | 26 | 50 | 27 | 6 | 3 |
| [tree and the rest](old-decisions/tree-and-rest.md) | 110 | 11 | 18 | 44 | 26 | 11 | 0 |
| **All** | **689** | **137** | **108** | **244** | **140** | **46** | **14** |

Some decisions stand in two tables, so the true number is somewhat lower. "Owed by name" is little better than lost:
[combat-depth-debt.md](combat-depth-debt.md) names a mechanism and none of its rules, so whoever paid from it alone would invent them again.
Each table ends with what its reader did not read; look there before saying something was never decided.

## How every wave is done

1. **Vertical, and headless** (owner). A wave ends in a real fight and a real camp through `Keepverse.Server`, for the player and for the enemy, played in text. Something built
   that no fight reaches is not built: that is how the old engine came to have a guard nobody could raise. **No screen is made.** Whatever a mechanism lets one do is a command that can be
   tried first, and whatever one must know is an answer to a question, with its sources. The client's pages stay the summary they are and must only not break. What each wave owes in screens is in
   [depth-screens.md](depth-screens.md).
2. **Read the rows first.** Before a wave, read its sections in the tables and the documents they name. A row is restored as it stands, or its reason for
   not being so goes into the commit. When it is in the game its row is deleted; an empty table is deleted.
3. **All numbers in the pack.** A mechanism is a record: its channels, its shape, its order, its limits. Code knows kinds of things and no number and no name of content.
   A record with its neutral number leaves the game as it was without it, so each can be tuned, or switched off, alone.
4. **No balancing on the way** (owner). Old numbers are the starting numbers, and nobody fits them. Checked is only this: every fight can end, either side can win, the same seed gives
   the same fight, a preview is exact. Tests that hold a band of wins report and do not fail until the last wave. Then everything is tuned together with `tools/Balance`.
5. **The laws of `AGENTS.md` are newer than every old row**, above all: nobody grows out of thin air, each growth asks for its own things.
6. **A mechanism brings its first content, and no more.** Two or three records that make it felt on both sides, each crossing another system. An empty mechanism is not done; filling it up waits for V11,
   when every mechanism is there to be crossed.
7. One branch, one pull request, one playtest in text for each wave.

## The waves

| | The player can | Comes back | Sections of the tables |
|---|---|---|---|
| **V1 Growth is paid** | put experience into any of twelve aptitudes, as far as they like, and be worth exactly what they put in | Fixed price for a point, no highest; a level gives nothing; the experience of a fight is shared, not copied; every point feeds the body; twelve aptitudes in three postures with several sources for each general number; shares of species over twelve; stacks and enemies by the same rule; whole builds saved; beginning anew is priced | growth A, B, D, F, G, H, L |
| **V2 One blow** | see a blow miss, be parried, blocked or strike home hard, and build for or against it | **The engine opened**: steps of a blow, moments, effects, conditions, statuses are records; one depth for all chains; four classes of numbers; who decides stands outside the engine. On it the first pairs: armour that divides and Pierce; dodge and Precision; critical blows, Ferocity and Composure | combat 1, 2, 6; growth O |
| **V3 Hold the line** | raise a guard, draw the enemy onto it, and let someone fragile strike from behind | Pools as legal costs; poise in three parts, guard as a stance, riposte; answers that cost poise; taunt as a number; shields in layers, apart from health; reflection; being down and getting up | combat 4, 7, 10; actions E, J; growth C |
| **V4 Elements and afflictions** | choose whom to face by what they are made of, and cripple instead of kill | Six elements, bodies with up to two, the ring; weighted blows; resistance of the bearer in strength and duration; families of statuses; the 24; spirit as their pool; nerve | combat 3, 5; growth I; actions L |
| **V5 Skills that grow** | learn a skill, raise it through ten rungs, and have it become another kind of thing | A skill as a list of effects with receivers and conditions; ten rungs that buy structure; learning and raising for that skill's own things; skills that read and spend a state; several hits, channelling, whole sides; healing as its own number; then the **twelve auras** | actions A, B, C, D, F, G, H, I, K, M, N, O, P |
| **V6 Loot** | find two of the same thing and care which one is better | Values that roll; prefix and suffix; ten rungs that overlap; unique as a kind and not a rung; the fifteen places, two hands; **who has which places, and what wearing costs** (*Places for gear*); sets by number of pieces; carried charms; what is used up, and the belt; finds for somebody else | items 1, 2, 3, 4, 5, 7, 10, 12, 13, 14 |
| **V7** | | **Left this plan** (owner, 2027-01-02): the smith is a plan of its own, see [debt.md](debt.md) | items 6, 8, 9, 11 |
| **V8 Trees** | grow a way of fighting nobody else has | A tree for each aptitude with offence and defence in ten tiers; the dearer the more one owns, a sister's credit; deepening without end; trees of elements and statuses opened by use; a tree for each species; all paid with their own things | tree 1, 2, 3, 4, 5 |
| **V9 A worthy enemy** | recognise whom they face, place their people, and be answered | Named enemy builds; an enemy that studies and answers what it saw; bosses in phases; temper and steadiness of minds; placing before the fight; shooting as in Heroes III; building in a fight; formations; war machines and creatures on two hexes (from legion.md); ten difficulties | growth J, M; actions Q, R; combat 9; tree 6, 7 |
| **V10 A life** | be known for what they did | Deeds, titles, honours and curses that come of facts; camp skills, supplies, the oath; the story that teaches. **Feelings, grudges, renown and persons left this plan** (owner, 2027-01-02), see [debt.md](debt.md) | growth N, P; tree 6, 8, 9 |
| **V11 Filled, then tuned** | find in every place something that changes how they play | Content, with the crossings of [rpg-at-a-glance](../architecture/rpg-at-a-glance.md) as the list of what is still empty. Then everything measured and tuned together: no corner build beats all others, recovery under two thirds of an equal's harm, the limit of ten rounds gone, specialists and their groups worth their price | growth E, K; the owner's tuning principles |

**Why this order.** Everything reads the twelve, so they come first. Every later mechanism hangs on the engine, so it is opened once and early, and proven on real pairs
instead of alone. Guard needs pools, reflection needs shields, auras need pairs, pools and rungs. Gear and trees come after the mechanisms, because their records can only give
what exists: with five channels ten rarities would be ten times the same. Of sections split over two waves, each row goes where its mechanism is.

Combat 8 (time and turns) is part of V2. Tree 10 (empire, trade, worlds) stays buried or frozen as its rows say.

## Numbers by family, never by list

Decided by the owner, 2027-01-02. The old engine had 268 derived numbers, and 196 of them were 28 families written out seven times, once for each element. Dozens of elements are wanted; that way thirty would make 940.

**The rule: no number is ever made for one element, status, pool or kind of skill.** There is one number for each family, and a gift says what it is for: `{ "number": "power", "amount": 20, "for": ["Fire"] }`. Without
`for` it counts for everything. What nobody gives costs nothing, and a number for one thing is worked out when it is asked for. A page may still list "fire resistance": it asks.

| | Families | Was |
|---|---|---|
| A blow, `for` element, skill kind, near or far | power, defence · accuracy, dodge · crit rate, crit damage, resistance to each · penetration, absorption · amplification, reduction · parry: rate, strength, break, shred · block: the same four · reflection: rate, damage, resistance to each · shield: capacity, toughness, penetration, regeneration | 28, as 196 |
| A status, `for` category, one status, element | power, resistance · duration and its reduction · intensity and its reduction · immunity and its reduction · expose | 9, as 24 and open lists |
| A pool, `for` which one | most, what comes back, thrift, what restoring is worth | 4, as 24 |
| A skill, `for` its category | cooldown, effectiveness | 2, as 10 |
| The actor | move, speed, haste, places for skills, how it draws enemies | 5 |

About fifty with what the land, the legion and the band add. Gone with the levels: the bonuses that came by level and realm. Waiting for cultivation: the chance of a breakthrough.

**Nothing the elements could do is lost**, and it grows without anything being restored:

| | How |
|---|---|
| Resistance | A family `for` an element; penetration `for` the same one stands against it. It comes near to everything and never reaches it. Being immune is a rule of one item or species, not a number |
| A mixed element | A record: its parts in roots, as lava is 60 fire and 40 earth. A blow of it is split. Each part carries **its root and its own name**, so lava's fire part meets resistance to fire and to lava. Each part is matched and resisted alone, then they are summed |
| A body | One or two elements, matched by roots |
| Conversion | Moves the parts: "40% of your fire is ice" |
| Several at once | `for: ["Fire", "Melee"]`, which 196 numbers could never say |
| A new root | An element without parts. It is neutral to every root it names no relation to |
| Two that treat each other in a way of their own | One row that stands above the rule, as water on lava |
| Its own character | The status it brings and what it does to the ground, never a number of its own |

V2 brought the families of its three pairs. V4 lets a blow have parts, for only a mixed element needs them, and brings resistance, the roots, the mixes, the relations and the elements of bodies, and takes the last names of elements out of the code.

## Places for gear, and what wearing costs (V6)

Decided by the owner, 2027-01-02: **scores open places**, **one budget for the whole body**, and **places are universal**, called by each kind of body in its own way. The rest is the lead's, built on the old fifteen
(rows 1 to 9 and 97 to 102 of [items](old-decisions/items.md)).

**1. Only what one put in oneself opens anything.** Born and bought points count; what gear, auras and blessings add never does, neither for a place nor for the demand of an item nor for the budget. In other games a ring gives
the strength for the armour, and then the ring comes off: here it never counted, so taking something off can close nothing. The one way to lose points is to begin anew; then a place closes, and what is in it **sleeps** until the
points are there again. Nothing is ever thrown off a body. It is the rule the trees have too (D12).

**2. Places.** Five are open from birth; the others ask for one of two aptitudes, so two people open different ones. Six points open the first kind, more the rarer ones; the numbers stand in the pack.

| | Place | Its job | Opened by | Humanoid | Beast | Dragonkind |
|---|---|---|---|---|---|---|
| 1 | Main arm | the blow | birth | weapon in hand | tusk or horn caps, claw blades | fang and claw sheaths |
| 2 | Core | armour, health | birth | breastplate, coat | barding | belly scales |
| 3 | Head | not being stopped | birth | helmet | face plate | horn crown |
| 4 | Feet | moving, standing firm | birth | boots | iron shoes | hind claws |
| 5 | Great jewel | what one is about | birth | amulet | collar | breast gem |
| 6 | Second arm | shield, or a second blow | Bulwark, Might | shield, off hand | flank plate | wing blades |
| 7 | Ward | the shield that is not health | Vigor, Fortitude | pauldrons | neck and mane plates | back scales |
| 8 | Hands | how often, how sharp | Ferocity, Precision | gloves | foreleg wraps | fore claws |
| 9 | Mantle | elements | Composure, Agility | cloak | caparison | wing cover |
| 10 | Girdle | pools, and loops for what is used up | Focus, Vigor | belt | girth | tail girdle |
| 11 | Senses | hitting, seeing | Precision, Pierce | lens, mask | blinkers, ear caps | eye stones |
| 12 | Infusion | what a blow leaves behind | Ferocity, Onslaught | oil, runes on the weapon | venom ring on the fangs | breath stone |
| 13 | Retinue | those one leads | Retribution, Composure | horn, banner | bell | chain of office |
| 14, 15 | Small jewels | fine tuning | any at 20, any at 40 | rings | ear and tail rings | horn rings |

- **Frames** are records: a name for each place, and which places a body of that frame does not have. Three to begin with; *rooted* (plants) and *bodiless* (spirits) come when a species needs them. A species names its frame.
- An item says for which frames it is made. Jewels, infusions and banners fit all; a breastplate fits no gryphon and barding no cleric. What does the same job has the same budget and the same affixes on every frame, so no frame is the better one.
- A weapon for two hands takes the main and the second arm, and is worth both.

**3. What wearing costs.** One number for the whole body, *what one can bear*, and every worn thing takes a part of it: the more the bigger its place and the rarer it is. A species brings a base, and every point of every aptitude adds
a little. Many places with modest things, or few with splendid ones: a broad build opens much and a narrow one fills little richly. What does not fit any more cannot be put on; if the number falls, the last thing put on sleeps first.
- Something splendid may also keep a part of a pool, or ask for upkeep while it works, and sleeps when it is not paid (99, 100). Now and then a find asks nothing at all (101).

## Where it stands

- **V1 is on `main`** (2027-01-02). One rule for everybody on the board, nameless bodies and enemies too: born with twelve points, and every one after that bought at the same price. Two of a kind who
  have paid for nothing are the same, whatever their level; a test holds it. A node costs goods of the creature or place it is about and is never paid for twice. A fight teaches one amount, by what fell in it.
  *Learned:* at first what a fight taught rose with the level nearly as fast as the enemy did, and a hero was level 8 after five fights. Giving nameless bodies scores made a fight
  a third slower to compute; the hub finds the gifts of a number at once now.
  *Mended the same day:* contracts followed the hero's level, the hero learns fast and the band that marches is new, so Even fell from 93% won in the first five fights to 20% in the last five.
  A contract is now written for everybody who marches: a level (the points of all of them, weighed by what each costs) and so many bodies of that level, gear counted; Safe, Even and Bold bring 40, 60 and 80% of it.
  Played by itself, four tales of 25 fights each, Even wins 90, 100, 85, 80 and 95% in its five stretches, and the band grows from 5 to 21 bodies. Measured again by the
  legion's `campaign`, which uses all the camp offers, in fights won: Safe 100% for 25 fights and 87% by the fortieth, Even 100% falling to 78 and holding there for fifty, Bold 77% falling to 57.
  Safe grows the legion (86 bodies, a hero of level 9), Even grows the hero (25 bodies, level 14), and who takes only Bold stays with 2 to 4 bodies: a way to play for loot. To be looked at with V6.
  *Learned:* a strong band of a low level asked for more kinds of enemies than that level has, and the board was drawn for ever; no contract asks for more kinds than may stand together now, and a test holds it.
  *Left:* learning a skill is still free once its scores are there (V5). The tree keeps its five arms, moved to five of the twelve (V8). Made and bartered gear still takes the hero's level (V6).

- **V2 is on `main`** (2027-01-02). Done: the steps of a blow, the effects, the moments and the questions are words that a system brings, every chain has an end, a battle runs on a clock, and chance decides some blows.
  *The clock:* a round is 1000, a speed of 10 takes things as long as they say, walking takes 250 and a Main 750, and no turn less than 500, so who does less acts again sooner. What lasts is counted in rounds from the moment it is
  given; burning, healing and the ground do their part at the end of a round, for the quick and the slow alike. Who is slowed while waiting keeps what was done. Frozen is a round in which nothing gets done, and then a round in which
  it cannot happen again. Speed is a share now: a point of quickness gives 2%.
  *Learned:* a status that is for one walk or one blow must end with that turn and not with a time, or it is wasted on the slow and counts twice for the quick.
  Ten fights of four tales each by itself: Safe 100 and 100%, Even 65 and 95%, Bold 75 and 95% in the first and second five. Without the clock Even was 90 and 100%.
  *Chance:* a step of `blow.json` says who has the number, what stands against it, how often at most, what is left of the blow, and whether it is rolled with pity or fills a measure. What is over the other's number counts and comes near to the most
  without reaching it, so without points nobody dodges or strikes home. A stack has one try for each body that gets at the other. Three pairs are in: dodge and accuracy (Agility, Precision); striking home, how often and how hard (Ferocity, both
  against Composure); armour and piercing. Armour divides now and is measured by the blow it meets, so it keeps its worth at every level. Whoever evades or strikes home can answer that, which no record does yet.
  *Nobody sees a roll beforehand:* previews, forecasts and the minds of both sides think with what it comes to on the whole, and a preview says what may happen, how likely, and whether it is sure.
  With both, Safe is won in 100 and 95%, Even in 80 and 65% of the first and second five fights (20 fights for each number, so it swings).
  *What each side knows:* who hides is in no page, aim, order, forecast, event or thought of the other side, and the fight is not over while they are there. Whoever walks into them stops and has found them. Hiding is a status with the tag `Hidden`, and a
  status can name the moments that end it (`endsAt`: it acts, is touched, is found, somebody comes to stand beside it, its ground turns). Both sides are blind alike. No record of the pack hides yet: the Mire Lurker may come.
  *Costs:* a skill names what one body gives for it, from any pool (`costs`); less than nothing is what it gives back. All is asked for before any is paid, and it is paid when the skill is done, whatever comes of it. Who runs low is weaker at once.
  The time of a round gives back (`inFight`), not the turns, and what is left goes home with them. Nobody gives their last health unless the skill is `deadly`. Focus gives thrift. No record costs anything yet: the amounts are piece 4 of nomad-band.md.
  *Left for content:* records that answer a dodge and a blow that struck home, and the first who hide.

- **V3 is on `main`** (2027-01-02): block, reflection, a held guard with taunt, the guard of a leader, Wards in layers, getting up once, a tale begun alone, and the skills Raise Guard, Find the Gap and Help Up.
  *Measured at its end* (by "auto", 100 to 120 fights a line, first and second five of ten): a band on Even 86 and 88%, the same without the guard of a leader 86 and 86%; alone on Safe 65 and 62%, on Even 38 and 57%. So V3 neither breaks nor changes who wins.
  **Hardly anybody would notice it:** in a fight of 20 blows, 3.3 are given back, 0.6 blocked, and a dodge, a blow that strikes home and the guard of a leader come once in ten fights each (`balance habits`). The aim for the guard was once or twice a fight. The last tuning
  begins here: what a point gives in each pair, and how much a leader has to lose before somebody steps in.
- **V4 is on `main`** (2027-01-02): six roots, mixes of them, bodies of up to two elements, strong and weak by 25%, resistance with breach, conversion, and afflictions that are borne with spirit. No element is named in the code; a test brings lava by records alone.
  In the pack: Poison (earth and dark) and Lava (fire and earth), Mired, Dazzled, Gloom and Poisoned, four skills, resistance and conversion on gear, and answers to a dodge and to a blow that strikes home.
  *Left for V11:* more of the 24 afflictions, and things that spread. Nerve goes to the plan of persons, for it is how somebody feels.

**V4 is done when** an element nobody thought of today, with its resistance, its matchups, its status and its ground, comes into the game by records alone: the diff shows the pack and no code.

## The guard of a leader (V3)

Decided by the owner, 2027-01-02. Nobody sends the king out first: a stack that a leader leads and that stands beside them may take a blow for them. It holds for both sides, and every forecast shows it.

- **When:** the blow about to land would bring what the leader lost *since their side last acted* above half of their greatest health. So whoever is whole does not die before their side can answer, be it by one strong blow, a quick enemy or a pack. Who is wounded already stands there at their own risk.
- **Limits:** once a fight, more by gear or skills and three times at most, three rounds apart. Not by a stack that is staggered, frozen, blind or does not obey.
- **Strength decides how much they stop, and numbers do not replace it** (owner): a leader may outgrow their guards until these are useless, and a thousand weak bodies do not stop what strikes a hero of level 300.
  With `q` = the health of one body / the blow as it would reach that body, and `n` = the bodies that find room in the way, six at most: **they stop `min(1, n * q * q)` of the blow.** The rest reaches the leader. Levels are not asked, for a level gives nothing by itself.
  Below a tenth nobody steps in: no body is lost for nothing and the use is kept.
- **Going alone is a way to play, and this opens it** (owner, 2027-01-02): all that one has goes into oneself, and nobody is missed who could not have helped. It is also the ground for cultivation, where one body grows without end and what is spent on
  a legion is at last wasted. So no later mechanism may take for granted that a leader has stacks, and each wave is also played by somebody alone. What a legion does better has to be something else than standing in front of a god.
  **Being surrounded is the price of it** (owner): nobody who goes alone is given anything for having no friends. Wide blows and ways to get out are there to be built for, and cost what they cost everybody.
  *Where it stands before V3* (2027-01-02, by "auto", four heroes, Safe only): 13 of 24 fights won, and 13 of 20 without each one's first, which was still written for hero and stack; nobody dead for good. With a full band the same player won 10 of 10. Few fights, so a starting mark and no verdict.
  *On the branch `v3`, where a tale can begin alone* (12 tales, 60 fights for each number, by "auto", `campaign --alone`): Safe 70% of the first five and 65% of the next, Even about half at level 3 to 6. With a band on the same branch: Safe 100%, Even 90 and 98%.
  Nobody raises a guard by themselves yet, for the minds learn it after `breath`, so this is the mark for the stance to beat.
  *To be built with V3:* whoever begins a tale may choose to have nobody march along, so that the first board is written for one. A board that hangs is not written again when the band changes: else sending a stack away and back would draw new contracts for nothing. The next board follows who marches then.
- **Five ways past it are required:** push or pull the guards away; bait the use with a lesser blow; stagger, freeze or blind them; burning and bleeding, which nobody takes for another; a precise blow, weaker, that goes past them.
- All of it is records on the steps and moments of V2, and Take the Blow and the old Guardian become records of the same thing. The numbers are starting points, to be measured: almost nobody dies from full health in the first round, and who plays an assassin wins at most 5 points less often.

## Settled by the lead

Where two decisions clash, or the newest law leaves a gap. The owner may overturn any of them.

| Question | Answer |
|---|---|
| How do two scores without a highest meet? | By their ratio, not their difference: equal stays equal at any height, and whoever put in ten times as much is far ahead. Shape and scale stand in the record |
| What does experience do for a nameless stack? | The same as for anyone: it buys points, spent by the share of its species. So a level gives nothing to anybody |
| Who gets the experience of a fight? | One amount, shared by part taken; the player may pass the shares of their own people on to one of them |
| Who feeds health and pools? | All twelve, by different weights, none with nothing (owner, 2026-08-25). Vigor most |
| Who breaks what? | By the names: Pierce armour and shield, Onslaught guard and reflection. The table that was measured otherwise is a starting point for V11 |
| Six elements? | Six **roots**: Fire, Frost (ice), Storm (air), Earth, Light, Dark. Iron has no element. Dozens more are mixes of these (owner, 2027-01-02), see *Numbers by family* |
| Does an element always bring its status? | As today, but the element's record says so and the bearer may resist |
| Once for a stack, or for each body? | Burns and bleeds by body, as today; control once |
| May gear give aptitudes? | Yes, from high rungs (owner). It is paid for as gear |
| From which rung are there uniques? | Any. They are a kind, made by hand |
| What are skills and nodes paid with? | What comes from the creatures and places they are about: one becomes what one hunts |
| What is beginning anew paid with? | Souls, dearer each time. It makes nobody stronger, so the law does not forbid it |
| Aura of Focus | Turns inward, as the owner decided on 2026-08-30 |
| Does a skill from gear take one of the five places? | A unique's does (owner, 2026-09-05) |

## Time and chance

Both decided by the owner, 2027-01-02.

**Who is twice as fast acts twice as often.** Otherwise a build on speed is worth nothing, and an engine meant to serve real time as well would break. In Baldur's Gate 3 speed only orders the turns, for its fights
are short and other things give more actions; Heroes V and Honkai: Star Rail let the fast one act more often, as the old design did: `next = now + cost of the action / speed`. So a heavy blow also takes longer than a light one.
- **Everything is counted in time and nothing in turns:** burning, cooldowns, what comes back of a pool, how long a status lasts. They pass alike for everybody, and who is fast only *acts* more often in the meantime.
  If they were counted in the bearer's own turns, speed would be worth everything at once. It is also what real time needs: a fight by turns is then only one way to let the clock run.
- How far one goes (`move`) and how soon one acts (`speed`) stay two numbers.
- The order that is shown is worked out from the clock, never kept beside it.

**Chance is rolled, with pity**, and there is a sure way beside it; the record of a mechanism says which.
- *Rolled with pity:* the chance begins lower than it says and rises with each failure until it cannot fail, so that in the long run it comes exactly as often as it says (Warcraft III and Dota 2 do this). Nobody fails ten times at 50%.
- *A meter:* it fills by the same rate and then surely fires.
- The count is kept by whoever has the chance, the striker for a critical blow and the struck for a dodge, for each mechanism apart, and only for one fight.
- Rolls come from the seed of the fight and the place in its story: a save that is opened again changes nothing.
- **A preview never tells the roll.** It shows what can happen and how likely. What is sure is shown as sure: a meter that is full, pity at its end. No mind of the other side sees more than that.

## With the other plans

- **legion.md**: hands over aptitudes, points, auras and the rest of L5; its five places for skills and its pacts, wounds and fusion stay as built. V1 touches `Person`, `Stack` and the contract's price.
- **nomad-band.md**: pools are one mechanism. Who comes first, B2 or V3, writes them as records for all six; the other adds rows.
- **keepverse-world.md**: what creatures leave, and where, is the price list of V5 to V8.
- **Battle**: V2 has closed (2027-01-02). The Mire Lurker may come, for each side has a view of its own and a status names the moments that end it; stamina may be spent in a fight, for a skill names its costs.
  V3 works in `Keepverse.Rpg/Battle` next: records and questions are open to all, a change of the engine is spoken of first.

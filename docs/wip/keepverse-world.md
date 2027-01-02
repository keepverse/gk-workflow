# Keepverse World: a living land

Master plan, written 2027-01-01 and rewritten the same day: first after five audits of the old work, then after the owner's
ruling that there is **one fight, legion against legion, and nothing beside it**. Nothing of it is built. Delete this file when the
goal is met. Only the next wave is planned in detail: after each wave, play it, then rewrite the rest.

## 1. Goal contract

**Outcome.** A player leads a legion out of camp onto a map forged from a seed, reads where wild creatures will be, changes the
land to get at them, and fights them on that land. Their parts make gear that opens the next place. The legion leaves, time passes, it
returns, and the land has moved on.

**Where it sits.** This plan is what happens **inside one land**. [nomad-band.md](nomad-band.md) is what happens between
lands, and what the band carries and burns; its section 8 says who owns what the two share. [legion.md](legion.md) is who marches, who
leads, and what the one fight looks like with full legions in it.

**How we work: creative mode.** The lead has full say over mechanics, names, look and order, and delivers a finished game.
For a large choice, sketch two or three truly different directions, then pick. Ask the owner only to change the vision.
**Start from the old design** and take its mechanisms; something new is made only where it has nothing (owner).

| In | Out |
|---|---|
| Wild creatures with habits, parts and crafting, land that can be used and destroyed, quests read from the land | The story engine and god mode (only its door is kept) |
| World-forge: every map from a recipe and a seed | Hand-made maps, a map editor |
| GM machine and sim engine: shallow, driven by data | Deep simulation |
| A modern, readable screen in the look the game has | Holding land, empire, loam (the owner's decision: this release is the nomad age), multiplayer, real VCMI |

## 2. The promise

**Your build opens the land, and the land changes your fight.** And from the audit: **fighting wild creatures must be fun before
there is a map.** If they are not worth a fourth fight on the battle screen, no map will save them. So that is built first.

One outing: thirty Boars in three stacks hold the valley. They drink every third day, and today is the second. You could follow their trail, but you
go to the ford instead. They see you late. They lower their heads along a line of hexes, and you step aside; they hit the boulder and stand there
staggered. Eleven are left when they make for the thicket. You may catch them today, six Spearmen short; or burn the thicket first and lose the hides;
or let them be, and next month there are thirty again.

## 3. Wild creatures

### 3.1 One fight
**There is one fight: legion against legion** (owner), with at most 1 hero, 4 commanders and 8 stacks on each side. Going after
creatures has no mode, no rules and no name of its own.
- **A wild creature is a stack of one body or more.** Wild legions are mostly stacks with nobody to lead them. Thirty Boars are three stacks; a
  Wyrm is a stack of one. Count does the scaling, so no creature gets a health of its own to suit the party.
- **The dead stay dead, on both sides.** What is left of a wild legion may ask to join, or still stands on the land, as many as it was, and breeds
  again with time. Going after it is simply another fight, with what each side has left.
- **One wild count is split into stacks when the fight starts**, as in VCMI (`CGCreature::getNumberOfStacks`): when it is the stronger it
  comes from many sides, when it is the weaker it huddles. Starting values by the strength of the one who comes over its own: under half 8 stacks, under 1 6, under 1.5
  4, under 2 3, more 2; never more stacks than bodies. The count itself does not change, and the screen says the number before the fight.
- **Rout is not leaving.** A beaten legion that still has someone alive falls back the way it came and loses a day (the old `FallBack`); one that
  was ordered off the field keeps its day and its orders. Wild ones fall back towards home.
- **A stack that walks away from its legion** ([legion.md](legion.md) 5) stands on the land from then on, with its gear, like any wild legion: neutral or
  hostile, to be talked back or fought. It has no home, so it roams.
- The fight's form with full legions, its field and its commands belong to [legion.md](legion.md).

### 3.2 What the one fight gains
All of it is for anyone on the board, and all but the last row was decided in the old design. Damage steps are not touched (dodge, crit, parry,
poise and elements are `combat-depth-debt.md`).

| Gain | In the old design | In the new game today | Wave |
|---|---|---|---|
| **A prepared blow keeps its aim.** It is shown on its hexes when prepared, and lands there on the next turn, on everyone in them | `Commitment`: early or late bound, a field of the action's record (`battle-tempo/spec-commitment-binding.md`), "what gives a slow, telegraphed action its downside" | Only the Seraph's mark (`DelayedHit`). The rest choose again after you move, so stepping aside rarely helps | W1 |
| **Leaving the field alive** | `Retreated`: a coward below a quarter of its health leaves with no death; an order from the player is "the same flag from a different source" (`party-dungeon-ideal.md`) | A fight is only won or lost | W1 |
| **Losses and statuses carried out of a fight** | `DelveCarry` | Everyone starts whole | W1 |
| **Concealed** in water, brush or smoke: ripples on two hexes, so a preview stays honest | CONCEAL, a verb of its own, to be taken up again "after fog exists" (`base-defense-ideal.md`) | - | W4 |
| **A charge that ends at stone** staggers the one who charged, and breaks the stone | Not there. It is the rule for being thrown at stone, read for one more case | Stagger from being thrown | W1 |

### 3.3 Reading, not following
Following arrows is dull. A wild legion walks a real path, and its days have a round: where it feeds, where it
drinks, where it sleeps, each in its turn. A sign on the ground is true and has an age and a direction. The compendium records each habit once learned,
for good. The choice is to go **where they will be**. Trails are for when you know nothing yet.

**What they do when they meet you** is the old table for wild things: eager, open, wary or hostile, moved by how strong you are
beside them and by what this very legion remembers of you, never by what befell another; then they **join, let you be, flee or attack**. How far off they notice you
grows with the size of your legion: the other side of sight, one number.

### 3.4 The first five
Few and deep. Each is a species like any other, so it may be a hero, a commander or a stack (owner; [legion.md](legion.md) 6), and can be called at the
altar too. The old score places it on the old ladder of ten threats.

| Creature | Comes as | Wave | In the fight | On the land |
|---|---|---|---|---|
| Bramble Boar | dozens | W1 | Prepares a charge down a line | Lives in brush, drinks every third day |
| Gryphon (drawn) | a few | W4 | Flies over ground | Out for two days, then home to its nest, over every gate |
| Mire Lurker | several | W4 | Concealed; freezing the pool or shocking the water answers it | Pools and fords |
| Ash Hart | a small herd | W5 | Leaves early: a puzzle of cornering | Comes only to burnt land, so you make its home |
| Quarry Wyrm | one body | W6 | Breaks the ground along a whole line, under friend and foe | Goes through stone to the nearest herd and eats from it; what it broke stays open |

**What makes a wild legion harder**: its threat, its count, its level, and better ground. Never a smarter mind
(the owner's ruling, `combat-ai-ideal.md` D2).

**How enemies grow** (owner, 2027-01-01): with the story, with the player, and **by fortune**. Never as the result of a fight.
- Level at birth comes from the chapter reached and the player's level; count comes from the place (5.4) and is **never fitted to the legion that
  comes**. The player goes where the gain pays for the loss.
- **Fortune is chance in the world, not a reward for winning.** A moon cap grows by the ford, a star falls on the hill, lightning wakes
  an old spring. Creatures whose path meets such a thing may take it, by a roll. Then one body of the stack becomes unique, as a promoted
  unit does in legion.md: a name, a trait everyone can see, and a commander's place, never a hero's. Its part is a finer one.
- **The player can get there first.** Take it, guard it, use it as bait, or let them have it and go after something better. The same
  thing gives a creature and a band different gifts.
- At most one fortune for a wild legion, and two such legions in a land. Signs tell of it before they are seen.
- The roll knows the seed, the land, the stack, the thing and the day, and **nothing about any fight**. What a fight leaves behind is never
  a fortune for another creature, so no fight changes another enemy.
- Creatures react to what is in the land now: smoke, scent, a large legion. Standing among enemies is the story's business, in another mechanism.
- Enemies that mock a defeat are owed to the story engine. What we build now is the record it will read (5.5).

### 3.5 Parts and gear
- **A part comes only from its species** (owner). Two for each. Strongholds may not barter a part you have never won.
- **Bodies that fell give the parts, and how they fell decides which**: a part's record names what spoils it. Fire spoils the hide.
- **Gear from parts gives a rule, not a number.** "Your dash breaks stone." More push and more movement exist already.
- **Gear climbs.** A finer part improves the item you wear; no dice, and the result is shown first. Each thing made is the tool that wins the finer part:
  the Tusk Ram runs bodies down, and only those leave split tusks, which make it the Split Ram; the Coat makes them bleed, and only those leave bled hides.
- **A set made from a species is enhanced with that species' material** (owner, 2026-09-13). W6 begins it with two worn pieces.
- Crafted items are marked and never drop from contracts, where luck lives. Craft wherever the band camps.
- **No species' rewards are best for everyone, and none can run out for good.** Two tests, in the same wave as crafting.

### 3.6 Who comes along
Any legion the player splits off ([legion.md](legion.md) section 1), and **no rule here limits it**. Size has its price on the land: a large
legion is noticed from far off, and weak creatures flee from it; a few who creep come close. The screen shows how far this legion is noticed, before it
sets out and while it walks. Zones near camp are weak enough for 10 to 80 bodies, where no commander is needed; deep ones ask for full legions.

## 4. The land

### 4.1 The page
Hexes, pointed side up as in battle, in offset rows so that they map one to one onto a square grid. **Start at 32 x 20**:
it fits the camera whole, and a smaller land is denser. The size is a number in the recipe.

**One turn is one day, and in it the player plays all their legions** (owner; as in VCMI and the Endless games):
- **Each legion has its own effort for the day**, less under a heavy burden. Every hex and every work has a price in effort, and that is the
  one cost of doing things. Once the stamina pool of nomad-band.md exists, effort is also paid from it.
- **Any order.** Move one legion, look at another, come back to the first. Nothing else moves meanwhile, except creatures that have just
  noticed you, which answer at once.
- **A far path keeps its order**: it goes on by itself at the end of each day until it arrives, or something new is seen.
- **Standing orders**, so that many legions are no chore: rest, guard this place, creep, work until done. A legion does nothing it was not
  told; there is no mind behind it. The old specs decide the rest (`legion-build/spec-standing-orders.md`, `spec-escort-stance.md`): orders are of a closed set of
  kinds and go in as ordinary commands; an order given today wins over a standing one; a blocked order waits; an escort never outruns its charge.
- **The player ends the day.** Waiting orders run, then the land takes its turn: creatures, laws, then the GM for the new day, and effort is
  full again. The button says how many legions still have something to do, and goes to the next one.
- **A fight costs effort like any other deed**, a third of a day, so those who left the field can be caught the same day, if they did not run far.
- Morning to evening is how the page is lit as a legion spends its day. It is for the eye and changes no rule.
- Splitting and joining happen in the same list, where legions stand in one place; [legion.md](legion.md) owns the rules.

A land with a legion in it lives day by day; a land without one catches up when somebody comes. The day is also VCMI's own unit, so a map
shown through it keeps the same count.

**Sight.** A number from the hub. Brush, stone and heights block it. **Creep**: twice the effort, twice the
sight, and creatures notice later. Ground crossed is ground seen.

**Memory.** The player sees what they believe: land stays drawn, creatures do not. A faded hex says "seen two days ago", never
an empty gap that reads as safe. A glance does not erase what a closer look taught. A new land starts with a few rumours
and three landmarks in pencil, never fully dark.

### 4.2 Ground and things
**Ground** is what covers a hex; **a thing** is what gives, opens, holds or remembers. They do not double each other: brush
burns as ground, and a thing on it only reacts.

Ground uses the same records and the same element table as the battle (`grounds.json`, `elements.json`). The map adds to each
record how long it lasts there, in days, and one new ground, **ash**. Ice melts in two; ember burns one and spreads; ash grows
back to brush in days.

A thing is a record with states, never a class:

```json
{ "id": "thing.nest", "name": "Nest", "start": "whole",
  "states": {
    "whole":  { "on": [ { "with": ["pull"], "to": "robbed", "gives": ["good.egg"] },
                        { "with": ["Fire"], "to": "burnt" } ],
                "beside": { "thing": "thing.warm-spring", "after": { "days": 2, "to": "brood" } } },
    "robbed": { "after": { "days": 6, "to": "whole" } } } }
```

`on` is the player, `after` is time, `beside` is another thing, `gives` is the reward. A fortune is a thing too, with one more field,
`finds`: which creatures may take it, by what chance a day, and what it makes of them. A thing with no verb fails when content
loads. Two or three uses of `beside` are enough to make a land worth trying things in.

### 4.3 Verbs come from what the band can do
`with` names tags of an action the hero or the troops really have, and also its `push`, `pull` and shape, because tags alone
would let a bow pull like a hook.

| Verb | From | What it costs besides effort |
|---|---|---|
| Burn | Cinder Sweep, an ember staff's Strike | Your cover, the hide, and smoke that every creature in the land sees |
| Freeze | Rime Lance | It melts: the way may close behind you |
| Shock | Forked Spark | Strikes everyone in that water |
| Smash | Shoulder Charge | The stone you could have used in the fight |
| Pull, Leap | Hookline, Slipstep | For rewards and short cuts, never the only key |
| **Work**: cut, dig, haul | The stacks that came along; a hub number, `work`, makes it quick | Time, and it is noticed |

**Every starting build has two verbs.** Today the Kiln has three and the Captain only Pull, which is why Work belongs to the
stacks. [legion.md](legion.md) replaces the five attributes with twelve and deals the presets again; this rule holds for those too. A verb you lack is shown with what would give it. Each gate has two keys that **leave different land behind**, one of
them anyone's. Ember burns by a share of health, which would make fire the answer to everything: large creatures take less.

## 5. The world that lives

### 5.1 Four hands, one door
| Hand | Changes the land by | Now |
|---|---|---|
| Story | A player asks the story engine | Not built. Later the same door: a proposal in, a receipt or a refusal out |
| GM machine | Rules in the pack answer what happened | Shallow, about 8 rules |
| Sim engine | Laws in the pack say what time does | Shallow, 5 laws |
| Player | Walks, works, fights | Built fully |

A hand may write only what it owns: the player alone moves the hero, the bag and what was seen; sim changes ground, things and
creatures; GM adds and removes things and creatures, sets the weather's turn, and posts quests. They write in turn, never at once.

### 5.2 Laws
`weather`, `spread`, `breed`, `roam`, `fade`. Growing back and melting are not laws: they are `after`. Each law reads its page
only and draws from `(seed, page, law, day, place)`.
- **Weather is two words, dry or wet,** pure from seed and day, so a forecast is honest.
- **Spread** collects its sources before it changes anything.
- **Breed**: a wild stack grows by a tenth each week, as far as its zone feeds it, and the fraction is kept, or small ones would never grow; taking is faster than healing. An emptied home counts up, then a newcomer walks in from the edge of the page, one
  that suits the land. A species some recipe needs always returns within a stated number of days.
- What moves on hexes is stepped day by day; plain amounts are stored with their day and computed on reading.

### 5.3 GM rules
Take the format the old data already solved and nothing reads: `when` in a closed set of words checked at load, `priority`,
`weight`, `chance`, a cooldown **with a key** (per thing, not only per rule), and `do`, a list of changes through the door. A
preset holds a budget over several days and a least gap between events, and may switch rules off.
- **Consequences come before chance, and two harms never follow each other.**
- **Harm announces itself and can be stopped.** "Dry for four days; fire within two." The player cuts a firebreak.
- Each rule can say why it did not fire. That is the cheapest tool for tuning.
- Its memory is per page. While the player is away only laws run, and rules marked safe without them; otherwise the order in
  which pages are opened would change the world.
- A rival is a faceless band that gets there before you; it does not know you.

### 5.4 World-forge
`Forge(recipe, seed) -> page`, in passes, one random stream per pass and place, so that changing one pass never moves another.
Recipes use words (`gates: dense`); tuning holds the numbers. From VCMI only the shape is learned; no code is copied.

Graph of zones, camp first; layout; land and water; free ways and roads; gates; homes; things by value; scenery last; check.

**How many stand in the way** is a question of resources (owner), and its shape is VCMI's (`ObjectManager::chooseGuard`): a thing or a gate has a
value; the zone's strength, one of five words in the recipe, turns it into the strength of who stands there; that, divided by the price of one
body, is the count, give or take a quarter. Little things stand unguarded. Zones grow stronger with depth and with the chapter reached. The screen
says what is known of both sides, the gain and the guard, before anyone sets out.

**The check:** everything reachable; nothing one-way strands you; no gate needs what lies behind it; each species has food, water
and a lair in different places; **no spot sees the whole land**; **every dead end pays**; no long walk without a choice. A page
that fails is forged again, at most five times, and **the share that passes the first time is reported**: endless retries would
hide a weak forge.

### 5.5 The chronicle: what happened, once and for good
Today the save keeps only the last result, and a fight's events are gone when it ends. What is not written down now can never be
told later, so the chronicle starts in W1.
- **A list of facts, only added to.** Each has a number in order, the day, the place, a kind from a closed set, who and what by
  id, a few numbers, what caused it, and **who could know it**. No sentences: any engine, in any language, can tell it its own way.
- **Everything through the door can leave a fact**, whichever hand did it. A key made from its cause means a command sent twice
  leaves one.
- **A fight leaves its story, not its blows** (those replay from its commands): how long, who fell and to what, prepared blows stepped
  aside, who left the field, how close it was, how it ended.
- **What makes it worth telling is computed when written**: the first time, the narrowest, the longest pursuit, the third loss in a row,
  a gate opened in a new way.
- **One way to read it**: since when, about whom, where, which kinds, and as known by whom. Small daily facts are folded into counts
  after some days; the notable ones stay.
- **It has readers now**, or it would be dead weight: the news slip, the habits in the compendium, and quests, which read their
  progress from it. The story engine is a later reader of the same thing, and writes nothing into it directly.

## 6. Architecture

```
Keepverse.Kernel   Hex, paths and lines of sight over any grid, RandomStream, content reader. Moved, not written again
Keepverse.World    page, clock, sight and memory, things, laws, rules, forge, the door. No battle, no hero words
Keepverse.Actor    unchanged
Keepverse.Rpg      joins them: verbs from the hub, a fight from the page and back, parts to gear, quests
keepverse-game     a shared `board` folder taken out of the battle screen; the `map` screen; the compendium
```

The door is a hub like the ActorHub: a system registers its state, commands, answers to happenings, and its law. The host names
the systems it needs; one missing or given twice refuses to start. A system sees the world, never another system.

**Hard rules**
1. The world is the origin: forged base, changes on top, and the day it stands at. A running map is a projection.
2. Every change goes through the door with its hand and cause. A refusal has a reason in words.
3. Happenings are answered in a fixed order, to a stated depth.
4. Same base, commands and days, same world. Advancing a then b equals advancing a + b.
5. A command carries an id: sent twice, done once; the same id with another command is refused. What it did is a fact in the
   chronicle, once.
6. **Screens, previews and creatures read only what is believed or sensed,** never the truth behind the fog. A preview is the real
   call on a copy of that.
7. Every species is one actor record: hero, commander or stack, with no branch between them. A wild legion is a legion; one fight, one battle engine; every number from the ActorHub.
8. Content is records in the pack `fantasy`. Few, each doing what no other does.
9. A wave deletes the old code and documents it **has replaced**. A mechanism nobody has taken yet stays, and so do the buried maps and what they need. Code can be read at `gk-core` `edded08`, documents at `gk-workflow`
   `6dc425a`.

**Save.** Version 2 holds the forged base, the changes, and the forge's version. Until release, a page from an older forge is
forged again and says so. Version 1 saves open.

## 7. The screen

**Look.** The pop-up book. Unseen land is paper with a pencil sketch; seen land is inked and stands up; remembered land is faded
ink. Fire scorches the paper. The fight takes the hour, sky and land of the place, which today it guesses from a title.

**One land, one camera that rises and sinks.** The trial of W0 drew a whole land of 640 hexes with everything standing in 14 draw calls and 0.6
million triangles, so nothing has to be drawn twice. From high up a click flies, from near it walks. Labels thin out with height, but no fact is hidden.

**Behaviour**
- **Your legions** in a list at the left, each with its effort, food and order. **End the day** at the lower right, with the number still idle.
- Point: path, effort, where each day ends. Press: go; on touch, tap twice. A drag over 6 pixels is not a click.
- **A refusal says why, where you clicked.** Today the battle only makes a sound, and a refused command shows nothing.
- **Verbs are never hidden.** Each shows cost, result and risk; a missing one shows what would give it, in words on the page.
- **A list of what you know**: signs, gates, homes, quests. Each row goes there. It is also the way in for the keyboard.
- **Tracks** is one view, on by itself when a creature is pinned; age is shown by shape, not only by colour.
- **News is at most three lines**, each with its cause, only about what you could know, and never on top of something else.
- Mood is a pose, not a meter.

**Ten-second test.** Where am I, where may it be, what can I do here, what is left of the day.

**Budget.** 60 frames a second near on an ordinary laptop; the map opens in 3 seconds; any screen can be photographed in 5.

## 8. What is taken from the old work

State: **W** works, **U** built and never wired, **D** only designed. Paths are under `gk-core/src/FusionRpg.Core` unless said.

| From | State | We take | Wave |
|---|---|---|---|
| `Keepverse.Rpg` `elements.json`, `Resolver.Ground`, `Minds`, `EliteFoe`, the Seraph's mark | W | As they are, then extended | W1-W3 |
| `battle-tempo/spec-commitment-binding.md`; `BattleRunState.CheckRetreats`; `DelveCarry` | D, W, U | The first three rows of 3.2 | W1 |
| `creature-threat` tuning, threat, rarity and rank, ten rungs each | W | As they stand, shared with legion.md | W1 |
| `keepverse-game` battle: field, figures, labels, slips, picking, preview and press, speed and skip, effects | W | Moved to `board`, used by both | W0 |
| `Guard.Tests/WorldDeterminismGuardTests` | W | Pointed at the new projects | W0 |
| `World/Intel` Visibility, IntelRecorder, IWorldView, IntelSeed | W | Creep, memory with age, one believed view, opening rumours | W2 |
| `World/Turn` TurnEngine, WorldCommandAdmission | W | Fixed order of phases, refusals with a code | W2 |
| `World/Turn/BattleApplication` FallBack | W | Rout: back the way it came, a day lost | W2 |
| `legion-build/` standing orders, escort and stances; `World/Movement/LaneCost` stances | D, W | March, scout, hold, escort; orders that repeat themselves | W2, escort W4 |
| `Delve/Roll` streams and graph validation; dungeon layouts | U | A stream per pass, the checks, recipes in words | W2-W3 |
| `World/Loam` spread and WildSpawnRoller; `economy-principles.md` P9 | W, D | Collect then change; home-ground weight; taking faster than healing | W3-W5 |
| `WorldSim/LazyWorldCore.CulledAt`, `WeatherCore` | U | Amount and day computed on reading; weather by seed and day | W5 |
| `WorldSim/NaturalLaw` | U | Harm that builds up, is foretold, and can be stopped | W5 |
| `EventPolicy`, `gm-machine` and `event-generator` packs, `Delve/Events` | U | The rule format of 5.3; chance that grows with each miss | W5 |
| `npc-story-events/spec-story-ledger.md` | D, no line of code | Facts only added, a key from the cause, order by number and never by clock, closed fields per kind | W1 |
| `npc-story-events/` selection and failure-branch specs | D | Consequence before chance; a defeat leaves a thread to follow | W5-W6 |
| `Delve/Quests` QuestOffer, QuestProgress | U | Offer only what the land can satisfy; progress read from facts | W5 |
| `TurnCalendar` special weeks | W | "The week of the Boar", known in advance | W6 |
| `species-craft-ideal.md`, `species-selection-ideal.md`, ruling R9; `ItemUpgradePolicy` | D, W | Two parts per species, from it alone; sets enhanced with them; no dominant reward; gear that climbs | W1, W4, W6 |
| `Delve/Wild` Disposition, WildOutcome, WildMemory, TalkTree, OfferPricing; `CompendiumReveal` | U, W | Four moods with a cause; join, let be, flee, attack; talking and offering; a book that never forgets | W4 |
| `world-graph-ideal.md` "object x object" | D | `beside` | W3 |
| `gk-web` old map: camera rules, verb bar, tracks lens, outliner, news queue, fog wording | mostly U | The rules in section 7, redrawn | W2-W5 |

**Built new, because there was nothing to take:** the hex layout (the old map was a web of sectors and two hand-made worlds), things
as records, signs and trails, a charge that meets stone, a command id.

**Buried, not dropped** (owner): the node world map with its sectors, supply and topology, and the delve with its encounter selector,
events, and elite rolls. This plan takes ideas from them and deletes nothing of them; [buried-maps.md](buried-maps.md) says how to dig them up.

**Not taken yet, and kept** (owner: the old mechanisms stay):

| Mechanism | Why not now |
|---|---|
| Catching a creature in the field (`CaptureAction`, `Cage`) | The altar is the first way to get one, and some join. It comes after both are played |
| Loot that evens out bad luck | Parts are not drawn by luck. It belongs to contract loot |
| Seasons | Dry and wet first; a season is a longer rule over the same two words |
| Trophies (8,296 ids) | The idea is taken as two parts for each species. The ids are generated records for species this pack does not have |

Code that only drew or caught up (the Phaser map, `FieldCore`) is no mechanism, and the new code takes its place.

## 9. Waves

One wave is one branch per repository, one pull request, one CI run, one playtest by an auditor who uses only the screen.

| Wave | The player can | Built | Deleted |
|---|---|---|---|
| **W0 Clear ground** | play the loop from `main` | **Done 2027-01-01.** Section 11 | - |
| **W1 Wild creatures worth fighting** | fight the Boars from the contract board, step aside, let some go and meet them again. No map | The W1 rows of 3.2; the Boar; one item from each part; the chronicle | - |
| **W2 A page to walk** | leave camp, ink a land, creep, rest, leave, return. It ends with **one thin round that is whole**: leave camp, walk, see one wild legion standing on the land, fight it there, pick up one thing, come back | Forge with open links; days as turns, orders that carry on, law runner; sight and memory; `map` screen, near and far; save 2 | The old forge code this wave replaced |
| **W3 Touch and break** | use, burn, freeze, smash and work the land; pass one gate three ways | Things; verbs; ash and map lifetimes; `spread`; gates and things in the forge | - |
| **W4 They live here** | read habits, cut a wild legion off, talk to one, fight on that ground, craft, improve | Homes, `roam`, `fade`, signs, moods and what follows from them; concealment; Gryphon and Lurker; parts, recipes, the compendium | - |
| **W5 It lives** | empty a valley, read a forecast, stop a fire, come back to news; take quests from the land | `weather`, `breed`; fortunes; GM rules; news; quests; the Ash Hart | The code of `WorldSim`, `EventPolicy`, `Time` and `Location` that this wave replaced, as its own change |
| **W6 Worth another evening** | go deeper, bait, ambush, face the Wyrm, play a second kind of land | Higher threats; sets enhanced with their material; second recipe; first ten minutes; sound; the dullest point of each wave fixed | - |
| **W7 Seams** | - | One small system plugged in without touching the others; the page shown through `gk-vcmi` with a fake server | `gk-vcmi`'s need for the old engine |

**Order with [legion.md](legion.md) 13**, settled: the loop on `main`; One actor; W0 tasks 2 to 4; legion L1, thin and in the real game; W1. So W1
tests the fight as it will be, with several stacks and someone who may not obey. If L1 grows long, W1 goes first: it needs nothing of L1 but the rule of healing.

**If W1 is not fun, stop and change the fight** before any map is built. **If a wave grows too big, move a part to the next one, in this
order, and drop none:** the sets, leap and pull, `beside`, the second recipe. Never late: prepared blows, leaving, saving, the reason for a refusal.

**Content budget:** 5 species, 10 parts, 10 recipes, a finer step (one part, one recipe) for at most 4 of them, 14 things, 5 fortunes, 8 grounds, 5 laws, 8 rules, 3 kinds of quest, 2 recipes of land. A missing
drawing must fail, not fall back to the Spearman as it does now.

## 10. Evidence that closes the goal

1. **Fun without a map.** Three fresh auditors fight the Boars three times each. Each one's third plan differs from the
   first and they say why; each stepped aside from a prepared charge and made it hit stone. Printed before W2 starts.
2. **Played.** A fresh auditor, from the title page with only the screen, goes out, wins parts, crafts, and wins something harder. Pictures of each
   step. The dullest point of each wave was named, fixed and played again.
3. **Reading, not following.** One fight won by waiting where they would be. The same outing with a few and with everyone: the few meet them,
   the many find them gone, and the screen had said so.
4. **The land answers.** Four element reactions and three kinds of broken thing change a path, a view or a home, and remain after a
   reload. One gate, three builds, three ways, and three different lands left behind.
5. **The fight is on the land.** The same wild legion before and after burning its ground; the same fight with and without the crafted item.
6. **Forged.** 1,000 seeds per recipe in under 60 seconds, with the share that passes the first time; a sheet of 12 lands.
7. **Honest.** Over 1,000 seeds, ten days at once equals ten times one day, in any order of pages; a command sent twice is done once; no
   preview tells what the player could not know.
8. **Harm can be stopped.** A forecast fire that burns when ignored and stops at a firebreak.
9. **Data, not code.** One law, one GM rule, one thing and one recipe added as records.
10. **Open.** W7's system changes no older one (`git diff --stat`). The same fight, leave and return gives the same world through
    `gk-vcmi` with a fake server, with a list of what VCMI cannot show. The fork answers only after a handshake written for Windows,
    so a real one cannot run here.
11. **Worth telling.** Someone given only the chronicle, and no game, retells three outings and how one creature came by its fortune; every claim
    is checked against what happened. Nobody in it knows what they could not have seen.
12. **Fortune is not a prize.** One seed played twice, a fight won and the same fight lost: every fortune roll is the same. One player takes
    the thing first; another lets a creature have it and wins the finer part.
13. **One fight.** `git grep` finds no mode, flag or type for hunting. A contract, a wild legion and an enemy legion open the same `Fight`, and every gain of
    3.2 is seen used by both sides.
14. **Clean.** Everything merged and pushed, branches deleted, `git status` clean, each row of section 8 taken, or still listed as not taken yet.

## 11. Where it stands

**W0 is done** (2027-01-01). What later waves stand on, and where it differs from what was planned:
- `Keepverse.Kernel`: `Grid` (a hexagon of any radius, or a page of rows that maps onto squares), `Ways`, `RandomStream` (one for both engines), `Node` and `Book`.
- `Fight` starts every battle; whoever made it settles it (`Fight.From`). 13 a side fight to the end on radius 6.
- `IActorPart` brings channels, tags, per-point rules and a contributor; `IGamePart` brings pages, commands, fights and what a save keeps (`RunState.Kept`). No list names
  them. `PartTests` has a toy of each. A pack names a system it cannot do without (`needs`).
- Client: `src/board`, screens found by their folder, marks and pieces that make room by themselves instead of caps, shadows that follow the camera.
- `?still` with `tools/play.py` (pictures) and `gk-core/scripts/play.py` (text). Auditors play in text first and use pictures for looks (owner).

**W1 is done** (2027-01-01), before legion L1. Three auditors fought the Boars 14 times in text; each one's third plan differs from the first and names the
fact that changed it. What the playtests changed:
- A charge strikes friends in its way too, a spear strikes it first, and it takes a run-up. It is paid for when it is prepared, so whoever does not step aside is
  bitten as well. Nobody walks into a friend's charge; pushing them there is the player's art.
- At whom a creature will lower its head is its own thought until it does. The forecast used to answer for every hex, and players tried 20 places a turn without
  ever feeling in danger.
- How a body falls decides its part (whole or split, whole or bled), and each thing made is the tool for the finer part (3.5).

**W2 is done** (2027-01-01). Three ways to keep a changing land were weighed: replaying every command (any new rule breaks old saves), each system keeping its own
(nobody knows who changed what), and a closed set of changes through one door, which was taken: laws, rules and players say what they want in the same few words.
Of 1,000 seeds 99.7% are forged at the first try and all within five; ten days at once equal ten times one in all of them. An auditor with only the mouse played 17
days from a new save, lay in ambush at the pond, made two things and beat nine Boars with them: "good, and worth playing". One press used to spend the whole day, and
somebody who had gone was not told of; both changed in W3.

**W3 is done** (2027-01-02). Deeds come from the tags and shapes of the skills a legion has now. One gate, three builds: smashed it is brush, burnt it is ash on two
hexes, cleared it is open, and so it stays after a reload. The same herd before and after its thicket burnt is another fight: a loss became a win, and a win a loss.
An eighth ground was needed, **bramble**, for gates that grow; the budget of section 9 is 8 grounds now. A hex has one card that says what each deed would make of it,
what it costs, what may catch fire tonight, and why a deed cannot be done; a ring of buttons and a bar of verbs were weighed and had no room for the reasons.

**W4 is done, and W5 with it** (2027-01-02), but for the Mire Lurker, which needs `Battle`. They were played twice in text, 46 and 30 days, by people who had never
seen the game; both would play another evening. Tracks were called the best system of the game, bait its best idea. What the two evenings changed:
- Whole herds joined for nothing and emptied the land. Now each asks for souls, by its mood, and has to be walked up to; who is much weaker runs more often.
- Who is followed day after day gets half as far each time, and the third time turns round.
- Herds were 4 or 21 strong at the third level, and nothing between. They overlap now, a quarter more or less.
- Harm is foretold four days ahead, everybody hears how it ended, and whoever clears the place turns it away at once. Of 100 fires foretold, ignored they took 11.5
  hexes, 5.2 with a strip cut round the place, and none when the place itself was cleared.
- After three days without any creature, somebody on the road tells of the nearest. A promise kept in time counts when it is told late.
- A fortune draws those who like it from nine hexes off, so it is bait. The rolls know nothing of any fight.
- The compendium makes no fights any more. It is written by going out: who was seen, where they are, and how they live once their kind was watched on three days.
- The preview of a fight tells what lies on the field, and whether they are found resting.

Somebody who read only the chronicle of the second evening retold three outings; the player's own diary bore every claim out. Evidence 11 stands. Quests joined the
game as a system of their own: one new file, and two lines where the server lists its parts. A law, a thing and a second land were added as records: 13 lines in three
files, no code, and 200 seeds of the new land were all forged at the first try.

**W6 is on `main`, but for the Mire Lurker** (2027-01-02), played once in text for 50 days.
- **More than one land.** Each is drawn from a seed of its own and lives on while nobody is there. The Sinking Mere opens to whoever has seen four parts of the Birch
  Hollow. The page of a land is chosen by its record today; the nomad band makes it the page of a place.
- **Pits**, for those who cannot burn: both testers before had said that clearing and freezing never won them a fight. Three ways were weighed: digging, hauling stone
  into walls, and driving herds by noise. Digging was taken, because both had asked for a trap, anybody can do it, and one pit serves on the land and in the fight.
  Seeing a herd sit in one was the tester's best moment. In a fight a pit rarely decides; who is thrown in loses a turn.
- **Sets** are a system of their own, as the owner decided in 2026: two pieces of one species do more together, and grow when they are fed with its parts.
- A march of several days is one order that stops when something happens. The camp says where to begin. Rain never makes a warning of fire a lie.
- Every part of the game hears once of every night (`IGamePart.Night`); healing, food and water build on it. Bramble leaves timber, and four things give ordinary goods.

**The Quarry Wyrm is on `main`** (2027-01-02). From the fifth level on it comes up through the rock of the Birch Hollow, and everybody feels it.
- Two nights of three it goes straight through stone to the nearest herd of boars or harts and eats from it. In sixty days on twenty seeds it ate 2 to 55 bodies and
  broke 1 to 22 stones of about 55.
- **Two herds may be in one fight**: who is met, and a herd of another kind right beside it. Each keeps its own dead, and the preview tells of whoever is in sight.
- Played in text, the boars always ran before anybody was near, so the two were never met together. Now hunter and prey have **eyes only for each other** while one lies
  beside the other: nobody runs, nobody comes, and whoever walks up finds both resting.
- Its armour was too thick at first: thirty boars took 64 of its 1,225 health. With less armour and more body, each of the three ways of fighting beats it at the
  eighth level, and it is a gamble at the fifth.
- It leaves a tooth and a plate. The maul made of the tooth teaches the same line, and breaks stone on the land for who could not.

| Next | Done when |
|---|---|
| 1. The Mire Lurker and concealment, as a tag of the actor; an announced plan never betrays who cannot be seen | The same pool is another fight when it is frozen |
| 2. Each way of fighting opens other ways on the land. Today who fights with fire can burn, freeze and smash from the first day, because Shoulder Charge asks for 3 Might only | No starting hero can do all three |
| 3. A tester without fire names a fight the ground won without a wall | - |
| 4. Sound for the land alone; W7 | - |

The Lurker and the needs of skills wait for the battle engine, which [depth.md](depth.md) opens first (V2): there whoever decides gets a view of the field for their
own side, and that is where hiding has its place.

## 12. Risks

| Risk | Answer |
|---|---|
| Fighting wild creatures is not fun | W1 finds out first |
| Walking is dull | A smaller, denser page; going where it will be; dead ends that pay; no walk without a choice |
| Fire answers everything | It costs cover, the hide, and wakes the land; large creatures burn less |
| Ending days becomes a chore | Paths and standing orders carry on by themselves; the button leads to whoever is idle; with one legion it is one press |
| Too many meters | One cost (effort), one clock, mood as a pose, weather in one word. Food and water belong to the road |
| The page is too heavy | The trial in W0; standing things only near the camera |
| Rules feed each other without end | Stated depth, budgets, 100 days over 1,000 seeds |
| A species dies out and its recipe with it | Newcomers from the edge, within a stated number of days |
| Hexes leak on a square grid, diagonally between two blocked hexes | The adapter closes the gap or reports it |
| Two agents change the battle at once: W1 here, L1 and L5 in legion.md | One after the other, in the order of section 9. Whichever grows long lets the other go first |
| A full legion walks over everything near camp | It is noticed and they flee (3.6); deeper lands hold full wild legions. W1 is played with what L1 can lead |
| A rule for creatures only creeps in | Evidence 13: one `Fight`, every gain used by both sides |
| Two agents in one repository | One worktree each; what is shared is in `nomad-band.md` section 8 |

## 13. Decided by the owner

- **One fight, legion against legion**, at most 1 hero, 4 commanders and 8 stacks a side. Wild creatures are stacks of one body or more.
  Hunting is no term, concept or mechanism. The dead stay dead: 3.1.
- **Who goes out**: any legion the player splits off ([legion.md](legion.md) section 1). What its size costs is ours, in 3.6.
- **The old design's mechanisms stay**, with its three ladders of ten. What is not taken yet is listed in section 8, not dropped.
- **One land here, many lands later.** The adventure map is one region. The node world map that joins regions is buried for the future
  ([buried-maps.md](buried-maps.md)), together with the delve.

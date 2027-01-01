# Keepverse World: the hunt on a living land

Master plan, written 2027-01-01 and rewritten the same day after five independent audits (four of the old work, one by
a hunt designer). Nothing of it is built. Delete this file when the goal is met. Only the next wave is planned in
detail: after each wave, play it, then rewrite the rest.

## 1. Goal contract

**Outcome.** A player steps out of camp onto a map forged from a seed, chooses a beast, reads where it will be, changes
the land to get at it, and fights it on that land in two or three short clashes until it falls. Its parts make gear that
opens the next hunt. They leave, time passes, they return, and the land has moved on.

**Where it sits.** This plan is what happens **inside one land**. [nomad-band.md](nomad-band.md) is what happens between
lands, and what the band carries and burns. Its section 8 says who owns what the two share.

**How we work: creative mode.** The lead has full say over mechanics, names, look and order, and delivers a finished game.
For a large choice, sketch two or three truly different directions, then pick. Ask the owner only to change the vision.

| In | Out |
|---|---|
| Hunting, tracking, parts and crafting, land that can be used and destroyed, quests read from the land | The story engine and god mode (only its door is kept) |
| World-forge: every map from a recipe and a seed | Hand-made maps, a map editor |
| GM machine and sim engine: shallow, driven by data | Deep simulation |
| A modern, readable screen in the look the game has | Holding land, empire, loam (the owner's decision: this release is the nomad age), multiplayer, real VCMI |

## 2. The promise

**Your build opens the land, and the land changes your fight.** And from the audit: **the hunt must be fun before there
is a map.** If one beast on the battle screen is not worth a fourth fight, no map will save it. So that is built first.

One hunt: you know the Boar drinks every third day, and today is the second. You could follow its trail, but you go to the ford instead. It sees you
late. It marks a line and you step aside; it hits the boulder and a tusk breaks. Wounded, it runs for the thicket. You may
chase it now, both of you tired; or burn the thicket first and lose its hide; or rest, and it rests too.

## 3. The hunt

### 3.1 A hunt is a chase, not one fight
Two or three clashes of a few rounds each. A beast that has had enough leaves over the rim of the board, with its wounds,
for a place it likes. Between clashes the player chooses: **chase** (it is tired, and so are you), **prepare** the ground
where it is going, or **rest** (it heals as well). The land between clashes is what you prepare; that is what the map is for.

**A clash is a legion fight, nothing else** (owner): hunting opens the same combat as war, on the same board, with the same rules for
everyone in it. **The dead stay dead**, on a hunt as in any fight; unique members are wounded, as [legion.md](legion.md) has it. So a chase
costs bodies, and turning back with what you have is a real choice.

### 3.2 What the battle must learn
These rules are new, and they belong to the combat itself: any enemy may mark, break or leave, not only a beast, and W1 builds the first four. Damage steps are not touched
(dodge, crit, parry and elements are `combat-depth-debt.md`).

| Rule | Why | Today |
|---|---|---|
| **Marked attacks that do not re-aim.** A line, an area or a charge is shown at the end of the beast's turn and lands there on its next, on everyone in it | Today enemies choose again after you move, so stepping aside rarely helps | The Seraph's mark (`DelayedHit`) works this way; it needs more shapes |
| **A charge that meets stone** stops, staggers and breaks the stone | The land as a weapon | Stagger comes only from being pushed |
| **Breaks.** At two thirds and one third of its health a part breaks: the beast loses an attack or a trait, and the tags of that blow choose which of its two parts you get. A break counts as a fallen body for every gift | Progress you can see, and builds made for groups also work on one beast | Not built |
| **Leaving.** A beast may go over the rim; the fight ends as `escaped` and wounds last on both sides | The chase | A fight is only won or lost, and everyone starts whole |
| **Unseen in water** shows as ripples on two hexes, so a preview stays honest | The Mire Lurker | Not built |

### 3.3 Reading, not following
Even the series gave up on following arrows. A beast walks a real path, and its days have a round: where it feeds, where it
drinks, where it sleeps, each in its turn. A sign on the ground is true and has an age and a direction. The book records each habit once learned, for good.
The choice is to go **where it will be**. Trails are for when you know nothing yet.

### 3.4 Beasts
Five, each worth three hunts: learn its marks; break the part you want; then a higher rank on ground you prepared.

| Beast | Comes in | In the fight | On the land |
|---|---|---|---|
| Bramble Boar | W1 | Marks a charge line | Lives in brush, drinks every third day |
| Gryphon (drawn) | W4 | Flies over ground until a wing breaks | Out for two days, then home to its nest, over every gate |
| Mire Lurker | W4 | Ripples; freezing the pool or shocking the water answers it | Pools and fords |
| Ash Hart | W5 | Runs for the rim: a puzzle of cornering | Comes only to burnt land, so you make its home |
| Quarry Wyrm | W6 | Its marks hit everything, also a second beast lured in | Eats the others; they grow scarce while it lives |

**What makes a beast harder** is its rank: level, one more marked attack, and better ground. Never a smarter mind
(the owner's ruling, `combat-ai-ideal.md` D2).

**How enemies grow** (owner, 2027-01-01): with the story, with the player, and **by fortune**. Never as the result of a fight.
- A beast is born with a rank from the chapter reached, the depth of the land and the player's level.
- **Fortune is chance in the world, not a reward for winning.** A moon cap grows by the ford, a star falls on the hill, lightning wakes
  an old spring. A beast whose path meets such a thing may take it, by a roll. It rises one rank, gains one trait everyone can see, and
  its part becomes a finer one. A beast that got away meets more fortune only because it lives longer.
- **The player can get there first.** Take it, guard it, use it as bait, or let the beast have it and hunt something better. The same
  thing gives a beast and a band different gifts.
- At most one fortune for a beast, and two such beasts in a land. Signs tell of it before the beast is seen.
- The roll knows the seed, the land, the beast, the thing and the day, and **nothing about any fight**. What a fight leaves behind is never
  a fortune for another beast, so no fight changes another enemy.
- Beasts react to what is in the land now: noise, smoke, scent. Ranks among enemies are the story's business, in another mechanism.
- Enemies that mock a defeat are owed to the story engine. What we build now is the record it will read (5.5).

### 3.5 Parts and gear
- **A part comes only from its beast** (owner). Two per beast. Strongholds may not barter a part you have never hunted.
- **Gear from parts gives a rule, not a number.** "Your dash breaks stone." More push and more movement exist already.
- **Gear climbs.** A part from a higher rank improves the item you wear; no dice, and the result is shown first.
- Crafted items are marked and never drop from contracts, where luck lives. Craft wherever the band camps.
- **No beast's rewards are best for everyone, and no beast can run out for good.** Two tests, in the same wave as crafting.
- Hunts give experience: some for each break, more for the kill.

### 3.6 Who comes along
The player splits off any legion they like and sends it hunting; the owner decided that legions split and
join ([legion.md](legion.md) section 1) and set no limit for a hunt.
**So size pays its own price here, and no rule forbids anything.** Each body makes noise, and heavy packs more; it is
tuned for parties of 10 to 79 bodies, since up to there a legion needs no commander. Noise travels: a beast
hears a large legion from far off and leaves before it is seen, and its signs say so. A few who creep come close. The screen shows how far
this legion is heard, before it sets out and while it walks. Who wants to bring an army may, and will mostly find tracks.

## 4. The land

### 4.1 The page
Hexes, pointed side up as in battle, in offset rows so that they map one to one onto a square grid. **Start at 32 x 20**:
it fits the camera whole, and a smaller land is denser. The size is a number in the recipe.

**One turn is one day, and in it the player plays all their legions** (owner; as in VCMI and the Endless games):
- **Each legion has its own effort for the day**, less under a heavy burden. Every hex and every work has a price in effort, and that is the
  one cost of doing things. Once the stamina pool of nomad-band.md exists, effort is also paid from it.
- **Any order.** Move one legion, look at another, come back to the first. Nothing else moves meanwhile, except a beast that has just
  noticed you, which answers at once.
- **A far path keeps its order**: it goes on by itself at the end of each day until it arrives, or something new is seen.
- **Standing orders**, so that many legions are no chore: rest, guard this place, creep, work until done. A legion does nothing it was not
  told; there is no mind behind it.
- **The player ends the day.** Waiting orders run, then the land takes its turn: beasts, laws, then the GM for the new day, and effort is
  full again. The button says how many legions still have something to do, and goes to the next one.
- **A clash costs a third of a day**, so a wounded beast can be chased the same day, if it did not run far.
- Morning to evening is how the page is lit as a legion spends its day. It is for the eye and changes no rule.
- Splitting and joining happen in the same list, where legions stand in one place; [legion.md](legion.md) owns the rules.

A land with a legion in it lives day by day; a land without one catches up when somebody comes. The day is also VCMI's own unit, so a map
shown through it keeps the same count.

**Sight.** A number from the hub. Brush, stone and heights block it. **Creep**: twice the effort, twice the
sight, and beasts notice later. Ground crossed is ground seen.

**Memory.** The player sees what they believe: land stays drawn, beasts do not. A faded hex says "seen two days ago", never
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
`finds`: which beasts may take it, by what chance a day, and what it makes of them. A thing with no verb fails when content
loads. Two or three uses of `beside` are enough to make a land worth trying things in.

### 4.3 Verbs come from what the band can do
`with` names tags of an action the hero or the troops really have, and also its `push`, `pull` and shape, because tags alone
would let a bow pull like a hook.

| Verb | From | What it costs besides effort |
|---|---|---|
| Burn | Cinder Sweep, an ember staff's Strike | Your cover, the hide, and smoke that every beast in the land sees |
| Freeze | Rime Lance | It melts: the way may close behind you |
| Shock | Forked Spark | Strikes everyone in that water |
| Smash | Shoulder Charge | The stone you could have used in the fight |
| Pull, Leap | Hookline, Slipstep | For rewards and short cuts, never the only key |
| **Work**: cut, dig, haul | The stacks that came along; a hub number, `work`, makes it quick | Time, and it is heard |

**Every starting build has two verbs.** Today the Kiln has three and the Captain only Pull, which is why Work belongs to the
stacks. [legion.md](legion.md) replaces the five attributes with twelve and deals the presets again; this rule holds for those too. A verb you lack is shown with what would give it. Each gate has two keys that **leave different land behind**, one of
them anyone's. Ember burns a beast by its share of health, which would make fire the answer to everything: beasts take less.

## 5. The world that lives

### 5.1 Four hands, one door
| Hand | Changes the land by | Now |
|---|---|---|
| Story | A player asks the story engine | Not built. Later the same door: a proposal in, a receipt or a refusal out |
| GM machine | Rules in the pack answer what happened | Shallow, about 8 rules |
| Sim engine | Laws in the pack say what time does | Shallow, 5 laws |
| Player | Walks, works, hunts | Built fully |

A hand may write only what it owns: the player alone moves the hero, the bag and what was seen; sim changes ground, things and
beasts; GM adds and removes things and beasts, sets the weather's turn, and posts quests. They write in turn, never at once.

### 5.2 Laws
`weather`, `spread`, `breed`, `roam`, `fade`. Growing back and melting are not laws: they are `after`. Each law reads its page
only and draws from `(seed, page, law, day, place)`.
- **Weather is two words, dry or wet,** pure from seed and day, so a forecast is honest.
- **Spread** collects its sources before it changes anything.
- **Breed**: taking is faster than healing. An emptied home counts up, then a newcomer walks in from the edge of the page, one
  that suits the land. A beast some recipe needs always returns within a stated number of days.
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
- A rival is a faceless band that takes a quarry; it does not know you.

### 5.4 World-forge
`Forge(recipe, seed) -> page`, in passes, one random stream per pass and place, so that changing one pass never moves another.
Recipes use words (`gates: dense`); tuning holds the numbers. From VCMI only the shape is learned; no code is copied.

Graph of zones, camp first; layout; land and water; free ways and roads; gates; homes; things by value; scenery last; check.

**The check:** everything reachable; nothing one-way strands you; no gate needs what lies behind it; each beast has food, water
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
- **A fight leaves its story, not its blows** (those replay from its commands): how long, what broke and by what, marks stepped
  aside, who fell, how close it was, how it ended.
- **What makes it worth telling is computed when written**: the first time, the narrowest, the longest chase, the third loss in a row,
  a gate opened in a new way.
- **One way to read it**: since when, about whom, where, which kinds, and as known by whom. Small daily facts are folded into counts
  after some days; the notable ones stay.
- **It has readers now**, or it would be dead weight: the news slip, the habits in the hunter's book, and quests, which read their
  progress from it. The story engine is a later reader of the same thing, and writes nothing into it directly.

## 6. Architecture

```
Keepverse.Kernel   Hex, paths and lines of sight over any grid, RandomStream, content reader. Moved, not written again
Keepverse.World    page, clock, sight and memory, things, laws, rules, forge, the door. No battle, no hero words
Keepverse.Actor    unchanged
Keepverse.Rpg      joins them: verbs from the hub, clash from the page and back, parts to gear, quests
keepverse-game     a shared `board` folder taken out of the battle screen; the `map` screen; the hunter's book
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
6. **Screens, previews and beasts read only what is believed or sensed,** never the truth behind the fog. A preview is the real
   call on a copy of that.
7. Creatures are actors with a stack; one battle engine; every number from the ActorHub.
8. Content is records in the pack `fantasy`. Few, each doing what no other does.
9. A wave deletes the old code and documents it replaces, never the buried maps or what they need. Code can be read at `gk-core` `edded08`, documents at `gk-workflow`
   `6dc425a`.

**Save.** Version 2 holds the forged base, the changes, and the forge's version. Until release, a page from an older forge is
forged again and says so. Version 1 saves open.

## 7. The screen

**Look.** The pop-up book. Unseen land is paper with a pencil sketch; seen land is inked and stands up; remembered land is faded
ink. Fire scorches the paper. The fight takes the hour, sky and land of the place, which today it guesses from a title.

**Two views, one camera.** Near: things stand, for the 200 to 450 hexes around the camera. Far: the same land as a printed ink
map; a click there flies and does not walk. Far may simplify, but never hides a fact that near shows.

**Behaviour**
- **Your legions** in a list at the left, each with its effort, food and order. **End the day** at the lower right, with the number still idle.
- Point: path, effort, where each day ends. Press: go; on touch, tap twice. A drag over 6 pixels is not a click.
- **A refusal says why, where you clicked.** Today the battle only makes a sound, and a refused command shows nothing.
- **Verbs are never hidden.** Each shows cost, result and risk; a missing one shows what would give it, in words on the page.
- **A list of what you know**: signs, gates, homes, quests. Each row goes there. It is also the way in for the keyboard.
- **Tracks** is one view, on by itself when a quarry is pinned; age is shown by shape, not only by colour.
- **News is at most three lines**, each with its cause, only about what you could know, and never on top of something else.
- Mood is a pose, not a meter.

**Ten-second test.** Where am I, where may it be, what can I do here, what is left of the day.

**Budget.** 60 frames a second near on an ordinary laptop; the map opens in 3 seconds; any screen can be photographed in 5.

## 8. What is taken from the old work

State: **W** works, **U** built and never wired, **D** only designed. Paths are under `gk-core/src/FusionRpg.Core` unless said.

| From | State | We take | Wave |
|---|---|---|---|
| `Keepverse.Rpg` `elements.json`, `Resolver.Ground`, `Minds`, `EliteFoe`, the Seraph's mark | W | As they are, then extended | W1-W3 |
| `keepverse-game` battle: field, figures, labels, slips, picking, preview and press, speed and skip, effects | W | Moved to `board`, used by both | W0 |
| `Guard.Tests/WorldDeterminismGuardTests` | W | Pointed at the new projects | W0 |
| `World/Intel` Visibility, IntelRecorder, IWorldView, IntelSeed | W | Creep, memory with age, one believed view, opening rumours | W2 |
| `World/Turn` TurnEngine, WorldCommandAdmission | W | Fixed order of phases, refusals with a code | W2 |
| `Delve/Roll` streams and graph validation; dungeon layouts | U | A stream per pass, the checks, recipes in words | W2-W3 |
| `World/Loam` spread and WildSpawnRoller; `economy-principles.md` P9 | W, D | Collect then change; home-ground weight; taking faster than healing | W3-W5 |
| `WorldSim/LazyWorldCore.CulledAt`, `WeatherCore` | U | Amount and day computed on reading; weather by seed and day | W5 |
| `WorldSim/NaturalLaw` | U | Harm that builds up, is foretold, and can be stopped | W5 |
| `EventPolicy`, `gm-machine` and `event-generator` packs, `Delve/Events` | U | The rule format of 5.3; chance that grows with each miss | W5 |
| `npc-story-events/spec-story-ledger.md` | D, no line of code | Facts only added, a key from the cause, order by number and never by clock, closed fields per kind | W1 |
| `npc-story-events/` selection and failure-branch specs | D | Consequence before chance; a defeat leaves a thread to follow | W5-W6 |
| `Delve/Quests` QuestOffer, QuestProgress | U | Offer only what the land can satisfy; progress read from facts | W5 |
| `TurnCalendar` special weeks | W | "The week of the Boar", known in advance | W6 |
| `species-craft-ideal.md`, `species-selection-ideal.md`, ruling R9; `ItemUpgradePolicy` | D, W | Two parts per beast, from it alone; no dominant reward; gear that climbs | W4 |
| `Delve/Wild/Disposition`, `CompendiumReveal` | U, W | Ordered moods with a cause; a book that never forgets | W4 |
| `world-graph-ideal.md` "object x object" | D | `beside` | W3 |
| `gk-web` old map: camera rules, verb bar, tracks lens, outliner, news queue, fog wording | mostly U | The rules in section 7, redrawn | W2-W5 |

**Built new, because there was nothing to take:** the hex layout (the old map was a web of sectors and two hand-made worlds), things
as records, signs and trails, breaks and leaving, marked charges, a command id.

**Buried, not dropped** (owner): the node world map with its sectors, supply and topology, and the delve with its encounter selector,
events, talking to wild creatures and elite rolls. The hunt takes ideas from them and deletes nothing of them;
[buried-maps.md](buried-maps.md) says how to dig them up.

**Left dead on purpose:** trophy ids (8,296 of them) and their pipeline, capture by dice, loot pity, seasons, `location-map`, the Phaser
drawing of the old map, `FieldCore`'s catching up. **Kept small, with the owner's yes:** the ruling of September 2026 that a set
made from a beast is enhanced with that beast's material lives on as two worn pieces of one beast waking a small gift (W6).

## 9. Waves

One wave is one branch per repository, one pull request, one CI run, one playtest by an auditor who uses only the screen.

| Wave | The player can | Built | Deleted |
|---|---|---|---|
| **W0 Clear ground** | play the loop from `main` | Section 11 | - |
| **W1 One beast worth hunting** | hunt the Boar in three clashes, with a choice between them. No map | The first four rules of 3.2; lasting wounds; one crafted item; the chronicle | - |
| **W2 A page to walk** | leave camp, ink a land, creep, rest, leave, return | Forge with open links; days as turns, orders that carry on, law runner; sight and memory; `map` screen, near and far; save 2 | The unreached forge code in `Core/Content`; `location-map` in `gk-web` and `gk-data` |
| **W3 Touch and break** | use, burn, freeze, smash and work the land; pass one gate three ways | Things; verbs; ash and map lifetimes; `spread`; gates and things in the forge | - |
| **W4 The hunt on the land** | read habits, cut off a beast, clash on that ground, craft, improve | Homes, `roam`, `fade`, signs, moods; Gryphon and Lurker; parts, recipes, the book | The hunting ideas once built: `species-craft-ideal.md`, `species-selection-ideal.md` |
| **W5 It lives** | empty a valley, read a forecast, stop a fire, come back to news; take quests from the land | `weather`, `breed`; fortunes; GM rules; news; quests; the Ash Hart | The unreached parts of `WorldSim`, `EventPolicy`, `Time`, `Location` (about 16,900 lines), as its own change; the two unread packs |
| **W6 Worth another evening** | raise ranks, bait, ambush, face the Wyrm, play a second kind of land | Ranks; second recipe; first ten minutes; sound; the dullest point of each wave fixed | - |
| **W7 Seams** | - | One small system plugged in without touching the others; the page shown through `gk-vcmi` with a fake server | `gk-vcmi`'s need for the old engine |

**If W1 is not fun, stop and change the hunt** before any map is built. **Cut in this order if a wave grows:** the pair gift, leap and
pull, `beside`, the second recipe. Never cut: marks, leaving, saving, the reason for a refusal.

**Content budget:** 5 beasts, 10 parts, 10 recipes, 14 things, 5 fortunes, 7 grounds, 5 laws, 8 rules, 3 kinds of quest, 2 recipes of land. A missing
drawing must fail, not fall back to the Spearman as it does now.

## 10. Evidence that closes the goal

1. **The hunt is fun without a map.** Three fresh auditors hunt the Boar three times each. Each one's third plan differs from the
   first and they say why; each dodged a marked charge and made it hit stone. Printed before W2 starts.
2. **Played.** A fresh auditor, from the title page with only the screen, hunts, crafts, and hunts something harder. Pictures of each
   step. The dullest point of each wave was named, fixed and played again.
3. **Reading, not following.** One hunt won by waiting where the beast would be. The same hunt with a few and with everyone: the few meet it,
   the many find it gone, and the screen had said so.
4. **The land answers.** Four element reactions and three kinds of broken thing change a path, a view or a home, and remain after a
   reload. One gate, three builds, three ways, and three different lands left behind.
5. **The fight is on the land.** The same beast before and after burning its ground; the same fight with and without the crafted item.
6. **Forged.** 1,000 seeds per recipe in under 60 seconds, with the share that passes the first time; a sheet of 12 lands.
7. **Honest.** Over 1,000 seeds, ten days at once equals ten times one day, in any order of pages; a command sent twice is done once; no
   preview tells what the player could not know.
8. **Harm can be stopped.** A forecast fire that burns when ignored and stops at a firebreak.
9. **Data, not code.** One law, one GM rule, one thing and one recipe added as records.
10. **Open.** W7's system changes no older one (`git diff --stat`). The same hunt, leave and return gives the same world through
    `gk-vcmi` with a fake server, with a list of what VCMI cannot show. The fork answers only after a handshake written for Windows,
    so a real one cannot run here.
11. **Worth telling.** Someone given only the chronicle, and no game, retells three hunts and how one beast came by its fortune; every claim
    is checked against what happened. Nobody in it knows what they could not have seen.
12. **Fortune is not a prize.** One seed played twice, a fight won and the same fight lost: every fortune roll is the same. One player takes
    the thing first; another lets the beast have it and hunts the finer part.
13. **Clean.** Everything merged and pushed, branches deleted, `git status` clean, each row of section 8 taken or dropped with a reason.

## 11. W0 and W1 in detail

Ready once the loop's agent has finished. `Keepverse.World` itself touches no file of the loop.

| W0 | Done when |
|---|---|
| 1. `keepverse-loop` pushed and merged in four repositories, in dependency order. **First** | `main` plays; branches gone |
| 2. A battle starts from a `Fight` (stacks on both sides, their health, ground, land, hour, sky, where spoils come from); a contract is one maker of it | Save, resume and drop tests pass; `BattleLog` no longer names `Offer` |
| 3. Hex, paths, lines of sight, random streams and the content reader move to `Keepverse.Kernel`, over any grid, streams keyed by text. `Field.Radius` and `Field.Count` stop being constants | Same seeds, same battles as before; a field of radius 6 with 5 leaders and 8 stacks a side starts, as legion.md needs |
| 4. Commands and pages register themselves, in C# and in the client; one list of screens. **Modules also bring the hub their contributors, channels and per-point rules** (`RpgRules`, `Words.Channels` are closed lists today); the hub still refuses to start when one is missing | A toy page and a toy channel are added without editing a `switch` or a list |
| 5. The client's `board` folder: field, figures, labels, slips, picking, path marks, with the caps (420 pieces, 61 hexes of reach, 60 dashes) as arguments | The battle looks the same |
| 6. Still mode: one frame on request | A picture within 5 seconds; one battle picture takes 18 today |
| 7. Trial: 640 and 1,344 hexes near and far; shadows that follow the camera | Frame time, triangles, pieces and scene objects written down. Draw calls alone say nothing |
| 8. CI checks `keepverse-game`; the determinism guard covers the new projects | Seen on the pull request |

| W1 | Done when |
|---|---|
| 1. Marks with shapes that hold their aim, and a charge that meets stone | The Boar misses a player who stepped aside, and the screen showed the line |
| 2. Breaks, leaving, lasting wounds | A hunt of three clashes can be saved and resumed anywhere |
| 3. The Boar: one record, two marked attacks, two parts, its drawing. **Its health follows the size of party it is meant for**, never a plain number: legion.md makes stacks of dozens | It loses an attack when a tusk breaks; the same Boar is a fair fight for 4 bodies and for 40 |
| 4. Between clashes: chase, prepare one thing of the next board, or rest | Each is the best choice in some hunt |
| 5. One item from each part, giving a rule; never dropped by contracts | The fight with it is different |
| 6. The chronicle in the save | A hunt reads back right from its facts alone, as in evidence 11 |
| 7. A hunt is offered on the contract board | Three auditors, as in evidence 1 |

The choice between clashes is a small page that W4 replaces with the land. Everything else of W1 stays. New records of W1 name none of
the five attributes, because legion.md replaces them with twelve.

## 12. Risks

| Risk | Answer |
|---|---|
| The hunt is not fun | W1 finds out first |
| Walking is dull | A smaller, denser page; going where it will be; dead ends that pay; no walk without a choice |
| Fire answers everything | It costs cover, the hide, and wakes the land; beasts burn less |
| Ending days becomes a chore | Paths and standing orders carry on by themselves; the button leads to whoever is idle; with one legion it is one press |
| Too many meters | One cost (effort), one clock, mood as a pose, weather in one word. Food and water belong to the road |
| The page is too heavy | The trial in W0; standing things only near the camera |
| Rules feed each other without end | Stated depth, budgets, 100 days over 1,000 seeds |
| A beast dies out and its recipe with it | Newcomers from the edge, within a stated number of days |
| Hexes leak on a square grid, diagonally between two blocked hexes | The adapter closes the gap or reports it |
| Two agents change the battle at once: W1 here, L5 in legion.md | One after the other, agreed: W0, then W1, then L5. If W1 grows long or stops this plan, L5 goes next and does not wait for W2. L1 to L4 wait for nobody |
| A whole legion buries one beast | Noise: it hears them and is gone (3.6). W1 is played with today's small band, so it does not wait |
| Two agents in one repository | One worktree each; what is shared is in `nomad-band.md` section 8 |

## 13. Decided by the owner

- **Who goes on a hunt**: any legion the player splits off ([legion.md](legion.md) section 1). What its size costs is ours, in 3.6.
- **The dead stay dead, and a hunt is a legion fight** (owner): 3.1.
- **One land here, many lands later.** The adventure map is one region. The node world map that joins regions is buried for the future
  ([buried-maps.md](buried-maps.md)), together with the delve.

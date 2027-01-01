# Keepverse World: master plan

Written 2027-01-01, before any of it was built. Delete this file when the goal is met; by then the code and
the pack say it. Only the next wave is planned in detail. After each wave, play it, then rewrite the rest.

## 1. Goal contract

**Outcome.** A player opens the game in a browser, steps out of camp onto a map that was forged from a seed,
chooses a beast, follows its signs, changes the land to get at it, fights it on that same land, makes gear from
its parts, and goes after a harder one. They leave, time passes, they return, and the land has moved on.

**How we work: creative mode.** The lead has full say over mechanics, names, look and order, and delivers a
finished game, not a system. For a large choice, sketch two or three truly different directions, then pick. Ask
the owner only to change the vision.

| In | Out |
|---|---|
| Adventure map, hunting, crafting from parts, destructible land, quests read from the world | The story engine and god mode (LLM). Only its door is kept |
| World-forge: every map is generated from a recipe and a seed | Hand-made maps, a map editor |
| GM machine and sim engine: **shallow, driven by data**, deepened later by content packs | Deep simulation, economy, diplomacy |
| A modern, readable screen in the look the game already has | Holding land, empire building, loam (owner's decision, section 13), multiplayer, running real VCMI |

**Done when** every line of section 10 has its evidence. The hard rules are in section 6.

## 2. The game in one evening

1. **Minute 0.** The signpost at camp points outside. The book turns to a wide page: a strip of inked land around
   camp, and blank paper beyond it. Walking inks the page.
2. **Minute 2.** The hunter's book shows five beasts: what it is known to like, the part it gives, what that part
   makes. You pin the Bramble Boar because its tusk makes your axe push harder.
3. **Minute 4.** Torn bark, one day old, pointing east. A thicket closes the way: cut it slowly, burn it and lose
   the cover, or walk around and lose the morning.
4. **Minute 7.** You see it before it sees you. Boars charge. There is a boulder behind you.
5. **Minute 8.** The fight is on the ground you stood on: the boulder is there, and so is the brush you left.
6. **Minute 12.** Tusk, hide. The hide is singed because you used fire. Home, craft, wear: the axe now shoves two.
7. **Later.** The burnt slope is ash. Something new grazes there that only comes to burnt land.

The promise: **your build opens the land, and the land changes your fight.** Nothing else here matters as much.

## 3. Who changes the world: four hands, one door

| Hand | Changes the map by | Now |
|---|---|---|
| 1. Story | A player asks the story engine to change the world | **Not built.** Later it uses the same door |
| 2. GM machine | Rules in the pack answer what happened with a prepared event | Shallow: one rule reader, about 8 rules |
| 3. Sim engine | Laws in the pack say what time does: grow, burn, breed, melt | Shallow: about 7 laws |
| 4. Player | Walks, takes, breaks, burns, freezes, fights, finishes quests | **Built fully** |

All four go through **one door** with the same short list of changes. What differs is what each hand may write:

| | Hero, bag, what was seen | Ground, things, beasts | Clock | News, quests |
|---|---|---|---|---|
| Player | yes | yes | by acting | take, finish |
| Sim | no | yes | no | no |
| GM | no | add, remove, change | no | yes |

They never write at the same moment. A **watch** (a quarter of a day) is the beat:

```mermaid
stateDiagram-v2
    [*] --> Acting
    Acting --> Walking: path chosen
    Walking --> Acting: arrived, or something new was seen
    Acting --> Working: verb used on a thing or a hex
    Working --> Acting
    Acting --> Fighting: met a beast
    Fighting --> Acting: won, or woke up at camp
    Acting --> TimePasses: steps spent, rested, or a fight took the watch
    TimePasses --> Acting: sim laws, beasts move, GM at dawn
```

A page has a life of its own: `Blank -> Forged -> Open -> Left(at watch n) -> CatchingUp -> Open`. Catching up is
the same watch step, repeated, so ten days at once equals one day ten times by construction.

## 4. What the player can do: chosen and ordered

Each candidate was judged by four questions: does it change the map, does it feed the build, does it reuse what
exists, does it make a choice every minute?

| Order | Feature | Why here |
|---|---|---|
| 1 | Walk, see, spend the day | Nothing else can be felt without it |
| 2 | **Touch and break**: take, open, cut, burn, freeze, smash, pull, leap | The base the owner asked for, and what makes this map unlike others |
| 3 | Hunt a chosen beast by its signs | The reason to walk |
| 4 | Parts become gear you chose | Closes the loop, and is the only gear with no luck in it |
| 5 | Leave and return; land empties and heals | Makes choices last |
| 6 | Quests read from the state of the world | Gives the old contract board a place on the map instead of a second loop beside it |
| 7 | Bait, traps, ambush, a wounded beast that limps home | Depth once the loop is already good |

**Not now, and why.** Taming and capture (needs a stable and its own loop). Fishing, farming, building (new loops;
section 6 lets them plug in). Holding land (the strategy layer, next goal). Several heroes (the rules know one).

## 5. Design

### 5.1 Page and clock
A page is 48 x 28 hexes, pointed side up like the battlefield, in offset rows so that it maps one to one onto a
square grid such as VCMI's. A day has four watches: dawn, day, dusk, night; the client already paints all four. A
watch is a number of steps, read from the hub, so a build can walk further. Roads are cheap, water and brush dear.
Walking stops when something new is seen. A fight or a night's rest spends a watch.

### 5.2 Things: one small state machine for every object
Every object on the map is a record with states, never a class. A tree, a boulder, a chest, a shrine, a bridge, a
nest and a dam are all this:

```json
{ "id": "thing.thicket", "name": "Thicket", "start": "grown",
  "states": {
    "grown":   { "blocks": ["move", "sight"],
                 "on": [ { "with": ["Fire"], "to": "burning" },
                         { "with": ["Iron", "Melee"], "to": "cut", "steps": 3, "gives": ["part.withy"] } ] },
    "burning": { "catches": "Fire", "after": { "watches": 1, "to": "ash" } },
    "ash":     { "after": { "days": 9, "to": "grown" } },
    "cut":     { "after": { "days": 5, "to": "grown" } } } }
```

`on` is the player, `after` is time, `gives` is the reward, `needs` is a condition, and the state itself says whether
it was used. This covers what VCMI does with limiters, rewards, visit modes and reset periods, in one idea.

**Verbs come from the hub.** `with` names the tags of an action the hero really has. Nothing else grants a verb:

| On the map | Comes from, today |
|---|---|
| Burn | Cinder Sweep, or a Strike with the ember staff |
| Freeze | Rime Lance |
| Shock | Forked Spark |
| Smash | Shoulder Charge |
| Pull | Hookline |
| Leap a gap | Slipstep |
| Cut | Any Iron melee weapon, slowly |

So species, attributes, tree and gear all open land, through the one hub. A verb the hero lacks is shown with what
would give it. **Every gate has at least two keys, and one of them anyone can craft** (fire pot, frost flask, pick).

### 5.3 Ground: one element table for map and battle
The pack already says that Fire turns brush to ember and ice to water, and Frost turns water to ice. The map reads the
**same records**. Burn a slope and the fight there has ember; freeze a ford and you can cross, until it melts. Adding
an element later (see `combat-depth-debt.md`) adds its map effects with no code.

### 5.4 Beasts
A beast is an actor with a stack, standing on a hex, with a home, habits by watch, and a mood:
`calm -> wary -> flees or charges`. It really walks, so **signs are true**: where it passed it leaves a mark with an age
and a direction, and marks fade. Tracking is reading a real path, not filling a bar.

Five beasts. Each teaches one thing about the land. Names are a starting point for the designer.

| Beast | Lives | Habit | What the player learns | Its part makes |
|---|---|---|---|---|
| Bramble Boar | brush | charges on sight; staggers if it hits stone | the land is a weapon | more push |
| Gryphon (drawn) | heights | flies over gates, home at dusk | time is a tool | more movement |
| Mire Lurker | water | unseen while in water | freeze the pool and it is caught | stronger statuses |
| Ash Hart | burnt land only | flees at sight; cover matters | you can **make** a habitat | first action in a fight |
| Quarry Wyrm | a den behind a gate | eats the others, so they grow scarce while it lives | read the whole page | a fabled item |

**How you kill matters.** Each beast has two parts, and the tags of the blows decide which: fire ruins a pelt and
hardens a horn.

### 5.5 Map to battle and back
The board is cut from the page: the hex you met on and its surroundings give ground and stone. Meeting a calm beast
opens with it Staggered; being charged opens with it beside you. What happens to the ground in the fight is written
back to the page. Losing costs the watch, not the run: you wake at camp at the next dawn.

### 5.6 Parts and craft
A recipe names its parts and gives one exact item, seen in full before you hunt. Items are ordinary gear, so they
reach the fight through the gear contributor; nothing new is wired. Contracts stay the place for lucky drops.

### 5.7 Sim engine: laws are data
A law is one of a few kinds with numbers from the pack: `grow`, `spread`, `melt`, `breed`, `roam`, `fade`, `weather`. Each
reads only its own page and draws from `(seed, page, law, watch, place)`, never from a shared stream. Hunted
land empties; left alone, it fills again; a beast that is gone stays gone until a neighbour moves in.

### 5.8 GM machine: rules are data
A rule is `when` something happened or is true, `chance`, `cooldown`, and `do` a list of changes through the door. A
preset holds the pace: a few qualities that rise and fade (tension, plenty) and a budget per day, so events cannot
pile up. At dawn only. First rules: a storm front, a fire in a dry spell, a merchant's cart, a herd passing through, a
rival who takes your quarry if you dawdle, the Wyrm waking after many kills, mercy after two defeats.

### 5.9 World-forge
`Forge(recipe, seed) -> page`, as small passes that each do one thing. What is learned from VCMI is the shape: a graph
of zones, guarded links, value against guard, free paths first and scenery last. No VCMI code is copied.

1. **Graph**: zones and links from the recipe, camp first, harder land further out.
2. **Layout**: a seat for each zone by pull and push, then every hex to a zone, with rough edges.
3. **Land**: water, heights, ground by zone.
4. **Ways**: free paths inside zones, roads, and **gates** on links: thicket, ford, rockfall, den.
5. **Homes**: a territory for each beast, with food, water and a lair.
6. **Things**: by value and density; better things deeper in and better guarded; one landmark per zone.
7. **Scenery**: fills what is left and never closes a way.
8. **Check**: everything reachable, every beast has a home, every gate has its two keys, no long empty walk. A page that
   fails is forged again from the next sub-seed, and the number of tries is part of the result.

A recipe is plain data, so a pack can add one today, and the story engine can write one later.

## 6. Architecture

```
Keepverse.Kernel   Hex, RandomStream, content reader. Moved out of Rpg, not written again
Keepverse.World    page, clock, things, laws, rules, forge, the door. No battle, no hero words
Keepverse.Actor    unchanged
Keepverse.Rpg      joins them: verbs from the hub, meeting to battle, parts to gear, quests
Keepverse.Server   unchanged, thin
keepverse-game     one new screen, `map`, and a page of the hunter's book
```

**The door is a hub, like the ActorHub.** A system (walking, things, hunting, laws, GM, quests) registers itself with its
own slice of state, the commands it knows, its answer to what happened, and what time does to it. The host names the
systems it needs and the hub refuses to start when one is missing or given twice. A system sees the world and the
happenings, never another system.

**Hard rules**
1. The world is the origin: forged base, changes on top, and the watch it stands at. A running map is a projection.
2. Every change goes through the door, names its hand and its cause, and is refused loudly if that hand may not.
3. Happenings are answered in order, to a stated depth. No chain without an end.
4. The same base, commands and watches give the same world. Advancing a then b equals advancing a + b.
5. A command carries an id. Sent twice, it is answered twice and done once.
6. Each screen shows; it never decides. Every preview is the real call on a copy. Hidden things are never sent.
7. Creatures are actors with a stack; every fight is the one battle engine; every number comes from the ActorHub.
8. Content lives in the pack `fantasy`. A new thing, beast, law, rule or recipe is a record, not code.
9. A wave deletes the old code and documents it replaces. What was deleted can be read at `gk-core` `edded08`.

**Save.** Version 2 holds the base page next to its changes, so a later change to the forge cannot break an old world;
tests check that the seed still gives the same base. Version 1 saves open and are given a world.

## 7. The screen

**Look.** The pop-up book the game already is. Land not yet seen is blank paper with a pencil sketch; seen land is inked
and its things stand up; land seen before and now out of sight is faded ink. Fire scorches the paper. The hour
lights the page. No new style, no stock art; everything is drawn by code as now.

**Layout.** Hero at top left. Day, watch and weather at top centre. The pinned quarry on the right: what is known, the last
sign, what its part makes. At the bottom, the verbs for the chosen hex, each with its cost, result and risk.

**Behaviour.**
- Point: the path, its cost, where the watch ends, and who would notice. Click: go. Hold or right-click: what is this?
- Drag, wheel, arrow keys, numbers for verbs, Escape. Works with touch. Calm mode and large text as elsewhere.
- Far zoom is an inked map of homes, gates and roads. Near zoom is the diorama. One camera, no second screen.
- On return, a slip of news says what changed and why, and each line flies to the place.

**Ten-second test.** Someone who has never seen it says where they are, where the quarry may be, what they can do here,
and when the watch ends.

**Budget.** 60 frames a second on an ordinary laptop with the whole page in view; the map opens within 3 seconds.

## 8. Large choices

| Question | Considered | Chosen, because |
|---|---|---|
| The map's shape | Graph of places; free movement; hexes | Hexes: land can only be burnt or frozen if it is made of pieces, and the battle already speaks hex |
| Objects | A class each; VCMI-style reward tables; small state machines | State machines: use, destruction and regrowth are one idea |
| Time | Real time; a turn per step; watches | Watches: a day has a shape, beasts have habits, catching up is a loop |
| Finding a beast | Stacks in plain view; a contract that loads an arena; true signs | True signs: the walk becomes the hunt |
| Saving the world | Replay every command; whole snapshot; base and changes | Base and changes: small, survives updates, and is what another engine needs |
| Gates | Keys found in chests; level limits; verbs | Verbs: builds differ by where they can go |

## 9. Waves

One wave is one feature branch per repository, one pull request, one CI run, one playtest. Designer, implementer and
an independent auditor who uses only the screen.

| Wave | The player can | Built | Deleted |
|---|---|---|---|
| **W0 Clear ground** | play the loop from `main` | Section 11 | nothing yet |
| **W1 A page to walk** | leave camp, ink a forged page, spend days, leave, reload, return | Forge passes 1-4 and 7-8; door; clock; sight; map screen | Unreached forge code in `Core/Content` (about 2,900 lines); the orphan `location-map` in `gk-web` |
| **W2 Touch and break** | take, open, cut, burn, freeze, smash, pull, leap; three builds pass one gate three ways | Things; verbs from the hub; element table on the map; fire; pass 6; craftable keys | - |
| **W3 The hunt** | choose a beast, track it, fight on that ground, craft, wear, hunt harder | Beasts, signs, moods, pass 5; meeting to battle and back; parts, recipes, hunter's book | Hunting parts of `tier-system-ideal.md` and `world-graph-ideal.md` |
| **W4 It lives** | empty a valley, leave ten days, read the news, find it healed; meet events; take quests on the map | Laws; catching up; GM rules; quests; contracts placed on the page; a second recipe | `WorldSim`, `EventPolicy`, `Time` except `ServerClock`, `Location` (about 16,900 lines and their tests); the unread `gm-machine` and `event-generator` packs; `world-continuity/` |
| **W5 Worth another evening** | bait, trap, ambush, chase a wounded beast home, face the Wyrm | Wounds that last; first ten minutes; sound; balance; the dullest point of every wave fixed | - |
| **W6 Seams** | nothing new | One small system plugged in without touching the others; the page shown through `gk-vcmi` with a fake server. The fork answers only after a handshake written for Windows alone (`client/StoryTellerGateway.cpp`), so a real one cannot run here | `gk-vcmi`'s need for the old engine; the old map bridge if nothing uses it |

**If a wave grows too big, cut in this order:** W1 heights; W2 pull and leap; W3 the fifth beast; W4 the second recipe; W5
traps. Never cut: saving, the news slip, the two keys per gate.

**Content budget.** 2 recipes, 6 lands (drawn), 5 beasts, about 18 things, 10 parts, 10 recipes, 7 laws, 8 rules, 3 kinds of
quest. Each record does something no other does. Art is the largest cost; a missing drawing must fail, not fall
back to the Spearman as it does now.

## 10. Evidence that closes the goal

1. **Played.** A fresh auditor, from the title page and with only the screen, reaches the first crafted item, then hunts a
   harder beast. Pictures of each step. The dullest point of each wave was named, fixed and played again.
2. **The land answers.** At least four element reactions and three kinds of broken thing change a path, a view or a
   home, and are still there after a reload.
3. **The build opens the land.** One gate, three builds, three ways, in pictures.
4. **The fight is on the land.** The same beast is fought before and after burning its ground, and the boards differ.
5. **The part changes the fight.** The same battle with and without the crafted item, numbers side by side.
6. **Forged, not drawn.** 1,000 seeds per recipe pass every check in under 60 seconds, and a sheet of 12 pages looks
   varied. No map file exists in the pack.
7. **Time is honest.** Over 1,000 seeds, ten days at once equals ten times one day; a command sent twice is done once.
   Under 60 seconds.
8. **Data, not code.** One new law, GM rule, thing and recipe are added as records only, and the world changes.
9. **Open.** The W6 system's `git diff --stat` touches no older system.
10. **Same through VCMI.** Kill a beast, open a chest, clear a rockfall, leave, ten days, return: the same world from our engine and through
    `gk-vcmi` with a fake server, and a list of what VCMI cannot show.
11. **Clean.** Everything merged and pushed, branches deleted, `git status` clean, the deletions above done or dropped with a
    reason.

## 11. W0 in detail

Ready to start once the loop's own agent has finished. Order matters only where stated. `Keepverse.World` itself
touches no file of the loop, so its forge, door and clock may begin earlier, on a branch from `keepverse-loop`, where
`Hex` and `RandomStream` live.

| Task | Done when |
|---|---|
| 1. `keepverse-loop` is pushed and merged in four repositories, in dependency order. **First** | `main` plays; branches gone |
| 2. A battle starts from a `Fight` (foes, ground, twists, where spoils come from), and a contract is one maker of it | The save, resume and drop tests pass; `BattleLog` no longer names `Offer` |
| 3. `Hex`, `RandomStream` and the content reader move to `Keepverse.Kernel`; a stream is keyed by text, not by contract number | Same seeds give the same battles as before the move |
| 4. Commands and pages register themselves, in C# and in the client; the screen list exists once | A toy page is added without editing a `switch` |
| 5. The hex ground drawer moves from the battle screen to `stage` and takes any size | The battle looks the same |
| 6. **Trial:** a page of 1,344 hexes and 400 standing things, near and far | Frame time and draw calls are written down; the look is approved or the page shrinks |
| 7. A still mode that draws one frame, for pictures | Any screen is photographed within 5 seconds without a graphics card. Today one battle picture takes 18, and six at once do not finish |
| 8. CI checks `keepverse-game`; it checks only the old client today | The wave's pull request shows it |

## 12. Risks

| Risk | Sign | Answer |
|---|---|---|
| Walking is dull | More than 8 steps without a choice | The forge check counts it; density is a number in the recipe |
| The page is too heavy or too busy to read | W0 trial, ten-second test | Far zoom is flat ink; fewer, larger things; a smaller page |
| A player is stuck behind a gate | Forge check, auditor | Two keys, one craftable |
| Fire, breeding or GM rules feed each other without end | 1,000 seeds run for 100 days | Budgets, stated depth, limits in each law |
| Hexes leak on a square grid: two blocked hexes can be slipped between diagonally | W6 check | The adapter closes the gap or reports it. Any step on our page is legal on a square grid |
| This grows a second combat system | A wave edits damage rules | It may not. Combat depth is its own debt, in `combat-depth-debt.md` |
| Two agents in one repository | Dirty tree, moved branch | Start after the loop is merged; one worktree each |

## 13. Decided by the owner, and still waiting

**Settled by the owner on 2027-01-01: this release is the nomad age.** The player leads a band (a party or a legion)
with no nation and no land. They hunt, grow rich in materials, and trade with strongholds that belong to others, in the
spirit of the Monster Hunter series. Holding land, empire building and its map are not in this release; the nomad age
is what leads to them. Loam, if it comes, is an optional mode of play, and is not in this release either. The reason:
without this the game has little depth and its layers pile on top of each other.

**Logistics is the heart of the nomad age (owner, same day).** It was hidden inside loam and empire building before; with
no empire it stands in the open. The owner's rule:
- **Anyone can carry. There is no porter kind.** What is limited is room and weight, and both are resources.
- **Carrying has a price.** The question is who suits it, and what they pay for it.
- Load and slots are data: a base from the species, raised by level and skills, raised or lowered by equipment, and
  used up by supplies. A cultivation game would keep the idea and change the numbers and prices.
- One rule for a band of any size: under about 20 bodies each unit is one member. There is no party mode.

- What else decides it, agreed with the owner: bodies still alive, their condition (wounds, hunger, fatigue), the
  leader, the ground and weather, the way of carrying (on the back, drawn, or shared), and the nature of the goods.
- **Logistics never stands alone: everything burns resources.** A band that moves must eat and drink (mortals) and must
  rest to recover; cultivators burn spirit stones and qi instead. Every action costs something. The old design is
  `architecture/resource-hub-ssot.md`: six pools in each actor, any of which an action may cost.

This matches the owner's ruling of 2026-09-13 on legion cargo (slots and weight, every member, by species; see
`architecture/scoped-inventory-hierarchy-ideal.md`), not loam's rule that only bearers carry.

Trade with strongholds and logistics are therefore in the vision of this release, and no wave above plans them yet.

**The PvZ edition.** The old strategy map, expeditions and delves are used only by the PvZ edition. Until the owner says whether that
edition may lose them, they stay frozen: nobody builds on them and nobody deletes them. This blocks no wave.

# Keepverse basic loop: rules and content

## 1. The pleasure

1. Minute 0: "That contract pays a weapon I want, but its elite is wearing it."
2. Minute 1: "Shove him into the rock: he staggers, my troops finish him."
3. Minute 2: "He charges next, there. I will not be there."
4. Minute 4: "Three drops, one pick. This one makes my sweep reach."
5. Minute 5: "One more point opens that node. One more contract."

## 2. Attributes

All five start at 1. Creation gives 5 points, maximum 4 in one. Each level gives **2 points and 1 node**. No cap later.
Each gives one `more` gift worth score x value, so it multiplies gear and tree.

| Attribute | One point | Why pick it |
|---|---|---|
| Might | 6% more `damage[Melee]` | Biggest hits, Impact included |
| Finesse | 6% more `damage[Ranged]`, +1 `speed` | Act first, hit without being hit |
| Wits | 4% more `damage[Element]`, 10% more `status` | Hit late, hurt often: ticks ignore armour |
| Vigour | 8% more `hp` | Half an enemy hit per point; feeds Ward and healing |
| Command | 5% more `troop:damage`, 3% more `troop:hp` | Only one for the second actor |

Before confirming a point, show the new Strike damage, HP, order and unlocked gifts.

## 3. Formulas

Use `decimal`. Round half up once, at the end. `n` is level, `k = n-1`.

| Curve | Formula | 1 | 5 | 10 | Used for |
|---|---|---|---|---|---|
| Edge E | 1 + .27k + .03k² | 1 | 2.56 | 5.86 | Enemy HP, enemy armour |
| Hide H | 1 + .20k + .012k² | 1 | 1.99 | 3.77 | Enemy Power; armour items; warband troop HP and armour |
| Gear G | 1 + .15k | 1 | 1.60 | 2.35 | Weapon Power (item level), hero HP (hero level) |
| Drill T | 1 + .30k | 1 | 2.20 | 3.70 | Warband troop Power |

**Channel value** = (base + Σflat) x (1 + Σincreased) x Π(1 + more). A gift applies when the skill has **all** its tags.

**Hit**
```
d     = (Power x coef + flat) x (1+Σincreased) x Π(1+more) x pincer x charged x Π(1+taken)
h     = max(d/4, d - armour)            armour = 0 if target Staggered or hit is Impact
total = max(1, round(h x (N+1)/2))      N = attacker's living bodies
```
Damage runs through Ward, then the stack's HP pool. Bodies = ceil(pool / body HP).
**No randomness in a hit**: no miss, crit or range. Pincer, Charged and Staggered replace crits.

| Other value | Formula |
|---|---|
| Hero max HP | 55 x G(level), through `hp` |
| Burning tick, Bleeding | coef x Power x `status` x (N+1)/2; ignores armour |
| Ward, heal | Share of **caster's** max HP |
| XP to next level | 100 + 75(n-1); level cap 10 |
| XP for contract C | 80 + 20C; +20% per twist |
| Drop item level | C |
| Enemy budget | 4 + .6(C-1) body points |

Level 10 needs 3600 XP, about 19 Even contracts. The first win gives level 2.

**Worked numbers** (hook-axe, coat, against a Spearman body of contract C = level)

| | L1: Might 4, Vigour 3 | L5: Might 9, Vigour 5 | L10: Might 12, Vigour 6 |
|---|---|---|---|
| Increased damage / HP | 0 / 0 | 38% / 20% | 50% / 50% |
| Strike before armour | 18.6 | 51.0 | 90.9 |
| Body HP, armour | 32, 2 | 82, 5.1 | 188, 11.7 |
| Strike total, hits to kill | 17, **2** | 46, **2** | 79, **3** |
| Hero HP | 68 | 148 | 287 |
| One body's hit, hits to die | 10, **7** | 20, **8** | 38, **8** |
| Ward / Red Thread | 14 / 20 | 30 / 44 | 57 / 86 |
| Burn tick, staff, Wits 4 / 9 / 12 | 6 | 20 | 37 |
| XP to next / per contract | 100 / 100 | 400 / 180 | max / 280 |

## 4. Battle rules

**Board.** Hexagon of radius 4, 61 hexes, axial (q,r), |q|, |r|, |q+r| ≤ 4. No height. One actor per hex.
Directions 0-5: (1,0) (0,1) (-1,1) (-1,0) (0,-1) (1,-1). All ties resolve by lowest direction, then q, then r.

**Starts.** Hero (-3,2), troops (-3,1). Enemy melee in order (2,-1) (2,-3) (2,1) (1,1); ranged (4,-2) (4,-3) (4,-1).

**Order.** At round start, sort by `speed` descending; ties: warband first, then slot. Fixed for the round. Show it as a strip.
**Hold**: before acting, an actor may move to the end of this round's strip, once per round.

**Activation.** One Move, one Main, one Quick, any order, all optional. Move is not split. Cooldown c: unusable for the next c activations. Minimum cooldown: Main 0, Quick 1.

**Move.** Hexes up to `move`. Actors and Stone block. `Flying` ignores them and ground passed over; it lands on a free hex.

**Parting blow.** Ending adjacency to an enemy by Move: it Strikes at 50%, once per round each. Pushes, leaps and dashes do not provoke.

**Pincer.** A Melee hit deals 25% more if the attacker's friend is next to the target but not next to the attacker.

**Sight.** Ranged skills need a clear centre-to-centre line. Stone blocks; Brush blocks unless attacker or target stands in it. On an edge line, one clear side is enough. Actors never block.

**Targets.** Skills hit enemies only. Ground and Impact hit everyone.

### Push and Impact
Push k: away from the attacker, in the direction nearest the line between them; pull is the reverse and stops adjacent. Each step:
1. Next hex free: enter it, apply its ground, k-1. Entering **Ice** adds 1 step (maximum 8 hexes in all).
2. Next hex is an actor, Stone or the board rim: **Impact**, and stop. Coef .4 x unspent steps (maximum 4). It hits the pushed actor and any actor struck. Tags: the skill's plus `Impact`. Pushed actor becomes Staggered. Stone breaks and becomes Open; the rim does not.

Elites and Swordsmen have `pushed` -1 (push and pull). `Rooted` cannot be displaced.

### Element rule (one rule for all skills, weapons and units)
| Hit tag | Target gets | Ground hit |
|---|---|---|
| Fire | 1 Burning | Brush → Ember; Ice → Water |
| Frost | 1 Chilled | Water → Ice; Ember → Open |
| Storm | Charged | Water: every other actor in the connected Water takes the hit at 50% |
| Iron | nothing | nothing |

Order inside a hit: damage, statuses, ground, push, triggers.

### Statuses
Duration counts the **bearer's** activations, dropping at their end, but not in the activation that gained it. One instance per stack.

| Id | Exact effect | Duration | Stacking | Only this one... |
|---|---|---|---|---|
| `status.burning` | At activation start take .3 Power per stack | 2 | To 3; each keeps its own tick and time; a 4th replaces the weakest | hurts an enemy that does nothing |
| `status.bleeding` | Take .2 Power per hex moved or displaced | 3 | Stronger replaces | punishes movement |
| `status.chilled` | -1 `move` per stack. At 3: loses the next activation, then clears, immune until the end of the one after | Lose 1 stack per activation | To 3; elites to 2 | takes away a turn |
| `status.charged` | Next non-Storm hit deals 35% x `status` more (maximum 100%), then ends | 2 | Stronger replaces | stores damage for someone else |
| `status.staggered` | Armour 0; no parting blow, brace or riposte | 1 | Refresh | defeats armour |
| `status.ward` | Absorbs its amount | To the end of the next round | Larger replaces | is good for the bearer |

### Grounds
| Id | Effect | Changes | Only this one... |
|---|---|---|---|
| `ground.brush` | Blocks sight; Ranged hits from 2+ hexes on an actor inside deal 30% less | Fire | hides |
| `ground.ember` | On entering, or starting an activation here: 1 Burning of 8% of bearer's max HP | Lasts 3 rounds; at round end first spreads to adjacent Brush, then ages; then Open | spreads |
| `ground.water` | Costs 2 move; clears Burning | Frost, Storm | carries Storm |
| `ground.ice` | Lengthens pushes | Fire | multiplies push |
| `ground.stone` | Blocks move and sight | Impact | is a wall you can spend |

**Bodies falling.** Healing raises bodies up to the starting count, never an emptied stack. A stack at 0 leaves its hex at once.

**Win**: no enemies left (even if both sides fall together). **Loss**: no warband left, or round 10 ends. If the hero falls, troops fight on; that win offers 2 drops, not 3.
**A loss costs** that contract and its promised item. You gain XP x 50% x share of enemy HP destroyed. After any battle everyone heals and new contracts are drawn.

**Triggers.** Moments: `Hit`, `HitTaken`, `Impact`, `Pushed`, `BodyFell`, `EnemyAdjacent`, `HexLeft`, `ActivationStart`, `ActivationEnd`. Effects: `Strike`, `Heal`, `ApplyStatus`, `MakeGround`, `RegainMain`, `DelayedHit`. Limit: once per activation unless stated. Triggered effects may fire triggers; limits keep it finite.

**Preview.** Run the real resolver on a copy; show its every event and the new enemy intents. Commit must equal preview.

**Events for the screen**: `Moved, Hit, Impact, Tick, Status, Ground, BodyFell, Healed, Triggered(source), ActorFell, RoundStart, Ended`. Each carries source, amount and resulting HP.

### Channels
`hp armour power damage taken range radius push pushed chains cooldown status move speed bodies mains pincer`. Prefix `troop:` sends a hero's gift to the troops.
Tags: `Strike; Melee Ranged; Iron Fire Frost Storm; Element` (automatic for the last three elements)`; Area; Travel; Guard; Order; Impact; Main Quick`. Actor tags: `Hero Troop Elite Flying Rooted`.

## 5. Enemy minds

List every reachable hex with every usable action and target, or none. Resolve each on a copy. Highest score wins; tie: action order, target slot, q, r.
```
score = D x (damage to hostiles, each as % of its max HP) + K x bodies felled
      + H (if the hero is hit) + S x new status stacks + G x (% max HP restored to friends)
      + B x friends adjacent at the end - 1 x (% own HP lost) - 3 x |walk distance to nearest hostile - Pref|
```
| Unit | D | K | H | S | G | B | Pref | Personality |
|---|---|---|---|---|---|---|---|---|
| Spearman | 1 | 15 | 5 | 0 | 0 | 6 | 1 | holds the line |
| Bowman | 1 | 20 | 10 | 0 | 0 | 0 | 4 | finishes the weak |
| Gryphon | 1 | 20 | 25 | 0 | 0 | 0 | 1 | hunts the hero |
| Swordsman | 1 | 10 | 0 | 0 | 0 | 12 | 1 | guards friends |
| Cleric | .7 | 10 | 0 | 0 | 1.3 | 4 | 3 | keeps others alive |
| Lancer | 1.2 | 20 | 10 | 0 | 0 | 0 | 1 | wants a run-up |
| Reed Witch | 1 | 10 | 20 | 8 | 0 | 0 | 3 | shapes the ground |
| Seraph | 1.1 | 20 | 15 | 0 | 0 | 0 | 1 | passes judgement |

**Intent.** Simulate forward from the current state to the next player activation. Draw each enemy's path, target and damage; refresh during preview. It is exact, so luring is a tactic.

## 6. Content

### Species (each brings its troop: 3 bodies)
| Id | Gift | Troop | Only this one... |
|---|---|---|---|
| `species.korrin` stone-boned | TAG `Rooted`; 25% more `damage[Impact]` | Swordsmen | cannot be displaced |
| `species.ashling` ember-blooded | TRIGGER `BodyFell`, enemy was Burning: its hex becomes Ember, its Burning copies to adjacent enemies | Bowmen | spreads fire by killing |
| `species.fenner` marsh-born | `move` +1; Water costs 1; `ActivationEnd` on Water or Ice: Ward 6% max HP | Spearmen | wants bad ground |

### Skills
The hero lists all ten from the start; each opens when its Need is met. Coef multiplies weapon Power.

| Id | Slot | Tags | Range | Coef | CD | Effect | Need |
|---|---|---|---|---|---|---|---|
| `skill.strike` | Main | Strike + weapon tags | weapon | 1 | 0 | One target | none |
| `skill.cinder-sweep` | Main | Fire Melee Area | 1 | .8 | 1 | Target hex and 1+`radius` hexes each way along the ring at that distance from you | Might 3, Wits 3 |
| `skill.rime-lance` | Main | Frost Ranged Area | 4 | .8 | 1 | Every hex in a straight line; 2 Chilled, not 1. `radius` r: also all within r of the last hex | Wits 4 |
| `skill.forked-spark` | Main | Storm Ranged | 4 | .7 | 1 | `chains` 2 | Wits 3, Finesse 3 |
| `skill.shoulder-charge` | Main | Iron Melee Travel | 3, straight | .8 | 2 | Dash next to target; `push` 2 | Might 3 |
| `skill.hookline` | Quick | Iron Ranged | 3 | .4 | 2 | Bleeding first, then pull 2 | Finesse 3 |
| `skill.slipstep` | Quick | Travel | 3 | - | 2 | Leap to a free hex | Finesse 5 |
| `skill.stone-oath` | Quick | Guard | 2 | - | 2 | Ward 20% max HP on self or friend | Vigour 3 |
| `skill.rally` | Quick | Order | any | - | 2 | Troops Strike a target in their range at 70%, now | Command 3 |
| `skill.red-thread` | Main | Guard | 3 | - | 3 | Heal 30% max HP, clear bad statuses | Vigour 4 |

Chain: to the nearest unhit enemy within 2 hexes; tie: lower HP.

Only this one... **strike** copies the weapon; **sweep** hits a curve; **lance** hits a line and slows; **spark** ignores formation; **charge** moves you and them; **hookline** pulls; **slipstep** escapes free; **oath** prevents damage; **rally** gives troops an extra attack; **thread** undoes damage.

### Units (body values at contract 1)
| Id `unit.` | HP | Power | Armour | Move | Speed | Range | Cost | From C | Only this one... |
|---|---|---|---|---|---|---|---|---|---|
| `spearman` | 32 | 12 | 2 | 3 | 9 | 1 | 1 | 1 | Brace: first enemy per round to Move next to it is Struck at 50% |
| `bowman` | 24 | 11 | 0 | 3 | 12 | 4 | 1 | 1 | shoots across the field |
| `gryphon` | 30 | 12 | 1 | 5 | 14 | 1 | 1.5 | 2 | Flying; ripostes every Melee hit at 50% |
| `swordsman` | 34 | 12 | 4 | 2 | 6 | 1 | 1.5 | 2 | Adjacent friends take 25% less from hits (once, not summed) |
| `lancer` | 38 | 13 | 3 | 4 | 11 | 1 | 2 | 3 | Shoulder Charge; 15% more damage per hex travelled this activation, maximum 3 |
| `reed-witch` | 26 | 9 | 0 | 3 | 10 | 3 | 1.5 | 3 | Frost Strike; `Hit`: target's Open hex becomes Water (the next hit freezes it) |
| `cleric` | 26 | 8 | 1 | 3 | 8 | 3 | 1.5 | 4 | Red Thread, cooldown 1 |
| `seraph` | 44 | 12 | 4 | 4 | 7 | 1 | elite | 7 | Flying; `ActivationEnd`: marks the hero's hex and radius 1; `ActivationStart`: marked hexes take a Fire hit, coef 1.2 |

Unlisted Strikes are Iron, Melee at range 1, otherwise Ranged. Warband troops use H for HP and armour, T for Power.
**Elite**: 1 body, HP x2, Power x1.4, `pushed` -1, a name, cost 3. It **wears the contract's promised item**: affixes only, Needs waived. Names: Oda Kettle, Brannoch, Sister Vane, Tamsin Rook.

### Base items
Power and armour scale with item level.

| Id | Slot | Gives | Only this one... |
|---|---|---|---|
| `base.hook-axe` | Weapon | Power 15, Melee Iron, range 1; `push[Strike]` +1 | shoves with every Strike |
| `base.long-bow` | Weapon | Power 12, Ranged Iron, range 4 | reaches 4 |
| `base.ember-staff` | Weapon | Power 12, Ranged Fire, range 3; 25% increased `status` | burns with Strike |
| `base.plate` | Armour | Armour 4; `speed` -4 | doubles armour |
| `base.coat` | Armour | Armour 2; `move` +1 | adds Move |
| `base.drum` | Charm | `troop:bodies` +1 | adds a body |
| `base.lens` | Charm | `cooldown[Element, Main]` -1 | lets Sweep repeat and Lance freeze |

Start: choose a weapon, wear a plain coat, no affixes, no charm.

### Affixes
Tier = min(4, 1 + floor((item level-1)/3)). The seed chooses which affix, never how much. No duplicates on one item.

| Id | Slots | Gift (tiers 1/2/3/4) | Need | Only this one... |
|---|---|---|---|---|
| `affix.keen` | W C | 12/18/24/30% increased `damage` | - | helps every hit |
| `affix.smouldering` | W C | 20/30/40/50% increased `status` | - | feeds statuses |
| `affix.heavy-handed` | W | `push[Melee]` +1 | Might 4 | adds push |
| `affix.forking` | W | `chains[Ranged]` +1 | Wits 4 | makes arrows and lances chain |
| `affix.farcast` | W | `range[Ranged]` +1 | Finesse 4 | adds reach |
| `affix.leeching` | W A | `Hit`, every hit: heal 6/8/10/12% of damage dealt | - | heals by attacking |
| `affix.stout` | A C | 12/18/24/30% increased `hp` | - | adds HP |
| `affix.plated` | A | 25/35/45/55% increased `armour` | Might 3 | answers many small hits |
| `affix.brisk` | A C | `cooldown[Quick]` -1 | Finesse 3 | repeats Quick skills |
| `affix.captains` | A C | 10/15/20/25% increased `troop:damage` and `troop:hp` | Command 3 | equips the troops |

**Rarities**: `plain` 1 affix; `wrought` 3; `fabled` a named item below plus 1 affix.

### Fabled items
| Id | Base | Rule | Changes play by |
|---|---|---|---|
| `unique.the-long-quarrel` | long-bow | Your Melee skills gain `Ranged`; `range[Melee]` +2 | Sweep and Charge from afar; Might and Finesse multiply each other |
| `unique.glass-anvil` | hook-axe | `push[Melee]` +2; 50% less `damage`, but 300% more `damage[Impact]` (net x2) | You aim enemies, not blows |
| `unique.widows-kettle` | coat | Burning heals you instead (1 stack at most); each hex you leave becomes Ember | You walk fire through them |
| `unique.the-empty-banner` | drum | `troop:bodies` = 0; `mains` +1; Rally makes you Strike instead | You fight alone, twice |

### Tree
Centre (0,0) is free. A node needs a link to an owned node and its Need. Nine points at level 10. Nodes can be reset free at camp; attribute points are permanent.
Links: centre–a, a–b, b–d in each arm; each bridge c links the b nodes of its two arms.
Needs: a none; b attribute 4; c both attributes 3; d attribute 7.

| Arm | Node | x, y | Gift |
|---|---|---|---|
| Might a | `node.heavy-hands` | 0,-100 | 20% increased `damage[Melee]` |
| b | `node.follow-through` | 0,-200 | `push[Melee]` +1 |
| d | `node.ram-the-wall` | 0,-300 | `Impact`: you Strike the pushed enemy at 50%, any distance, without push |
| c Might–Vigour | `node.breakwater` | 135,-186 | `Pushed` an enemy: Ward 8% max HP |
| Vigour a | `node.thick-blood` | 95,-31 | 20% increased `hp` |
| b | `node.answer-back` | 190,-62 | `HitTaken` Melee: riposte at 50%, once per round |
| d | `node.bone-to-blade` | 285,-93 | Strike gains flat `damage` = 5% of max HP |
| c Vigour–Command | `node.shared-scar` | 219,71 | Ward and healing you receive also reach troops, at half |
| Command a | `node.drilled` | 59,81 | 15% increased `troop:damage` |
| b | `node.quick-march` | 118,162 | `troop:move` +1; Rally first moves troops up to 2 |
| d | `node.one-will` | 176,243 | `Hit` with your Main: troops in range Strike that target at 40% |
| c Command–Finesse | `node.crossed-lines` | 0,230 | Pincer also works for Ranged; `pincer` +15% |
| Finesse a | `node.true-aim` | -59,81 | 20% increased `damage[Ranged]` |
| b | `node.soft-step` | -118,162 | `move` +1; you provoke no parting blows |
| d | `node.open-season` | -176,243 | `BodyFell` to your Ranged skill: regain Main, once per round |
| c Finesse–Wits | `node.far-weather` | -219,71 | Strike from 3+ hexes applies Charged |
| Wits a | `node.kindling-mind` | -95,-31 | 25% increased `status` |
| b | `node.wide-weather` | -190,-62 | `radius[Area]` +1 |
| d | `node.flashpoint` | -285,-93 | Non-Fire hit on a Burning enemy: all remaining ticks land now, half on adjacent enemies; Burning ends |
| c Wits–Might | `node.tempered` | -135,-186 | Strike gains `Fire` |

Only this one... **a** nodes: each raises one attribute's output; **follow-through**: push without an item; **ram**: walls become Strikes; **breakwater**: push becomes defence; **answer-back**: attacks on enemy turns; **bone**: HP becomes damage; **scar**: shares protection; **march**: moves troops on your turn; **will**: two actors, one attack; **crossed**: ranged pincer; **soft-step**: free leaving; **season**: extra Mains; **far-weather**: Charged without Storm; **wide**: bigger shapes; **flashpoint**: cashes in fire; **tempered**: changes a weapon's element.

### Twists
| Id | Rule | Only this one... |
|---|---|---|
| `twist.short-candle` | End of round 3: the outer ring becomes Ember and never burns out; each later round, the next ring | shrinks the field |
| `twist.second-bell` | A shown stack (2 budget points, added) enters at shown hexes at round 3 | adds enemies late |
| `twist.shared-blood` | 40% of damage to an enemy goes instead to its friends, split equally | rewards Area, defeats focus |
| `twist.still-air` | Cooldowns advance only when a body falls (any side) | changes the price of skills |
| `twist.your-shadow` | The elite also has your tree nodes | makes you fight your build |

## 7. Generation

**Random source.** SplitMix64. Stream seed = hash(runSeed, label, contractNumber, offer). Labels: `contract`, `board`, `drop`. `pick(list)` = next mod count, in this document's order. A save stores seed and commands.

**Three offers** (L = hero level, R = highest contract won)

| Offer | C | Twists | Elite | Reward |
|---|---|---|---|---|
| Safe | max(1, L-1) | 0 | none below C3; then 50% | normal |
| Even | L | 1 from C6 | the same | normal |
| Bold | L+1; at L10 max(11, R+1) | 1 from C3, 2 from C9 | always from C3 | promised item at least wrought |

**Roster**
1. Actors: 2 for C1-2, 3 for C3-6, 4 from C7.
2. Draw distinct units open at C. Redraw if none is melee, or both Cleric and Witch appear.
3. If elite: the first becomes elite, budget -3. From C7, 50%: it is the Seraph instead.
4. One body each, even over budget. Then add bodies in rotation while cost fits; maximum 5.
5. `your-shadow` needs an elite. No twist twice. From C10, one Bold twist is always `your-shadow`.

**Board**
1. All Open. Draw two different grounds from {Brush, Ember, Water, Ice}.
2. Stone: 2-3 hexes with |q| ≤ 2. First ground: one patch of 4-6 with q ≤ 0. Copy both through (q,r) → (-q,-r).
3. Second ground: one patch of 3-5 grown from a hex with |q| ≤ 1.
4. Patch: random start, then add random free neighbours to size. Never on start hexes; never Ember next to one.
5. Redraw (maximum 20, then no Stone) unless hero and every enemy connect.

**Drops.** One weapon, one armour, one charm. Pick 1. The contract shows the **promised** one in full (the elite's, if any).
Per drop: fabled 2+C %; else wrought 20+5C %; else plain. The weapon is your current base 50% of the time. Owned fabled items never return; if none fits, wrought. The **third win** always offers a fabled item. The bag is unlimited.

**First session.** At L1 all offers are C1, C1, C2. Creation offers three presets (M, F, W, V, C): Ram 4,1,1,3,1; Kiln 3,1,4,1,1; Captain 1,3,1,1,4. Kiln has no Quick skill until level 2; say so at creation.

## 8. Three builds at level 6

Contract C6: elite Lancer (236 HP, Power 42), 2 Swordsmen (105 HP each, armour 12), 1 Bowman (74 HP). Brush and Water; twist left out.

| | Ram (korrin) | Kiln (ashling) | Captain (fenner) |
|---|---|---|---|
| M F W V C | 9 1 2 6 2 | 3 3 9 4 1 | 1 5 2 3 9 |
| Gear (tier 2) | hook-axe keen, plate stout | ember-staff keen smouldering, coat stout, lens | long-bow keen, coat captain's stout, drum |
| Nodes | heavy-hands, follow-through, ram-the-wall, breakwater, thick-blood | kindling-mind, wide-weather, flashpoint, far-weather, thick-blood | drilled, quick-march, one-will, crossed-lines, true-aim |
| Skills that matter | Charge, Oath, Strike | Sweep, Lance, Spark, Hookline | Rally, Hookline, Slipstep, Strike |
| How it wins | Lancer's push fails on Rooted. Shoves Swordsmen into Stone: armour 0, free Strike, Ward | Burns Brush under the Swordsmen; ticks ignore armour 12. Lance sets off flashpoint | Hookline drags the Lancer to the spears; Rally, one-will and their turn make three troop attacks |
| Simulated wins, rounds | 96%, 7.5 | 98%, 6.2 | 100%, 3.5 |

## 9. Ladder

| C | New in kind | Question it asks |
|---|---|---|
| 1 | Spears, bows | Can you close the gap? |
| 2 | Swordsmen, Gryphons | Armour; is your hero guarded? |
| 3 | Elites, Lancers, Witches, twists, third actor | Can you read intent? |
| 4 | Clerics | Who dies first? |
| 6 | Twists on Even | Does the plan survive a changed rule? |
| 7 | Seraph, fourth actor | Can you leave marked ground and still act? |
| 9 | Two twists on Bold | Can you solve two rules together? |
| 10 | Every Bold elite has `your-shadow`, as one of its twists | What beats your own build? |

So contract 10 is four roles, an elite wearing your reward, and your own nodes against you. Above 10 the formulas continue.

## 10. Weakest point and tests

**Simulation, greedy player, wins and rounds**

| Preset path | L1: C1 / C2 | L5: C5 / C6 Bold | L10: C10 / C11 Bold |
|---|---|---|---|
| Ram | 99% 3.5 / 89% 5.1 | 99% 4.4 / 70% 6.5 | 99% 5.1 / 64% 6.8 |
| Kiln | 100% 3.2 / 62% 5.2 | 95% 3.7 / 53% 4.6 | 87% 4.7 / 43% 5.1 |
| Captain | 100% 3.4 / 85% 4.6 | 100% 2.9 / 96% 4.2 | 99% 4.1 / 69% 6.2 |

150 battles per cell, throwaway code. Left out: grounds except Stone, sight, twists, Hold, most behaviour nodes, elite affixes, the Seraph's mark. A starting point, not proof.

**Weakest: Command.** Troops do about 80% of a Captain's damage, so the hero may feel like a spectator; the build is too safe at levels 5-6.
*Cheapest test*: 500 greedy battles per preset in the real resolver at C5, C6, C11. Targets: Even 85-99%, Bold 45-75%, hero share at least 30%, counting Rally and one-will as the hero's. If Captain misses, lower Drill .30 → .25 first, then Rally 70% → 60%.

**Second: exact intent plus no randomness may make a fight a slow puzzle.** *Test*: five people, three contracts each. If the median activation passes 25 seconds, show only the next enemy's intent.

**Third: armoured contracts run long for Ram** (7.5 rounds, target 6). If capstones do not fix it, lower Swordsman armour 4 → 3.

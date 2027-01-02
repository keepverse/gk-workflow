# Combat: old decisions and what became of them

Read 2027-01-02. New game = `gk-core` main `3e7df0a`, `gk-data` main `6b29c8d`. Branches depth, bond, fusion, load-felt, thieves, spread, wyrm were diffed for
`Keepverse.Rpg/Battle`, `Keepverse.Actor`, `Content`: none adds a combat mechanism of this list.

Short names. `A/` = docs/architecture, `X/` = deleted spec, `git show 69a91de^:docs/architecture/...`, `C/` = gk-core/src/FusionRpg.Core, `T/` = gk-core/data/tuning,
`N/` = gk-core/src/Keepverse.Rpg, `NB/` = N/Battle, `P/` = gk-data/packs/fantasy/data/rpg, `debt` = docs/wip/combat-depth-debt.md.
CDS = A/combat-damage-ssot.md, CSI = A/class-system-ideal.md, SSS = A/status-ssot.md, EHS = A/element-hub-ssot.md, RHS = A/resource-hub-ssot.md, SHS = A/shield-system-spec.md,
BES = A/battle-engine-ssot.md, BTI = A/battle-turn-ideal.md, BTM = A/battle-tempo-map.md, D/ = A/decisions/.

**How to read State.** `OWED` = the mechanism is named in docs/wip (usually debt, table of Debt 1). `LOST` = the decision is in no wip document, even when its parent
mechanism is owed: whoever pays the debt from the debt document alone would invent it again. "none" in the column New = no hit for the word in
`src/Keepverse.{Rpg,Actor,Legion,Band,World,Roster}` nor in `P/*.json` (grep of crit, dodge, parry, parried, penetrat, accuracy, amplif, stamina, hunger, spirit, poise, qi, nerve,
morale, taunt, aggress, resist, revive, stun: 0 mechanism hits), or the code was read.

## Table

### 1. The engine as such

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 1 | One engine resolves every battle question in every mode; a mode owns its loop, never a mechanism; a mechanism outside the register of 21 has no permission to exist | BES 1, 2, 3, owner 2026-09-16 | `C/Battle`, `C/Combat`; partly (3 live paths) | `NB/Resolver*.cs` serves this game only | OWED (debt, Debt 2) |
| 2 | **The engine resolves, it never decides.** AI, player and replay hand in an intent through one seam (`IIntentSource.TryDeclare`) | BES 3c, owner correction 2026-09-16 | `C/Battle/Timeline/IntentSource.cs`; built, tested | The engine calls the AI itself: `Minds.Act(this, f)` in `NB/Resolver.Turns.cs:26`, and `Stray` in `Resolver.Control.cs:21` | WEAKENED: no seam, so auto play (legion.md L5) or another mind means editing the turn loop |
| 3 | Deterministic: same setup, seed and commands give the same report; the platform is stamped | BES rule 5, owner; D/combat row Combat resolution | built, tested | No random numbers at all in a fight; decimal arithmetic | KEPT (stricter) |
| 4 | One way into health loss: finalize, shield, health; no second damage path | CDS 7; D/combat row Combat resolution, owner 2026-08-21 | `C/Combat/DamageApplyPipeline.cs`; built, but basic attacks enter below the dispatcher | `NB/Resolver.Hits.cs:110` `Harm` is the only exit. **Mitigation before it is written three times**: `Land` :59, `Collide` Push.cs:40, `TakeTick` Statuses.cs:84 | WEAKENED: one exit, three entries with different steps |
| 5 | A hit is a fixed order: outcome (miss, parry, block, clean), penetration, defence, crit, amplification, shield, health, reflection, each step once | CDS 6, 7, locked | `C/Combat/OverlayCombatCalculator.cs`; built, tested | `Land`: taken, run-up, pincer, charged, shelter, cover, armour, then bodies; then `Harm`: shared, Ward, health | OWED (debt: "damage steps written out inside Land") |
| 6 | **Mitigation-order rule:** a modifier before mitigation needs no counter of its own (defence answers it); one after mitigation must bring its own counter | CDS 6.7, derived-stats T0.4, locked | guard `guard-stat-pairs.py`; built | `taken`, `shelter`, `shared`, Ward have no counter; only `armour` has (by size of blow) | LOST |
| 7 | Four classes of stat: contest (must have a pair, neither half capped), race (no pair), pool, feeder | A/actor-hub-ssot.md H.0; A/derived-stats-map.md 2, owner 2026-08-24 | built, tested | 30 channels in `N/Content/Words.cs:72-86`, no classes | LOST |
| 8 | **Mitigation may approach zero damage and never reach it;** every contest pair must have two live halves | D/combat row Combat mitigation shapes, 2026-08-25, measured on 50,000 fights | `T/combat.v1.json` `defenseShape`, `ampShape`; built | Hits: at least a quarter, at least 1 (`Resolver.Hits.cs:42`). Ticks: at least 1, but heal when `taken` is below zero (`Statuses.cs:87-90`) | WEAKENED: held by a floor at the end, not by the shape of each step, so two strong steps together are worth nothing more than one |
| 9 | A landed hit deals at least `ceil(5% of base)`, min 1 | A/combat-unification-map.md owner decision 6 | built, tested | 25% of the blow (`P/tuning.json` leastShare 0.25), min 1 | KEPT (other number) |
| 10 | The former +-20% damage variance is gone | same, decision 1 | removed | none | KEPT |
| 11 | Chains end at a stated depth: `ProcDepthLimit` 6, **one counter for everything** (reflection, procs, spread, reactions); a packet over it is dropped, not applied at zero; banning re-reflection as a special case is refused, for it hides whether the bound works | CDS 6.7a; X/derived-stats/spec-reflection.md 2, locked | `CombatDamageDispatcher.cs:26`; built, tested | No counter. One special case: nobody answers an answer (`_answering`, `NB/Resolver.Triggers.cs:8,54`, added in `35f73a1`) | OWED (debt, "paid when" 3). The debt's example of two Gryphons is already out of date |
| 12 | What a blow causes inherits the depth of its cause; it never gets a fresh budget | same, 2.1 | built | A free strike from `BodyFell` or `EnemyAdjacent` knows nothing of what caused it | LOST |
| 13 | Who killed is recorded on the death, also for a shared or reflected part; never guessed | X + A/battle/spec-death-attribution-events.md, approved 2026-09-08 | `C/Battle/KillAttribution.cs`; built, tested | `BodyFell` moment carries `by`, ticks too (`Resolver.Hits.cs:137`, `Statuses.cs:90`); the event `ActorFell` carries none | KEPT |
| 14 | A stack is one fighter: health is the pool, bodies living = pool / one body, blows scale by living bodies, overflow kills the next, healing never raises the dead | BES row 21; X/legion-build/spec-stack-combatant.md, owner Q1 2026-09-19 | `C/Battle/StackBody.cs`; built, tested | `NB/Fighter.cs:79-89`, `Heal` Hits.cs:151 | KEPT |
| 15 | **A status or effect of a stack applies once, not once per body** (Heroes rule, "the reason the scale sits on the hit") | same spec, scope | built | `StrengthOf` multiplies burns and bleeds by the blows of the stack (`NB/Resolver.Statuses.cs:9`) | CONFLICT (new code against the owner's Q1 model; nobody recorded the change) |

### 2. The six pairs

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 16 | **12 contest pairs = 6 defences and 6 breaks**, 2 + 2 for each posture: shield/pen; absorption, reduction / penetration, amplification; dodge/accuracy; crit resist, crit damage resist / crit rate, crit damage; parry and block rate, strength / break, shred; reflect rate, damage / reflect resist rate, damage. Plus the universal pair power/defence | CSI 3, owner | all in `OverlayCombatCalculator.cs`, `CombatDamageDispatcher.cs`, `Shield/`; built, tested | none | OWED (debt, "yin and yang") |
| 17 | A posture owns the breaks of the posture it counters; "owns" = strongest source, never the only one (rule 9: a general mechanic cannot belong to one posture) | CSI 3.1, 8.5c, measured | `T/aptitudes.v10.json`; built | none (see the aptitudes report) | LOST (the warning; the pairs are owed) |
| 18 | **Each posture holds one defence that can be countered to zero and one that cannot** (guard and reflect are linear and reach 0; the others do not), or the cycle becomes a lookup table | CSI 8.5a rule 5, 8.5b, measured | tuned | none | LOST |
| 19 | Accuracy is a gate, so everybody has some; each breaker needs a part that works against everybody; a defence must fire often enough to be one | CSI 8.5a rules 3, 4, 6 | tuned | none | LOST |
| 20 | No aptitude feeds two things that multiply each other (pool and mitigation, two stages of mitigation) | CSI 5a.4, 8.8a, measured +6.76% | tuned | `vigour` feeds hp only, `might` damage only: holds today by smallness | LOST |
| 21 | An aptitude reaches a mechanism, never a flavour: omni and status categories yes, elements and single statuses no | CSI 4.1, 5c.10 | `C/Stats/Aptitudes`; built | `wits` raises all elements at once and all statuses (`P/attributes.json`), none alone | KEPT |
| 22 | Hit chance = sigmoid(accuracy - dodge, scale 100); parity 0.90 +-0.02 | CDS 6.4; decision 5 of combat-unification | built, tested | everything hits | OWED (debt) |
| 23 | **One roll decides miss, parried, blocked or clean** (attack table of bands), no further draw; a parry or block ends the hit: no crit, no mitigation | CDS 6.4a; X/derived-stats/spec-evasion-chain.md 3, 2026-08-24 | `ResolveBand`; built, tested | none | LOST (needs a form without dice) |
| 24 | Miss + parry + block together never pass 95%; only parry and block give way | CDS 6.4a; spec 3.1 | `CapAvoidanceBand`; built, tested | none | LOST |
| 25 | Parry, block, reflect rates are linear from zero in permille, never a sigmoid, or everybody would parry half of all blows before anyone invests | CDS 6.4a, 6.7a | `ElementalResolver.RateFromZero`; built, tested | none | LOST |
| 26 | A parry or block removes about half at parity, moved by strength minus shred, at most 95%, by the **same** helper as the shield | CDS 6.4a (neutral share 500 per mille, 2026-08-25) | `C/Combat/ClampedContest.cs`; built, tested | none | LOST |
| 27 | Crit chance sigmoid(rate - resist); multiplier 1 + sigmoid(damage - resist), so between 1 and 2; only on a clean hit | CDS 6.5, 6.6 | built, tested | none | OWED (debt), bound of 2 LOST |
| 28 | **Defence divides:** `offence x K / (K + defence)`, K = 0.45 x (hit + power), so the mitigated part stays the same when both climb; negative defence amplifies by the mirrored branch | CDS 6.3a, ruleset 4, 2026-08-25 | `DivisiveMitigation`; built, tested | armour is subtracted from one body's blow, least a quarter (`Resolver.Hits.cs:42-47`) | WEAKENED: back to the subtractive shape the old engine dropped because 17.1% of landed hits dealt nothing; here the floor of 25% hides it, and armour loses or wins all its worth with the level of the blow |
| 29 | Penetration scales the defence of the target, so it is worth nothing against one without; absorption cancels penetration and never adds defence: `1 / (1 + max(0, pen - abs) / 10)` | CDS 6.3 | `PierceFactor`; built, tested | `Staggered` removes all armour for a turn; no channel | OWED (debt), formula LOST |
| 30 | Amplification minus reduction, once, after crit: `1 + d/s` above, `1 / (1 - d/s)` below, no ceiling above, never zero below | CDS 6.7 | `AmpFactorReciprocal`; built, tested | `taken` folds to any value, also negative (`Words.cs:72` least = minus infinity) | WEAKENED: same place in the chain, no pair, no asymptote |
| 31 | Reflection is a **new blow** from the struck to the striker, after mitigation, crit, amplification and after the shield; what the shield took is not reflected; the share is 0 to 1; no element, not mitigated again | CDS 6.7a (reversed from "before the shield" on measured evidence, 2026-08-25) | `TryReflect`; built, tested, both paths | Gryphon's Riposte and the like: a Strike of 50%, not a share of what was suffered | OWED (debt), the post-shield rule LOST |
| 32 | Guard, block and parry are different words: guard is an action one chooses, block and parry are stats; guarding raises the very stats | X/action/spec-defence-actions.md 0, 2026-08-24 | `C/Actions/Defence`; partly | Trait and skill `Guard` tag means "heals and wards" (`P/skills.json`) | LOST |
| 33 | Thorns alone only tie with an equal enemy; a shield suppresses its owner's thorns. Known property, to be met by something else | CDS 6.7a | measured | none | LOST |
| 34 | `skill.effectiveness` scales the base before defence; moving it later would be a breaking change | X/derived-stats/spec-skill-modifiers.md 2 | built, tested | `coef` and `damage` scoped by tag, both before armour | KEPT |
| 35 | Healing: healer's `heal.power` adds, no matchup, no roll, no crit; it never touches shields | CDS 4.3; X/derived-stats/spec-healing-pair.md, owner 2026-08-24 | built, tested | share of the healer's own health (`Resolver.Skills.cs:77`), no channel of its own | WEAKENED: nobody can be built as a healer except by health |
| 36 | Anti-heal is a status, never a channel | same, 2.2 | never | none | LOST |

### 3. Elements

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 37 | Six elements and omni: fire, ice, air, earth, light, dark; the list is data, code names none | EHS 4; X/effect-atom spec-element-roster-data; owner 2026-08-21 | `C/Combat/Element/ElementTable.cs`; built, tested | Fire, Frost, Storm, Iron, named in code (`N/Content/Words.cs:88,101`) | OWED (debt, Elements) |
| 38 | Ring fire > ice > earth > air > fire; light and dark strong against each other; light and dark neutral to the ring; same = 0 | EHS 8.5, locked | `ElementRingMatrix.cs`; built, golden of 36 pairs | no matchup | OWED (debt) |
| 39 | Strong or weak = +-25% **of the base blow**, additive, before defence; never a multiplier after crit | EHS 8.3, locked | built, tested | none | LOST (numbers and place) |
| 40 | An actor has 0, 1 or 2 elements of its own; the same twice is refused; none is neutral; the two multiply (1.25 x 0.75), so no quad weakness | EHS 5, 8.5; A/creature-mechanism-gaps-ideal.md 2.5 | `ActorElementTypes`; built, tested | `SpeciesEntry` has no element (`N/Content/Records.cs:66`); only blows carry one | LOST (debt names matchups, not that bodies have elements) |
| 41 | A blow may be several elements with weights (70/30); each weighed alone, then summed. An attacker with two elements strikes with both: owner "do all, one battle engine" | EHS 8.4; creature-mechanism-gaps 2.6, owner 2026-09-07 | `C/Battle/HybridPayload.cs`, 300 per mille in `T/battle.v5.json`; built, tested | a blow with two tags counts fully as both, no weights | LOST |
| 42 | Element resistance and power for every family: omni + element, additive by default, tunable | EHS 6, 7, owner 2026-09-02 | 196 channels; built | tag scopes do it: `taken`, `damage`, `status`, `stacks` for ["Fire"] | KEPT for what exists (the right form, says the debt) |
| 43 | Conversion: "40% of your fire damage becomes ice", permanent, a redistribution of weights, atom kind `element.convert` | X/passive-tree/spec-element-conversion.md, D56 owner 2026-09-06 | `C/Combat/Element/ElementConversion.cs`; registered, no runtime supports it | `gains:` tag adds an element, never converts | LOST |
| 44 | No immunity to an element and no healing from it in the first version | CDS 11, EHS 13 (narrowed 2026-09-16) | held | Widow's Kettle: burning heals; `TakeTick` has a branch for it (`Resolver.Statuses.cs:88`) | CONFLICT (new content does what the ban names; harmless, but nobody ruled) |
| 45 | Elements do not apply statuses by themselves; a status comes from an action or a rider | EHS 2, 13 "v1" | held | every Fire hit burns, every Frost hit chills (`Resolver.Hits.cs:99`) | CONFLICT (the new rule is the base of the play loop; keep by word of the owner) |
| 46 | **Mastery of an element** grows by using it: one credit per direct hit of that element, never for ticks; it opens the element's tree. Mastery of a status: one credit per application | A/passive-tree-ideal.md D19, D37, owner 2026-09-05; `DamageOrigin` in DamageApplyPipeline.cs:77 | `ElementMasteryCounter`, `StatusAppliedCounter`; built, tested | none (word "mastery" noted in legion.md, "how long one has used an element") | LOST (overlap: passive tree report) |
| 47 | Shields have their own matchup matrix, seeded from the ring | SHS decision 6, owner | `ShieldElementMatrix.cs`; built, tested | none | LOST |
| 48 | Elements change the ground, grounds change elements | not in the old design | none | `elements.json` changes, conducts | KEPT (new, and good: must survive the restoration) |

### 4. Shields

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 49 | A shield is a pool of its own between blow and health; ticks are absorbed too; heals never touch it | SHS 2.2 | `ShieldRuntime`, `ShieldGate`; built, 156 tests | Ward, absorbs hits, impacts and ticks (`Resolver.Hits.cs:117`, `Statuses.cs:90`) | KEPT |
| 50 | Up to 3 shields on one actor, each with element, size, order, duration, source; the outermost first: aura 30, skill 20, born with 10 | SHS 2.1, 2.5, owner decisions 8, 9 | built, tested | one: the strongest Ward replaces, "Wards do not add up" (`P/statuses.json`) | OWED (debt: layers, priority) |
| 51 | Capacity, toughness, penetration, regeneration, each for omni and element | SHS 2.3 | built, tested | Ward = % of the giver's health | OWED (debt) |
| 52 | A shield always loses at least 10% of the blow (so toughness is worth at most x10) and penetration burns it at most x3; flat part x number of hits | SHS 2.4, owner decision 8 | `ShieldMath.cs`; built, tested | one point for one point | LOST |
| 53 | What breaks through goes on in proportion, layer by layer, and never grows | SHS 2.4 goldens | built, tested | simple remainder | LOST |
| 54 | Casting the same again refills; an aura renewing itself does not; a fourth is taken only if larger than what the weakest has left | SHS 2.5 | built, tested | a weaker Ward is refused, a stronger one replaces (`Statuses.cs:25-29`) | WEAKENED |
| 55 | Regeneration reaches one shield a tick, the outermost damaged one | SHS 2.6 | built, tested | none | OWED (debt: regeneration) |
| 56 | Born shields are data of the species | SHS decision 4, owner | `ShieldInnateCatalog`; built | possible as a trigger on `ActivationStart` only | LOST |
| 57 | A shield tank with little health must be a real build: shield and health come from different aptitudes and behave differently | CSI 5a.3, owner's words | tuned | Ward is a share of health, so it is health again | LOST |
| 58 | Nothing pays a shield to act; it is not a seventh resource | RHS 12 | held | holds | KEPT |
| 59 | A broken shield is an event, an evicted one is not; nothing triggers on it without asking first | SHS 2.6 | built | `WardChanged(0)` | KEPT |

### 5. Statuses

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 60 | A status is a row: kind, family, categories, stacking, payload; a new one is data | SSS 3, D/combat Status SSOT | `T/status-catalog.v1.json`, 24 rows; built, tested | 11 rows, with fixed fields for each behaviour | WEAKENED: a status with a new behaviour needs a new field and a new branch |
| 61 | Three categories that matter to power and resistance: over time, control, contagion | SSS 9.5, locked | `StatusCategoryRegistry.cs`; built | none; only `bad` and one tag | OWED (debt: "in 3 categories") |
| 62 | Power of the giver against resistance of the bearer, in layers omni + category + single status (+ element of the status on the resisting side), category resistance at most 95% | SSS 6; A/actor-hub-ssot.md 4 | `ResistanceEvaluator.cs`; built, tested | giver only: `status` channel (`Stats.cs:100`). Bearer: fewer stacks (`stacks`), less damage (`taken`) | OWED (debt) |
| 63 | **Every category that can be applied must be resistible by somebody** | CSI 5c.5 finding 2 | fixed in tuning | Chilled by `stacks` (Steadfast), ticks by `taken`; Stuck, Pinned, Staggered, Charged by nothing (`stacks` is never under 1, `Words.cs:74`) | LOST |
| 64 | Two axes: duration and intensity, each with its own raise and reduction, so a status may be long and weak or short and brutal | X/derived-stats/spec-status-potency.md, 2026-08-24 | built, tested | strength only; duration is fixed in the record | OWED (debt: duration, intensity) |
| 65 | Zero intensity is resisted, zero duration is an instant effect | same 2.2 | built | none | LOST |
| 66 | Immunity by tag, whole or in part (part lowers both axes), given by grants and not by the status | SSS 6, 9.5 | channels built, nothing feeds them | immune for one turn after a freeze, and only that (`Statuses.cs:117`) | OWED (debt: immunity) |
| 67 | **Control must not lock:** at parity somebody who bought nothing may not be able to keep another from acting. Owner chose sigmoid + positive offset, scale 15 to 30 | CSI 0.0.1a no. 3, 0.0.1b, owner 2026-08-26 | `applyShape`, `applyOffsetK` built; the numbers never set (`T/status.v1.json`: 100 and 0) | Frozen or stuck costs one turn, then immune for a turn (`Statuses.cs:14,117`) | KEPT in another form, for turn loss only |
| 68 | Families that replace each other: elemental (freeze, cold, poison, hot), slow, control; mixer and overlay live beside | SSS 9.1 | `Replace`, `Coexist`; built, tested | Burning and Chilled live together; fire puts out nothing on a body | LOST |
| 69 | Re-applying refreshes (over time), replaces (control) or coexists | SSS 7 | built, tested | `Separate` (up to 3 burns), `Stronger`, `Count` (`Words.cs:130`) | WEAKENED: other policies; refresh is missing |
| 70 | No counter on a status; a count lives outside and is shown as a stage | D/combat Status tracks 2026-10-02, rule 2 | held | `Status.Stacks` | CONFLICT (the rule was made for counters that outlive a fight; in the fight the new game counts. Harmless if both are kept apart) |
| 71 | Spread: with chance, shape of target, waiting time, at most n hops, resisted anew on each host | SSS 9.4, 7 | `StatusSpread.cs`; built, tested, live board | Ashling only: burning leaps when its bearer falls (`CopyStatus`) | OWED (debt: spread) |
| 72 | Five contagions with different shapes: row, column, square, random mark, cloud | SSS 9.4 | rows built | none | LOST (the list) |
| 73 | Behaviours of the overlay statuses: drain over time; leech hurts and heals its giver; bond counts hits and bursts; rally lifts; expose takes more; command stacks when you apply statuses; shatter amplifies after a freeze ends; charm turns | SSS 9.3, 9.2 | rows, mostly with consumers | burns and bleeds; Charged resembles expose; `SpendStatus` resembles bond's burst; no leech, rally, command, shatter, charm | OWED (debt: "24"), the behaviours LOST |
| 74 | Poison as an element status apart from fire | SSS 9.2 | built | none | LOST |
| 75 | Somebody charmed still belongs to who owns them: buffs follow ownership, not the side it fights for | A/buff-debuff-scope-ideal.md 2.3, 4.1, owner 2026-08-29 | `SpecimenOwnershipOracle.cs`; built | `Hostile` has one special case, `_wild` (`NB/Resolver.cs:33`) | LOST |
| 76 | Three clocks never merge: how often the giver may try, how often the bearer may get it, how often it pulses | SSS 2 | built, tested | `Limit` once a turn or round for the giver; none for the bearer | WEAKENED |
| 77 | Values are taken when a status is applied; a later change does nothing until the next application | SSS 6 | built | same (`Status.Amount`) | KEPT |
| 78 | Ticks go through the same damage step, with their element; they count as ticks, not as hits | SSS 8; X battle-enrichment wave R | built | `TakeTick`, tag `Tick`, no Hit moment | KEPT |
| 79 | On-hit riders from traits and gear: status, strength, duration, chance, with the giver's power | A/combat/spec-battle-enrichment.md wave R | built, tested, no content | triggers `Hit` / `ApplyStatus` | KEPT (no chance, no duration) |
| 80 | Status and combat are two engines that never call each other | SSS 2, CDS 10.3 "v1" | held, later bridged | one resolver | OVERRULED (BES, owner 2026-09-16) |
| 81 | Two tracks, one mechanism: what outlives a fight is a scalar shown as a staged status, written only on change, decays by events, never by a clock | D/combat Status tracks 2026-10-02 | `StatusProjectionHost.cs`; built, tested | burden (Band) and wounds (branch bond) are kept in their own parts and reach the hub as gifts | KEPT in spirit |
| 82 | A wound or an empty pool may never lower its own way back | RHS 10; D/combat `wound.*` | `ExhaustionPolicy.cs`, `NervePolicy.cs`; built, tested | law in nomad-band.md 99, legion-debt.md | OWED (nomad-band.md, legion-debt.md) |

### 6. Effects, triggers, conditions

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 83 | An effect is an atom: kind (closed, in code), trigger, condition, value range; items, traits, skills, species only carry atoms; actors do things, items do not | A/effect-atom-ideal.md 3, 5; A/effect-atom/definitions.md 0 | `C/Effects/Atoms`; 18 kinds, 9 attach points; built, tested | `GiftSpec` + `TriggerRule` through the hub: the same idea, smaller | WEAKENED: 8 effects, each with its branch |
| 84 | Kinds that matter here: change a channel, change a derived one, change health, change a pool, apply, clear, grant shield, spawn, change ground, place a structure, convert an element | A/effect-atom/atom-catalog-ssot.md 2 | built; battle runs 4 of them + shields | Strike, Heal, ApplyStatus, CopyStatus, SpendStatus, MakeGround, RegainMain, DelayedHit. Missing: harm of its own, clear, shield apart, pool, spawn, push | OWED (debt: "18") |
| 85 | Triggers: spawn, damage dealt, taken, death, timer, activation, wave, start and end of the fight (+ 2 of the lawn, 2 of lifecycle) | atom-catalog 3 | 13; battle raises 11 | Hit, HitTaken, Impact, Pushed, BodyFell, EnemyAdjacent, HexLeft, ActivationStart, ActivationEnd. Missing: **own death**, arrival, fight start and end, every n turns, skill used, status gained or lost, healed, shield broken | OWED (debt: "13") |
| 86 | Conditions are a tree of AND, OR, NOT, depth 4, 16 nodes, closed list of leaves; an unknown leaf is refused | A/effect-atom/spec-predicate-tree.md | `PredicateCompiler.cs`, 16 leaves; built, tested | four fixed fields, all joined by AND: other had a status, distance, ground, without tags (`Resolver.Triggers.cs:17`) | LOST |
| 87 | Leaves wanted by name: health below or above, own or other; has status; element; killer; resource below or above | same | built (resource leaves approved, not in the enum) | only "other had" | LOST |
| 88 | **Every condition says whose fact it reads**, own or other | definitions.md 3 | built | `OtherHad` only, so no doubt arises | LOST (needed with 87) |
| 89 | Chance and a waiting time sit on the grant; damage triggers wait 250 ms if nothing is said | A/effect-system.md D2, D8 | built, tested | once a turn unless stated (`Limit.Activation` default, `GiftSpec.cs:90`) | KEPT (turns for milliseconds); chance: see 126 |
| 90 | Aim of an effect: one, several, random, all, area, with filters, relation own or enemy resolved from who acts | CDS 1; D/progression Action model | `TargetResolver.cs`; built, tested | `self, other, aroundOther, hex, lone` (`Words.cs:103`) | WEAKENED: no friends, no area, no "all" |
| 91 | Atoms of one actor run in a stated order: priority, then container, then place, compared by ordinal | definitions.md 5 | built | order of contributors and records | WEAKENED: fixed but not writable by content |
| 92 | The queue: what belongs to one moment is gathered and applied once when the cause is over; gifts that last keep their identity, sudden changes add up | A/effect-funnel.md 3, 4, locked | `EffectFunnel.cs`; built, tested | `then` list fired after the blow; a walk fires at once (`Resolver.Moves.cs:58`) | KEPT |
| 93 | Nobody sends an absolute health value, only a signed change | effect-funnel 6 | built, guarded | `Harm`, `Heal` | KEPT |
| 94 | A buff reaches who it says: where (this field, the map) x who (one, a kind, a named one, own side, enemy side); who joins or changes side gains or loses it at once | A/buff-debuff-scope-ideal.md 3, 4, owner | `BattlefieldScopeExecutor.cs`; built, tested | `troop:` prefix for those one leads; twists for a side | LOST (auras of legion.md 6 need it; overlap: actions and auras) |
| 95 | Content that a mode cannot run is refused when it is bound, never silently dropped | definitions.md 9 | built, tested | loader refuses unknown words; `Gift.Refused` | KEPT |
| 96 | Bosses change phase by a threshold on their own health | `C/Battle/BattleModels.cs:71`; X/party-dungeon encounter specs | built | none | LOST |

### 7. Resources

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 97 | Six pools, one set for everybody: hp, stamina, hunger, spirit, qi, poise; a pool is a record, a seventh costs a row | RHS 1, 5, owner 2026-08-22 and 26 | `C/Actions/Cost`; built, tested | only hp, a field of `Fighter` (`NB/Fighter.cs:47`) | OWED (debt; nomad-band.md 52-55 pays hp, stamina, hunger first) |
| 98 | Any family that touches pools covers all six; lists are derived, never typed | RHS 8, owner 2026-09-02, normative | built | - | LOST |
| 99 | Stamina: move, strike, reposition. Qi: whatever has a trigger or an element. Poise: guarding. Hunger: metabolism. Spirit: essence. Hp: sacrifice | RHS 2, owner | rows built | Main and Quick, cooldowns | OWED (debt: "any of 6 pools"); who pays for what LOST |
| 100 | **All six are legal costs** (owner: "any resource can be cost for actions, like hp sacrifice"); every cost must say what spending it means; hp costs stop at 1 unless the action says it may kill | RHS 2 correction, owner 2026-08-30; overrules "spirit is never a cost" of 2026-08-25 | `CostLedger.cs:270`; built, tested | none | LOST (debt says "any of 6", not hp at 1 nor the lethal choice) |
| 101 | Check all, then pay all, or pay nothing | X/action/spec-action-costs.md 3 | `CostLedger.TryPay`; built, tested | cost = action + cooldown | OWED (legion-sources.md row CostLedger) |
| 102 | **Committing is what costs, not landing:** missed, interrupted, fizzled have all paid and cool down | same | built, tested | a prepared blow is paid when prepared (`Resolver.Skills.cs:10-19`) | KEPT |
| 103 | The cost follows what the action puts out, never what was invested; channelled costs more for each point than physical: it is the fast way, not the cheap one; buffs cost qi | CSI 5b.1, 5b.2, 5c.6, owner | built | - | LOST |
| 104 | **A cost is set against what comes back, never against the size of the pool:** a pool that refills faster than it is spent does nothing | CSI 8.1b; spec-action-costs 6 | measured (strike 1,544 against 3,784 a round) | - | LOST |
| 105 | Recovery is set against the damage of an equal enemy, never against the pool: r = recovery / damage, fights last 1 / (1 - r) times as long, r >= 1 never ends; target 0.67 | CSI 5d.3, 5d.4a, owner | `recovery.scaleMilli` 374; measured | Regenerator 5% a turn, Moonfed 10%, Leeching 5-8% of damage, all stack without limit | LOST |
| 106 | **Two who can both hurt must not fight for ever** (hard rule): net loss of at least one side above zero | CSI 5d, owner 2026-08-26 | guard built | after 10 rounds the player has lost (`Resolver.Turns.cs:114`) | WEAKENED: the clock the old design calls "hides the break" |
| 107 | An empty pool weakens, it does not kill; only hp kills. The weakening is a status made of atoms, set and lifted once | RHS 10; spec-action-costs 7 | `ExhaustionPolicy.cs`; built, tested | - | OWED (debt, nomad-band.md) |
| 108 | Weakening only at zero | RHS 10 | built | - | OVERRULED (nomad-band.md: low, under half, and empty) |
| 109 | `efficiency` lowers costs, 0 to 1 | RHS 8 | built | - | LOST |
| 110 | Pools last over a run and refill at rest, they are not new for each fight; what is carried in is what was left | RHS 11 | `ActorResourcePools.FromStored`, `PartyPoolsCarry`; built, tested | wounds and losses are kept between fights | OWED (nomad-band.md) |
| 111 | Inside a fight only stamina comes back a little (amendment 2026-09-15); poise by decision of 2026-08-26 per tick and low; qi, hunger, spirit not | RHS 11 amendment; CSI 8.3; `T/battle-resources.v3.json` | stamina only | - | CONFLICT (nomad-band.md: stamina "returns only with rest"; CSI: poise must return in the fight; shipped data: poise 0) |
| 112 | **Poise, three parts:** a flat price to raise a guard, a drain in proportion to what it stopped (never per blow, or many small blows would break it first), and a price for each tick it is held, or two guards never end | X/class-system/spec-guard-economy.md 3; X/action/spec-defence-actions.md 2, 3; owner 2026-08-26 | `PoiseLedger.cs`; built, tested, no guard content | none | LOST (debt: only "poise stays owed") |
| 113 | Who cannot pay is refused, not floored at zero | A/battle-tempo/spec-poise-unification.md 2.2, owner decision 13 | built, tested | - | LOST |
| 114 | Poise empty = guard broken, not death; absorption, reduction, defence stay, reflection survives the break | CSI 5.1 | partly | - | LOST |
| 115 | **Riposte:** poise spent becomes damage when the guard is let go: the offence of the Bastion | CSI 8.9, owner decision 7 | `Riposte.cs`, 400 per mille; built, tested | the word is used for the Gryphon's free answer | LOST |
| 116 | **Guard is a stance:** held until let go, everything else, walking too, is refused; raising takes the action slot, holding does not; letting go is an action of its own | A/action-ideal.md 2.2, sealed decision 3 | `StanceRuntime.cs`; built, tested, never constructed outside tests | Set Spears (`stands`), Take the Blow: one-turn stances | LOST |
| 117 | **Spirit is the pool of statuses:** being afflicted drains it, and when it is gone statuses land freely. Statuses lie outside the trinity, this is their counter | CSI 5c.3, 5c.7, owner 2026-08-25 | never | none | LOST (debt: "spirit needs status resistance") |
| 118 | Spirit pays for nerve: elites, bosses, retreat and horror drain it; only rest and supplies give it back | D/combat nerve 2026-09-05, owner | built, tested, delve only | none | OWED (legion-debt.md, Nerve) |
| 119 | The one sacrifice of spirit: a large effect now for what the summoner would have gained; single, not a cost category | CSI 5c.6, proposal | never | none | LOST (draft) |

### 8. Time and turns

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 120 | Three knobs make every mode: how time moves, how many may be in an action at once (W), whether an aim is locked. A mode is data | BTI 2, 5, owner | `C/Battle/Timeline`; built, tested | one mode: rounds, one after another | OVERRULED for this game (legion.md 6, one turn-based fight) |
| 121 | Speed decides **how often** one acts: next = now + cost / speed; quick small actions and slow great ones fit differently into the same time | BTI 4; A/battle-timeline-map.md | `TurnReadiness.cs`; kernel built, live fights only order by it | `NextOrder` sorts by speed, everyone acts once (`NB/BattleState.cs:107`) | LOST |
| 122 | Haste is a second number beside speed | BTI 10a | built | none | LOST |
| 123 | The species sets the tempo: ponderous, slow, steady, quick, flurry = 3000 to 500 ms | X/battle-tempo/spec-tempo-content.md, owner decision 1 | built | `speed` per species | KEPT (as order) |
| 124 | An action takes time: wind-up grows with what it does, bounded to the round; the basic blow has a small one; recovery after it | X/battle-tempo/spec-action-timing.md; BTM decisions 2, 5, 8, 11, owner | `ActionTimingDerivation.cs`; built, tested | `prepared` on one skill (Boar's Run), marks of the Seraph | OWED in part (keepverse-world.md 3.2 "a prepared blow keeps its aim"); the rule "the greater, the longer foretold" LOST |
| 125 | Only crowd control breaks a wind-up, damage does not | BTM decision 4, owner | built, tested | frozen loses it; a charge also when moved (`Resolver.Prepared.cs:21`) | KEPT |
| 126 | Rolls: chance on procs, bands, crit, status | all over | built | none, ever | OVERRULED for now (legion.md 10 "no dice in a fight"; meters are a proposal, debt "to decide first") |
| 127 | Aim locked, late, or locked with a fallback; who is down is still a target | A/battle-tempo/spec-commitment-binding.md | built, tested | locked to hexes, always | WEAKENED: one of three |
| 128 | Reactions in a lane of their own: one at a time, **paid with poise**, so that answering now means less guard later; "always answer if able" is called the wrong default | X/battle-tempo/spec-reaction-lane.md 2.2a; BTM decisions 7, 10, 12, owner 2026-09-04 | `ReactionLane.cs`, `ReactionCounter.cs`; built, tested, live | Brace, Riposte, parting blow: free, always, by `Limit` | WEAKENED |
| 129 | Turn order is shown and is a projection, never a second truth | BTI 7 | `TurnOrderForecast.cs`; built | `Forecast.cs`, strip | KEPT |
| 130 | Two small actions or one great in a turn (action points 2), pluggable | D/combat open questions 1, 2 | built | a move, a Main, a Quick; `mains` is a channel | KEPT in another form |
| 131 | Cooldown is time and follows the rung alone; a faster cooldown never goes below one tick; reduction itself has no cap | A/action-ideal.md 11; spec-skill-modifiers 3 | built, tested | least 0 Main, 1 Quick; channel `cooldown` per tag | KEPT |
| 132 | Two allies may strike as one (reservation of both, or of none) | D/combat Battle time model; `RendezvousLane.cs` | kernel built, no content | Rally | LOST (overlap: actions) |
| 133 | Press turn: one budget for a side, weakness hit gives back | BTI 10a, deferred by audit D3 | enum only | none | LOST (draft, deferred) |
| 134 | Upkeep at the end: blows first, then shields age; what ends this round still held | SHS 2.6 | built, tested | ground, then statuses (`Resolver.Turns.cs:110`) | KEPT |

### 9. Places on the board

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 135 | A grid, size from the seed of the encounter, squares, Chebyshev | D/progression Action model; X/action/spec-battle-board.md | `BoardState.cs`, 5 to 9 a side; built, tested | hexagon of radius 5 from tuning, 6 or 7 planned | OVERRULED (legion.md 6) |
| 136 | One actor on a place; body-blocking is wanted; a spawn needs a free place | spec-battle-board 2 | built, tested | `Paths`, `Arrive` takes the nearest free (`Resolver.Turns.cs:100`) | KEPT |
| 137 | Large creatures stand on two places | legion.md 6, owner 2026-09 | never | `Fighter.At` is one number | OWED (legion.md 6, L7) |
| 138 | Least and greatest range on every action; a minimum cannot be added later | A/action-map.md 397, 420 | fields built | `Range` only; a charge starts at the second hex (`Aim.cs:20`) | LOST |
| 139 | **Who or what stands in the line weakens a shot, it does not stop it** (x0.7 each, never under 0.25) | X/base-defense/spec-siege-cover.md, owner decision 35 | `C/Battle/Siege/Shooting.cs`; built, tested, siege only | brush, bramble, stone block sight wholly; bodies do nothing (`Aim.cs:44`) | LOST |
| 140 | Beyond half the field a shot has half its power | same | built, tested | full power to the last hex | LOST |
| 141 | A shooter with an enemy beside it shoots at half | same | built, tested | no penalty; a parting blow if it walks away | LOST |
| 142 | Some shots ignore all of that: the identity of a unit | same | partly | none | LOST |
| 143 | Cover spreads from a thing to the places around it; only the best counts; it is gone when the thing is destroyed | same, decisions 35, 39 | built, tested | 30% on the hex of brush itself, from 2 hexes away; only the best neighbour's `shelter` counts | WEAKENED |
| 144 | Obstacles can be aimed at and destroyed | same, owner | built, siege | bramble burns, stone breaks when somebody is thrown in; no aiming | WEAKENED |
| 145 | How far one goes is not how often one acts: `move.range` apart from speed | X/action/spec-movement-actions.md 4 | built, tested | `move`, `speed` | KEPT |
| 146 | Leaving: a coward goes below a quarter of its health; an order to retreat is the same flag | `TraitBattleCatalog`; party-dungeon | built, tested | `flees`, `Leave` over the rim | KEPT |
| 147 | Guardian: a neighbour takes a quarter of a hit **onto itself**, each part through its own shield | `BattleRunState.DispatchHit`; traits | built, tested | trait Guardian: neighbours suffer 15% less, nobody pays (`shelter`, `Hits.cs:82`) | WEAKENED: protection out of nothing |
| 148 | Loyal: takes the whole blow for a neighbour | same | built, tested | skill Take the Blow | KEPT |
| 149 | Pushing, throwing, impact, grounds, pincer, run-up | not in the old battle | none | `Resolver.Push.cs`, `Ground.cs`, `Land` | KEPT (new, the heart of the play loop: must survive the restoration) |

### 10. Threat, death, heart

| # | Decision | Source, who | Old code | New game | State |
|---|---|---|---|---|---|
| 150 | Taunt, stealth and decoy are **one number** on the target, -2 to +2, by which a mind moves it up or down its list; absolute inside a tier, without effect outside | A/base-defense-ideal.md 2013, 2050; A/combat-ai-ideal.md 4.2 | channel `ai.aggression`, `CandidateScorer.cs`; built, tested, no status feeds it | none; `Mind` weighs damage, kill, lone | LOST |
| 151 | Nothing at 0 health is simply gone: it may be **down**, a target still, and get up; death is a decision. Members of a party go down, others die | BTI 3 audit; A/battle-tempo/spec-commitment-binding.md 2.4; X/party-dungeon/spec-delve-attrition.md 6 | `TurnState.Downed`, `DownedOnDeplete`; built, tested | fallen to the last body is out until the end | WEAKENED (after the fight a wound decides, branch bond); inside the fight LOST |
| 152 | Getting up in the fight by a skill or supply, with a quarter of health | same, `revive.hpMilli` 250 | tuning built | none | LOST |
| 153 | Immortal: once in a fight a death leaves it at 1 | trait table, 14 traits | built, tested | none | OWED (legion-sources.md row Traits, "the other nine") |
| 154 | Berserker: x1.25 under half, x1.5 under a quarter of its own health | same | built, tested | none | OWED (same) |
| 155 | Critical hunter, greedy, genius, void-touched, chaos-marked, bloodthirsty | same; `T/battle.v5.json` | built, tested | `Mind.Kill` resembles the last | OWED (same) |
| 156 | Regenerator, soul eater, swift, guardian | same | built, tested | `P/traits.json` | KEPT (guardian see 147) |
| 157 | A dead one's shields, statuses and grants go at once | SSS 7, SHS | built, tested | marks and "until turn" statuses go (`Hits.cs:132-135`); ground it made stays | KEPT |
| 158 | Fallen for good, wound tiers, permadeath by rung, settlement once after the fight | A/deployment-hierarchy | built, tested in part | wounds on branch bond (`Keepverse.Roster/Wounds.cs`), not on main | OWED (legion.md L3) |
| 159 | Nerve: none, unsettled, shaken, afflicted at 1, 3, 5 stacks; elite +1, boss +2, retreat +1; rest takes 2; spirit empty = afflicted at once | X/party-dungeon/spec-delve-attrition.md 4, owner decision 4 | `NerveLadder.cs`, `NervePolicy.cs`; built, tested | `control` is the place for it; only `leaderless` gives to it | OWED (legion-debt.md) |
| 160 | Morale of a mixed legion, who hates whom | legion-debt.md, owner 2027-01-01 | never | none | OWED (legion-debt.md) |
| 161 | Nobody's fight is decided by level difference beyond what level gives: contests read differences, linear, level cancels at parity | D/power-caps; D/stats 2026-12-30: hit, crit and save take `11 x contestLevel` on both sides | built in the share model | - | CONFLICT (newest law: a level gives nothing, so the term must go; see Conflicts 2) |
| 162 | Balance is judged by who wins, never by length of fight or damage, and never under a clock | CSI 0.1, owner 2026-08-26 | `tools/CombatSim` | `tools/Balance` | LOST (as a stated rule) |

## Conflicts that only the owner can settle

1. **Rates without dice (23, 25, 27, 31, 62, 71, 89, 126).** Hit, parry, block, crit, reflect, chance of statuses and procs were all rolls. Proposal on record: meters that fill and surely fire.
   Two things the proposal does not say yet: whose meter it is (the striker's for crit, the struck one's for dodge, parry, block, reflect), and that the attack table (23, 24) must
   still give **one** outcome for a blow when two meters are full. `Fighter.Tug` (`NB/Resolver.Control.cs:10`) is already such a meter.
2. **Absolute scores in a contest.** 2026-12-30: contests read absolute scores plus 11 x level. 2027-01-02: levels give nothing, scores have no cap. The old measurement (CSI 8.5b) says
   absolute scores make every contest 0 or 100% once builds are far apart, and that only a share of the spent points stays fair. Without the level term nothing cancels. Either a share, or
   a scale that grows with the scores, or the saturation is wanted ("far stronger than a beginner can ever be").
3. **Which elements.** Six and omni, or four. Nearest reading: Fire = fire, Frost = ice, Storm = air, Iron = omni (it has no status and changes nothing), and earth, light, dark are missing. The
   grounds of the new game hang on Fire, Frost, Storm.
4. **Does an element put its status on by itself (45)?** Old: no. New: always. With six elements and resistances this decides how many statuses fly about.
5. **What comes back inside a fight (111).** Poise must, by the guard decision; stamina may not, by the nomad plan; qi is open.
6. **Statuses of a stack: once or for each body (15)?**
7. **Armour: divide or subtract (28)?** Old decision is clear; the new game's fights, 48 balance cells and gear were fitted to subtraction.

## Needs first

Dependencies between mechanisms:

- Steps of a blow as an open, ordered list (Needs A) **before** any of the six pairs. Parry is the test named in the debt.
- Meters (or another answer to conflict 1) before dodge, crit, parry, block, reflect, status chance.
- An outcome of a blow (missed, parried, blocked, clean) before parry, block, crit; crit only after the outcome.
- Depth on every blow before reflection; reflection after the shield step, so after shields are more than one status.
- Pools before costs; costs before the guard; guard (poise) before the reaction price and the riposte; something that returns in the fight before poise makes sense.
- Elements of bodies before the matchup, the shield matrix, weighted blows and conversion.
- Resistance of the bearer (62) before spirit as the pool of statuses (117), and that before nerve in fights (118).
- Conditions with own and other (86-88) before phases, berserker, shatter, "below half spirit".
- A way to say "my side", "all", "area" (90, 94) before auras (legion.md 6, L5).
- The mind behind a seam (2) before auto play.
- Termination rule measured (105, 106) together with every new way back (shield regeneration, poise, leech), not after.

What must be opened in the new game (all in `gk-core/src/Keepverse.Rpg`; the platform `Keepverse.Actor` needs little, see I):

A. **Damage steps.** Written out in `Battle/Resolver.Hits.cs`: `Land` 59-106 (taken 64; run-up 66-70; pincer 71-75; statuses that make a hit harder 76-81; shelter 82-83; cover 84-89; crowd 92; `Lands` 42-47
   armour and bodies; `Harm` 94; statuses of skill 98 and element 99-101; moments 104-105). The same again, shorter and different, in `Collide` (`Resolver.Push.cs:44-48`, no armour, shelter, cover) and `TakeTick`
   (`Resolver.Statuses.cs:84-92`). To become: one call with a blow record (who, whom, base, tags, origin = hit, impact, tick, answer, depth) through a list of steps in the order the pack states; a step names its channel for the
   striker, its channel for the struck, its shape (divide, ratio, from zero, flat), which origins it serves and its word for the event. `RuleSource.cs` (closed list of names) then comes from the records.
   Second readers of the same numbers that must use the list: `Minds.Share` `Battle/Minds.cs:158` calls `Lands` and `Taken` itself; `Stats.Taken` `Build/Stats.cs:105` mixes in control; `Stats.Ability` 90-102 mixes power, brawn, heart.
B. **What happens to a loss.** `Harm` 110-148: shared 112-114 and 140-146, Ward 117-119, bodies 125, fall 129-136 in fixed order. Shields need their own list on the fighter: today Ward is `StatusEntry.Absorbs`
   (`Resolver.Statuses.cs:44-49, 60-71, 74, 91`; `Fighter.cs:91`; `BattleEvent` `WardChanged`).
C. **Triggers.** `enum Moment` `Content/Words.cs:111`; raised at `Resolver.Hits.cs:104,105,138`, `Push.cs:35,36`, `Moves.cs:26,48`, `Prepared.cs:59`, `Turns.cs:37,79`; indexed by enum in `Build/Stats.cs:45-55`. To become ids that each raiser declares
   (a part brings its own words already: `IActorPart.Words`, `Build/ActorPart.cs`).
D. **Effects.** `enum Effect` `Words.cs:114`, `switch` `Resolver.Triggers.cs:49-102`, and the same list again in `GiftSpec.cs:81`, `ContentCheck.cs:12-17`, `Minds.cs:150`, `Views/BattleViews.cs:96`. To become a registry: an effect reads its own fields, checks its own
   links, says what it would do, does it. `TriggerRule` (`GiftSpec.cs:8`) has one flat set of 15 fields for all effects; that is what makes each new one an edit.
E. **Conditions.** `Met` `Resolver.Triggers.cs:17-22`, read at `GiftSpec.cs:83-89`. To become the tree of row 86. Places: strings in `Words.cs:103`, `switch` in `PlaceOf` 24-29 and `Receivers` 31-41.
F. **Depth.** `Happened` `Resolver.cs:31` and `Blow` (`Hits.cs:10`) carry none; `_answering` `Triggers.cs:8` is the special case to replace.
G. **Statuses.** `StatusEntry` `Content/Records.cs:23` has a field for each behaviour; branches: stacking `Resolver.Statuses.cs:19-38`, strength 8-9, freeze 14, 105, 117, Ward 44-71, ageing 108-129, until turn 132-136, rounds 138-142; start tick `Turns.cs:77`,
   hex tick `Moves.cs:50`, harder hit `Hits.cs:76`, redirect `BattleState.cs:103`, aim `Aim.cs:25`, minds `Minds.cs:133`. To become: family, categories, stacking, duration by what (turns, rounds, giver), and a list of {moment, effect}; gifts stay as they are. The
   bearer has no say today: `Gain` (11) takes the amount ready made, so resistance goes in there.
H. **Elements.** Tags and the list of elements are code (`Words.cs:88`, `:101`, read in `Stats.cs:127`); an element must already be a tag (`ContentCheck.cs:35`); applied by loops in `Hits.cs:99`, `Ground.cs:17`. `elements.json` must own its tags; add relation rows, and an
   element on `SpeciesEntry` (`Records.cs:66`) that the hub can carry as an actor tag.
I. **Channels.** `Words.Core` `Words.cs:69-98` is a list in code, and `Stats` reads names one by one (33-44, 92-101). A part may bring channels but no step reads them: with A they do. Families for each element are not needed (scopes do it); families for each pool can use
   the pattern of `PerScore` (`Vocabulary.cs:20,39`). In `Keepverse.Actor` only `Op` (`Contribution.cs:5`) lacks a way to replace or flag; not needed for this.
J. **Pools.** `Fighter.Hp` is the only one (`Fighter.cs:47`); they must be copied (`Fighter.cs:26-30`), paid in `Use` (`Resolver.Skills.cs:5-10`), asked in `Battle.Unready` (`Battle.cs:88-96`), written in `SkillEntry` (`Records.cs:15`, `EntryReader.cs:23`), and weighed by minds. Good news: a
   low or empty pool as a **status** reaches every number at once, for `Fighter.Stats` is keyed by the statuses that give (`Fighter.cs:93-96`).
K. **Shapes of skills.** `enum Shape` `Words.cs:121`, `switch` in `Aim.cs:8-37, 52-74`, `Skills.cs:22-70`, `WhyNot.cs:20-33`, asked in `Prepared.cs:19`, `Minds.cs:73,85,163,171`. Guard, least range and shots that ignore cover are fields here. (Overlap: actions.)
L. **The mind inside the engine.** `Resolver.Turns.cs:24-26`.
M. **Order of turns.** `BattleState.NextOrder` 107 and `Advance` 9-30 assume one turn each round; acting more often needs a queue of times instead of `Strip` and `Turn`.
N. **Events and forecast.** `BattleEvent.cs` is a closed set the screens know; `Forecast.Harms` `Forecast.cs:62` lists the three that hurt. An outcome (parried, blocked, missed, crit) fits best as a field of `Hit` beside `Boosts`.
O. **Numbers.** `Tuning.ReadBattle` `Content/Tuning.cs:163-184` names every key; shapes and caps of steps belong into the step records.

## Traps

| Trap | Source |
|---|---|
| A sigmoid at zero difference is 50%: everybody parries, and control at parity locks for ever | CSI 5c.5; CDS 6.4a |
| One status power feeds strength and duration at once: 33 times the written damage | CSI 5c.4, corrected 5c.11: feed the two axes apart |
| Two scales for one difference (`applyScaleK` 100, `netFactorScale` 10) | CSI 5c.8; both still so in `T/status.v1.json` |
| The owner's choice of 2026-08-26 for status chance (scale 15 to 30, offset 40 to 60) was never put into the numbers | CSI 0.0.1b against `T/status.v1.json` |
| `T/resource-catalog.v1.json` still says hp, hunger and spirit are no costs; the ruling of 2026-08-30 says all six are | compare RHS 2 |
| Old code has reflection written twice, traits as branches in `DispatchHit`, two ways into damage | debt; `BattleRunState.cs:1114-1138, 1399-1470`. (Battle now raises 11 of 13 triggers, `BattleEffects.cs:88`; BES D1 to D3 and D14 are mended and the page is behind) |
| A parry whose neutral point sits on its cap makes `strength` do nothing | CDS 6.4a |
| Reduction of 30 made somebody invulnerable | D/combat Combat mitigation shapes |
| Reflecting before the shield: never hurt, and 542.8% returned | CDS 6.7a |
| Two poise pools under two programs | spec-poise-unification.md |
| Armour spread per source, effectiveness in the divisor: 826 damage through a wall | CDS 6.3a: the divisor reads base and power only |
| Lowering all recovery makes the strongest guard unbeatable: the two criteria move each other | CSI 5d.4b |
| A hold without a price: two guards never end | X/action/spec-defence-actions.md 2.2 |
| 196 channels as a list: scopes by tag do it | debt |
| Counter for free is "a flat power increase": Brace, Riposte and the parting blow of today are exactly that | X/battle-tempo/spec-reaction-lane.md 2.2a |
| Registered, tested and never reached by a real fight: `status.expose`, immunity channels, the guard stance, and for long wind-up and poise. Prove each in a real fight | BTM D14; atom-catalog 5; `StanceRuntime` is constructed only in tests |
| The floor of 1 makes a text untrue (read, not run): Ash Cloak says "no fire hurts you, and you never burn", but `Lands` and `TakeTick` give at least 1, and `stacks` cannot go under 1, so it burns for 1. Steps in data need a stated "none at all" | `P/bases.json:38`, `Resolver.Hits.cs:46`, `Statuses.cs:90`, `Words.cs:74` |
| A walk answers moments at once, a blow afterwards (`Resolver.Moves.cs:57` against `Hits.cs:39`): with depth and meters this order must be one | new code |

## Port

Pure arithmetic, tested (lines counted with `wc -l`). Most old numbers are long or double with per mille; the new engine uses decimal and percent, so port the shape and the tests, not the file, unless stated.

| File | Lines | Worth |
|---|---|---|
| `C/Combat/OverlayCombatCalculator.cs` | 531 | the order and the formulas; tests EvasionChain, HealingPair, CombatSsotContract. Port as steps, not whole |
| `C/Combat/ClampedContest.cs` | 49 | move; serves shield, parry, block |
| `C/Combat/Shield/ShieldMath.cs`, `ShieldRuntime.cs`, `ShieldInstance.cs`, `ShieldPolicy.cs`, `ShieldElementMatrix.cs` | 125, 455, 47, 34, 29 | math: move; runtime: port the rules of merging, admission, draining, regeneration |
| `C/Combat/Element/ElementRingMatrix.cs`, `ElementHub.cs`, `ElementalResolver.cs`, `ElementPayload.cs`, `ElementConversion.cs` | 41, 88, 90, 38, 77 | relation as data, dual product, from-zero rate, weights |
| `C/Battle/HybridPayload.cs` | 80 | port |
| `C/Status/ResistanceEvaluator.cs` | 375 | the two axes and the layers; replace the roll |
| `C/Status/StatusSpread.cs`, `StatusProjectionHost.cs` | 89, 311 | rules of spread; write on change only |
| `C/Effects/Atoms/PredicateNode.cs`, `PredicateCompiler.cs`, `FactReader.cs` | 85, 378, 126 | move the tree and its limits; leaves anew |
| `C/Actions/Cost/ResourcePoolState.cs`, `ActorResourcePools.cs`, `CostLedger.cs`, `ExhaustionPolicy.cs` | 81, 126, 281, 147 | named in legion-sources.md; check all then pay all, hp at 1, no self-spiral |
| `C/Actions/Defence/PoiseLedger.cs`, `Riposte.cs`, `StanceRuntime.cs` | 88, 27, 106 | port, with the tests of termination |
| `C/Battle/Timeline/ReactionLane.cs`, `ReactionCounter.cs`, `TurnReadiness.cs`, `CooldownMath.cs` | 115, 46, 83, 41 | the rules; the kernel stays behind |
| `C/Battle/Siege/Shooting.cs`, `LineOfFire.cs` | 102, 86 | port: pure, per mille, no structures needed |
| `C/Delve/Attrition/NerveLadder.cs`, `NervePolicy.cs` | 23, 175 | ladder: move |
| `C/Actions/Ai/CandidateScorer.cs` | 469 | only the aggression tier (overlap: AI) |
| `T/{combat,status,shield,status-catalog,reaction-lane,siege}` | - | starting numbers, most marked unmeasured |

Not worth moving: `StatusRuntime`, `EffectBag`, `EffectFunnel`, `BattleRunState`, `BattleEngine`, the event queue: they carry wall clock, lawn and strings.

## Not read, or only in part

- Read in full or nearly: CDS, SSS, EHS, RHS, SHS, BTI, BES, BTM, poise-unification, commitment-binding, guard-economy, battle-resources, D/combat, class-system 0.0, 1-5d, 8.
- In part: effect-atom-ideal (sections 2-6 and wave 8), definitions.md (to section 14), atom-family-library, atom-family-expansion, reaction-lane, action-timing, action-costs, defence-actions, battle-board, siege-cover, delve-attrition, buff-debuff-scope, status-tracks, combat-ai-ideal,
  effect-funnel, effect-runtime, effect-system, condition-glance (a screen document: no mechanism found), atom-catalog-ssot, derived-stats specs (five of ten).
- Outline only: effect-pipeline-ideal (rolling of affixes: items report), resource-hub-ideal (superseded), effect-data, class-system 6 and 7 (other reports), derived-stats: mitigation-chain and stat-taxonomy specs (their results stand in CDS and actor-hub-ssot).
- Not opened: the about 30 effect-atom specs on database, codegen, hashes and the lawn; battle-engine plans and tasks; docs/research; the old web client. Old tests were located, not run. Nothing was built or run.

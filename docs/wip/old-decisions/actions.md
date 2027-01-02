# Area: actions (actions, auras, combat AI)

Written 2027-01-02, read only. Checked in code at gk-core `main`; branches `depth`, `bond`, `fusion` read with `git show`.

Paths: `A/` = docs/architecture, `C/` = gk-core/src/FusionRpg.Core, `T/` = gk-core/data/tuning, `N/` = gk-core/src/Keepverse.Rpg,
`P/` = gk-data/packs/fantasy/data/rpg, `W/` = docs/wip. **(del)** = spec deleted in 69a91de, read with `git -C R show 69a91de^:<path>`.
"AI-D4" = A/action-ideal.md section 0.1, decision 4 (26 decisions, sealed by the owner 2026-08-27).
"Inert" = built and tested, but no production caller (grepped `new X(` and call sites in gk-core/src).

**The branch `depth` in one paragraph.** Commit d1bdc9d, contained in `depth` and `fusion` only, not in `main`. It adds `N/Build/Skillset.cs` (30 lines) and
`SkillsetTests`: five places (`skillPlaces: 5`) for LEARNED skills, chosen in camp by the command `skills.carry`; born skills and skills taught by
gear take no place; who never chose takes the five whose score need is highest (the old auto-equip idea); more than five, doubles and unlearned ones are
refused, not cut off. It also prices beginning anew in souls: `againPrice 50 x times done before`, first time free. The pack side (`skillPlaces`, `againPrice`) exists
only on the gk-data branch `fusion`. It does NOT add: rungs, a skill's own growth, a price for learning, costs, categories, auras, a slot for the innate.

## Table

### A. What an action is

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| A1 | Action = envelope (when) + container of atoms (what) + target rule (who) + costs + usability condition + rung | A/decisions/progression.md:19 (owner, 2026-08-22); spec-action-model (del) | C/Actions/ActionRow.cs, CompiledAction.cs, ActionCompiler.cs; built+tested | `SkillEntry`, one flat record: slot, shape, range, coef, cooldown, ONE status, heal, ward, push... (N/Content/Records.cs) | WEAKENED: no container, costs, condition or rung |
| A2 | Membership rule: whatever an actor does that touches world or self, costs resource or time and needs a cooldown IS an action, no exception (attack, guard, move, skill, summon, pass). Traits, status pulses, exhaustion are not | A/action-map.md "What an action is" (owner, 2026-08-22) | C/Actions; built | Move, hold, end, leave, down are commands of their own (N/Battle/Command.cs), not records | WEAKENED: gear, tree, auras cannot change or grant them as actions |
| A3 | Five closed categories: attack, defense, support, movement, status. Each scopes `skill.cooldown.*` and `skill.effectiveness.*` | AI-D13, 7.2 (owner) | ActionEnums.cs, ActionCategoryChannels.cs; built+tested (cooldown read by CooldownLedger) | No category. Tags `Main Quick Strike Guard Order Travel Area` scope channels `cooldown`, `damage`, `status` | WEAKENED: several skills have no tag (Set Spears, Wash, Shed Brambles), so nothing can address "support" or "status" skills |
| A4 | Second vocabulary of 8 tags (offensive, defensive, heal, buff, debuff, movement, summon, utility; `construct` later): AI reads tags, never internals | spec-action-model 2 (del); AI 7.2 | ActionTag, ActionTagPreference.cs; built+tested | The mind plays every option on a copy and scores the result | OVERRULED in effect: simulation needs no tags |
| A5 | Each effect of an action has its own receiver: caster, primaryTarget, eachTarget, casterAllies ("hit him AND heal me") | spec-action-model 4 (del); AI 8.2 axis D | ActionEffectScope; built+tested | One skill acts on its target(s) only; self effects exist only as triggers of tree, gear, traits | LOST |
| A6 | An action's own effects apply directly at its resolve, in order; they are not standing triggers | spec-action-model 6 (del) | container `seq`; built | `Resolver.Use`/`Land`/`Touch` in fixed written order | KEPT |
| A7 | The power of a hit belongs to the action: base = qPower(effective rung) x ladder; the actor adds stats, never a flat `atk`. Basic attack base 140 permille | A/action-enrich-ideal.md (owner, 2026-09-18) | ActionBaseDerivation.cs, T/action-base.v2.json; built+tested | `power x coef + brawn` (N/Build/Stats.cs `Ability`) | KEPT in shape, without the rung |
| A8 | Hybrid elements: one hit split by share over several elements, each with its own matchup | A/action-enrich-ideal.md | HybridPayload.cs; built | Tags may add up (`gains:Fire`), no shares, no matchup | OWED (W/combat-depth-debt.md Debt 1; see the elements file) |
| A9 | The action set is frozen at the start of a run or fight; loadout and gear cannot change inside | spec-grant-seam 3, spec-loadout 4 (del) | FrozenActionSet.cs; built+tested | The build is fixed in a fight; camp commands refuse while busy | KEPT |

### B. Kinds, places, loadout

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| B1 | Three kinds and no more: basic (attack, guard, move; free), innate (1, free, a "sixth"), earned skill (5 equipped) | AI-D1, D25 (owner) | ActionKind; built+tested | Born skills (Strike + 1 to 2) and learned skills; no guard | WEAKENED (innate kept; guard absent, move is no action) |
| B2 | Exactly 5 places for earned skills; "an uncapped pool grows the choice, never the power" | AI-D1, 3.4; spec-loadout (del) | LoadoutSet.cs (`MaxSize = 5`); built+tested | `main`: none, all ten learnable skills are carried. Branch `depth`/`fusion`: five | OWED (W/legion.md 13 L5 and L4 no. 5; W/legion-sources.md 1); built on a branch |
| B3 | Reject, never truncate; reasons LoadoutFull, ActionNotHeld, DuplicateInLoadout, IntrinsicNotEquippable | spec-loadout 2 (del) | LoadoutSet.Validate; tested | `Skillset.Refuse` on `depth` says the same four | KEPT (branch) |
| B4 | The 5 places can grow: derived channel `loadout.slots`; reader takes base + at most ONE. Source: an extend-slot effect on uniques of rung 90+, or a normal drop at 100 per million | A/decisions/combat.md:29 (owner, 2026-09-05) | Channel, LoadoutSet.EffectiveMaxSize; built+tested, no content | `skillPlaces` is a plain number in tuning, not a channel | LOST |
| B5 | Unique items: their PASSIVES sit outside the five places, their ACTIONS take one | same row | CapPolicy.cs; built | Skills from gear take no place, also on `depth` | LOST (the branch says the opposite, see Conflicts 3) |
| B6 | Auto-equip: an actor with no chosen loadout takes the 5 strongest, tie by id, so enemies never fight with basics only | spec-loadout 3 (del; owner, 2026-08-27) | AutoEquip.cs; built+tested | `main`: everyone carries all. `depth`: the five with the highest need | KEPT (branch) |
| B7 | Order of places is display only, never an AI priority | spec-loadout 1 (del) | built | `depth`: order kept for display; the mind uses list order only to break ties | KEPT |
| B8 | An aura takes one of the five places like any skill | A/aura-skill-ideal.md 4.3 (owner, 2026-08-30) | built | no auras | OWED (W/legion.md 6) |

### C. Rungs: how an action grows

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| C1 | One ladder of 10 rungs for every action from any source: qPower(r) = 1.75^((r-1)/2) = 1.00 1.32 1.75 2.32 3.06 4.05 5.36 7.09 9.38 12.4 | AI-D7, D9, 4; A/action-skill-tiers-ideal.md rulings 1-2 (owner, 2026-09-18) | C/Actions/Rungs/*, T/action-rungs.v4.json; built+tested | none: a skill is one fixed record for life (grep `rung` in N: only people's rarity) | LOST |
| C2 | Cost rises faster than power: qCost = 1.38^(r-1), 1.40 times tax over rungs 2 to 10. High rungs are burst you pay for, low ones sustain; else a loadout is a sort | AI-D12, 6.1 | RungMonotonicity.cs; tested | none | LOST |
| C3 | Cooldown grows with the rung only, never with level: qCd = 1.15^(r-1) | AI-D11 | built | one fixed cooldown per skill | LOST |
| C4 | A rung buys STRUCTURE, not only numbers: 1-2 plain; 3-4 scope split or rider status; 5-6 + condition; 7-8 + sequence or consumption; 9-10 + reaction or restriction. "A rung-10 action is a different kind of thing" | AI-D16, 8.3 | StructureBudgetGuard.cs; built+tested | none | LOST |
| C5 | Tier of an atom = how strong one effect is (t1-t5, x1.75); rung = the action's rarity. No third number | A/action-skill-tiers-ideal.md ruling 1 | built | none | LOST |
| C6 | How high an action may climb by who may hold it: general 1-4, family 1-7, signature 1-10 | same, ruling 4; floor from A/spec-rulings-2026-09-18.md R7 | rungBand in the corpus; built | none | LOST |
| C7 | The innate climbs as an earned skill does, same curve, so a species' own move never becomes dead weight | AI 1.3 (recommended; A/action-corpus-ideal.md 3 treats it as shipped) | EffectiveRungResolver.cs; built | Born skills never grow. Dragonfire coef 0.8 for life | LOST |
| C8 | The rung read is the HOLDER's, the structure is the author's; two named readings | A/action-corpus/spec-rung-semantics.md 3.1 | EffectiveRung type; tested | none | LOST |
| C9 | Every rung has a power budget, and an action above it is refused at load (v4: rung 1 = 1512) | A/action-skill-tiers-ideal.md ruling 3; R8 | BudgetCalibration.cs; built+tested | none; prices of skills are in nobody's table | LOST |
| C10 | A conditional effect is priced cheaper: reachability x susceptibility x coincidence x uptime, never under 40% of full price | AI-D18, D19, D21 (owner) | effect-atom pricing; built | none | LOST (may feed the hidden number of AGENTS.md law 5) |

### D. Who gets an action, and how

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| D1 | Level up rolls for an unlock: chance = max(0.1%, 50% x 0.88^(n-1)); rung = min(earns, 10); the counter never goes back | AI-D5, 3.1 (owner) | UnlockLadder.cs, UnlockState.cs, T/action-unlock.v1.json; built+tested, live in the old server | none | OVERRULED: a level gives nothing (AGENTS.md law 5). What replaces it is not written anywhere, see "Only the owner" 1 |
| D2 | At most 10 held, 5 equipped: the rest is a bench; one more forces giving one up | AI-D7, 3.2 | HeldCap; tested | none; you hold whatever your scores open | LOST (the keep-or-give-up choice) |
| D3 | Discard, never reroll: always possible, always priced, never capped, never in a run; paid in souls, later by power | AI-D6, D24; revised by the owner 2026-08-28 in spec-unlock-ladder 3 (del) | DiscardPolicy.cs, UnlockDiscardService.cs; built+tested, live | none. `depth` prices beginning anew with points and nodes only | OVERRULED in its currency (no common resource); the principle is LOST |
| D4 | Only what is free is capped; actions from items, passives, variants were paid for and are uncapped | AI-D8, 3.4 (owner) | CapPolicy.cs | Gear skills uncapped | KEPT |
| D5 | One ladder, many faucets: item tier, passive tier, variant each declare their rung | AI 3.5 | built | none | LOST |
| D6 | Three eligibility scopes: general (role), family, species signature. A species' set is their union | A/decisions/combat.md:26; A/action-corpus-ideal.md A1 | ActionEligibility.cs; built+tested | General = `learn` list of ten (P/tuning.json); signature = `skills` in the species record; no family tier | WEAKENED |
| D7 | Learning something costs something of its own | AGENTS.md laws 4-5 (newest) | souls for discard only | **Skills open FREE the moment scores reach `need`** (N/Build/Contributors/SkillContributor.cs); no cost in Run or Save | WEAKENED: breaks the newest law, recorded in no wip file |
| D8 | Items may grant an action: the item names an id, the action owns cooldown, target and cost. Two items with one action = one action | spec-grant-seam (del); item/ssot-granted-actions.md (still there) | ActionSetAssembler.cs; built+tested | `Gift.Action` on a base: Tusk Ram, Split Ram, Talon Grip, Star Grip | KEPT |
| D9 | An item may REPLACE the basic attack by another action, only from the main weapon, only one marked `default_attack_eligible`; unarmed keeps the species' attack | spec-grant-seam 2 (del) | built | A weapon replaces the born blow's power, range and tags; Strike stays the same action | WEAKENED: a weapon changes numbers, never the attack's shape |
| D10 | An item action the species already has is reported, not silently swallowed | same | built | No notice in SkillContributor or GearContributor; doubles just merge | LOST (small) |
| D11 | The passive tree may grant actions | AI-D8, 3.5 | built | Any gift in the tree may be an action, the loader allows it; no node uses it | WEAKENED (possible, no content) |
| D12 | Stacks use only what their species is born with; people learn | W/legion.md 1, 9 (newest) | - | `Build.Stack` learns nothing | KEPT |

### E. Costs

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| E1 | Legal costs: all six pools. stamina physical, qi skills, poise guarding, hp sacrifice (never under 1 unless lethal is allowed), hunger (Sun), spirit essence | A/decisions/progression.md:18 (owner, corrected 2026-08-30) | ResourcePoolState.cs, CostLedger.cs; built+tested | no cost at all | OWED (W/combat-depth-debt.md; stamina first in W/nomad-band.md B2) |
| E2 | The basic attack costs stamina (25 at rung 1 in the last template) | AI-D22 (owner) | T/action-corpus-cost-templates.v2.json; built | free | OWED (W/nomad-band.md B2: "Strike stays cheap") |
| E3 | Base price by category: attack 20, defense 30, support 40, movement 15, status 35, innate 25 | same file | built | none | LOST (the relation: support dearest, movement cheapest) |
| E4 | Check all costs, then pay all; no half payment | spec-action-costs 3 (del) | CostLedger.cs; tested | - | OWED (W/legion-sources.md 2, `CostLedger` row) |
| E5 | Committing is what costs, not landing: interrupted, fizzled and missed actions have paid and cool down | spec-action-costs 3 (del) | ActionRunner.cs; tested | A prepared blow is paid and on cooldown when prepared, also if thwarted | KEPT |
| E6 | Per-tick cost: a held or channelled action pays as long as it lasts, and ends when it cannot | AI 2.2; spec-action-costs (del) | ActionCostTiming.PerTick; built | none | OWED for auras only (W/legion.md 6) |
| E7 | A cost is measured against what the pool regains per round, never against its maximum | AI 2.1 | rule only | - | LOST (must be known before B2 sets numbers) |
| E8 | An item used up is a precondition (`holdsStock`), not a resource cost: one potion is one potion at every level | spec-action-costs 8 (del) | StockLedger.cs, UsabilityEvaluator.cs; built+tested | no consumable action in a fight | LOST (no wip file names consumables in a fight) |
| E9 | Empty pool = exhaustion status, hp = death; it may not slow its own recovery | spec-action-costs 7 (del) | ExhaustionPolicy.cs; tested, no producer | none | OWED (W/combat-depth-debt.md "an empty one weakens") |

### F. Turn, cast time, interrupt, cooldown

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| F1 | Time is the economy: every action has its own time cost; readiness = cost / speed, so a fast actor acts more OFTEN. No action points, move and attack are peers | A/decisions/progression.md:19; A/action-map.md 10.4d (owner, 2026-08-22) | TurnReadiness.cs, ReadinessDriver.cs; built+tested | Round of one Move + 1 Main + 1 Quick for all; speed only sorts the round (N/Battle/BattleState.cs:107) | WEAKENED: speed buys first strike, never a second act; recorded nowhere |
| F2 | Time cost by category: attack 100, defense 120, support 100, movement 80, status 90; cooldown bases 200, 150, 250, 100, 180 | T/action-timing.v1.json | ActionTimingDerivation.cs; built+tested | Main and Quick are the only weights | LOST |
| F3 | Wind-up and recovery grow with what the action DOES (power 20 and 8 permille), not with its category: big blows are seen coming | battle-tempo/spec-action-timing (del; owner, 2026-09-04) | built+tested, live on all profiles | `prepared: true`, one turn, on Boar's Run alone (branch `wyrm` adds Fault Line, which also strikes friends); Judgement by a mark | WEAKENED: a hand-set flag, no rule that heavy means slow; no recovery |
| F4 | Commitment: early bound (locked, fizzles), late bound, early with fallback; a field of the action | battle-tempo/spec-commitment-binding (del) | ActionEnvelope.cs; built | A prepared blow keeps its hexes; everything else is instant | KEPT for prepared blows (W/keepverse-world.md 3.2); late bound and fallback LOST |
| F5 | Interruptible: never, by control, by damage; refund and cooldown share are fields | ActionEnvelope.cs; A/battle-turn-ideal.md 3 | `Interruptible`; built+tested | Frozen, or a charge moved off its place, is "Thwarted" (N/Battle/Resolver.Prepared.cs). Damage never interrupts | WEAKENED: one rule written for all; no choice per action |
| F6 | Channel = wind-up + several resolves + interruptible; it drains while it runs | A/action-map.md 10.4e; AI 2.2 | built | none | LOST |
| F7 | Multi-hit ("sequence", rung 7+): one action lands several times at offsets, one cost, one cooldown | AI 8.2 axis B | ResolveOffsets; built | none (chains jump to others; `mains` adds an action) | LOST |
| F8 | Cooldown families: none, category (shared), own; starts at commit, resolve or recovery end | ActionEnvelope.cs | CooldownLedger.cs; built+tested | Own cooldown only, from use; counts at the end of the owner's turns | WEAKENED: no shared cooldown |
| F9 | Cooldown never under 1 tick; no cap on the reduction | CooldownMath.cs | tested | Least 0 for Main, 1 for Quick (P/tuning.json) | KEPT |
| F10 | Haste divides: cooldown = base / (1 + haste), never percent off; each point is worth the same | A/aura-skill/spec-aura-content.md 4.1 (decided 2026-08-30) | Decided, but CooldownMath.cs:28 still subtracts percent | Channel `cooldown`, content may subtract flat or percent | LOST |
| F11 | Cooldowns do not cross a battle; pools do and refill at rest | spec-action-costs 9 (del) | built | Everyone starts ready | KEPT (pools OWED) |
| F12 | Battle line shown ahead | battle-tempo/spec-forecast-rail (del) | TurnOrderForecast.cs; built | the strip, `NextOrder` | KEPT |

### G. Targeting and shapes

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| G1 | Modes: self, single, multi (n chosen), random (own seeded stream), all, area | spec-targeting 1 (del) | ActionTargetSpec.cs, Combat/TargetResolver.cs; built+tested | 13 shapes (`Shape`, N/Content/Words.cs:63). No self-only, n chosen, all enemies, all friends; no random (no dice) | WEAKENED: nobody can aim at a whole side |
| G2 | Areas row, column, square n x n, rectangle, centred on caster, target or a CHOSEN free cell | same, 4 | tested | Arc, line, charge. `Burst` exists but no skill can aim it: `Aim.Targets` has no case, only a mark lands it | WEAKENED: no blast at a chosen hex |
| G3 | One action serves both sides: target by relation (self, ally, enemy, any) | same, 2 | tested | Foe, Friend, Anyone by `Side` | KEPT |
| G4 | Least AND greatest range from day one; a channel extends reach | same, 4; A/action-map.md 10.4d | built | `range` and `radius` are channels; no least range, except that a charge needs a run-up | WEAKENED: a bow strikes as well beside you |
| G5 | Line of sight is a flag of the action | progression.md:19 | `RequiresLineOfSight`; built | Every Ranged skill needs sight; brush and stone block | KEPT |
| G6 | Shooting penalties of three separate kinds (far, obstructed, locked in melee), each of which an action may be free of | base-defense decision 35 (owner); ProjectilePenalties.cs | built, siege only | Cover of grounds only | LOST |
| G7 | Aim filters: by kind of creature, skip the controlled | spec-targeting 3 (del) | built | Only triggers filter (`lone`, `otherHad`) | LOST |
| G8 | Usability gates in order: stance, held, cooldown, cost, range, condition; each refusal gives its reason | spec-usability-conditions (del) | UsabilityEvaluator.cs; tested | `Battle.Unready`, `WhyNot.Aim`: full sentences | KEPT (without condition, stance, cost) |
| G9 | Condition on USING an action: predicate tree (has status, hp under/over, resource under/over, element, holds stock), depth 4, 16 nodes | same, 3 | tested | Only `need` (scores) and `follows` (after a Main) | LOST |
| G10 | Geometry by weapon reach and shape channels is raised by builds | AI 8.2 axis G | built | `radius`, `range`, `push`, `chains` in tree and gear | KEPT |

### H. Basic attack

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| H1 | One attack for all; species, weapon and passives change what it does (element as a trait of the actor) | AI 2 | BasicAttackFactory.cs; tested | `skill.strike`: blow of the weapon or the born blow; `gains:` tags | KEPT |
| H2 | Always there, never on cooldown, always usable: no actor is without an answer | AI 1.2 | tested | Strike cooldown 0, every species has it | KEPT |
| H3 | A free blow (answer, order, combo) uses this same attack | - | riposte apart | `FreeStrike` | KEPT |

### I. Movement

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| I1 | How FAR (`move.range`) and how OFTEN (`turn.speed`) are two stats | spec-movement-actions 4 (del) | both channels; built | `move` and `speed` | KEPT (see F1 for what speed buys) |
| I2 | One actor per cell; paths go around; body-blocking | A/action-map.md 10.4d (owner) | BoardPathfinder.cs; tested | N/Battle/Paths.cs | KEPT (two-hex creatures OWED, W/legion.md L7) |
| I3 | An earned movement skill is a move PLUS something, or it is worse than walking | A/action/concrete-action-roster.md 6 | MovementPayloadPolicy.cs; tested | Slipstep, Break Off: no parting blow; Shoulder Charge: push; Wheel: counts for the run-up | KEPT |
| I4 | A move whose goal is taken on the way fizzles or goes to the nearest free cell | spec-movement-actions 3 (del) | built | Moves are instant, cannot arise | OVERRULED by instant moves |
| I5 | Movement actions have cooldown and effectiveness channels of their own | spec-movement-payload (del) | registered | tag `Travel` can scope `cooldown` | KEPT |

### J. Defence

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| J1 | **Guard is a STANCE, a basic action of everyone**: on until released; while held every other action, moving too, is refused; the release is a second action | AI-D3, 2.2 (owner) | Defence/StanceRuntime.cs (106); built+tested, inert | none. Nearest: Set Spears (one turn, no move), Take the Blow | LOST: the wips record guard only as parry/block numbers |
| J2 | Guard pays poise three ways: flat to raise, by what it stopped, and per tick while held (or two guards never end) | class-system/spec-guard-economy, spec-defence-actions 3 (del; owner) | PoiseLedger.cs (88); built+tested | none | OWED as a pool only (W/combat-depth-debt.md); the three-part price is LOST |
| J3 | Poise regains slowly: heavy blows break a guard, small ones do not; at zero the guard breaks | same | T/battle-resources.v3.json | none | LOST |
| J4 | **Riposte**: releasing the guard turns spent poise into damage (at most 40%). The Bastion posture's own way to win | same | Riposte.cs (27); tested, used by the reaction lane | Node "Answer Back": a free 40% Strike once a round when hit in melee, no price | WEAKENED |
| J5 | Brace: spend the turn, tougher until your next turn | spec-defence-actions 5 (del) | never as content | Set Spears: 50% Strike on whoever steps near until your next turn | WEAKENED |
| J6 | Reaction lane: acting inside another's action, own width (1), depth at most 3; a counter COSTS poise, so countering competes with guarding | battle-tempo/spec-reaction-lane (del; owner, 2026-09-04) | ReactionLane.cs, ReactionCounter.cs; built+tested, live in two profiles, no content gives poise | Triggers HitTaken and EnemyAdjacent, limited per turn or round, free; an answer is never answered (N/Battle/Resolver.Triggers.cs:8) | WEAKENED: free value instead of a choice |
| J7 | Shields come from actions with priority: aura 30, skill 20, innate 10 | A/decisions/combat.md:17 | ShieldRuntime; tested | One Ward, the strongest counts | OWED (W/combat-depth-debt.md, Shields) |
| J8 | "Immunity" is a large short shield, never a flag | concrete-action-roster 4 | rule | no such flag; Immune only to being frozen again | KEPT |

### K. Support and healing

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| K1 | Healing and restoring scale by a channel of their own, `resource.restore.{pool}` (owners Ferocity 12000, Composure 8000, Fortitude 12000) | A/action-corpus-ideal.md 33 (owner, 2026-09-02) | built | Heal = percent of the HEALER's max health x control (N/Battle/Resolver.Skills.cs `Touch`); no healing stat | LOST |
| K2 | A healing action mends, never raises the dead | W/legion-sources.md 1 | StackBody.cs; tested | `Heal` capped by `Wound` | KEPT |
| K3 | Actions that raise or lower numbers for some turns (buff allies, expose an enemy) | AI-D13; roster 5, 7 (`rally`, `expose`) | statuses; built | No skill raises a friend's numbers; Pin Down lowers move. A skill may carry one status, statuses may carry gifts | OWED (W/combat-depth-debt.md, 24 statuses); data could do it today |
| K4 | Support for the side (`casterAllies`): heal, shield, buff all near | AI 8.2; roster 4, 5 | built | one friend at a time; `spill` passes a part to one's own troops | LOST |
| K5 | Taken from research: support works as a rider or as an act that costs no main turn | docs/research/action-taxonomy/05 4.2 (research; axis D adopts it) | - | Ward and Wash are Quick; Red Thread is a Main | KEPT in part |
| K6 | Linked payouts (life steal) are a rate over time with a cap, never one lump | AI 8.5 (content rule) | `leech` status | Triggers heal at once; `of: damage` reads the blow | LOST |

### L. Duration and control

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| L1 | Control is written in the VICTIM's turns, not in time | AI-D10, 5.1 (owner) | Duration/* (230 lines); tested, inert | `turns` = activations of the bearer | KEPT |
| L2 | At most 5 turns stolen; what goes beyond becomes intensity (harder to resist, +100 permille a turn). The bound is the LAST step | AI 5.2; T/action-duration.v1.json | DurationClamp.cs; tested, inert | Freezing takes one turn, then one turn immune | WEAKENED: safe, but control cannot be built up |
| L3 | Duration grows with the rung (x1.4 a tier) | AI-D10 | built for atoms | fixed in the status | LOST |
| L4 | Holding attention: aggression tiers from -2 to +2, a channel that taunts, hides, decoys | A/combat-ai-ideal.md 6.1 | `ai.aggression`, CandidateScorer.cs; built+tested, no content | none; Take the Blow redirects hits | LOST |

### M. Summon, transform, ground, capture

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| M1 | **Summoning is an action**: cost, cast time, cooldown, aimed at a free cell; a rule for no free cell | A/action-map.md "The big one", membership rule (owner) | `spawn.entity`, tag Summon; battle executor None: lawn only | none (`Arrive` is only for late enemies) | OWED by one clause (W/legion.md 1: summoned stacks stand outside the 13); no wave, no rule |
| M2 | A summoned body is priced as chance x count x power of the body | roster 5; E9 | pricing built | none | LOST |
| M3 | Turning an enemy to your side for a while (charm, hypno) | roster 7; statuses | status; built for the lawn | none | OWED (W/combat-depth-debt.md, statuses) |
| M4 | Actions that change the ground | `grid.spawn`, `grid.clear`, `board.action` | lawn only | Spill, Light, Shed Brambles, Wash + 9 grounds that react | KEPT, better than before |
| M5 | Building on the field is an action (`structure.place`, tag construct) | A/decisions/combat.md:27 (owner, 2026-09-06) | built+tested, siege | none | OWED, frozen (W/legion-debt.md, age of land) |
| M6 | Capture is an act in the fight, with a band of health | W/legion-sources.md 1 | CaptureAction.cs | `main`: none. Branches `bond`/`fusion`: Quick "Seal" in the `learn` list, so it takes one of the five places | OWED, built on a branch |

### N. Depth, combos, linkage

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| N1 | An action is deep when it reads a state it did not make ("double damage to the chilled"), not when it has more effects | AI-D15, 8.1 (owner) | predicate tree; built | Skills have no condition. Depth comes from the board (push, grounds) and from triggers with `if` in tree and gear | WEAKENED: no skill reads a status |
| N2 | Consumption: an action spends the status it asks for (burst on Chilled, a charge) | AI 8.2 axis C | `status.clear` + predicate; built | Charged is spent by any next non-Storm hit; node spends Burning (`SpendStatus`) | WEAKENED: not as a skill |
| N3 | Linkage: an effect reads what the blow did ("heal 50% of it", "ward = damage") | AI-D(linkage), 8.5 (owner) | `ValueSpec.EventField`; built+tested | Triggers of kind Heal with `of: damage` only | WEAKENED |
| N4 | Linkage to the target's stat (10% of its max health) | AI 8.5 | never | none | LOST |
| N5 | On-kill chain, when-hit effect as part of the ACTION for some turns (axis F) | AI 8.2 F; roster 2 E, G | built | Only as gifts of tree, gear, trait, and the status Set Spears | WEAKENED |
| N6 | Restriction: the price is a bad status on yourself, or turns you cannot act ("3x damage, then rest") | AI-D23, 8.7 (owner) | scope caster; RecoveryTicks; built | none; `stands` (no move) only | LOST |
| N7 | Several effects behind one shared internal cooldown | AI 8.2a | icd_key; built | `limit` per trigger (turn, round, none) | WEAKENED |
| N8 | Whoever can roll a payoff must have its enabler in reach: a check, not a hope | AI-D20, 7.3 (owner) | EnablerPayoffCoverage.cs, EnablerPayoffPairings.cs; tested | No such check (N/Content/ContentCheck.cs) | LOST |
| N9 | Link strike: two actors reserve one joint blow, all or nothing | A/combat-ai-ideal.md 4.2, 8 | RendezvousLane.cs (209); built+tested, inert | Rally and One Will: troops add free Strikes | WEAKENED |
| N10 | Loadouts must mix rungs: the measure is the share of loadouts that do | AI 6.1 | metric named | none | LOST |

### O. The corpus

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| O1 | Actions are seeded, never written by hand: container roll, rung = rarity | AI-D4 (owner) | ActionSeeder.cs (no caller in src), ActionCorpusComposer.cs; built | 26 hand-written skills with an `only` line each | OVERRULED: few, unique, deep records (W/legion.md 8 "About 10 species, deep") |
| O2 | Size 3,307: 500 general, 95 family, 3 x 904 signature | A/action-corpus-ideal.md 17, 36 | 180 accepted rows (gk-data/packs/sunpetal: 83 attack, 36 defense, 23 status, 20 movement, 18 support) | - | OVERRULED, same reason |
| O3 | A species leans over the five categories (primary 400, secondary 200 permille) and its moves FEEL like it | AI-D13; T/action-type-weights.v1.json | built | One or two moves per species by hand | WEAKENED: each has its move, no lean in what it may learn |
| O4 | Doubles are judged by mechanics (families, category, target, shape, relation, axes, role), not by prose | A/action-corpus-ideal.md 14 | dedup; built | An `only` sentence for each record, unique by hand | KEPT in spirit |
| O5 | Innate chosen for each species from its own actions, never from general ones | same, 34.3 | species-innate.json (904 rows); built | `skills` in the species record | KEPT |
| O6 | Roster of 30 + 8 worked examples, rungs 2 to 10 (Icicle Lance, Devour, Cower Brace, Cherry Chomp, Solar Comet...) | A/action/concrete-action-roster.md ("reference only", owner) | never, on purpose | - | LOST (never content by ruling; the best source for skills that read state) |

### P. Auras

None exists in the new game: grep `aura` over src/Keepverse.* and the pack finds nothing.

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| P1 | Twelve auras, one per aptitude. Might power; Fortitude defence; Vigor shield capacity; Onslaught block and parry break; Agility dodge; Composure crit resistance (rate, damage); Pierce shield penetration; Bulwark block and parry; Retribution reflect; Precision accuracy; Ferocity crit (rate, damage); Focus cooldowns | A/aura-skill/spec-aura-content.md 4; T/aura-content.v1.json | C/Aura (599 lines); built+tested, live | none | OWED (W/legion.md 6, L5; twelve named, the channels are not) |
| P2 | Toggled by an action, stays on, does not block other actions, holds no turn slot | A/aura-skill-ideal.md 4.3 | Actions/Aura/AuraRuntime.cs; tested | none | OWED (legion.md 6: a Quick) |
| P3 | Costs to switch on and every tick while on (1 qi), flat at every level; ends if unpaid. Without a price it becomes wallpaper | same, 4.4, Q3 | AuraUpkeepDriver.cs; tested, inert | none | OWED (legion.md 6: stamina until qi); "flat" is not recorded |
| P4 | One aura active, oldest switches off | owner, 2026-08-30 | AuraActiveSet.cs | none | OVERRULED (all at once, they sum; owner 2027-01-01) |
| P5 | Equal auras do not add (strongest only) | A/aura-skill-ideal.md 5 | - | none | OVERRULED, same |
| P6 | Strength from two axes that multiply: the aura's level AND the owner's own score in that aptitude. Zero score, zero aura | owner Q10, 2026-08-30 | AuraMagnitude.cs; tested | none | OWED (legion.md 6) |
| P7 | Formula: k(rung) x absolute score x perScore. Rungs 7 to 10 only: k = 5.36, 7.09, 9.38, 12.4; by level 1-5, 6-10, 11-15, 16-20 | A/decisions/combat.md:35 (owner, 2026-12-30); T/aura.v1.json | built+tested | none | OWED without the numbers; the step BY LEVEL is OVERRULED (level gives nothing), so rungs need a new source |
| P8 | Every aura has one equal budget, split over its 1 to 3 channels; never the aptitude's whole list | A/aura-skill-ideal.md 5 | `ChannelValue` splits evenly; tested | none | LOST |
| P9 | Own side only; the enemy feels it in the contest. Might and Fortitude cancel | owner Q7 | relation ally | none | OVERRULED in part (legion.md 6: a record may reach the enemy) |
| P10 | Every contested channel is another aura's own (closed set; exceptions Retribution and Focus, named) | spec-aura-content.md 4 | test | none | LOST (small) |
| P11 | **Focus turns inward:** it shortens the OWNER's other cooldowns, not the side's. Never income (xp, efficiency): tempo is good, income is a trap | owner, 2026-08-30; spec-aura-content.md 4.1 | `isReversed`; never had an effect | none | LOST: legion.md says auras reach "its owner's side" |
| P12 | An aura reads scores and rung only, never the channel it raises | A/aura-skill-map.md, magnitude rule | tested | none | OWED (legion.md 6, 10) |
| P13 | Cost cutting and "aura effect" stats divide, never subtract; a global aura-power stat is the real danger | A/aura-skill-ideal.md 3.2, Q1 | rule | none | LOST |
| P14 | Any actor may own an aura, as its data; not the player | A/decisions/combat.md:35 | AurasGiver (C/Actors/Contributors.cs:276); live | none | OWED (legion.md 6) |
| P15 | The commander's banner (gear, 100 permille) and the aura (skill) are two things with two budgets and add | A/aura-skill-ideal.md Q9 | standard role; built | none | OWED (L5 and L7 apart); that they add is LOST |

### Q. Combat AI

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| Q1 | AI is never a difficulty lever; both sides have the same mind | A/combat-ai-ideal.md D2 (owner, 2026-09-20) | tested | `Minds` serves the enemy only; the player's side has none; difficulty is numbers | KEPT; own side OWED (W/legion.md 6 auto play, L5) |
| Q2 | Engine resolves, AI decides: the same commands and rules for all | same, 3 | IIntentSource; tested | `Minds` plays moves on copies with the player's own `Aim` and `Unready` | KEPT, stronger |
| Q3 | Two tiers by who it is: unique = full scoring, nameless = cheap rule | D6 (owner) | AiTierResolver.cs; tested | One mind for all | OVERRULED by the universal actor (no branch by kind) |
| Q4 | Profile by place x role (frontliner, support, striker) as data: ranked rows of selector, condition, action filter | D5; T/combat-ai.v2.json | CombatAiProfile*.cs, AiRowSelector.cs; tested | `Mind` per species: damage, kill, lone, status, heal, friends, keep, packs | WEAKENED: taste by species, no rows, no change with the state of the fight |
| Q5 | **Personality**: small seeded offsets on aggression, recklessness, focus, thrift; a unique one's for life, a nameless one's for the fight | D5 (owner) | AiPersonality.cs (62); tested, all bounds 0 | none. Captains lean in scores, not in behaviour; pacts on `bond` have tempers outside the fight | LOST |
| Q6 | Reserve floor: do not spend a pool under a share of it; "thrift" shades it | 6.1 | ReserveFloorAffordability.cs (144); tested | no pools | LOST (needed once skills cost stamina) |
| Q7 | Waste guards: no area blow on one target, no strong skill on a dying one or when the fight ends | 6.1 | ActionStage.cs; tested | Drops options that change nothing; cooldowns are spent without a thought | WEAKENED |
| Q8 | Do not flip between two targets: commitment and repeat decay | 6.1 | RetargetLedger.cs; tested | none; every turn is judged anew | LOST |
| Q9 | Between two usable actions the stronger wins, never the alphabet | A/action-choice-ideal.md fix 1 | ActionTagPreference.cs; live | By outcome | KEPT |
| Q10 | An AI sees that its conditional payoff is live now | same, fix 2 | blocked, never | By simulation, for free | KEPT |
| Q11 | AI reads the board through a view, so that fog can come | progression.md:19 | IBattleView, FoggedBattleView.cs; tested | `Minds` reads the whole state | LOST as a seam; hiding is W/keepverse-world.md 3.2, W4 |
| Q12 | The player can SEE why (profile, scores, top three), hidden by default; no editing of the AI | D4 (owner) | AiDecisionRing.cs; tested | none | LOST |
| Q13 | The auto mode's choices are as good as a build allows, because idle fights decide rewards | A/action-choice-ideal.md | live | no auto play | OWED (L5) |
| Q14 | Zomboss's patterns: nine named builds that answer yours | C/Battle/Ai/Zomboss*.cs | built | captains built by species' share | KEPT in idea (overlap: growth, legion) |

### R. Commanding

| # | Decision | Source | Old code | New game today | State |
|---|---|---|---|---|---|
| R1 | A commander casts for himself and may order one creature: the order stands above its own mind until done or timed out | A/combat-ai-ideal.md D3 (owner) | DirectOrder.cs, IntentRouter.cs; tested | The player commands every actor | KEPT, wider |
| R2 | The commander is not on the board | A/aura-skill-ideal.md 1; A/commander-surface-ideal.md | lawn | The hero stands on the field | OVERRULED (W/legion.md 1) |
| R3 | A leader's points reach the troops by themselves | R4 (owner, 2026-09-18) | built | The attribute `command` and its tree arm still give `troop:` numbers on `main` | OVERRULED (W/legion-sources.md 3); still in the game until the twelve aptitudes come |
| R4 | "Units never control units" against Rally (Order: your troops Strike now at 60%) | W/legion.md 1 | - | `Shape.Order`, `march`, `SelfOrder` | CONFLICT, see below |

## Needs first

1. **A price and a source for actions before rungs.** C1 to C10 hang on "how does an action grow"; the old answer (levels) is gone. Nothing below should be built on a guess.
2. **Rungs before auras.** Aura strength reads k(rung) (P6, P7), and the old rungs 7 to 10 came from the level. Without rungs every aura is its score alone.
3. **Twelve aptitudes before auras** (one each), and the channels of each pair before its aura means anything: dodge, crit, block, parry, reflect, penetration are not in `Words.Core`
   (`N/Content/Words.cs`). Today only Might (`power`), Fortitude (`armour`), Agility (`speed`, `move`) and Focus (`cooldown`) have a channel to feed; Ward has none.
4. **Pools before costs; costs before tax (C2), reserve floor (Q6), per-tick price, channel, guard and aura upkeep.** Stamina comes with nomad B2.
5. **Poise before guard, riposte with a price, counters with a price.** Guard needs the per-tick price, or two guards never end.
6. **A skill as a LIST of effects, each with its receiver and condition, before C4, N1 to N6, K4.** What is closed today:
   - `N/Content/Records.cs` `SkillEntry`: one status, one heal, one ward, one ground.
   - `N/Battle/Resolver.Skills.cs:25` (`switch (a.Skill.Shape)`) and `Touch`: fixed order and receivers.
   - `N/Battle/Aim.cs:8` and `:57` (`switch` on `Shape`); `N/Content/Words.cs:53-72` (enums `Moment`, `Effect`, `Limit`, `Slot`, `Shape`, `Stacking`); `N/Battle/Resolver.Triggers.cs` `Run`.
   This is Debt 2 of combat-depth-debt.md: one engine open to new rules. Skills need it as much as damage does.
7. **Skill numbers through the hub.** A skill's coef, heal and ward are read straight from the record (`Stats.Ability`, `Touch`); `Ability` takes channels for damage, range, radius, push, chains, cooldown, status.
   A rung can only act if heal, ward and order do so too.
8. **Auras need an owner-to-side path.** Gifts reach others only as `troop:` from a manager (`N/Build/Contributors/ManagerContributor.cs`) and the resolved stats are remembered by status set
   (`Fighter.Giving`), so running auras must be part of that key (legion.md 6 says so).
9. **Five places** (`depth`/`fusion`) before auras, rungs and Seal: a place is what an aura costs. That commit sits under the fusion branch; it can be lifted alone (11 files).
10. **Auto play** needs `Minds` for the player's side; then Q5 to Q8 and Q12 matter to the player.
11. **Summon action** needs: a free-hex rule (`Arrive` has one), a place outside the 13, who leads it, what it leaves behind, what it pays.

## Traps

- A floor under a rung window is a hidden 3.6 times tax on a first skill; it was dropped (A/action-corpus/spec-rung-semantics.md 3.2; R7). A/action-skill-tiers-ideal.md still prints 5-10.
- One number for two things: the cap 10 was both the held limit and the top rung; keep them apart (same file, 3.3).
- A rung with multipliers alone plays like rung 1 and only hits harder (AI 8.3). That was the owner's complaint: 30 actions of "damage + one status" were boring.
- Cost equal to power makes a loadout a sort; the five strongest always win (AI 6.1).
- A cost set against the pool's maximum looks dear and is free: 1,544 stamina against 3,784 regained each round (AI 2.1).
- An indefinite stance that keeps the turn slot freezes the board; the status persists, not the slot (spec-defence-actions 2.1, del).
- A free counter is a flat power rise, not a choice (spec-reaction-lane 2.2a, del). "Answer Back" and the Gryphon's Riposte are that today.
- Two implementations of poise were built ten days apart; only `PoiseLedger` survives (spec-reaction-lane 2.2c, del).
- An aura that is a percent of the current value grows each tick; one without the ladder fades to nothing; both were written and withdrawn (A/aura-skill-ideal.md Q1).
- Percent cooldown reduction must be capped, division never (spec-aura-content.md 4.1). `CooldownMath.cs:28` still has the wrong form: do not move it as it is.
- Patron aura kept its strength in global state, with no source shown: never copy (spec-aura-content.md 2).
- Auto choice by tag then id let a rung-1 strike beat a rung-9 skill for ever (A/action-choice-ideal.md).
- Effects an executor does not know were silently skipped; 9 of 13 triggers never fired in battle (A/decisions/combat.md:21). A loader must refuse them, as `GiftSpec.Read` does now.
- "Built and dark": stance, per-tick upkeep, rendezvous, duration resolver, seeder have tests and no caller. A green test there proved nothing in a fight.
- A payoff discount for a combination nobody can assemble is a real price cut for an unreal power (AI 7.3).
- Two AIs with two scorers (stub and siege) drifted; keep one mind (A/combat-ai-ideal.md 3).
- Places.cs, SkillChecks.cs, GameDicePool.cs, DiceService.cs, DiceNotation.cs, ActionQuote.cs in C/Actions belong to the chat game (Marinara), not to combat.

## Port

Lines by `wc -l`; all without SQL or Unity. "Move" = one copy both engines use, "port" = algorithm with new types.

| File(s) under C/ | Lines | Verdict |
|---|---|---|
| Actions/Rungs/RungRow, RungTable, RungTableLoader, RungMonotonicity + T/action-rungs.v4.json | 302 | move; the ladder is pure data plus checks |
| Actions/StructureBudgetGuard.cs | 105 | port; the seven axes as words of the new skill record |
| Actions/Loadout/LoadoutSet.cs, AutoEquip.cs | 175 | not needed: `Skillset.cs` on `depth` does it; take only `EffectiveMaxSize` (B4) |
| Actions/Defence/PoiseLedger.cs, Riposte.cs, StanceRuntime.cs | 221 | port; the first two are pure, the third leans on StatusRuntime |
| Actions/Cost/ResourcePoolState.cs, CostLedger.cs, ExhaustionPolicy.cs | 509 | move / port; already planned in legion-sources.md 2 |
| Actions/Cost/StockLedger.cs | 124 | port when consumables come |
| Actions/Duration/DurationClamp.cs, DurationTuning.cs | 104 | move; 15 lines of arithmetic |
| Battle/Timeline/CooldownMath.cs | 41 | rewrite as a division |
| Aura/AuraMagnitude.cs, Actions/Aura/AuraUpkeepDriver.cs, T/aura-content.v1.json, T/aura.v1.json | 113 | port, without the level table and the single-active set |
| Actions/Ai/AiPersonality.cs, AiPersonalityApply.cs | 125 | port onto `Mind` |
| Actions/Ai/ReserveFloorAffordability.cs, RetargetLedger.cs, ActionStage.cs (waste guards) | 389 | port the rules, a few lines each in `Minds` |
| Actions/Seeding/EnablerPayoffCoverage.cs, EnablerPayoffPairings.cs | 111 | port as one content check |
| Battle/Timeline/RendezvousLane.cs, ReactionLane.cs | 324 | read for the rules; the kernel they stand on does not fit rounds |
| Combat/TargetResolver.cs, Actions/ActionTargetSpec.cs | 422 | no: square grid, strings; take the list of modes only |
| Actions/Unlock/*, Eligibility/*, Corpus/*, Seeding/ActionSeeder.cs | about 1,300 | no: levels and generated corpus are overruled |

## Conflicts between documents

1. Aura strength: share^g x P(level ladder) (A/aura-skill-ideal.md Q1, A/aura-skill-map.md, 2026-08-30) against absolute score x k(rung) (A/decisions/combat.md:35, owner, 2026-12-30). **Later: absolute score**, and the code has it.
2. Signature window 5-10 (A/action-corpus-ideal.md B3; A/action-skill-tiers-ideal.md ruling 4) against 1-10 (R7, spec-rung-semantics 3.2). **Later: 1-10.**
3. Skills from gear: a unique item's action takes one of the five places (A/decisions/combat.md:29, owner) against "gear takes no place" (AI 3.4 "uncapped", read so by `Skillset.cs` on `depth`). The owner's row is a few days later than AI and says it outright for uniques.
4. Discard tax flat (AI 3.3) against scaled by power (owner, 2026-08-28). Later: scaled; then overruled in currency by law 5.
5. hp, hunger, spirit "never action costs" (older text in A/aura-skill-ideal.md 4.4) against all six legal (2026-08-30). **Later: all six.**
6. Aura lasts after its leader falls (A/aura-skill-ideal.md 3.1a, off the board) against it ends when its owner falls (W/legion.md 6). **Later: it ends.**
7. Focus inward (owner, 2026-08-30) against "it reaches its owner's side" for all twelve (W/legion.md 6, lead's text). Nobody overruled the owner; the later text seems to have forgotten it.
8. W/combat-depth-debt.md says chains have no limit and two Gryphons strike until one is dead: stale, `_answering` stops it (N/Battle/Resolver.Triggers.cs:8). The limit of depth itself is still missing for other chains.
9. Rally and One Will (a person makes troops strike) against "no actor orders another" (W/legion.md, Words and 1). The newer text wins in principle; nobody has said whether Rally goes, or is read as the player's order given through a skill.

## Only the owner can settle

1. **How does an action grow, and what does learning one cost?** Levels are out (law 5), souls as a common price are out, rungs are kept as an idea by nobody in writing. Proposal: the ten rungs stay, and each
   step is paid with that action's own things (from the creature or place it comes from). Until this is said, skills stay free and flat (D1, D3, D7, C1, P7).
2. Is the guard as a stance, with its riposte, wanted beside Set Spears and Take the Blow, or do parry and block alone carry Bastion (J1 to J4)?
3. Does speed ever buy a second act (F1), or is one Move, one Main and one Quick for everyone now the rule?
4. Does a skill taught by gear take one of the five places (Conflicts 3)?
5. Does the Focus aura turn inward as decided (P11)?
6. Does Rally stay (Conflicts 9)?

## Not read

- A/action-map.md: sections 1-9, 10.4a-c, 10.5a-16 only by heading. A/action-corpus-ideal.md: about half (Parts IV, VI, VIII by heading). Both corpus transfers and reviews, spec-resource-ownership: not read (aptitude edges, other agent).
- A/combat-ai: 2 of 20 deleted specs read (tiers, stance), lawn specs only by heading: the lawn is a bridge. A/commander-surface-ideal.md: first half; it is mostly screens.
- A/aura-skill: magnitude and action shape in part, delivery path and derived bucket not. A/action-base-stats-ideal.md, action-presentation-vfx, spec-composer-tier-window, spec-rung-table-activation: not read.
- docs/research/action-taxonomy: the README (deleted) and the summary parts of file 05 only; files 01-04, 06, 07 not.
- No test was run and no game was started; "tested" means a test file for it exists. Branches `wyrm` (one new prepared skill, `blind`) and `thieves` (the mind carries packs off) by their diff of skills and `Minds`; `load-felt`, `spread` by changed files only. None touches loadout, rungs, costs or auras.

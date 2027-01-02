# Debt: combat depth, one engine that resolves a fight, and talents that cut both ways

Owner's record, 2027-01-01. **Not part of the play loop.** Whoever takes it starts after the loop is
finished. Delete this file when the debt is paid.

The play loop (`Keepverse.Rpg`) was kept small on purpose, so that it could be played soon. The old engine
went much deeper. This file says how deep, so that the small version does not quietly become the design.

The old code may be deleted before this is paid. Read it at `gk-core` `edded08` and its documents at
`gk-workflow` `6dc425a`; both are on `origin/main`. Paths below are under `src/FusionRpg.Core`.

## Debt 1: depth the new game does not have

The 12 aptitudes enter the game as scores through [legion.md](legion.md), several of them without an effect in a fight. **Neither goal
waits for the other:** their effects, the six pairs and the damage steps stay owed here, and each may come alone.

| | Old engine | New game |
|---|---|---|
| Elements | 6: fire > ice > earth > air > fire, and light and dark against each other | Fire, Frost, Storm, Iron; no matchups |
| Derived stats | 268 channels; 196 are 28 combat families x (6 elements + omni) | 25 channels |
| Aptitudes | 12, in 3 postures; 524 edges into 93 channels | 5 attributes |
| Statuses | 24, in 3 categories, with power, resist, duration, intensity, immunity and spread | 6 |
| Triggers, effect kinds | 13, 18 | 9, 8 |
| Gear | Sets, sockets and gem words, rolled affixes in tiers and ten rarities, charms with a budget, uniques, enhancing, the `standard` place whose lines reach a side, wear in fights and repair (`docs/architecture/item`, `deployment-hierarchy-ideal.md` 288): a built unique is worth many times a bare one | 7 bases, 10 affixes, 4 fabled; about 5 times by level 10 |
| Shields | Layers with priority, toughness, penetration, regeneration | One Ward |
| Dodge, crit, parry, block, reflect | Yes | No |
| What an action costs | Any of 6 pools: hp, stamina, hunger, spirit, qi, poise. Each can be raised and regained through the hub; an empty one weakens the actor (hp kills) | Cooldowns, one Main and one Quick; no resource |

**The idea to keep (the owner's yin and yang): every defence has its own break.** Twelve contest pairs form
six mechanisms, and each posture breaks the posture it beats (`class-system-ideal.md` section 3):

| Defence | Aptitude | Broken by |
|---|---|---|
| Mitigation: absorption, reduction | Fortitude | Pierce |
| Shield | Vigor | Pierce |
| Dodge | Agility | Precision |
| Crit denial | Composure | Ferocity |
| Guard: parry, block | Bulwark | Onslaught |
| Reflect | Retribution | Onslaught |

Might is plain power against defence. Focus is utility: qi, cooldowns, efficiency.

Hub tags already carry scopes, so the 196 channels can be 28 families scoped by element. Do not copy the list.

**The six resources must be paid back (owner, 2027-01-01).** [nomad-band.md](nomad-band.md) pays the first part: pools as
records through the hub, with hp, stamina and hunger in use. Poise, spirit and then qi stay owed here.

## Debt 2: no single engine, open to new rules, resolves a fight

When two actors meet, one engine should resolve effects, chains of triggers, statuses and damage. The hub
is shared; this is not. Three live paths each do it their own way: `Keepverse.Rpg`, the old web battle
and the PvZ lawn.

**New game.** One `Resolver` (`src/Keepverse.Rpg/Battle/Resolver*.cs`, 9 files, 807 lines) does all four.
- Keep: a preview is the same call on a copy; all health loss goes through `Harm`; every event names its
  source; triggers wait until the blow that caused them is over.
- Closed to extension: moments and effects are enums read by one `switch`, and the damage steps are written
  out inside `Land`. A new rule, such as parry, means editing the resolver.
- Chains have no depth limit. The Gryphon's Riposte has `limit: none`, so two such stacks facing each other
  would strike back and forth until one is dead. Today only enemies carry it. (Read in code, not run.)
- It belongs to this game, so another host of the hub must write its own.

**Old engine.** The parts are shared, the path through them is not.

| Part | File |
|---|---|
| Damage: effectiveness, matchup, penetration, defence, one roll for miss/parry/block, crit, amplification | `Combat/OverlayCombatCalculator.cs` |
| Shield, then health | `Combat/DamageApplyPipeline.cs`, `Combat/Shield/` |
| Targets, and reflect as a new packet, chain depth limited to 6 | `Combat/TargetResolver.cs`, `Combat/CombatDamageDispatcher.cs` |
| Triggers, chance, internal cooldown, conditions | `Effects/EffectBag.cs`, `Effects/EffectProcAndOwner.cs`, `Effects/Atoms/PredicateCompiler.cs` |
| Queue that merges changes and drains once | `Effects/EffectFunnel.cs` |
| Status life, pulses, spread, resistance | `Status/StatusRuntime.cs`, `Status/ResistanceEvaluator.cs` |

Do not copy its faults:
- Two ways into damage. Effects use `CombatDamageDispatcher`; basic attacks enter below it through
  `BattleRunState.ApplyHp`, so reflect had to be wired twice.
- Traits are branches in `BattleRunState.DispatchHit`: berserker, essence, guardian, soul-eater.
- A web battle runs four effect actions plus shields and silently ignores the rest (`BattleEffects.cs`).
- Triggered effects of worn items and tree nodes have no runner in a web battle.
- A saved hero's aptitudes reach 23 channels; the full table serves only authored creatures and the lawn.

Documents worth reading: `resource-hub-ssot.md`, `combat-damage-ssot.md`, `status-ssot.md`, `element-hub-ssot.md`,
`effect-funnel.md`, `shield-system-spec.md`, all in `docs/architecture`.

## Debt 3: a talent with two sides

Owner, 2027-01-02. A species is what one is born with. It is free, and **the player may choose any at creation, because this is
role play**: some are far stronger today (a Fenner over a Bowman), and that gap is accepted until this is paid.

What is owed: every talent has its good and its bad side, as novels set it up, and **the bad side is what growing costs**.
- People of humankind learn everything cheaply and rise fast, but do not live long.
- A dragon is mighty at birth and comes of age slowly, for its life is immense. Raising one great dragon takes far more than
  raising one great human, and it is far stronger in the end.

So a species needs, beside its first numbers: how dear each thing is to learn for it, how fast it rises, and how long it lives.
The gap closes when cultivation is complete; the European fantasy of today has no way to close it, and is not bent to do so.

## Debt 4: experience from everything one does

Owner, 2027-01-02. Experience is the price of aptitudes, **the same for every point**, and there is no highest value. A level only sums
up how much was put in, each level asking for more than the last; how strong somebody is shows in where it went. Rising prices as in
the Souls games were measured and refused: they keep a beginner near a master, which suits a game of reflexes and not one of tactics.
Two things keep this honest: who is far beneath you teaches you little or nothing, and what an enemy teaches rises much more slowly
than its strength, or growth feeds itself.

What is owed: today only fights give experience. **Every activity should**, as in World of Warcraft: finding a place, a quest, a
craft, a trade, a talk, whatever comes later. Each new activity names what it gives, and `tools/Balance` prices it in effort.

## Paid when (proposed)

1. One engine on the actor platform resolves every hit, tick, trigger and status, and each game registers
   its own rules. The new game uses it, and no second damage path is left.
2. Adding a damage step, trigger, effect or status changes no existing file of the engine. Parry is the test.
3. Chains end at a stated depth, and the same seed and commands give the same events.
4. Two species raised with the same resources end up about as strong, by different ways; measured with `tools/Balance` of gk-core.
4. Each of the six pairs is seen working in a real fight: the defence helps, and its break beats it.
5. Every row of the Debt 1 table is either in the game or dropped by the owner, with the reason.

## To decide first

The old engine rolls for dodge, parry, block and crit. The new game has no dice, so a preview is exact.
Proposal: turn rates into meters that fill and then surely fire, which keeps both.

# Growth: old decisions and what became of them

Abbreviations: C = gk-core/src/FusionRpg.Core, T = gk-core/data/tuning, A = docs/architecture, N = gk-core/src/Keepverse.*, P = gk-data/packs/fantasy/data/rpg,
wip = docs/wip, `debt n` = wip/combat-depth-debt.md. Files named without a path in the column "New" are in N. Source documents are in A; specs marked deleted: `git show 69a91de^:docs/architecture/<path>`.
New game = `main` of gk-core (3e7df0a) and gk-data, 2027-01-02. Read, not run; no test was executed.
**Count (130 rows):** LOST 42, KEPT 29, OWED 27, WEAKENED 16, OVERRULED 12, CONFLICT 4


## A. The twelve and the three postures

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 1 | Twelve aptitudes, 4 per posture. FORCE: Might, Fortitude, Vigor, Onslaught. FINESSE: Agility, Composure, Pierce, Focus. BASTION: Bulwark, Retribution, Precision, Ferocity. Closed id set; a 13th must be unrepresentable | class-system-ideal 4; spec-primary-stats 2 (deleted); owner kept 12 (2026-08-26 #4) | C/Stats/Aptitudes/Aptitude.cs, T/aptitude-catalog.v1.json: built+tested | P/attributes.json has 5 others: might, finesse, wits, vigour, command; `fortitude/retribution` greps to nothing in any branch of gk-core Keepverse.* or gk-data | OWED (legion.md 3 and L5; debt 1) |
| 2 | Each aptitude has one sentence a player repeats, and that sentence is its whole identity: Hit harder / Take less of everything / More to lose before you lose / Their guard stops mattering / Be somewhere else / Nothing lands clean on you / Armour stops mattering / Do it again, sooner, cheaper / Stop it outright, sometimes / Hitting you costs them / They cannot dodge / Sometimes it is much worse | class-system-ideal 4.3; locked as contract in spec-primary-stats 2 | T/aptitude-catalog.v1.json `reading`: built | legion.md 3 wrote shorter new texts; the old sentences are not cited there | LOST |
| 3 | Postures beat each other: FORCE > BASTION > FINESSE > FORCE. A posture holds 2 defences and exactly the 2 breaks that defeat the posture it counters | class-system-ideal 2, 3, 3.1 | edges in T/aptitudes.v10.json; measured with tools/CombatSim: built | none (grep posture in Keepverse.*: nothing) | OWED (debt 1, six pairs) |
| 4 | The three arrows run on three different mechanisms: a miss gives 0 (Finesse>Force), a parry or block cuts off the crit roll (Bastion>Finesse), armour saturates and never makes immune (Force>Bastion). No second matchup table beside the elements | class-system-ideal 2 | C/Combat/OverlayCombatCalculator.cs: built | armour is flat subtraction with a 25% floor (Resolver.Hits.cs:45); no miss, no guard | LOST (debt names the pairs, not that each arrow needs its own mechanism) |
| 5 | Posture is a region of where points lie, never stored, never a container, never read by resolving code; ties give none | spec-primary-stats 2.2 (owner removed the class 2026-08-25) | C/Stats/Aptitudes/DominantPosture.cs: built | none | LOST |
| 6 | Strong target for a favourable matchup is about 65/35, never 100/0: a matchup readable before the fight is a lookup table | class-system-ideal 8.5, 8.5c | CombatSim search; 64-67% reached | none | LOST |
| 7 | Every posture holds one hard-counterable defence (linear: guard, reflect) and one soft one (saturating: mitigation, shield, dodge, crit denial); a posture with two hard ones falls to one enemy aptitude | class-system-ideal 8.5a rule 5 (measured) | edges v10: built | none | LOST |
| 8 | An aptitude reaches a MECHANISM, never a FLAVOUR: it feeds `omni` and status categories (dot, cc, contagion), never one element and never one status id. Element depth comes only from skills and items | class-system-ideal 4.1 rule 2, 5c.10; class-system-map 5 | edges v10 all `.omni` or category: built | **wits** feeds tag Element (Fire, Frost, Storm), might Melee, finesse Ranged (P/attributes.json) | WEAKENED (new scores feed a flavour and a weapon kind) |
| 9 | An aptitude is a source, not a channel; no item may silently raise one (under shares +5 Might would lower eleven others) | spec-primary-stats 3.1 | built (not in DerivedStatCatalog) | scores are declared channels, and an ungated, unscoped gift may raise one (ActorHub.cs IsScoreGift) | OVERRULED (absolute scores, owner 2026-12-30: an added point now takes nothing from the others) |
| 10 | The number of aptitudes is measured, not argued: each must be the best point somewhere and none the best everywhere (no dead, no mandatory) | class-system-ideal 4.3, 4.4, 7b.2 | tools/CombatSim `marginal`; C/Balance/Guards/DominanceGuard.cs: built+tested | tools/Balance measures win rates by attribute, no such acceptance rule | WEAKENED (the tool exists, the criterion does not) |

## B. What each aptitude feeds (edges)

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 11 | 524 edges, 12 aptitudes into 93 channels, one config file; a channel names its sources (1-4 for combat, 12 for pools and status), never an aptitude its channels | class-system-ideal 7a.1; spec-aptitude-tuning 2 | T/aptitudes.v10.json + C/.../AptitudeResolver.cs: built+tested | 8 per-point lines over 5 scores (P/attributes.json `perPoint`) | OWED (debt 1, table row Aptitudes) |
| 12 | General mechanics are fed by all three postures (power, defence, accuracy, crit, mitigation); only special ones have one owner (guard, dodge, shield, reflect). Exclusive general stats gave 100/0 fights no allocation could fix | class-system-ideal 3.1 warning, 8.5c `THE RULE` | v10: power Might 2200, Pierce 1600, Ferocity 1600, Onslaught 800; accuracy Precision 3000 + three at 1400: built | legion.md 3 gives each aptitude one job only, no secondary source | LOST |
| 13 | Every aptitude needs a general part, so that it is not dead weight where its special target is absent, and a fight it wastes | class-system-ideal 4.4, 8.5a rule 4 | v10: Onslaught also has power 800, accuracy 1400, penetration: built | none | LOST |
| 14 | No aptitude may feed two things that multiply each other (pool and mitigation; two stages of mitigation; power and crit): it becomes quadratic in itself | class-system-ideal 5a.4, widened in 8.8a | v10 `MITIGATION CHAIN: one PRIMARY stage per aptitude`: built | none; new `vigour` feeds hp, and Ward and healing are percent of hp | LOST |
| 15 | Size a per-point value by the SHAPE of what reads it: a full build of any aptitude should give about the same total effect (sigmoid flattens, reciprocal compounds) | class-system-ideal 7b.4; spec-aptitude-tuning 2.2 | v10 coefficients, familyRead: built | one `more` per score, linear | LOST |
| 16 | Who breaks reflect and who breaks armour. Ideal: Onslaught breaks guard+reflect, Pierce breaks mitigation+shield. Shipped v10: reflect.resist is fed by **Pierce**, penetration and amplification by **Onslaught** | class-system-ideal 3-4, aptitude-catalog vs T/aptitudes.v10.json | both built; C/Actors/Contributors.cs:144-155 (latest, 2026-12-30) follows the ideal | legion.md 3: Onslaught breaks guard and reflection; Pierce armour, Ward | CONFLICT (the ideal's split is also the later one; v10 is a measured tuning of the share model) |
| 17 | Who mitigates. Ideal and catalog: Fortitude owns defense, absorption, reduction. Shipped v10 spread the chain: defense Fortitude 3000, absorption Bulwark 1000, reduction Retribution 90 | class-system-ideal 4 vs 8.8a pass 3 | both in data: built | legion.md 3: Fortitude armour, ticks hurt less | CONFLICT (v10 later; done because Fortitude with all three beat every build) |
| 18 | Who gives health. Share model: all twelve at different weights, Bulwark 32000, Might 14000, Vigor and Retribution 12000, least 6000, so that hp is no mandatory stat. Absolute model: `hp = 20 + 2 x Vigor` only | class-system-ideal 5a.2 (owner: `some primary stats will increase HP but less or more`) vs character-universal-architecture 2.1 (owner Q1, 2026-12-30) | both built | vigour alone, +8% hp a point | CONFLICT (the later is 2026-12-30) |
| 19 | Status has four edges per category: power, resist, duration, intensity, each with its opposite, all from aptitudes. Ferocity leads dot power, Precision cc, Retribution contagion; Fortitude, Agility, Vigor lead the resists. Every category that can be applied must be resistable by someone | class-system-ideal 5c.5 finding 2, 5c.11; edges v10 | built+tested | wits +10% status strength a point, nobody resists | OWED (debt 1 rows Statuses, Derived stats; details only here) |
| 20 | Focus is utility: qi pool and regen (lead 30000), all efficiencies, cooldown of attack, support, status, xpRate 600, breakthrough 400. Its worth must come from the action layer, never be flattened into damage | class-system-ideal 8.1a, 8.1c owner `delegate to the action layer` | v10: built; xpRate and breakthrough have no reader | no score touches cooldowns; legion.md plans only cooldowns | OWED (debt 1; xpRate and breakthrough are not written there) |
| 21 | Agility: dodge, move range, resist to control, movement cooldown. Composure: crit denial, spirit, shorter statuses. Vigor: shield capacity, toughness, regen, stamina. Bulwark: parry, block, poise, arm1. Retribution: reflect, hunger, contagion. Precision: accuracy, skill effectiveness. Ferocity: crit, dot | class-system-ideal 4; edges v10 | built | only what legion.md 3 names | OWED (legion.md 3, `later`) |
| 22 | Healing output is paid by aptitudes: restore.hp from Fortitude 12000, Ferocity 12000, Composure 8000. heal.power is flat and unpaired (owner); anti-heal is a status | actor-hub-ssot H.4 (owner 2026-08-24); edges v10 | built | Heal is percent of health, no score feeds it | LOST |
| 23 | Skill effectiveness and cooldown by five action categories attack, defence, support, movement, status, each fed by other aptitudes | actor-hub-ssot H.3; edges v10 | built | skills have tags, `cooldown` channel exists but no score feeds it | LOST |

## C. Pools

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 24 | Six pools hp, stamina, hunger, spirit, qi, poise; body FORCE (hp, stamina), essence FINESSE (spirit, qi), energy BASTION (hunger, poise): one you are, one you spend | class-system-ideal 5, 5a.1; decisions/progression Resource model (owner) | C/Actions/Cost/*: built+tested | none (grep stamina, poise: nothing) | OWED (debt 1; nomad-band.md 3 pays hp, stamina, hunger) |
| 25 | Every pool is fed by all twelve at different weights with a floor above zero; a build with zero of a pool cannot act at all (measured 8725 rounds) | class-system-ideal 5a.2, 0.0.1 (owner 2026-08-25) | v10 resource rows n=12: built | nowhere; nomad-band.md says pools are records, not who feeds them | LOST |
| 26 | `max` is burst, `regen` is staying power, `efficiency` lowers the cost (bounded 0..1) | class-system-ideal 5b.4; actor-hub-ssot G | built | none | OWED (debt 1: `each can be raised and regained through the hub`) |
| 27 | A cost only matters if it is larger than the regeneration of its pool; stamina was free and dead for 9 of 12 aptitudes | class-system-ideal 8.1b | found, fixed in later data | none | LOST |
| 28 | spirit is spent by being afflicted: resisting a status costs it, and the soul harvest shrinks with it | class-system-ideal 5c.3, 5c.7 (owner 2026-08-25) | spirit pool built, drain never | none | OWED (nomad-band.md 3: `spirit needs status resistance`; harvest link is not written) |
| 29 | poise: flat cost to raise the guard + a drain by what it stopped; regen per tick, kept low so heavy blows break a guard and many small ones do not; spent poise turns into damage (riposte, at most 40%) | class-system-ideal 5b.3, 8.3, 8.9 (owner 2026-08-26 #5-7) | C/Actions/Defence/PoiseLedger.cs, Riposte.cs: built+tested | none | OWED (debt 1, name only; the three rules are written nowhere in wip) |
| 30 | Shield and health are two tank builds: a shield point is worth 1/3 to 10 health points by toughness against penetration, and a shield suppresses its bearer's own reflection | class-system-ideal 5a.3 | C/Combat/Shield: built+tested | one Ward, percent of health, no toughness | OWED (debt 1 row Shields; the two-builds aim is not written) |

## D. Free build, points, respec

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 31 | The player has no class; points go anywhere at one price, no posture surcharge; no cap on an aptitude, none on respecs | class-system-ideal 0.0.1, 7a.3 (owner 2026-08-25); PS-8 | built | any attribute can be raised at the same price (Run.cs:159); but level cap 10 ends the points (tuning `level.cap`), and creation has `max` 4 | WEAKENED (free, but capped by the level; the newest rule says no cap at all) |
| 32 | Character numbers are absolute scores, not shares; each starts at 1; P(theta) is not multiplied on top | character-universal-architecture 2.1 (owner Q1, 2026-12-30) | C/Characters/CharacterAttributes.cs: built+tested | scores start at 1, absolute (Build.cs ScoresOf, Run.cs:170) | KEPT |
| 33 | 12 points at creation, 3 each level (`12 + 3(L-1)`) | character-universal-architecture 2.1; legion.md 3 | T/character-attributes.v1.json: built | 5 and 2 a level (tuning `creation`, `level`) | OVERRULED (experience buys points, every point the same price; only the start is free) |
| 34 | Share of spent points decides contests, P(theta) x share decides sizes | class-system-ideal 8.5b; spec-aptitude-tuning 2.1 | C/.../AptitudeReadFunctions.cs: built+tested | none | OVERRULED (owner Q1, 2026-12-30) |
| 35 | Respec is always possible, never on a cooldown, never capped, ALWAYS priced: with a free one there is no build, only a table of counters | class-system-ideal 7b.5; decisions/progression Class system (owner) | C/.../RespecPolicy.cs: built+tested | `attribute.reset` and `tree.reset` are free and unlimited (HeroPart.cs:43-45, Run.cs:168-184) | WEAKENED (free). Also OWED in legion.md 3 and L5 |
| 36 | Respec price: `base + base x count x 500/1000`, base 50, linear; the count falls by one each 3 days, so being away makes it cheaper; counted for each creature; adding unspent points never costs | species-build-ideal decision 15 (owner 2026-09-04); R18 | RespecPolicy.PriceOf, T/species-build.v6.json: built+tested | none | OWED (legion-sources.md 1 `dearer each time`; the decay is not written there) |
| 37 | Free respecs: one for each level of the empire, only for species builds; a named person always pays | R18 (owner 2026-09-18) | C/Progression/EmpireLevelGrants.cs: built | none | OVERRULED (nomad age: no empire) |
| 38 | What a respec costs: hunger, then souls (owner 2026-09-04) | spec-point-economy 3 vs species-build decision 1 | souls: built | legion.md 13 L4.5 says souls; AGENTS law 5 says each growth asks for its own things, and legion.md 8 that souls never buy strength | CONFLICT (latest: law 5, 2027-01-02; respec is not named in it) |
| 39 | Two currencies that never convert: aptitude points buy breadth, skill points (1 per theta) buy element depth | class-system-ideal 7a.2 | T/aptitudes `grant`, `skillPointsPerThetaMilliByScope`: built | attribute points and tree nodes, both given by level | OVERRULED (tree and actions are paid with their own things, not with points from experience) |
| 40 | A cost is paid by the output an action makes, not by how much was invested: a light swing stays cheap for the strong | class-system-ideal 7a.4, 5b.2 | CostLedger, action costs: partly | cooldowns only | LOST |
| 41 | An item or node asks for scores; when points are taken back its gifts wait, they are not lost | actor hub Need | C + ActorHub: built | Need gates, Locked (ActorHub.cs), Tree.Standing closes nodes | KEPT |

## E. How balance is judged

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 42 | Win rate is the only measure; never fight length, damage dealt or time to kill, for those punish survival and control builds; never with a clock | class-system-ideal 0.1 (owner 2026-08-26) | CombatSim, C/Balance: built | tools/Balance counts wins, but a fight not won by round 10 is LOST (Resolver.Turns.cs:114, tuning `rounds`): a clock, so survival builds lose by rule | WEAKENED |
| 43 | HARD rule: two builds that both can hurt must never be unable to end a fight; recovery must stay under 67% of a peer's damage (a fight stretches at most 3 times) | class-system-ideal 5d (owner 2026-08-26) | C/Balance/Guards/TerminationGuard.cs, recovery.scaleMilli 374, mitigation.scaleMilli 300: built+tested | the 10-round limit ends every fight as a loss; no test of recovery against damage (Regenerator 5%, Thick Blood 6%, Moonfed 10% a turn) | WEAKENED (the clock hides it, which 5d.4 names as the wrong cure) |
| 44 | Regeneration is sized against what a peer deals, never against the pool it refills | class-system-ideal 5d.3 | built | all healing is percent of own health (P/traits.json, P/tree.json) | LOST |
| 45 | SOFT rule: no corner build (one aptitude at most) beats all eleven others; reported with its coverage, filled later by passives, skills, statuses. Nothing unbeatable and nothing unkillable must be solved together | class-system-ideal 0.2.1, 5d.4b, 8.8b | DominanceGuard.cs, CoverageReport.cs, tools/ResidualFitLoop: built+tested | tools/Balance has one-attribute measurements on branches, no acceptance line | WEAKENED |
| 46 | Deliberate holes: the aptitude layer must NOT answer everything; a gap a later layer can fill is a commitment with a named owner | class-system-ideal 0.2 (owner) | documented | legion.md 3 `Later` | KEPT |
| 47 | Fight length is itself a balance number with a window: long fights make a 4% edge win 100% | class-system-ideal 8.5a rule 1, 8.7a | CombatSim: measured | fights measured in rounds (legion.md 13) | KEPT |

## F. Presets and automatic spending

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 48 | Players save own aptitude presets, edit, choose, activate; each is a share of 1000 over the twelve; soft limit 32 | aptitude-sheet-ideal D9 (owner overturn 2026-09-10), E5 | C/.../AptitudePreset*.cs, store, routes: built+tested | three fixed starting presets used once at creation (P/presets.json, CampPages.cs:28) | OWED (legion-sources.md 1, L5) |
| 49 | A preset row may hold least and most, in points AND in percent, both bind; what is left unspent is legal and shown, never spread in silence; least above most is refused | aptitude-sheet-ideal D13, E2 | AptitudePresetMaterialize.cs: built+tested | none | LOST (wip says `own presets`, not this) |
| 50 | Six ways to auto-assign: active preset, species' favour, Force, Finesse, Bastion, even; they fill a draft, the player confirms | aptitude-sheet-ideal D8, D14 | AptitudeAutoAssign.cs, AssignLadder.cs: built+tested | called people get ScoresOf by species at level 1 only (AltarPart.cs:169) | OWED (legion-sources.md 1 `six ways`, L5) |
| 51 | The game spends by itself as a default the player may always overwrite, for those nobody clicks for (owner) | empire-progression R-Q3, 2026-09-17 | EffectiveAllocation.cs: built | enemies and newly called people only; later points wait for clicks | WEAKENED |
| 52 | No automatic re-spending when a level comes; the active preset is remembered intent | aptitude-sheet-ideal E6 | built | nothing | LOST (small) |
| 53 | A build preset is a whole loadout of five pieces: patron, field, aptitudes, gear, skills; activating charges exactly the price by hand | build-preset-map; R5, R18 | C/BuildPresets/*, store, routes: built+tested | none | LOST |

## G. A species' share of aptitudes

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 54 | One vector for each species, sums to 1000, used for its default points AND for what it asks of a leader | species-progression-ideal; legion.md 4 | SpeciesBuildPlanCatalog, SpeciesAllocation.cs: built+tested | P/species.json `share`, Build.ScoresOf, Legion Asks | KEPT |
| 55 | 2 to 5 aptitudes for each species; nobody has one only: `too strong and too weak at the same time` (owner) | species-build-ideal decision 3; T/species-build.v6 min 2, max 5 | SpeciesBuildPlanner.cs: built+tested | all have 2-3, but **Mighty Dragons are 1000 might** | WEAKENED |
| 56 | The same-posture pair is allowed and marked `pure`, a deliberate specialist; otherwise the second aptitude is of another posture | creature-seed-ideal Q2 (owner 2026-09-01) | AnchorRow.Pure, derive.py: built | no posture | LOST |
| 57 | Across the whole roster each aptitude holds 5% to 20% of all points (a band, not a point); what steers it is the remainder, never the species' own primary | species-build-ideal decisions 8, 11, 12 | SpeciesBuildPlanner.cs phase 3: built+tested | not checked; today might 37%, vigour 24%, finesse 21%, wits 14%, command 3% | LOST |
| 58 | How much a species leans on its primary (350-600) comes from the species: lopsided body, pure, threat rung; not from how crowded the primary is | empire-progression R-Q8 (owner) | C/Creatures/Generation/LeanSignals.cs: built+tested | written by hand, 400-1000 | LOST |
| 59 | At most 25% (+5) of species may LEAD with the same aptitude, and no floor: attackers must not be forced into tanks (owner) | empire-progression R-Q6 | T/species-build.v6 leadCap 250: built | not checked; might leads 6 of 14 | LOST |
| 60 | A species' build is fixed knowledge learned once, never rolled for each run; the player's changes sit on top | species-build-ideal decision 7 (owner) | generated plan: built | fixed in the pack; only elites lean 30% elsewhere (tuning `elite.leaning`) | KEPT |
| 61 | What a species IS comes from the record, how it GROWS is computed; the model never picks a number | species-build-ideal decisions 5, 6 | SpeciesExpander: built | pack records by hand | KEPT |

## H. Layers of growth: kind, people, person

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 62 | Four places hold points: commander < kind (species) <= aspect < one creature; the commander smallest (it repeats over the whole roster), the one creature largest. Weights 500 / 667 / 667 / 1000, each resolved alone | class-system-ideal 7c (owner 2026-08-26); R2, R16, R21 | PointBudget.cs, ProgressionLayerSelector.cs, layerWeightMilliByScope: built+tested | only the person | OVERRULED (leader's points no longer reach troops, 2027-01-01; character read is the person's own scores) |
| 63 | A species itself has a level for its owner: `60 + 24(L-1)`; every general creature of it gains. Finished run +100, each placement +4, so use pays and spam does not | species-build-ideal 14; spec-species-xp 3 (owner 2026-09-05) | C/Progression/SpeciesProgression.cs: built+tested | a STACK learns, its kind does not (RunState.cs:24-32) | OVERRULED (legion.md 1: stacks learn by themselves) |
| 64 | A nameless body and a bare named one of the same level are the same; only equipment, title and later layers set the named one apart (owner) | species-progression-ideal R-S1, R-S4 (2026-09-17) | one actor host: built | BodyContributor is the same for both; but a named one has points and nodes a stack never has | KEPT |
| 65 | A named creature never takes its kind's progression, a stack never the person's | decisions/progression ownership row 2026-09-08 | ProgressionLayerSelector: built | separate Xp | KEPT |
| 66 | A level of a species also opens a signature action, a family action, and passive points on a family or species tree, element tree, status tree | species-progression-ideal `Deferred sub-program` (owner 2026-09-17) | never | born skills are free from the start | OWED (legion.md L6 trees of species; the signature and family actions are not written) |
| 67 | The player can rewrite a species for himself: fusion picks go to an own layer over the frozen race | decisions/stats layer stack 1b (owner 2026-09-16) | player_species, SpeciesMod store: built | none | LOST |
| 68 | Joined stacks average their experience; two that chose different paths must choose one | creature-scope-ideal 7.1, 7.3 | never | Stack.Joined averages (RunState.cs:31); no paths | KEPT (paths OWED: legion.md L6) |
| 69 | Only battles led by someone teach a stack | creature-scope-ideal 7.1 (WoG, `worth adopting`; draft) | never | every stack in the fight learns | LOST |
| 70 | A near-dead survivor that levels may, by a small chance, become a named creature | creature-scope-ideal 8 (owner); gameplay-tiers Q6 | never | promotion for souls (AltarPart.cs Promote) | OWED (legion.md L6, legion-sources.md 1) |
| 71 | Where a stack was trained stays with it | creature-scope-ideal 6 | never | none | OWED (legion-debt.md) |

## I. What makes a species distinct

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 72 | Distinctness comes from abilities, not stats: 63-83% of creatures in D&D and PF2e share their numbers, abilities set them apart. Stats are an index | creature-seed-ideal 4.2 | corpus generator: partly | `only` is a required sentence on species, skills, nodes; 2-3 born skills and a gift each | KEPT |
| 73 | Main grid is element pair x primary aptitude (21 x 12 = 252 cells), aim 1-4 species in a cell, never a dozen | creature-seed-ideal 4.1, 6.3 | roster metrics: built | 10 of 14 species are Iron | LOST |
| 74 | A species has one or two elements; two is normal, `none` must be written, never left out | creature-seed-ideal 6.2; mechanism-gaps 2 | ActorElementTypes, HybridPayload.cs: built+tested | only a tag on its blow (AltarPart ElementOf); no element of its own | OWED (debt 1 Elements; that a body HAS elements is not written) |
| 75 | Own element gives +25% of power and defence on that element, the second +12.5%; a dual attack is split in two parts by weight, one shared function | class-system-ideal 7c.5; mechanism-gaps 2.6 (owner 2026-09-07) | Actors/Contributors.cs:116-122, HybridPayload.cs: built+tested | none | LOST |
| 76 | No variants of one species by element (`aspect` reverted): one creature, one original nature; element, traits stay on the species | creature-seed-ideal Q9 (owner 2026-09-01), over class-system 7c.4 | reverted | one record for each | KEPT |
| 77 | Tempo in five steps: ponderous 3000 ms, slow 2400, steady 1500, quick 900, flurry 500 | creature-seed-ideal 6.2; T/creature-shape.v1.json | CreatureShapeTuning.cs: built | `speed` orders turns only (BattleState.cs:107), everyone acts once a round | WEAKENED (speed gives first turn, never more turns) |
| 78 | Reach in four steps: melee 1, short 3, long 5, siege 9 | the same | built | blow.range 1-4 | KEPT |
| 79 | Whom it goes for: frontline, backline, swarm, elite, structure, indiscriminate | creature-seed-ideal 6.2 | C/Delve/Encounter/SlotFilter.cs: built, delve only | `mind` weights and `about` of each species | KEPT |
| 80 | Which of the six pools a species has comes from its story, but must agree with its posture: no Bastion without poise, no Focus without qi | creature-seed-ideal Q5, Q12 (owner) | anchors, validator: built; no reader found in C# | none | LOST |
| 81 | How a species is come by: callable, only captured, only by event; `never implicitly` | creature-seed-ideal Q17; spec-creature-core | flags: built | every species of a rung can be called (AltarPart.cs:154); some have no `wild` | OWED (legion-sources.md 1 Capture: `some species only come this way`) |
| 82 | Codex of species: seen, then discovered, never back; player-wide | spec-creature-core | rpg_creature_codex: built+tested | CompendiumPart.cs, `Known` kinds at the altar | KEPT |
| 83 | An action's own base decides how hard it hits, the creature multiplies; a multi-hit splits its base, never multiplies it; a wall with no attack has no damaging basic blow | action-base-stats-ideal (draft) | T/action-base.v2.json, ActionBaseDerivation: built | `coef` of a skill x `power` of body or weapon; free Strike for everyone; repeated triggers add full blows | WEAKENED |
| 84 | Species' base effects are fixed and the same for everyone; only single creatures roll | creature-seed-ideal 9.5 (owner's ask 2026-09-06); layer 1a frozen (2026-09-16) | old per-player roll C/Creatures/Materialise built; reversal partly | fixed | KEPT (so legion-debt.md row `gifts rolled for each game` is the overruled side) |

## J. Ladders: threat, rarity, rank, variants

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 85 | Threat, how dangerous: nuisance, pest, marauder, raider, warden, scourge, tyrant, harbinger, cataclysm, calamity; from a score 600 toughness + 400 damage + 400 cost | creature-seed-ideal Q3, Q14, R-CS5 (owner) | T/creature-threat.v2.json: built+tested | `tier` 1-10 by hand, no names, read only for the 80 free bodies (LegionTuning.cs:35) | WEAKENED (no names, no score, no effect) |
| 86 | Threat moves the creature along the ONE growth curve: offsets 0, 4, 9, 13, 18, 22, 27, 31, 36, 40; a table, never a formula | creature-seed-ideal Q3; power SSOT row 18 | SpeciesExpander.cs, CreatureThreatTuning.cs: built+tested | numbers of a species are written by hand; `cost` prices it | LOST |
| 87 | A creature's threat feeds how hard a meeting is; two readers named: dungeon and map events | creature-mechanism-gaps 4.4 (owner, tracked) | dungeon reads it: built | budget by `cost`, not by tier | KEPT (by another number) |
| 88 | Ten rarities chaff, sprout, grafted, cultivated, fused, chimeric, heirloom, firstseed, sunwoven, almanac, one ladder for items and creatures | creature-seed-ideal Q4, Q11, Q15 (owner) | C/Creatures/CreatureRarity*.cs: built+tested | Roster.Rung has the ten for people; items have Plain, Wrought, Fabled (Words.cs) | WEAKENED (creatures yes, items no; item part: other agent) |
| 89 | Rarity buys breadth and ceiling, never power: number of traits, effects, tier window, stars, variants | creature-seed-ideal 4.5; ssot-rarity | built | traits by rung (altar.json); species numbers free of rarity | KEPT |
| 90 | Almanac (100) is never reached by luck; it needs a sure source, a quest or a boss | creature-seed-ideal Q15 (owner) | pity only at 70 and 90: built | no almanac species; called up to sunwoven | LOST |
| 91 | Rank: ten ids read from threat x rarity through a grid of 100 cells (diagonal now), opens gates of fusion, wild, expedition, waves; never a strength | gameplay-tiers Q1 and spec-species-rank (owner 2026-09-12) | C/Creatures/CreatureRank*.cs, T/creature-rank.v1.json: built+tested | none (grep Rank: only views) | OWED (legion-sources.md 1, wave `One actor`, which is called done without it) |
| 92 | No evolution of species, ever: threat x rarity x star x level is the closed set | gameplay-tiers-ideal Q1 (owner 2026-09-12) | - | none | KEPT |
| 93 | Variants ancient, mutated, corrupted, blessed, cursed, shiny shift HOW a creature is rolled (tier window, number of prefixes or suffixes, one element), never its numbers; how many a species has goes by rarity, 0 to 4-7 | T/variant-shifts.v1.json, creature-variant-count.v1.json | VariantShift.cs: tested, not rolled | shining only | OWED (legion-debt.md; the count by rarity is not written) |

## K. The one ladder of power

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 94 | One index, one curve: `P = 80 + A n + B n(n-1)/2`, B the only dial, pinned at P(20)=680; no system may have its own level curve | ssot-power-scale 4, decisions/power-caps (owner 2026-08-23) | C/Power/PowerLadder.cs etc.: built+tested | one shared curve for body and gear `1 + 0.15k + 0k^2` (tuning `curves.level`) | KEPT (the discipline; the formula is OVERRULED for a person) |
| 95 | Contests grow linearly by difference, sizes by the curve; equal levels always meet evenly | ssot-power-scale 2, 4.6 (PS-3) | built+tested | no contests at all | LOST (must return with the pairs, see Needs first) |
| 96 | A size is scaled exactly once | PS-2 | built | body once, gear once | KEPT |
| 97 | Power grows in step with effort: an hour late buys as much as an hour early; if what an enemy teaches is scaled, the price of a level is scaled alike, or the grind runs away | ssot-power-scale 10.5, PS-5x | RpgProgression.cs, test on NoKillPowerScaleYet: built | price +75 a level, award +20 a level; AGENTS law 5 keeps the price of a point flat | OVERRULED (same price for every point; debt 4 keeps the guard: what an enemy teaches rises slower than its strength) |
| 98 | No ceiling on growth; only structure may be limited; what overflows throws, never clamps | PS-8 (owner); decisions/power-caps | built+tested | `level.cap` 10; offers climb past it by `climbs` | WEAKENED |
| 99 | Strength of an actor is one shown number, the price of all its fighting channels: offence + survival + control; no luck, no experience bonus | decisions/power-caps Combat power number (2026-09-12) | CombatPowerMembership.cs, ActorPowerCache: built | none shown; worth of a warband is by species cost only (run.Worth), blind to builds | OVERRULED (law 5: the hidden number is effort, the player never sees it) |
| 100 | Realms and worlds passed raise both sides by the same, so the game never ends and never runs away | ssot-power-scale 5.1 | PowerIndexComposer.cs: built | none | LOST |
| 101 | Enemies that grow with the player are the lazy way; rationed, in a program of its own, never an ambient rule | species-progression-ideal R-S2 part 2 (owner 2026-09-17) | content index by place: built | every contract and wild legion takes the hero's level (OfferMaker.cs:149, Wild.cs:20) | WEAKENED (the new game does exactly this, everywhere) |

## L. Experience

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 102 | Price of a level is arithmetic, no end: person 100+45k, later list 100, 150, 200 ... 3000 to level 20 | rpg-progression Curve; character-universal 2.1 | RpgProgression.cs, CharacterXpCurve.cs: built+tested | 100+75k, cap 10 (RunState.cs:147) | OVERRULED (points are bought directly at one price) |
| 103 | A named creature earns from two things: an enemy it provably felled itself (18), and time taken part (2 for each second of play); a guess is never credit | decisions/progression Unique lawn XP receipts | built+tested | everyone who fought gets the same whole sum (Run.cs:134-143) | LOST |
| 104 | A commander who leads and does not fight earns less than one who fights, but not nothing, or nobody is ever swapped | empire-progression R-C4 (owner 2026-09-17) | built | commanders fight; those left in camp get nothing but learn 25% faster for each level behind (tuning `behind`) | OVERRULED (commanders fight in every battle) |
| 105 | An idle garrison earns nothing (owner) | empire-progression R-C6 | - | camp earns nothing | KEPT |
| 106 | Expeditions and other ways than fights teach too | species-build-ideal decision 2 | ExpeditionResolver: built | fights only | OWED (debt 4) |
| 107 | A lost fight costs 100 experience, a level can be lost, and the debt is counted | rpg-progression Awards, Curve | RpgXpAwardMap, DemotionCount: built+tested | half pay for a lost fight (`lossShare` 50) | LOST (never an owner ruling: POC) |
| 108 | Training: a teacher, a place, supplies and coin, step by step to a career or trait | C/Characters/TrainingCore.cs, C/Progression/TrainingPlanCore.cs; no document in docs/architecture | built, ported from the Studio | none | LOST (no owner ruling found) |

## M. Enemies with a build

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 109 | Nine named builds for the enemy lord, 3 pure and 6 mixed, shares only; they teach the cycle because they can be recognised | class-system-ideal 6 (owner 2026-08-25) | C/Battle/Ai/ZombossPatterns.cs: built+tested | elites spend by their species' share plus 30% on a random attribute | WEAKENED (a build, but no named one to learn) |
| 110 | An enemy spends from the same budget as the player: harder means further or better spent, never a number nobody could have | class-system-ideal 6.1 | ToAllocation caps spend: built+tested | elites: same points, nodes, one item of their level +1 (Fight.cs:58-65) | KEPT |
| 111 | He changes his pattern when he levels; after 3 losses in a row he leans (60%) to what counters your last build; at most once in 3 meetings; shown one fight late, so both know only the past | species-build-ideal decision 4, 6.4 (owner 2026-09-04) | ZombossPatternSelector.cs, T/zomboss-adaptive.v1.json: built+tested | `mirror` twist copies hero's scores and nodes | LOST |
| 112 | No pattern holds a defence and the break that beats it; no pattern has an element | spec-zomboss-patterns 3 | tests: built | none | LOST |

## N. Titles that give numbers

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 113 | Titles are effects with a place: 3 places on one actor, one worn and shown (highest tier wins), the benefits of all add up | achievement-title-ideal Open questions 2-3 | C/Achievements/*, RpgStore.ActorTitles: built+tested, little content | captains have a name; no title | OWED (legion-debt.md) |
| 114 | Survivor title gives numbers, for life (owner) | gameplay-tiers-ideal Q7, 2026-09-12 | never | none | OWED (legion-debt.md) |
| 115 | Achievements: counter, threshold, collection, turn, event, challenge; about 30% hidden, some with a vague hint; ladders whose next rung replaces the last; each reward names what will use it up | achievement-title-ideal | C/Achievements/AchievementRegistry.cs: built+tested | chronicle and deeds only record (legion.md L3.4 `nothing depends on them`) | LOST |
| 116 | Honours that cannot be taken off, and curses for misdeeds, hidden, removed only by a priced ritual that grows dearer | achievement-title-ideal Lifecycle, Q4 | registry: partly | none | LOST |
| 117 | Titles of an empire: 3 places in a hall | achievement-title-ideal Q2 | HallLoadout.cs: built | none | OVERRULED (frozen in legion-debt.md until land) |
| 118 | Deeds of a companion count, and some are for failing (first death) | achievement-title-ideal prior art; draft | - | graves and deeds | KEPT (as story) |

## O. The list of derived stats

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 119 | Each number is one of four: contest (must have its opposite), race (never: speed, cooldown), pool (never: shield, regen, health), feeder (pair inherited if before mitigation, own pair if after) | actor-hub-ssot H.0 (owner 2026-08-24) | StatClass.cs, guard-stat-pairs: built+tested | channels have no class (ChannelWord) | LOST |
| 120 | Opposites meet as a difference and both are without a cap; never two opposed multipliers | actor-hub-ssot H.0 | built | `taken` and `shelter` multiply | LOST |
| 121 | 28 combat families x (6 elements + omni), generated, omni and element ADD | actor-hub-ssot E, H.1 | DerivedStatChannels.cs: built+tested | 30 channels in Words.Core, plus those of Legion and Band; scopes by tag do it | OWED (debt 1: `do not copy the list`) |
| 122 | Immunity flags and partial immunity for each status tag; per-status numbers | actor-hub-ssot D | registered; few readers | `stacks` -1 for Frost (Steadfast) | OWED (debt 1 Statuses) |
| 123 | Every shown number opens into its sources | GG-49; actor-hub-ssot 8.1 | built | ResolvedActor.Explain, sheet | KEPT |
| 124 | Move range is a number of the actor | actor-hub-ssot H.6 | built | `move` | KEPT |

## P. Cultivation, emotion, economy

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 125 | Cultivation: a track of stages in realms; fill labour, polish it, then ONE roll to break through; gates ask for channels, other tracks, tags; grade by polish: 80% heaven x1.3, 40% earth x1.15, else human x1; failure loses polish and part of the labour, never what is banked. Qi pack: 131 stages, 30 realms, 220 techniques | C/Cultivation/* (16 files, 3902 lines); no document in docs/architecture; `Ported 1:1 for ADR-0054` | built+tested, called only by tests and Checkpoint | none | OWED (debt 3 and nomad-band.md 1 speak of cultivation as later; NO wip file says this code exists) |
| 126 | One stage equals five levels in every contest | CharacterAttributeContest.cs:15 (owner Q1) | built, stage always 0 | none | LOST |
| 127 | 27 emotions with a cause, a target, a half-life, 8 temperaments; a mood is computed from events, never stored | C/Emotion/* (1814 lines); no document in docs/architecture | built+tested, no caller outside tests and Checkpoint | loyalty tempers on branch bond; nothing of this | LOST (gives no number; story engine's material) |
| 128 | Every source names its drain; each stock needs two competing uses on different horizons; 3-4 headline stocks; no free two-way exchange | economy-principles P1, P5-P7 | followed by souls, loam | souls: many uses; goods: recipes, fusion, barter | KEPT |
| 129 | Yield of a place falls as it is used and recovers slower; the richest choice must cost later | economy-principles P9, P10 | DepletionMilli: partly | herds thin and refill weekly (Herds.cs Night) | KEPT |
| 130 | No single place has everything one needs | economy-principles P12 | essence by element | goods come from one creature or place | KEPT |

## Conflicts only the owner can settle

1. **How absolute scores without a cap meet each other.** Shares were used because absolute points made every fight 0 or 100 by index 300 (class-system-ideal 8.5b). Shares are gone
   (2026-12-30), and points now have no end (2027-01-02). The slope-11 formulas add `score` to `11 x level`, but a level now gives nothing. A new reading is needed, for example `a / (a + b)`, before any pair is built.
2. **Who breaks reflection, who breaks armour; who mitigates; who gives health** (rows marked CONFLICT in B). The names and sentences say one thing, the measured v10 edges another. legion.md follows the names.
3. **What experience does for a nameless stack.** A stack has no scores, so "experience buys aptitudes only" leaves it nothing to buy; today its level adds 15% to body and blow.
4. **What a respec is paid with:** souls (2026-09-04, legion.md L4.5) or something of its own (law 5).
5. **May enemies follow the hero's level** (today, everywhere) against "rationed, never ambient" (R-S2)?
6. **Is rank still wanted**, now that tier and rarity are on the record and nothing asks for it?

## Needs first

| Before | There must be | What blocks it in the new code |
|---|---|---|
| Any aptitude but Might, Vigor, Agility (speed), Focus (cooldown), Ferocity (burns) means something | Its mechanism: a defence or its break | `Resolver.Hits.cs` Land and Lands: damage steps written out in order; armour subtracted at :45 |
| Dodge, crit, guard, reflect | The choice between dice and meters, and a formula for two scores (conflict 1) | `Moment`, `Effect` enums (end of `Content/Words.cs`) and the `switch` in `Resolver.Triggers.cs` |
| Twelve scores in the pack | New shares of 14 species, needs of skills and nodes (`need`), presets, tree arms (five `arm`s), item needs, balance | Data only: `RpgContent.cs:54` reads any list, legion makes a channel for each. The hub allows a score to feed any number of channels (`PerPoint`). Old saves name the five scores |
| Secondary edges, class of a number | Nothing; only records. A class for each channel needs a field on `ChannelWord` (`Vocabulary.cs`) | - |
| Experience buys points | Level no longer feeds body, gear, nodes | `BodyContributor.cs` (`Curve(LevelCurve, b.Level)`), `Person.PointsLeft`, `Person.NodesLeft`, `Tuning.PointsAt`, `RunState.cs:145-152` (cap), `Build.ScoresOf` by level, `OfferMaker.cs:149`, `Wild.cs:20`, `DropMaker` (item level) |
| Focus, poise, spirit, qi | Pools as records (nomad-band.md 3) | none exist |
| Riposte, reflection | Guard and poise; a depth limit for chains | debt 2 |
| Resist to status | Status strength as a contest | `StrengthOf` in `Resolver.Statuses.cs` reads the giver only |
| Presets, auto-assign, priced respec | Twelve scores; the respec price's own thing | `Run.ResetAttributes` resets to 1, free |
| Species' element bonus | An element on the species record | `SpeciesEntry` has none (`Records.cs:66`) |
| Named enemy builds, counter-building | Twelve scores and at least two pairs in play | `Build.ScoresOf(..., leans)` takes one attribute |
| Dominance and termination checks | The pairs; recovery expressed against damage | `tools/Balance` plays real fights, so it can carry the rules without the old closed form |
| Cultivation | qi pool; a place where a stage gives something through the hub | no contributor; `IActorPart` is open for it |

## Traps

- **Linear share or score on both sides of a product.** One aptitude with pool and mitigation went from +3.6% to +6.8% a point (class-system-ideal 5a.4); dominance moved Vigor > Fortitude > Bulwark and never went away by moving edges (8.8a).
- **A clock looks like balance.** The 10-round limit of the new game (`Resolver.Turns.cs:114`) does what 0.1.2 withdrew. Measure recovery and dominance without it.
- **A neutral contest at 50%.** A sigmoid gives an uninvested attacker half of all statuses: endless control (5c.5). Zero difference must mean "does nothing".
- **One difference that scales strength AND duration** is quadratic: a 25% burn became 168% for 20 rounds (5c.4). Split them.
- **Geometric level curves on differences** (`2^level`): factor 4096 at equal levels (ssot-power-scale 6).
- **Feeding points from summed experience instead of a level** broke the order of layers 176 times (species-build A1). The new direct purchase is such a sum; fine for one person, never for a kind.
- **XP by placement or action** teaches spam (FF2; spec-species-xp 3).
- **A chosen number reported as balanced.** Old point rates, respec prices, poise shares are marked "unmeasured guess" in their files. Port the shape, not the values.
- **Two reads of one actor.** Saved heroes' scores reach 21-23 channels (`Actors/Contributors.cs:130-155`), authored creatures 93. So the full edge table was never felt by a hero.
- **Status lines lie.** class-system, species-build ideals say "nothing built"; most is. character-universal cites `AbsoluteAttributesSubsystem`, which is gone (now `AttributesGiver`).
- **PvZ corpus facts** (904 species, 39.5% Onslaught, parity numbers) say nothing about 14 species; with so few, a 5-20% band over twelve aptitudes may not be reachable.
- **Cultivation and Emotion use dice, doubles and JSON nodes** with host ports; they are ports of another program's model, not owner-ruled designs in this repository.

## Port

Lines as they stand; "tested" = test files exist (not run).

| Old file | Lines | Worth |
|---|---|---|
| T/aptitude-catalog.v1.json | 115 | ids, postures, sentences: into the pack as it is |
| T/aptitudes.v10.json | 528 rows | the map of who feeds what, as records; values to fit anew for absolute scores |
| C/Stats/Aptitudes/RespecPolicy.cs | 133 | pure price, tested (already listed in legion-sources.md 2) |
| C/Stats/Aptitudes/AptitudePresetMaterialize.cs, AptitudeAutoAssign.cs, AssignLadder.cs, AptitudePresetCapture.cs | 120, 165, 192, 62 | pure, tested; not listed in wip |
| C/Stats/Aptitudes/DominantPosture.cs | 22 | pure |
| C/Creatures/Generation/SpeciesBuildPlanner.cs, LeanSignals.cs | 230, 241 | rules of parity and lean; a check for the pack rather than a generator |
| C/Battle/Ai/ZombossPattern*.cs, ZombossAdaptiveTuning.cs | 343 in 4 files (+61 allocation) | pure selector from history, level, seed; tested; rename |
| C/Creatures/CreatureRank*.cs | 491 in 4 files | tested; only if rank stays |
| C/Creatures/Generation/CreatureThreatTuning.cs | 75 | names and scores of threat |
| C/Effects/Atoms/VariantShift.cs | 110 | tested; needs item-like rolls of a creature |
| C/Balance/Guards/TerminationGuard.cs, DominanceGuard.cs, CoverageReport.cs | 130, 146, 37 | port the rules to tools/Balance; the closed form (C/Balance/Analytic, 1185) fits the old resolver only |
| C/Achievements/* | 474 | registry, worn title, lifecycle; tested |
| C/BuildPresets/* | 259 | five kinds of pieces; tested |
| C/Cultivation/* | 3902 | keep where it is; read before cultivation is designed |
| C/Emotion/* | 1814 | for the story side |
| tools/CombatSim | 4226 | measured with the old maths; keep for reference |

Overlaps with the other areas: status contest and damage order (damage), cooldown and action bases (actions), affix tiers and item rarity (items), skill points, tree respec, mastery (passive tree).

## Not read

Not read at all: power/overflow-triage, audit-2026-08-23, inventory.json, spec-power-guard, spec-content-*, spec-caps-reconcile, spec-battle-*, derived-stats/spec-element-families, spec-unbuilt-reconcile,
class-system/spec-real-data-collect. Read in part (headings, rulings, the sections cited): creature-seed-ideal, tier-system-ideal, species-build-ideal, species-progression-ideal, creature-scope-ideal, aptitude-sheet-ideal,
actor-hub-ssot, ssot-power-scale, class-system-map, spec-aptitude-tuning, spec-distribution-reconcile, spec-poise-resource, empire-progression-ideal, actor-layer-compose-ideal, achievement-title-ideal (not its audit), decisions/combat, world, content-gen.
Of the deleted specs: point-economy, guard-economy, primary-stats, zomboss-patterns, species-xp, zomboss-adaptive, species-rank, per-species-lean, creature-core, actor-titles (openings of most); the rest were not opened.
Old code was checked by file, search and reading of the named parts, not run. The branches bond, fusion, load-felt, thieves, wyrm, depth, spread were only searched for the twelve names.

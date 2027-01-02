# Passive tree, and everything nobody may have recorded

Dug 2027-01-02, read only. Paths: documents under `gk-workflow/docs/architecture` unless said; old code under
`gk-core/src/FusionRpg.Core`; new code under `gk-core/src/Keepverse.*`; content under `gk-data/packs/fantasy/data`. "Deleted spec"
= `git -C gk-workflow show 69a91de^:docs/architecture/<path>`. New game = `main` at gk-core `3e7df0a`. Branches `bond`, `fusion`, `depth` are
written and not merged; they are named where they matter and never counted as KEPT.
"D.." are the owner's decisions in `passive-tree-ideal.md` section 2. "Tested" = test files exist; no test was run.

Counts (110 rows): LOST 44, OWED 26, WEAKENED 18, KEPT 11, OVERRULED 11
LOST rows: 5, 10, 13, 14, 15, 16, 18, 19, 21, 22, 27, 29, 30, 31, 32, 35, 36, 37, 47, 48, 49, 53, 54, 61, 62, 66, 70, 71, 72, 73, 75, 76, 79, 80, 87, 88, 89, 96, 97, 98, 99, 100, 106, 107
WEAKENED rows: 2, 3, 4, 9, 11, 12, 24, 28, 33, 44, 46, 55, 56, 58, 59, 60, 90, 94

## 1. Passive tree: shape, regions, size

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 1 | No class: a tree adds identity but never locks a build; posture is a region, not a gate | passive-tree-ideal.md §2 D1; guide/relics-and-builds.md. Owner | built+tested | KEPT as is: `presets.json` only fills in the first scores | KEPT |
| 2 | Roster of 42 shared trees: 12 (one for each aptitude) + 6 (one for each element) + 24 (one for each status); plus creature families; plus one for each species. All ship, categories may land in any order | D9, D27, D51. Owner | `PassiveTree/Catalog`; 42 generated in `gk-data/packs/sunpetal/data/generated/passive-tree`. Built+tested (families never) | One tree of 21 nodes, 5 arms of 3 (Might, Finesse, Wits, Vigour, Command) + 6 bridges, keyed to the five invented attributes. No arm for the other aptitudes, for an element or for a status. `tree.json` | WEAKENED |
| 3 | Every tree: 2 branches (offence, defence) x 10 tiers, 20 + 20 = 40 nodes; both branches open by the same gate, so one investment opens attack and defence | D10, D29. Owner | `Catalog/TreeRecord.cs`, built+tested | Arms of depth 3, no offence/defence sides. A hero owns 9 of 21 nodes at most (`RunState.MostNodes`) | WEAKENED |
| 4 | Opening a node needs its tier open AND one node of the tier below in the same branch; no start node, no links (rootless) | passive-tree-ideal.md §16; spec-tree-plan.md §1. Lead, undisputed | `Resolve/TierGate.cs`; but all 560 shipped nodes have no prerequisite | Links between nodes from a free centre (`Run/Tree.cs` Linked), a new invention in place of tiers | WEAKENED |
| 5 | Three shapes of tree at equal total worth: broad-and-flat (4 nodes a tier), gated-deep (6,6,6,4,4,4,4,2,2,2), late-crown (2,2,4,4,4,4,4,4,6,6). Trees must not all feel the same; worth by effort may differ at most 6x on the way and not at all at the end | D15; spec-tree-plan.md §3, §3.1. Owner (D15), lead (numbers) | generated data + plan in gk-forge; tested | none: all five arms are the same 3-step line | LOST |
| 6 | Deep tiers carry MECHANISMS, never bigger numbers (measured: no amount of magnitude makes a focused build win). Share of mechanism nodes rises with tier, the 10th is 100%; 16, 20 or 24 of 40 | passive-tree-ideal.md §3.5, D13; spec-tree-plan.md §4 (R-M1, R-M2). Measured, locked | plan built; but 310 of 560 bound nodes are empty and the rest give only atk/defense | Yes: each node has a rule no other has (`only`) | KEPT |
| 7 | The catalogue is fixed, shared and the same for every player, so that a player can learn it; only what one owns differs. Node ids never change meaning | D24, D45. Owner | built+tested (`PassiveTreeCatalogLoader.cs`) | `tree.json`, no rolling | KEPT |
| 8 | Passives use the same effect words as skills, gear and statuses; no vocabulary of their own | D22. Owner | built | `GiftSpec` is one shape for every system; `TreeContributor` | KEPT |
| 9 | No node may force a build: one node at most 182 per mille of its branch's worth; offence and defence halves worth the same; every tree worth the same in all | D13, R6/R7; `passive-tree.v1.json` potency. Locked | `Binding/*`, tested | No worth is written on a node and no check exists; AGENTS.md law 4 states it in general | WEAKENED |
| 10 | Trees of a whole family of creatures | D9, D27: build-order task. Owner | never (699 open family words, never curated) | none | LOST |

## 2. Passive tree: gates

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 11 | Gate by tier: req(t) = 5 x t(t+1)/2 = 5, 15, 30, 50, 75, 105, 140, 180, 225, 275 points of the tree's own quantity. Power grows by the same index, so a point of effort is worth the same at every depth | D26 (replaces D20). Owner | `Resolve/TierGate.cs`, 33 lines, tested | Single thresholds: 4 and 7 on an arm, 3+3 on bridges, second steps inside three capstones at 13 and 20 | WEAKENED |
| 12 | A gate reads only points one put in oneself, never what items give | D12. Owner | true by construction | Opening reads own scores (`Run/Tree.cs` Earned). But the second steps at 13/20 read the score after gear (`ActorHub.cs`, needs) | WEAKENED |
| 13 | Element trees open by **element mastery**: how many direct hits of that element landed for more than nothing; each element of a mixed hit counts once; burns and ticks do not count; kept for life | D37; deleted spec-gate-counters.md §2.2. Owner (that it exists) | `GateCounters/ElementMasteryCounter.cs` 115, tested, live | none; `GiftSpec.ReadNeed` refuses any need that is not an attribute | LOST |
| 14 | Status trees open by **times that status was applied** by one's own: landed, fresh (no refresh), on somebody else; a charmed enemy earns nothing for its borrower. Kept for life | D35, D37; same spec §2.1. Owner | `GateCounters/StatusAppliedCounter.cs` 97, tested, live | none | LOST |
| 15 | Raw counts become an index by a square root (arithmetic cost, first 23, step 23; 4 points per index), so that use and points open tiers at the same pace | same spec §3. Lead, derived | `GateCounters/MasteryIndex.cs` 114, tested | none | LOST |
| 16 | **Cross-unlock**: a tree's gate also counts the points of its LARGEST sister in the same posture, one sister only, never the sum. Measured: the first rule by which a specialist beats an even spread | D28. Owner, measured | `CrossUnlock.cs` 91, tested | none; postures do not exist in the new game | LOST |

## 3. Passive tree: paying, deepening, respec

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 17 | Skill points: 11 for each power level of the commander, per scope | D2, D34, D36, D38. Owner | tuning + `State/*`, tested | 1 node a level (`tuning.json` level.nodes, `Person.NodesLeft`) - also overruled | OVERRULED (AGENTS.md law 5: a level gives nothing; nodes are paid with own things). **No document says with which things** |
| 18 | The Nth node one actor owns costs 5 + 2(N-1), counted over ALL its trees: nothing is ever refused, breadth prices itself. Price depends on how many, never on order; a node that stopped working costs nothing to hold | D25, D36; deleted spec-tree-state.md §2. Owner. Measured 2.3x for focus | `State/TreeUnlockCost.cs` 43, `OwnershipRules.cs` 44, tested | Every node costs the same 1 | LOST |
| 19 | **Two tracks**: opening a node buys a new rule once; DEEPENING an owned node buys strength without end at arithmetic cost. It is the only thing that tells old builds apart once all nodes in reach are open | D3, D44; §4, §11.4, §16. Owner | `Resolve/SoulTrack.cs` 34, tested, live | A node is owned or not (`Person.Nodes` is a list of ids) | LOST |
| 20 | Deepening is paid with souls | D3. Owner | live | none | OVERRULED (legion.md 8: souls never make anybody stronger; AGENTS.md law 5). The track above stays owed |
| 21 | Nodes come from four sources: own points, aptitude thresholds, items, the creature's nature. **Items give points, not nodes**; take the item off and the nodes it held turn red and do nothing, and are never silently removed | D2, D11. Owner | rules in `OwnershipRules.cs`, `TreeStateReconciler.cs`; no item ever granted points | No item touches the tree. When scores are reset, nodes that no longer hold are deleted (`Tree.Standing`) | LOST |
| 22 | **Focus bonus**: everything from trees x F, F = 1 + 0.2 x H, H = sum of squared shares over trees (half by nodes, half by depth), own purchases only. Two or three trees stay fair, 'everything' is deliberately weak | D4-D8, D39. Owner (provisional while measured as small) | `Resolve/Concentration.cs` 66, tested | none | LOST |
| 23 | Respec is never refused, always priced: 50 x (1 + 0.5 x times done), the tree's own counter; one person at a time | D18; spec-tree-state.md §5; `passive-tree.v1.json`. Owner | `State/TreeRespecPolicy.cs` 34, tested | main: free, at once, any time (`Run.cs` ResetNodes). Branch `fusion`: first time free, then souls x times done (`PriceOfAgain`) | OWED (legion.md 3 and 13, L4 point 5; legion-sources.md 1, 2) |
| 24 | Respec clears tree AND aptitudes together, as one act, so nothing is orphaned; items are never respecced | D18. Owner | species and tree are priced apart | Two separate resets | WEAKENED |
| 25 | Node strength is a coefficient x the power ladder P(level), so one catalogue fits every level | §11.1. Lead | built | Percent gifts and steps at 13 and 20 | OVERRULED (decisions/stats.md 2026-12-30: absolute attributes, no ladder on top; AGENTS.md: level gives nothing) |
| 26 | No highest level or point; content ends, growth does not | PS-8, D29. Owner | yes | `level.cap` 10 (tuning), 9 nodes | OWED (legion.md 13 L5 'levels past 10'; AGENTS.md law 5) |

## 4. Passive tree: what nodes may do

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 27 | **Exclusion by property**, never by a list of pairs, never a ban on buying: reroute, else precedence, else nullify; both nodes print the rule and name the same winner; about 2% of nodes | D14, D40. Owner | `Resolve/ExclusionResolver.cs` 79, tested; 0 of 560 shipped nodes carry a tag, so it never fires | none; nodes have no tags | LOST |
| 28 | **Conversion** nodes change the element of a part of a hit ('40% of your fire is ice'), so everything keyed to the new element applies | D16, D56. Owner asked for the spec | kind `element.convert` registered, no reader in any fight | Only adding: Tempered 'your Strike is Fire too' | WEAKENED |
| 29 | Threshold: under 30% health gain X; every fifth hit; charges | deleted research 05-mechanism-taxonomy.md M3 (git show 69a91de^:docs/research/passive-tree/...). Research, not a ruling; ranked third | parts built for the lawn | Triggers have no condition on health, count or charges (`GiftSpec.ReadRule` `if`: otherHad, distance, ground, without) | LOST |
| 30 | Ramp: harm grows with harm taken or health missing | M1; class-system-map §4b names it as the first fix. Research, ranked fourth | gap | none (Bone to Blade reads maximum health) | LOST |
| 31 | **Erosion**, the answer to turtles: each hit takes a flat piece off every defence layer, so it bites who has many layers and hardly a specialist; removes mitigation, never adds harm | §4c of the same. Research, ranked first | never | none (needs the layers of combat-depth-debt first) | LOST |
| 32 | Layer floor: a specialist's empty defences get a share of their strongest one, never above an even build's | §4a. Research, ranked fifth | never | none | LOST |
| 33 | One-hit window that ignores a defence entirely; denial of a layer | §4b, M5, M10. Research | never | Staggered sets armour to 0 | WEAKENED |
| 34 | Retaliation as tree mechanism | M7. Research, ranked second | built on the lawn | Answer Back, Drilled | KEPT |

## 5. Passive tree: species, stacks, legion, gear

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 35 | **Every species has a tree of its own**, 40 nodes no other tree has, at least 8 with an effect unknown elsewhere. Reaching it is why one raises that species | D23, D30, D41. Owner ('better to spend effort for it now') | pipeline built; `sunpetal/seed/passive-tree/species` holds a few trial trees; none in play. Gate: own level (`UniqueCreatureSpeciesTreeGateTests`) | none; `species.json` has gifts and traits only. legion.md names 'the tree of their species' for STACKS only | LOST |
| 36 | A species tree locks a favour (aptitude + element + status): uniqueness is paid with freedom. The favour is NOT what the lore says the creature is; an earthy one may reward Light | D17, §9; deleted spec-species-tree.md §3-4. Owner | data (`mechanicalFavour`), built | none | LOST |
| 37 | Favours are dealt by quota near evenly (named exceptions to 1.5x), so that species do not all push the same two builds | D17, D32, D57. Owner | `passive-tree-targets.v2.json`, tested | none: 14 species, no such check | LOST |
| 38 | Each person has a tree of their own: hero and creature alike | D21. Owner | only the commander's was ever wired | `Person.Nodes`, captains grow theirs by `Tree.Grown` | KEPT |
| 39 | The commander's tree reaches every creature of the side | actor-layer-compose-ideal.md table row 4; guide. Built | live | none | OVERRULED (legion.md 1: no buff because of who leads; an aura does that) |
| 40 | A nameless stack reads the shared tree of its species | creature-scope-ideal.md §5.2 | points built, rest never | `Stack` has xp and no nodes | OWED (legion.md 9, 13 L6; legion-sources.md 1) |
| 41 | A stack picks 1 of 2 paths at its upgrade; changing costs a rising price; merging stacks of different paths forces a choice | creature-scope-ideal.md §7.2-7.3. Owner | never | none | OWED (legion-sources.md 1, L6) |
| 42 | A species level opens a signature action, a family action and passive points, assigned by its favour | species-progression-ideal.md 716-745. Owner, deferred 2026-09-17 | never | none | OVERRULED as a gift of levels (AGENTS.md law 5); what a species can learn stays open |
| 43 | Legion standard, traditions, doctrine, cohesion: a layer for one legion only | legion-build specs. Owner | never | none | OWED (legion.md L7) |
| 44 | There is no tree of a squad. Fairness of trees is judged by groups of six against equal groups, not by duels: six specialists cover each other's holes | D33, D46. Owner | `tests/FusionRpg.SquadHarness.Tests`, tools/SquadHarness | `tools/Balance` measures one person with one stack (`Draft.cs`), no group of specialists | WEAKENED |

## 6. Delve mechanisms that fit the nomad game

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 45 | Delve as a place: graph of rooms, encounters by slot and climate, boss builds, event deck | party-dungeon-ideal.md. Owner | `Delve/`, `Dungeon/`, tested, never playable | none | OWED (buried-maps.md) |
| 46 | **Difficulty of ten named rungs** (very-easy ... impossible), each switching on a RULE (scarcer rest, +1 enemy, elites with a second action, double boss), then an endless 'abyss +n'; never a multiplier on reward | §11.2; 'medium' one band under the authored one, §11.9 no. 7. Owner | `Delve/Difficulty/RungTable.cs`, `TailLadder.cs`, 460 lines, tested | Three offers Safe, Even, Bold and 5 twists (`tuning.json` offers, `twists.json`); none chosen by the player as a level | WEAKENED |
| 47 | **Oath**: before setting out one may swear that who falls is dead for good; it opens deeper places, not a better reward | §4.6, §11.9 no. 8. Owner | `OathUnlock.cs`, `PermadeathGate.cs`, tested | none (grep oath, permadeath: 0) | LOST |
| 48 | **Camp**: a rest gives 4 uses of camp skills, which take places among the five chosen skills; 33% ambush; somebody can keep watch | §11.5. Lead, undisputed | `Attrition/RestResolver.cs`, `Events/AmbushDraw.cs`, tested | Rest is an order only; nothing is done in camp but menus | LOST |
| 49 | **A supply forces an outcome**: herbs, key, holy water, bait each turn a gamble of an event into a sure result, and take room a prize could have had | §4.7, §11.5. Owner (pack tension) | `Delve/Supplies`, 170 lines, tested | Goods feed or are bartered; no good changes what happens | LOST |
| 50 | One pack for provisions and spoils | §11.7; owner | `Delve/Pack` 838 lines | load and slots, `Keepverse.Band` | KEPT |
| 51 | Events with 2-4 choices, always a risk and never a free 'leave'; some once per tale, some chained | §11.3. Owner approved deck | `Delve/Events` 2,609 lines, tested; 55 events | Rules of the land happen by themselves (`rules.json`, 4); nobody is asked anything | OWED (buried-maps.md: 'events with choices'), as content of the delve only |
| 52 | Nerve in stages from elites, bosses, retreat; cured only by rest and supplies | decisions/combat.md. Owner | `NerveLadder.cs`, `NervePolicy.cs`, tested | none | OWED (legion-debt.md) |
| 53 | **Several parties at once** (1, 2 or 4): separate ways, one played by hand and the others by themselves, then ONE fight together; the boss brings more for each party; lost only when nobody stands | §4.8, §11.9. Owner | raid modes in `dungeon.v3.json`, tested | Legions split and walk apart; a fight takes one legion only | LOST |
| 54 | **Boss in phases**: at a share of health, in a round or when a friend falls it gains an action; brings a retinue; signature action | §11.4 | `PhaseGrant` in `BattleModels.cs`, `Encounter/BossBuild.cs` | Captains are built persons; triggers cannot read health | LOST |
| 55 | Nine kinds of quest (explore, cleanse, gather, kill the boss, bring home alive, finish under hunger, nobody down, spend no provision ...) | §11.3 | `Delve/Quests` 1,011 lines, tested | Three: fell, bring, ward (`QuestPart.cs` Errands, closed) | WEAKENED |
| 56 | **Talk with the wild**: one of four offers (souls, spirit, a thing, a creature given free) against five tempers: craves / accepts / scorns; flatter; bait; even a craved gift may fail | §11.6; `dungeon.v3.json` wild. Owner approved | `Delve/Wild` 580 lines, tested, never called | Four moods kept (`Moods.cs`); the only offer is souls at a fixed price | WEAKENED |
| 57 | Taking a creature alive in a fight | §11.6 | formula tested | branch `bond` (`captures.json`) | OWED (legion.md L3.6) |

## 7. Before and around a fight

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 58 | **The player places their people before the fight**; the other side does so by rule | base-defense-ideal.md decision 37. Owner | siege board only, tested | Fixed hexes by order of stacks (`tuning.json` starts, `Fight.Setup`); order can be changed in the legion | WEAKENED |
| 59 | **Formation and combination skills**: how they stand is a second axis beside who comes; a few skills need two people who stand with each other | guide/the-loops.md place 6, 'What we grow next'. Owner vision | rank by order in the delve only | Pincer, Shelter and One Will reward standing together; no formation, no combination skill | WEAKENED |
| 60 | **A short named list of reactions** (wet and lightning) a player can learn | guide/the-loops.md, combat.md. Owner vision | never | Charged, Flashpoint, conducting water exist, with no list that names them | WEAKENED |
| 61 | **Shooting as in Heroes III**: weaker past a distance, weaker for each body or obstacle in the line (with a floor), weaker with an enemy beside the shooter; some shots ignore it | base-defense-ideal.md decision 35. Owner, verbatim | `Battle/Siege/Shooting.cs` 102, `LineOfFire.cs` 86, tested | Full strength at any range; stone and brush block the view; bodies never do (`Aim.cs` 45) | LOST |
| 62 | **Building in a fight**: trench (cover), rampart (blocks way and view), wire (costs stamina), mine (bites, unseen), emplacement (works only with a body in it). Costs an action and material; either side may use or break it | decisions 11-15, 25, §5.18. Owner | `ConstructionActions.cs` 320, `MineField.cs` 66, tested | Skills make ground; pits are dug on the land. Nothing is built, manned or mined | LOST |
| 63 | Base with a core: lost when the core is taken; even legions; one field cap; waves; many engagements | decisions 1-6, 24. Owner | `Battle/Siege` 1,942 lines, tested | none | OWED (legion-debt.md, frozen) |
| 64 | Who leaves the field lives | party-dungeon; keepverse-world.md 3.2 | built | `Resolver.Moves`, `flees` | KEPT |
| 65 | Only who was in the fight learns from it; a leader left at home gains nothing | empire-progression-ideal.md R-C6. Owner | built | `Run.Earned` | KEPT |
| 66 | **Enemies answer your plan (doctrine)**: what you use most, as far as they SAW it, fills a visible study; then for some time they field a counter: WHAT they bring, never how strong. Slowed by changing, hiding, or a raid | npc-story-events-ideal.md §6.12, R13, R18. Owner | `Narrative/Doctrine/*`, `DoctrineCatalog.cs` 433 lines, tested, no fight uses it | none (grep doctrine: 0). `Your Shadow` copies your build once | LOST (keepverse-world.md 3.4 replaces only rules 1-3) |
| 67 | The enemy commander changes pattern when he rises and counters after losing streaks, shown one fight later | species-build-ideal.md decision 4. Owner 2026-09-04 | `Battle/Ai/ZombossPatternSelector.cs` 98, tested | none | OVERRULED (story-debt.md rule 3, keepverse-world.md 3.4: never from a win or loss) |
| 68 | A failure opens something: bandits, a questline, a way to win it back; it never adds a second penalty | npc-story-events-ideal.md §6.8; guide/the-loops.md. Owner vision | never | `rules.json` reads weather only; `Warden.cs` | OWED (keepverse-world.md 8, W5-W6, 'a defeat leaves a thread'); not built though both waves are called done |
| 69 | Expeditions: send some away | guide. Owner 'core forever' | 581 lines, tested | none | OWED (legion-debt.md) |

## 8. Persons, relations, titles

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 70 | **Persons of the world**: a creature with its own name, a role (wanderer, trader, hermit, chronicler, elder, warlord, captive, envoy, companion), a temper, a home, a fate; different ones in each tale; somebody who joins is the SAME one you met | npc-story-events-ideal.md §6.3. Owner approved | Vocabulary and text built and tested (`Narrative/`, 3,279 lines); registry, casting never | Peddlers and captains are names in a list | LOST |
| 71 | **Relation**: eager/open/wary/hostile before they join, loyalty after; moved by facts (helped, refused, betrayed, spared), never by time; the last step opens by their own story | §6.4, R4. Owner | never (specs only) | Moods for wild herds only, forgotten with the herd; quests shun you for a broken word | LOST |
| 72 | **A relation gives access, not numbers**: choices, prices, news, help in a war, joining | §6.4 | never | Peddler prices know no standing. Standing with strongholds is in nomad-band.md 5 (B3) | LOST for persons; strongholds OWED (nomad-band.md 5) |
| 73 | **Achievements**: named deeds found by reading facts, hidden ones (about a third), forced steps, rewards with a stated price elsewhere | achievement-title-ideal.md. Owner delegated 2026-09-15 | `Achievements/` 474 + server and store, tested | none (grep: 0). The chronicle has the facts | LOST |
| 74 | Titles one person wears for a rule; the survivor's title | same; creature-scope-ideal.md §9. Owner | stores built, carrier built | none | OWED (legion-debt.md) |
| 75 | **Honours and curses**: titles nobody can take off; a curse for a wrong (killing innocents), lifted only by a dear rite | achievement-title-ideal.md 'Un-equippable permanents'. Owner's requirement | `TitleLifecyclePolicy.cs`, tested | none | LOST |
| 76 | **A whole build saved by name**: patron, gear, aptitudes, skills, who stands on the field; put on at the price of doing it by hand; up to 32 | guide/build-presets.md; decisions/progression.md class row (b); `build-preset.v1.json`. Owner | shape and tuning built (259 lines, tested); store blocked | Only starting presets | LOST (legion-sources.md keeps presets of points alone) |
| 77 | Persons and stacks differ only by layers on top: gear, title, later ones; without gear a person is a body of the same level | species-progression-ideal.md R-S1. Owner | built | legion.md 1, `OneActorTests` | KEPT |
| 78 | What one's people learn, every stack of that species knows | R-S1, layer 2b. Owner | built+tested | each stack learns by itself | OVERRULED (legion.md 1: stacks by stack experience) |
| 79 | **A fused species is a race the player made**: the gifts picked at its first fusion define it in this tale | actor-layer-compose-ideal.md, layers 1a/1b. Owner 2026-09-16 | picks built; binding never | Branch `fusion`: picks are traits of one person | LOST |
| 80 | A species has one or two elements, and the second shows in its own attack | creature-mechanism-gaps-ideal.md 2.6. Owner | `HybridPayload.cs`, tested, weight 0 | Only the tags of its blow (`species.json` blow.tags); no second element, no typing as a target | LOST (the elements agent has the depth) |
| 81 | Several elemental forms of one species (aspects) | creature-seed-ideal.md Q9 | reverted | none | OVERRULED (owner himself, Q9) |
| 82 | Variants: ancient, mutated, corrupted, blessed, cursed; 0 to 7 kinds by rarity; shining 1 in 64 | `variant-shifts.v1.json` | tested | Shining only | OWED (legion-debt.md) |
| 83 | Ten more of the 14 traits (legion-sources.md says nine, but Steadfast is new and not one of the 14) (berserker, critical-hunter, immortal, loyal, greedy, bloodthirsty, coward, genius, void-touched, chaos-marked) | deleted spec-creature-core.md | tested | steadfast, swift, regenerator, soul-eater, guardian | OWED (legion-sources.md 1, L5) |
| 84 | A near-death survivor of a stack may become a person | creature-scope-ideal.md §8. Owner | never | none | OWED (legion-sources.md 1, L6) |
| 85 | Wounds in three steps that grow worse; rituals | spec-injury-tiers.md. Owner | never beyond flat recovery | branch `bond`, `WoundPart.cs` | OWED (legion.md L3.1) |
| 86 | Gear of the dead lies where they fell, fixed when they set out, decays by days (about 112), a failed try never destroys it; a hunt can be paid for | deployment-hierarchy-ideal.md 265-286. Owner | about 1,100 lines, tested | branch `bond`: the next captain wears it | OWED (legion-sources.md 1; the decay and the paid hunt are in no wave) |
| 87 | **Feelings of a person**: 27 kinds with cause, strength, half-life; temperaments; pure function of what happened | only the code says it; no document in gk-workflow | `Emotion/` 1,814 lines, tested | none | LOST (story host's part; owner to say) |
| 88 | **Society**: regard that fades, grudges, honour, renown, betrayal; factions at war and truce | only the code | `WorldSim/SocietyCore.cs`, tested | none | LOST (same) |
| 89 | 13 temperaments in a fight (reckless, protective, cowardly, honourable ...) for companions' minds | only the code | `Characters/PartyTemperamentCore.cs`, tested | Species minds; no temper of a person | LOST (the AI agent has the depth) |
| 90 | **Who knows what**: facts with a holder, heard from whom, rumours that ripen | only the code | `Knowledge/` 1,879 lines, tested | Chronicle marks who could know; `hearsay` in the compendium | WEAKENED |
| 91 | Cultivation: tracks, breakthroughs, techniques | ADR-0054 per code comment | `Cultivation/` 3,902 lines, tested | none | OVERRULED for now (nomad-band.md 1: 'only a comparison') |

## 9. World events, knowledge, first hours

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 92 | Codex: seen, then known; never forgets; unknown ones shown as a number | deleted spec-creature-core.md | tested | `CompendiumPart.cs` | KEPT |
| 93 | Souls for discoveries and milestones | guide/almanac.md | built | none | OVERRULED (legion-sources.md 3: nothing falls from the sky) |
| 94 | Almanac pages for elements, statuses, effects one has met | guide/almanac.md | built | wild creatures only | WEAKENED |
| 95 | Special weeks: one species grows faster, known in advance | world-graph-ideal.md §3.11 | `TurnCalendar.cs`, tested | none | OWED (keepverse-world.md 8, W6; not in its list of what is left) |
| 96 | **Era events and plague**: blood moon, eclipse, temporal storm at the turn of a month; a month when nothing grows | world-graph-ideal.md §3.11 | plague built (`TurnCalendar`), eras never | dry and wet only | LOST (seasons are listed, these are not) |
| 97 | **Land has an element**: its creatures, goods and fights lean to it; who marches under the same element moves faster | world-graph-ideal.md §11 | climate built for the node map | none (grep climate: 0) | LOST |
| 98 | **Void beasts and demons**: wild ones that can never be recruited; the void raids | species-selection-ideal.md 322-366. Owner, named only | never | Every wild species can join | LOST (owner named, never designed) |
| 99 | **The story teaches**: the first time a mechanism is met, a short scene about it, once, can be skipped; features open one after another | npc-story-events-ideal.md R15; ideas/onboarding-progression.md; guide/how-you-play.md. Owner | `Onboarding/` 127 lines | Everything is open from the start | LOST (legion.md L8 says only 'first ten minutes') |
| 100 | A strong lawn run blesses later play; lawn trophies without numbers | guide/mechanisms/lawn-blessing.md, lawn-trophies.md. WIP | never | none | LOST (bridge only, gk-fusion) |
| 101 | **Advance to a harder world** at any time and keep who you are; carry more after a win | world-continuity-ideal.md W1-W8. Owner 2026-09-19 | never | Lands open one after another in one tale | OWED (buried-maps.md names world-continuity/; the rule 'keep who you are' is not written there) |

## 10. Outside actor and fight: one row for a system

| # | Decision | Source, who decided | Old code | New game today | State |
|---|---|---|---|---|---|
| 102 | Node world map: turns, fog, supply, sectors, legions, rivals | world-graph-ideal.md | about 15,000 lines, works in tests | adventure map of hexes instead | OWED (buried-maps.md) |
| 103 | Trade network, clans, treaties, markets (11 sub-programs) | trade-network* | never | barter with peddlers | OWED (buried-maps.md: only designed) |
| 104 | Loam, upkeep, fading | loam/* | built | none | OWED (legion-debt.md, frozen; nomad-band.md) |
| 105 | Structures and buildings (28), sector growth, recruits | structure-seed, base-defense | 11 with numbers | none | OWED (buried-maps.md; legion-debt.md) |
| 106 | **Wonders**: unique buildings paid with relics, one per sector or empire | loam-relics-and-wonders-ideal.md. Owner 2026-09-13 | `World/WonderCatalog.cs`, tested | none | LOST (grep wonder, relic in docs/wip: 0) |
| 107 | Empire level: rises with each species' new highest level; pays grants such as a free respec | decisions/progression.md. Owner R19 | `Progression/EmpireLevelGrants.cs` | none | LOST (empire age) |
| 108 | Wardens, garrisons, caravans, sector storage | world-continuity, legion-build | stances and bind built | none | OWED (legion-debt.md, frozen) |
| 109 | Titles of an empire | achievement-title-ideal.md | built | none | OWED (legion-debt.md, frozen) |
| 110 | Rubble and ironwork as building stocks; essence per element | base-defense 16-18; economy | built | goods of creatures and places | OVERRULED (essence: legion.md 8). Rubble and ironwork: frozen with buildings |

## Needs first

| This | cannot come before | What blocks it in the new code |
|---|---|---|
| Arms or trees for twelve aptitudes | the twelve aptitudes in place of five attributes | `tree.json` names `might, finesse, wits, vigour, command` in `arm` and `need`; `attributes.json`; the presets |
| Trees or arms of an element or a status, mastery counters | a count of landed hits and fresh statuses for each person, kept in the save | `Content/GiftSpec.cs:108` refuses a need that is not an attribute; `Run/Tree.cs` `Earned` takes only scores. The facts exist: `Moment.Hit` in `Resolver.Hits.cs`, `Gain` in `Resolver.Statuses.cs`. Six elements first (combat-depth-debt) |
| Paying for nodes with their own things | a decision of WHICH things; goods from more species | `Person.NodesLeft` (`Run/Person.cs:36`), `Run.OpenNode` (`Run/Run.cs:174-182`), `RunState.MostNodes` (`RunState.cs:108`), `tuning.json` `level.nodes`. Captains too: `Tree.Grown` gets `NodesPerLevel * (level - 1)` in `Battle/Fight.cs:63` |
| Rising price by nodes owned | paying with things | the same |
| Deepening a node | paying with things, and a level kept for each node | `Person.Nodes` is a list of ids (`Person.cs:18`), copied to `Build.Nodes`; `TreeContributor` calls `GiftSpec.From(id, tuning)` without a level, though `From` already takes one and a curve |
| Cross-unlock, focus bonus | postures on the aptitudes; more than one tree | no posture anywhere. The focus bonus also needs a way for the hub to scale what one contributor gives: `ActorHub.cs` folds contributions only |
| Exclusion by property | tags on nodes | `NodeEntry` (`Content/Records.cs:100`) has none |
| Thresholds, ramps, boss phases | a condition on health, and new moments | closed enums `Moment`, `Effect`, `Limit` (`Content/Words.cs:53-58`), one `switch` in `Battle/Resolver.Triggers.cs:51-93`; the `if` of a trigger in `GiftSpec.ReadRule`. This is Debt 2 of combat-depth-debt |
| Erosion, layer floor | the defence layers (dodge, guard, critical denial, shield) | only Armour and Ward exist |
| Conversion | weighted elements in one hit | `Ability.Tags` is a set without weights |
| Trees of stacks, two paths | nodes on a stack | `Stack` (`Run/RunState.cs`) has no nodes. L6 |
| Species tree for persons | the price in things (its own species' parts fit the law), species with a favour | `species.json` has no such field. `NodeEntry` needs 'whose' |
| Player places people | start hexes as a zone | `tuning.json` `starts`, `Battle/Fight.cs` `Setup` (zip by order), `Run/BoardMaker.cs:58` |
| Several legions in one fight | more than one group on a side | `Fight.Setup` takes one list of leaders; places in `starts` are 1 + 4 + 8 |
| Persons and relations | a registry of persons outside the legion; facts with 'who' | the chronicle (`Keepverse.World/Chronicle.cs`) has the facts and who could know; `Person` is only for those we own |
| Achievements, titles, curses | nothing: the chronicle can be read today. Titles need a carrier, which a new `IActorPart` is | - |
| Doctrine of the enemy | an enemy that lasts from fight to fight | a board draws captains anew; six elements and counters first |
| Supplies that force an outcome | events that ask something | the land's rules ask nothing (`Keepverse.World/Parts/Warden.cs`) |

Order that follows: twelve aptitudes -> price of a node in things -> trees re-keyed (gate ladder, one sister) -> deepening -> species trees;
next to it, counters -> element and status trees. Triggers open to extension (Debt 2) before any new kind of node.

Also looked for and **never decided** in the old tree documents: start points for each species, keystones or notables by name, mastery nodes, sockets or jewels in the
tree, bonuses from sets or traits to a node. The old kinds of node are two, magnitude and mechanism; the deepest one of a `gated-deep` tree is called its capstone. The only link
from gear to tree is row 21 (items give points).

## Traps

1. **Old tree content is mostly empty.** Of 1,680 planned nodes 560 were bound; 310 of those hold no effect, and all 344 effects are plain `atk` or `defense`
   (counted in `sunpetal/data/generated/passive-tree`). Names promise rules that do not exist. Port the rules of the system, not the content.
2. **No node was ever tagged**, so exclusion passed its tests and never fired (0 of 560).
3. **Triggered effects of a node do nothing in an old fight**: `Actors/Contributors.cs:203` refuses them. The new game runs them; keep it so.
4. **A gate for which nothing counts** leaves a tree shut for ever: 1,080 of 1,560 nodes stood so until the counters came (`passive-tree-ideal.md` 13.4).
5. **Raw counts as a gate** ran 176 times too fast once (`PointBudget.cs` comment, spec-gate-counters 3.1): turn a count into an index first.
6. **Farms**: counting refreshed statuses, self-applied ones, ticks, or harm done instead of hits. All four were considered and refused (spec-gate-counters 2).
7. **Focus measured in points paid** depends on the order of buying; count nodes held (spec-tree-resolve 5.1).
8. **Gear as free breadth**: if items give nodes, one may be 'pure' by own purchases and broad by gear. Left open on purpose while the focus bonus is small.
9. **Finite depth runs out**: past about level 300 every build owned all it could reach and focus stopped paying. Only deepening separates builds then.
10. **Balance by duel** hides that six specialists cover each other (D33). Measure groups.
11. **Lore as build**: 39.5% of 840 species leaned to one aptitude and 45% to one element. Keep what a creature is apart from what it rewards.
12. **The second steps at 13 and 20 in `tree.json`** read scores after gear (`ActorHub.cs`), while opening reads one's own. An item that raises a score would open them.
13. **Hidden adaptation and adaptation to a win rate** are what players hate (species-build-ideal.md 6); doctrine must be seen and never read who won.
14. **Private**: nothing about why the rules of enemy memory were written belongs in the repositories; they are public.
15. Old docs say `status: idea, no build` over code that shipped, and cite `BattleStatComposer`, which is gone. Trust code.

## Port

All pure and with tests in `tests/FusionRpg.Core.PassiveTree.Tests` unless said. The whole folder `PassiveTree/` is about 3,200 lines; the catalogue, binder and
importers (about 1,550) serve generated content and should stay behind.

| File | Lines | Worth |
|---|---|---|
| `PassiveTree/Resolve/TierGate.cs` | 33 | move: the ladder |
| `PassiveTree/CrossUnlock.cs` | 91 | move: one sister, and who lent |
| `PassiveTree/Resolve/Concentration.cs` | 66 | move, if the focus bonus is wanted |
| `PassiveTree/State/TreeUnlockCost.cs`, `OwnershipRules.cs` | 87 | move the rule; the price becomes a count of things |
| `PassiveTree/State/TreeRespecPolicy.cs` | 34 | move (already listed in legion-sources.md 2) |
| `PassiveTree/State/TreeStateReconciler.cs` | 83 | port: live, retired, unknown nodes, for 'red and never silently removed' |
| `PassiveTree/Resolve/SoulTrack.cs` | 34 | rebuild: it reads the old power ladder |
| `PassiveTree/Resolve/ExclusionResolver.cs` | 79 | port the algorithm |
| `PassiveTree/GateCounters/MasteryIndex.cs`, `ElementMasteryCounter.cs`, `StatusAppliedCounter.cs`, `GateCounterAccumulator.cs` | 381 | port: what counts is the value; the event types differ |
| `Battle/Siege/Shooting.cs`, `LineOfFire.cs` | 188 | port to hexes; tests among the 66 siege test files |
| `Battle/Siege/ConstructionActions.cs`, `MineField.cs` | 386 | port later, rules only |
| `Delve/Difficulty/RungTable.cs`, `TailLadder.cs`, `OathUnlock.cs`, `PermadeathGate.cs` | part of 460 | port the shape: a rung is a list of rules |
| `Delve/Attrition/RestResolver.cs`, `Delve/Events/AmbushDraw.cs` | part of 478 and 2,609 | port for the camp |
| `Delve/Wild/*` | 580 | the offers and tempers that `Moods.cs` left out; numbers in `dungeon.v3.json` `wild` |
| `Narrative/Doctrine/*`, `Vocabulary/DoctrineCatalog.cs` | 433 | port the reading and the closed list |
| `Achievements/AchievementRegistry.cs`, `TitleLifecyclePolicy.cs`, `TitleWornSelector.cs` | 295 | port: pure |
| `Battle/Ai/ZombossPatternSelector.cs` | 98 | only its limit 'one change in so many encounters' |
| `Emotion/*`, `WorldSim/SocietyCore.cs`, `Knowledge/*` | 1,814; not counted; 1,879 | do not move before the owner says whether the game or the story engine owns feelings |

## Conflicts

| Question | One document | The other | Later |
|---|---|---|---|
| Does a species tree lock a build? | `passive-tree-ideal.md` D17 (2026-09-04): yes, that is its price | AGENTS.md law 4-5 and the memory of 'free in play' (2027-01-01/02): species free, growth free, price in things | the newer; but nobody said that D17's price is void |
| What opens a node? | D26: aptitude points, and skill points from levels | AGENTS.md law 5: own things; a level gives nothing | law 5. The gate by aptitudes may stay beside the price |
| Who has a tree? | D21: every actor, each its own | `creature-scope-ideal.md` 5.2 and legion.md 9: a nameless stack reads its species' tree | the second, by later and by sense |
| Whom does one's tree help? | layer 4, per player, whole side | legion.md 1: nobody gains by who leads | legion.md |
| Respec | D18: tree and aptitudes together, in souls | AGENTS.md: no common resource; branch `fusion`: two resets, each for souls | open: are souls right for beginning anew? legion.md L4.5 says yes |
| How enemies adapt | `species-build-ideal.md` 4: after his losses, told one fight late | `npc-story-events-ideal.md` 6.12 R13/R18: a visible study of what they saw, never of who won | the second (2026-09-19/20), and it agrees with 2027-01-01 |
| Gear of the dead | `deployment-hierarchy-ideal.md`: lies there, decays, can be fetched | legion.md L3.2: the next captain wears it | legion.md; the first is still in legion-sources.md, 'L3, map' |
| Permanent death | delve: only by Oath or on high rungs | legion.md L3.1: who falls at death's door dies, always | legion.md |

## Not read

- In full: `passive-tree-ideal.md`, its map, the repair ideal, all eight files in `docs/wip`, the combat and
  world decisions, nearly all of the progression decisions, creature-mechanism-gaps to 4.3.
- In part: `spec-tree-plan.md` (headings and sections 2-5), `spec-squad-harness.md` (sections 1-6), `spec-tree-language.md` (**not read**: only its vocabulary and quotas
  from data), the deleted specs of tree-state, tree-resolve, gate-counters, species-tree (first half each), element-conversion (opening), mechanism taxonomy (to M4, then headings);
  `party-dungeon-ideal.md` (sections 4-7, 11.2-11.6, 11.8-11.9; **not** 11.1, 11.7, 11.10), `base-defense-ideal.md` (decisions 1-20, 31-40, obstacles),
  npc-story-events (6.3-6.8, 6.12, rulings), achievement-title (to Tunables), deployment-hierarchy (shape, death, caches), world-graph (3.11-12, 5-6, 8-12), creature-scope (1-8).
- By title, decision table or search only: trade-network, world-continuity, loam, wonders, empire-*, legion-build specs, narrative-seed, story-scene, rift-gate (a door to
  the web client, no mechanism), species-selection, species-build, actor-layer-compose, `docs/guide/mechanisms` (17 of about 60), `docs/ideas` (one of seven), `docs/design` (names only), notification, warden-mortality.
- Skipped as others' area: aptitudes, damage, statuses, elements, resources, actions, auras, minds, items.
- No test, build or game was run. 'Tested' means test files name the code. Branches were read by file list and a few functions.

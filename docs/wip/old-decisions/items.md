# Items: old decisions and what became of them

Read 2027-01-02 on `main` of gk-workflow `99842d3`, gk-core `3e7df0a`, gk-data `6b29c8d`. Nothing was run; "built+tested" = code and test files exist.
Paths: `A` = docs/architecture, `C` = gk-core/src/FusionRpg.Core, `D` = gk-core/src/FusionRpg.Data/Sqlite, `S` = gk-core/src/FusionRpg.Server, `T` = gk-core/data/tuning, `N` = gk-core/src/Keepverse.Rpg,
`P` = gk-data/packs/fantasy/data/rpg. ✝ = deleted document, read with `git show 69a91de^:`. "ideal Dn" = `A/item-ideal.md`, owner ruling Dn. "ratified" = a lane author's pick that the owner made binding as a batch (ideal D16).
"built, uncalled" = code and tests exist, no production caller found by grep.
**OWED by name** = the Debt 1 row "Gear" of `docs/wip/combat-depth-debt.md` names the mechanism in a word or two and none of its rules. Such a row is owed, but its rules stand only in the old document named here.
Words found in NO file of docs/wip: consumable, potion, reroll, salvage, two-hand, off-hand, drop table, durability, granted (action), first clear, item level, prefix, maintenance.

## 1. Places on the body

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 1 | **15 places**, each a job with a share of the body's gear budget (per mille, sums to 1000): armament-primary 160, core-guard 120, ward-array 90, armament-secondary 80, jewel-major 80, manipulator 70, mantle 60, head-guard 60, girdle 60, sense 50, footing 50, infusion 50, retinue 40, jewel-minor a and b 15 each | `A/item/ssot-equip-slots.md` 2.3; count: owner, ideal D1, 2b ("rich" sets of places: owner 2026-08-22, ideal 2.6) | `C/Items/ItemRole.cs`; built+tested | 3: Weapon, Armour, Charm (`N/Content/Words.cs` `GearSlot`) | WEAKENED: 3 of 15, no budget by place; recorded nowhere |
| 2 | Each place has its own affix cluster, so places are different decisions: ward-array = shields, infusion = what hits inflict, head-guard = resisting being disabled, retinue = summons and ground, sense = accuracy and crit rate, manipulator = rate and crit damage, mantle = elements, girdle = pools | same 2.3-2.4; ratified | `C/Items/RoleFamilyTable.cs`; built+tested | `slots` list per affix, 10 affixes over 3 places | WEAKENED |
| 3 | **Every commander and unique creature may wear the full set**; gear is uncapped, roster pressure is other systems' business | ideal D1, owner | `D/RpgStore.Items.cs` assignment per specimen; built+tested | `Run.Wear(item, who)`: anyone with a name | KEPT (of 3 places) |
| 4 | **No unlocking of places in v1, but the gate exists and defaults to open**, for a later breakthrough or quest | ideal D2, owner | `C/Items/SlotUnlock.cs`; built+tested | none; `GearSlot` closed enum | LOST |
| 5 | Ladder prepared for that gate: level 1 opens 4 places, then 3, 5, 8, 11, 14, 17, 20, 24, 28, 32, 36 | ssot-equip-slots 2.10; ratified, unwired by D2 | predicate only | none | OVERRULED (a level gives nothing); the idea survives as "opened by a deed" |
| 6 | **Main hand and off hand** both mandatory. Two-handed = one item with the budget of both (240), reserves the off hand, one affix pool, so it never rolls a family twice. No dual wield; an off hand may take a second weapon at off-hand budget | ssot-equip-slots 2.7, 7.3; owner decision OD2 for the two hands, rest ratified | `C/Items/ItemRole.cs`, base types `hands`; partly | one Weapon place, no off hand, no shield | LOST |
| 7 | Twin minor jewels express degree: tiny budget, tier cap 3, the six strongest families banned | ssot-equip-slots 2.5; ratified | built in the role tables | none | LOST |
| 8 | **The body decides the gear, never the side**: frames humanoid / plant / hybrid, one role table, two vocabularies ("could a rooted, handless thing possess this?") | ideal 2, 4; owner 2026-08-22 | `C/Items/EquipGate.cs`, `FrameVocabulary.cs`; built+tested | none: any species wears any base (a Gryphon wears plate) | LOST; needs a word with the newer "any species may be hero", see Conflicts |
| 9 | **Hybrid floors at 80% (12 places; loses ward-array, head-guard, sense) and earns parity by mixing both frames**; weighted by budget 0..400 to 800..1000 per mille | ideal D3, D30, owner; 2h.1 | `C/Items/Thresholds/FrameMixPredicate.cs`, `T/item-frame-mix.v1.json`; built, uncalled | none | LOST |
| 10 | Base types of the two frames differ in direction, never in strength, correlated over places; lint: for every role a build exists for which each is right | ideal D11 and 2f.2, owner | `C/Items/FrameLean.cs`; built+tested | bases do differ by a rule each ("only") | WEAKENED: the idea holds for 9 found bases, no frames |
| 11 | **`standard`**: one commander-only place whose affixes reach the whole side; at most 3 affixes, tier cap 3, nominal 100 per mille beside the body's 1000; flat armour for a side lives only here | ssot-equip-slots 2.9, 7.4; ideal D14 (owner) reserves it, out of that program | declared in `ItemRole.Standard`, never generated | nearest: `troop:` gifts on Drum, Yokes, affix Captain's, for the stacks one manages | OWED by name (combat-depth-debt.md, Gear) |
| 12 | **Legion standard**, another thing: one per legion, forged from goods, carried by a member (Any / Fighter / Commander), lost with the bearer, reset on rout or disband, three tiers by a Standard Hall | `A/legion-build/spec-legion-standards.md`; owner L2, L6 | never | none | OWED (legion-sources.md 1, wave L7; the Hall is frozen in legion-debt.md) |
| 13 | A third commander item class, the **artifact**, and commander-only sets | ideal D14, owner: reserved | never | none | LOST (the reservation is recorded nowhere new) |

## 2. Base types and item level

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 14 | An item = base type (place, body, always-on implicit) + rolled affixes frozen at the drop. The implicit is why two items of one place feel different; worth at most 15% | ideal 6.1; ssot-item-categories; `T/item-power.v1.json` | 62 files of base types in pack `sunpetal`; built+tested | `bases.json`: 9 found + 10 made, each with its own rule | KEPT (small) |
| 15 | Weapon classes trade speed against harm, mechanics and not flavour; armour class ladders cloth, leather, scale, plate and fibre, husk, bark, heartwood | `A/item/ssot-item-categories.md` 5.3, 7.5; ratified | `C/Items/BaseTypeSlate.cs`; partly | 3 found weapons + 1 made; Plate, Coat, Pack Coat | WEAKENED |
| 16 | **Item level is the content's, never the player's**: content level with jitter -1 (15%), 0 (60%), +1 (25%); may be worn from item level - 2 | `A/item/ssot-generation.md` 4.1; ratified | `C/Items/Drops/LootPipeline.cs`; built+tested | spoils carry the fight's level (`N/Run/DropMaker.cs` `Table`), no jitter, no level to wear. Crafted things and the peddler's cart take the **hero's** level (`N/Parts/CompendiumPart.cs:79`, `Keepverse.Band/Peddlers.cs` `Stocked`) | WEAKENED |
| 17 | Item level opens tiers: t1 and t2 at 1, t3 at 8, t4 at 18, **t5 at 32**; every family is reachable at item level 1, only strength is gated. Tier saturates; growth past t5 comes from a content scale without end | ssot-generation 4.1; owner ideal D4, D29 | `C/Items/IlvlTierLadder.cs`; built+tested | tier = 1 + (level - 1) / 3, at most 4 (`GearContributor.cs:16`) | WEAKENED: tier is a fixed function of level, see 24 |
| 18 | First clear of any content gives one fixed, authored item with no roll | ssot-generation 3.5; ratified | `item_first_clear`, `LootSourceRow.FirstClearGrant` in `D/RpgStore.Loot.cs`; built | none; the third win always offers a fabled one (`fabledWin`) | WEAKENED |

## 3. Rarity and affixes

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 19 | **Ten rungs**: chaff, sprout, grafted, cultivated, fused, chimeric, heirloom, firstseed, sunwoven, almanac. Affixes 0, 1-2, 1-2, 2-3, 2-3, 3-4, 3-4, 4-5, 4-5, 5-6; tiers -, 1, 1-3, 1-3, 2-4, 2-4, 3-5, 3-5, 4-5, 4-5. Each step changes one thing only | `A/item/ssot-rarity.md` 3.3-3.4; owner OD4 (long, overlapping), ten ruled in ideal 2b | `C/Items/RarityLadder.cs`; built+tested | `Rarity { Plain, Wrought, Fabled }` with 1, 3, 1 affixes. The roster already has the ten (`Roster.Rung`) | OWED by name (combat-depth-debt.md, Gear: "ten rarities"; legion.md 1: the three ladders of ten stay) |
| 20 | **Rarity buys breadth and reach, never a number** | ssot-rarity 3.6; ratified, called an invariant in ideal 2a.5 | enforced | true: rarity only counts affixes | KEPT |
| 21 | **Neighbouring rungs overlap**: a random item beats one a rung above in 5-30% of cases, two above at most 10%, three at most 2% | owner OD4; ssot-rarity 3.5 (measured 7.9-28.3%) | `C/Items/RarityOverlapSimulator.cs`; built+tested | impossible: nothing rolls | LOST |
| 22 | Drop weights of the rungs per 100,000: 40700, 21000, 13700, 9000, 5900, 3800, 2500, 1600, 1100, 700 | `T/item-rarity.v1.json`; ratified | built+tested | fabled 2% + 1% a level, wrought 20% + 5% a level | WEAKENED |
| 23 | **Prefix and suffix**: a prefix is a lasting number, a suffix something that happens on an event. At most 3 + 3; with 3 or more affixes at least one of each ("no stat stick, no storm of procs"). Bands by rung in ssot-rarity 3.3 | `A/item/ssot-affixes.md` 2, 3.2; ratified | `PrefixRolls` / `SuffixRolls` in the instantiator; built+tested | none; 9 of 10 affixes are numbers, only Leeching acts | LOST |
| 24 | **Affixes roll**: tier by weight (1000, 600, 300, 120, 35), then the value within the tier; tiers overlap (width 0.67 to 1.33 of the middle, each tier 1.75 times the last). The card shows how well it rolled | ssot-affixes 4.5, 4.8; ssot-rarity 4.2 | `C/Effects/Atoms/Instantiator.cs`; built+tested | fixed amount by item level: two items with the same base, affixes and level are identical (`GearContributor.cs:16-17`) | OWED by name ("rolled affixes in tiers"); the value roll is not mentioned |
| 25 | One affix of a family on an item; fire and ice power are two | ideal 3; ssot-affixes 4.7 | built+tested | distinct by construction | KEPT |
| 26 | About 70 families in 15 groups, later 125 | ssot-affixes 4.1; corpus in `sunpetal` | built+tested | 10 affixes | WEAKENED (few and deep on purpose, but families of whole mechanisms are missing: shield, resistance, on-hit, on-death, sustain, affliction, board) |
| 27 | **Legality**: a place x group table, then filters by body and runtime; weight of an illegal group goes to the others. "Rare" is said by tier, never by a low weight, so nothing is rare twice | ssot-affixes 4.3, 4.4, 4.8 | `RoleFamilyTable.cs`, `AffixFilters.cs`; built+tested | `slots` list, equal odds | WEAKENED |
| 28 | Crafted-only affixes: exist in the pool, never drop, never come by reroll; a craft may go beyond the item level's tier | ssot-affixes 4.11; ratified | weight 0 rows; built | none. `Made` bases never drop: same idea for whole items | LOST |
| 29 | Affixes that touch two things at once belong to uniques, sets and crafts | ssot-affixes 4.10 | built | Captain's gives two numbers | KEPT |
| 30 | **Items may grant aptitudes, only from high rungs**, as a change of share and not as points | ideal D8, owner; 2f.2 | `C/Items/Power/AptitudeAffixPrice.cs`; price built, kind never | not writable: content may name only channels (`N/Content/GiftSpec.cs:43`) | CONFLICT: `ssot-requirements.md` 4 (later, 2026-09-09, not an owner ruling) says equipment never grants aptitudes; AGENTS law 5 says experience buys them |
| 31 | An affix that turns fire harm into ice harm ("funny feature") | ideal D39, owner | `element.convert`, `C/Combat/Element/ElementConversion.cs`; executor built, no reader of bound grants | a tag gift can add Fire to Strike, not replace | WEAKENED: adds, cannot convert |
| 32 | Name = best prefix + base + "of" best suffix; from 3 affixes on a two-word name of its own; never stored | ssot-affixes 4.12 | `C/Items/ItemNameComposer.cs`; built+tested | base name | LOST (small) |
| 33 | Gear defends a little more than it attacks: effective health about 3 times ahead of harm over the ladder; checked by the corner matrix: every fight ends, no corner build beats all | ideal D6, D10, D29, owner | `T` bands, class-system guards; built | `tools/Balance` measures other things | LOST |
| 34 | The item system balances items against each other and never meters the player: no caps on drops, no price that rises with the player's strength | ideal D26, owner | as designed | AGENTS law 4 says the same | KEPT |

## 4. Uniques

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 35 | **Unique is a kind of item, not a rarity**: it breaks every rule of the generator and none of the machine; must do something the pool of its place cannot | `A/item/ssot-uniques.md` 3.2-3.5; ratified | `C/Items/Uniques/*` (1,822 lines); built+tested | fabled = a rule on a base, good ones; but `Fabled` **is** the top rarity (enum, `DropMaker.Roll`) | WEAKENED: right content, wrong place in the model; blocks the ten rungs |
| 36 | Shape: 1 to 3 fixed identity rules whose numbers roll by 15% either way, and at most one rolled affix from its own small pool | ssot-uniques 3.6 | `UniqueContainerBuild.cs`; built+tested | 1 rolled affix from the general pool, identity fixed | WEAKENED |
| 37 | **Every unique pays**: a drawback, a condition, or being a poor stat stick (at most 60% of a rare); worth at most a rare + 1.5 affixes | ssot-uniques 3.7 | `UniqueValidator.cs`, `T/uniques.v1.json`; built+tested | two of four pay (Glass Anvil, Empty Banner); no check | WEAKENED |
| 38 | Parity: a rare of the same rung beats a unique on one number in 25-75% of cases ("the rare wins the sheet, the unique wins the build") | ssot-uniques 3.7 | `UniqueParityMetric.cs`; built, uncalled | none | LOST |
| 39 | No unique on minor jewels; at most 8 of 15 places; one per place, rung band and axis (attack, survive, control, use, wealth); never a set piece | ssot-uniques 3.7-3.8 | validator; built+tested | none needed at 4 | LOST |
| 40 | From somewhere: most are bound to one boss, place or quest; rung 90+ always so or craftable for sure; no bad-luck counter for uniques | ssot-uniques 4.5 | `UniqueRow.acquisition`; built+tested | any contract's table or captain; seen once each before repeats | LOST |
| 41 | Uniques only from rung 80 (firstseed) up | party-dungeon decision 13; `T/uniques.v1.json` `rungFloorOrdinal` 80; item-map 309 | tuning says 80, 95 of 154 records lay below | n/a | CONFLICT: ssot-uniques 4.6 spreads them over rungs 30-100 "you can find this in week one"; 80 is later |
| 42 | Enhancing a unique raises numbers only; its identity is never rerolled, but one identity number may be rolled again inside its band | ssot-uniques 4.4 | `MutationOp.cs`; partly | none | LOST |
| 43 | An extra action place from items: always on unique rung 90+, and 100 in a million on any drop; only one counts | `A/decisions/combat.md` "extended action slots"; owner 2026-09-05 | `Uniques/ExtendSlotRoll.cs`; built+tested, no channel reader | none (five places come with L5, legion.md) | LOST |
| 44 | Relics are uniques; they are also what a Wonder costs, carried there by a legion | ideal 2g "all B"; `A/decisions/world.md` Loam relics, owner | 4 relic records; built | none | LOST (Wonders need land: frozen in kind, but not listed in legion-debt.md) |

## 5. Sets

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 45 | **The interesting gift comes at two pieces, plain numbers later**, so a splash of two sets is a real build beside one whole set | `A/item/ssot-sets.md` 3.2, 3.6; ratified | `C/Items/Thresholds/SetEvaluator.cs`; built+tested | all pieces or nothing (`N/Parts/SetPart.cs:78`), sets have two pieces, so it starts at two | WEAKENED: no steps by count; growth is by feeding |
| 46 | Thresholds are data (2/4, 2/3/4, 2/4/6), cumulative, counted by different places; gems and charms never count | ssot-sets 3.1, 3.10 | built+tested | none | LOST |
| 47 | **Three classes**: general (from 2 pieces, up to 4 steps, anyone), family (from 5, up to 3 steps, only that family), species (10 or 15 pieces, steps at 2 and at all, only that species as a unique actor, not hybrids) | `A/decisions/combat.md` "Set topology classes" 2026-09-10; ssot-sets 3.4; ssot-requirements 2.1 | `T/set-topology.v1.json`, `Requirements/SetIdentityRequirement.cs`; rules built, uncalled; content had 4 pieces | three two-piece sets made **of** a species, wearable by anyone | LOST |
| 48 | **36 build sets**: 12 aptitudes x attack / defence / balance | ideal D12, D15, owner | 36 records; built | none | LOST |
| 49 | **One set and one charm for every species**; nobody needs to see them all | ideal D12, D17, owner | 844 species sets, 954 charms in `sunpetal` | 3 of 14 species have a set; no species charm | WEAKENED |
| 50 | A set has no rarity; its pieces have, and one raises pieces and keeps the set | ideal D15, owner | built | pieces are all `Wrought` | WEAKENED |
| 51 | **A set of a species is enhanced with that species' material** | `A/species-craft-ideal.md` top, owner 2026-09-13 | cost shaping built (`T/materials.v6.json`, `Trophy`) | `set.feed`: 2-3 of each part, twice, thrice; 3 steps (`SetPart.cs` `Feed`) | KEPT |
| 52 | Against one set for all: no multiplying gifts in set steps; whole set at most 1.5 affixes a piece; a mixed set never owns both weapons | ssot-sets 3.5 | validators; built+tested | sets give flat or increased numbers; no check | LOST (rule) |
| 53 | A set piece has 2 fixed and 2 rolled affixes | ssot-sets 3.9 | `T/set-charm-gen.v1.json`; built | made pieces roll nothing | LOST |
| 54 | Upgrading a piece never breaks the set | species-craft, slice 2 | built | `pieces.of` lists the plain and the better one | KEPT |
| 55 | What a set can do is a list of 60 picks: harm over time, status, summon, ground, cleanse, shield, wealth | `A/item/spec-set-charm-gen.md` | built | a set may hold no trigger at all: refused at load (`SetPart.cs:57`, "a set gives numbers, tags and skills, and no triggers") | LOST; blocked in code |

## 6. Sockets, gems, words

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 56 | Sockets: a place has a ceiling (primary and core 8, ward / off hand / mantle 6, head, manipulator, girdle, footing, infusion, retinue 4, jewels and sense 2); rarity rolls a range with overlap (0, 0, 0-2, 0-2, 2-4, 2-4, 2-6, 2-6, 4-8, 4-8); craft opens more, **at any rarity, dearer the rarer** | ideal D23, owner; `A/decisions/combat.md` "Eight-socket topology" 2026-09-10; `T/sockets.v3.json` | `C/Items/Sockets/*` (3,590 lines), `D/RpgStore.Sockets.cs`; built+tested, in battle via `EquipCombinations` | none | OWED by name |
| 57 | Counted in circles of four; each circle has its own resonance and at most one word | same row | `SocketGeometry.cs`; built+tested | none | OWED by name |
| 58 | A gem is fixed, stacks, five tiers, three make one of the next. It acts through its own rules, never changes the item | `A/item/ssot-sockets.md` 4.3 | `Gems/*`; 104 gems; built+tested | none | OWED by name |
| 59 | Any gem fits any socket; a socket has an element, and when all of a resonance match it counts one more. The crafter chooses the element of a socket (`imbue`), at a price | ssot-sockets 4.2; ideal D24, owner | built+tested | none | OWED by name |
| 60 | **25 resonances** everybody can guess: 2, 3, 4 of one element (18), neighbours in the ring (4), light with dark (1), 3 or 4 different (2) | ssot-sockets 4.4 | `ResonanceGenerator.cs`; built+tested | none; the pack has Fire, Frost, Storm, Iron, no ring | OWED by name; needs the elements debt |
| 61 | **Strains (36: aptitude x attack / defence / balance) and Splices (66: each pair of aptitudes)**, four gems, **in any order**, not called runewords | ideal D20, D41, owner | `StrainSpliceGrid.cs`, `ComboMatcher.cs`; built+tested | none | OWED by name ("gem words") |
| 62 | **A word lives only in a low-rarity base and never in a set piece**: so plain things stay worth something | ideal D21, owner | `SetExclusivityValidator.cs`; built+tested | none | OWED by name; this rule not recorded |
| 63 | Matching elements make a word a tier stronger, they are no condition | ideal D22 as amended by the owner in 2f.2 (first ruling: condition) | built | none | OWED by name |
| 64 | A word is shown in the book once you have held each gem; the socket page shows what is one gem away. Called a requirement at 102 words | ideal D20 | `Surfaces/CombinationDistance.cs`, `CompendiumReveal.cs`; built+tested | none | OWED by name |
| 65 | Taking a gem out: t1-2 free, t3 costs, t4-5 destroys the gem, never the item | ssot-sockets 4.7 | tuning only; op `SocketRemove` has no command | none | LOST |
| 66 | **Sockets by kind of item**: set pieces one less from rung fused up, uniques and boss items one more | species-craft "Socket caps", owner 2026-09-13 | `T/sockets.v3.json` `socketAllowanceByKind`; built | none | LOST |
| 67 | Socket links as in Path of Exile change skills, so they belong to actions: reserved | ideal D25, owner | never | none | LOST (the reservation) |

## 7. Charms

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 68 | **A charm is carried, not worn**: no place on a body, it answers "what is this outing" where gear answers "who is this" | `A/item/ssot-charms.md` 2; ratified | `D/RpgStore.Charms.cs`; built+tested | `GearSlot.Charm` is a worn place with Drum, Lens, Yokes, rams and grips | WEAKENED: only the word was kept |
| 69 | Budget of attunement: charms cost 1, 2, 3 or 5; capacity 6 growing to 20; at most 3 of one axis, 2 copies | ssot-charms 3.3; `T/charm-attunement.v1.json` | `CharmPouchGate.cs`; built+tested | none | OWED by name ("charms with a budget") |
| 70 | Resonance at 2 and 3 charms of one axis, worth less than one more charm | ssot-charms 3.5 | `CharmResonance.cs`; built+tested | none | OWED by name |
| 71 | Only flat gifts, one tier band under gear, and never a family that rings have; the 5-point signet carries a drawback and is one of a kind | ssot-charms 3.4, 3.6 | validators; built | none | OWED by name |
| 72 | Fixed when the outing begins; one in use cannot serve a second legion | ssot-charms 3.8 | `charm_run_hold`; built; `CharmRunBinder` uncalled | none | LOST |
| 73 | Reaches each deployed actor by its own binding, not "the player" | ideal D33(a), owner; the lane text says the player | built in tuning | n/a | CONFLICT (settled: D33 is later). For a legion of 13 somebody must still say whom it reaches |

## 8. Making an item better

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 74 | **Cost, never luck**: every tier up to t5 can be crafted, no band only drops have; a perfect item is very dear and never impossible | ideal D7, owner | built | made things are sure and priced in parts | KEPT as principle; nothing to apply it to |
| 75 | **Enhancing +1, +2, ...** without a top: each level raises rolled affixes by 20 per mille of the drop value, slowing towards a limit by rung (rare things gain less), so it is worth about one rung at most | `A/item/ssot-enhancement.md` 3.3, 7; ideal 2g 0c | `Mutation/EnhancePolicy.cs`; built+tested, played by command | none; old "remake at your level" (`CompendiumPart.Betters`) for made things | OWED by name ("enhancing") |
| 76 | Fixed named gifts at +4, +8, +12, ... the same for every copy of a base, so enhancing helps humble items most | ssot-enhancement 3.3, 7.2 | `MilestoneTrack.cs`, `T/enhancement.v1.json`; built+tested | none | OWED by name |
| 77 | Safe to +8; +9 to +14 95 falling to 60%; from +15 50 falling to 20%, from +17 a failure may cost one level; **never destroys** | ssot-enhancement D, 7.6; kept by filed decision 2026-09-15 | built+tested | none | LOST (the risk shape); see Conflicts 2 |
| 78 | Bad luck ends: a sure tier after 25 tries; +8% for each failure at a level | ideal D7 and D31, owner (mandatory) | `CraftPityCounter.cs`; built, uncalled outside Core | none | LOST |
| 79 | Move enhancement to a better find: 70% of the levels, same place, item level within 8 | ssot-enhancement 7.4 | `TransferPolicy.cs`; tested, no command | none | LOST |
| 80 | **Three ways to change what rolled**: Temper (one value, may be worse), Reforge (chosen affixes anew, each one kept doubles the price), Imprint (place a wanted affix at its worst) | `A/item/ssot-reroll.md` 3 | `RerollPolicy.cs`, reroll-one and reroll-all commands; built+tested; Imprint replaced by the sure tier | none | LOST |
| 81 | The price rises with each try to four times and stops; count, rarity, base, implicit, set and sockets are never rerolled; whatever comes out could have dropped | ssot-reroll 4, 5, 8 | built+tested | none | LOST |
| 82 | **Promotion**: one rung up at a time, only adds an affix, never touches the others, reaches the top; marked "promoted", worth about 59% of a found one | ssot-rarity 3.7; ideal D7 (owner lifted the ceiling); `A/gear-climb-ideal.md` 1 | `S/ItemWorkbench.cs` promote; built+tested | none | LOST |
| 83 | **Upgrade**: a piece becomes the next in its line (an authored edge), keeps its affixes, never rerolls, no failure | gear-climb 2, owner 2026-09-13, 2026-09-21 | `ItemUpgradePolicy.cs`; built+tested | recipe `after`: the better one uses up the old and takes its place | KEPT (no affixes to carry yet) |
| 84 | **Potential, then wear, then broken, then lost**: crafts are sure while potential lasts; after that each costs 5% durability; at 0 useless but yours; only a failed repair destroys | gear-climb "graduated ladder", owner; R-G1 | `CraftRiskPolicy.cs`, `T/deployment-hierarchy.v5.json`; built+tested | none | LOST |
| 85 | **Gamble or be sure, the player picks**: from bosses only come helpers that raise the chance (+5% each, up to 100%), take the harm of a failure, or help a repair; spent whatever comes; never insure a repair | gear-climb R-G1, R10, owner; ✝`species-gear-chain/spec-craft-assurance.md` | `CraftAssuranceTuning.cs`; built+tested | none | LOST |

## 9. Making and unmaking

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 86 | The forge sells bases, not power: a plain base with no affix; the rest by the operations above | `A/item/ssot-materials-crafting.md` 4.1 C | forge command; built+tested | made things are rules nobody finds (Tusk Ram ...) at your level | OVERRULED, by my reading, by keepverse-world.md 3.5 (gear from parts gives a rule); the lead's plan, no owner quote found |
| 87 | Five kinds of common price: souls, substrate (by body and grade), shard (by rung), essence (by element), catalyst (make, improve, redraw); later trophy and assurance | ssot-materials-crafting 3.1 | `Materials/*` (2,217 lines); built+tested | parts of creatures, 19 goods | OVERRULED by law 5: no common resource. The **questions** (body, ceiling, direction, verb) have no answer yet in goods |
| 88 | **Salvage** is the only way out for gear, always a strict loss, never money; gives shards of a rung below | ssot-materials-crafting 5; ratified | `SalvagePolicy.cs`; built+tested | the peddler takes spare gear at 20% of its worth; otherwise it is left lying | WEAKENED: one barter for all gear, nothing of the thing itself comes back |
| 89 | Trash never turns into the best: grade comes from item level, refining stops a grade below the top | ssot-materials-crafting 5.3 | built+tested | parts come from one species only, rare goods from special places | KEPT in another form |
| 90 | No vendor, no gold, no sell price | ssot-materials-crafting 4.3 | as designed | barter only (nomad-band.md 5) | KEPT |
| 91 | **Two parts for a species, eight for a family, none for everybody**; a part comes only from its species; a body gives both kinds | species-craft R-SC1, R9, R22, owner | planner and 8,296 ids in the generated registry; built | two parts for each of 3 species, plus finer ones by how it fell | KEPT for species; **family parts LOST**, recorded nowhere |
| 92 | The dear part is asked only above a threshold rung, one value, with an exception per verb | species-craft slice 2, R-SC2, owner | `T/materials.v6.json`; built | recipes ask parts from the first piece | LOST (needs rungs) |
| 93 | The right creature must be hunted, and must be findable; the way out for what cannot be found is another equal thing, not a wildcard | species-craft R-SC2, prior art | wild spawn built | keepverse-world.md 3.5: none can run out for good | KEPT |
| 94 | Recipes form a graph: each target states why it exists, needs the tier below, and nothing is a dead end; rarity, item level, power and mutation are four different things | `docs/ideas/crafting-coverage-engine.md`, approved idea | never | 10 recipes, `after` chain | WEAKENED |
| 95 | Craft works on the item you hold, its card shows before and after | ssot-enhancement 7.7 | built | preview is the real thing on a copy | KEPT |

## 10. What gear asks of its wearer

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 96 | **Wear first, work later**: an unmet demand never forbids putting it on and never throws it off; the gift sleeps and the page says why | `docs/ideas/equipment-requirement-maintenance.md`, approved; ssot-requirements 3 | `Activation/*`; built, uncalled | `need` on a gift: it sleeps, sheet lists it (`ActorHub.Resolve` `locked`) | KEPT, for single gifts |
| 97 | **Strong items demand a build**: one aptitude, as points or as a share; drawn for the item at the drop from a table of rung x strength x focus (none, level, fixed, ratio, upkeep, jackpot); rarity changes the odds and never the amount | same; ✝`item/spec-requirement-profiles.md`; `T/equipment-requirements.v1.json` | `Requirements/*` (1,256 lines); built+tested, uncalled | fixed needs of 3 or 4 on 6 of 10 affixes | WEAKENED: same for all levels and items |
| 98 | Gear cannot fulfil its own demand | same; ssot-requirements 4 | `UnassistedAttributes.cs`; built | true today only because gear cannot give aptitudes; the hub would count them (`ActorHub.cs`, scores are folded from all gifts) | KEPT by luck |
| 99 | **Upkeep**: only strong items cost a pool while they work (reserve, price, interval); unpaid it sleeps, and wakes when it can pay | same; approved idea | `EquipmentUpkeepScheduler.cs`; built, uncalled | none | LOST |
| 100 | Upkeep in health never kills; after a failure it wakes only at full health | same | latch built | none | LOST |
| 101 | Jackpot: now and then an extraordinary item that asks nothing | same | in the table | none | LOST |
| 102 | A whole set asks one thing, not four; you may always wear it all and see what is missing | same, "Set-safe" | `SetRequirementReconciler.cs`; built, uncalled | sets ask nothing | LOST |
| 103 | Rarity never forbids wearing; side never does, except for hand-made things | ssot-rarity 3.6; ssot-requirements 2 | built | no gate | KEPT |

## 11. Wear, repair, the gear of the dead

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 104 | **Every rolled thing wears out**: highest value from class and rung (100, up to x1.9), once after each fight and not during it, whole strength until 0, then useless until mended | `A/deployment-hierarchy-ideal.md` 288, D1 and D3, owner 2026-09-13 | storage, zero gate (`D/RpgStore.Items.cs:956`) and craft wear built+tested; **wear by fights never built** (no grep hit) | none | OWED by name ("wear in fights and repair") |
| 105 | **Two repairs**: in the field, in part, with tool and material you carry; at the bench in full, or in part when short. Top rungs also ask the rare stuff | same D2, D4, D5, owner | `RepairPolicy.cs`, bench command; built+tested; field repair never | none | OWED by name |
| 106 | Every repair may destroy the item (10%); the one way things leave the world | same D1; R10, owner | `repairDestroyChanceMilli` 100; built+tested | none | OWED by name; the risk not recorded |
| 107 | Counted plain gear never wears | same | built | none | OWED by name |
| 108 | **When somebody really dies their gear lies where they fell**, not for the merely wounded; what may fall is fixed when they set out | deployment-hierarchy 265-275, owner | `D/RpgStore.CorpseCache.cs`; built+tested | none on `main` | OWED (legion-sources.md 1, wave L3); on branch `bond` simplified: home after a win, else the next captain wears it |
| 109 | It decays by days of the world (about 112 to nothing), better rungs slower, each thing by itself; a second legion may fetch it or be sent; no time passes while the party is still there | same V1-V6, owner | `CacheDecay.cs`, `CacheRetrieval.cs` (`D`, 876 lines); built+tested | none | OWED (legion-sources.md 1); branch `bond` has no decay and no fetching |
| 110 | Of a wiped party everything is left behind, loot and what was brought | same V4, owner | built for the delve | packs on the ground are lost, those on living backs come home; spare gear is part of a pack; worn gear stays | WEAKENED |

## 12. Gear that gives actions; things one uses up

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 111 | **An item may teach an action**: the item names it, never defines it; two items giving the same give it once | `A/item/ssot-granted-actions.md` 3.7, 4; seam owner D36 | `Grants/*`, `D/RpgStore.ItemGrants.cs`; built+tested | gift `action` on Tusk Ram, Talon Grip, ... | KEPT |
| 112 | **The weapon decides the basic blow**, by class and only the main hand | ssot-granted-actions 4.3 | grant role `default-attack`; built | weapon gives range, tags and power to Strike; there is one Strike | WEAKENED |
| 113 | A known action from gear says "already known"; its worth counts in the item's price | same 3.7(b) | built | - | LOST (small) |
| 114 | **Consumables**: six kinds: restore, draught (for one outing), ward, board (thrown), revive, utility. First three first. What they do is written like any gift; only the way of using is simple at first: spent before setting out | `A/item/ssot-consumables.md` 2.5, 3.1 | `Consumables/*` (1,385 lines), 63 records, spend in `D/RpgStore.Consumables.cs`; built+tested, no player command found | none. Food and water are planned for the road (nomad-band.md) | LOST |
| 115 | **The belt is the limit**: the girdle has so many loops, better ones more, none without; no fixed number | ideal D37, owner | `ConsumableCatalog.cs`; built, no base has loops yet | none | LOST |
| 116 | One of a kind at a time; worth at most 10% of a geared actor; made five at a time, so nobody hoards | ssot-consumables 4.4 | tuning `authoringCeilingPerMille` 100; built | none | LOST |
| 117 | Nothing drunk makes anyone stronger for good | ssot-consumables 3.2 | refused at load | none | LOST (rule; agrees with law 5) |

## 13. What falls, and where

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 118 | **Each way of playing has its own tables, odds and things**, so that none is skipped | `A/drop-tables-ideal.md` 1, owner | tables per source, `Drops/*` (2,905 lines); built+tested; `CreatureKillLootSource` uncalled | contracts give gear, wild creatures give parts, peddlers what you barter, land gives moon caps and star iron | KEPT in spirit |
| 119 | Lowest odds that may be written: 1 in a million, tunable | same, owner | `DropRateFloor.cs`; built+tested | whole percents only (`draw.Chance(int)`) | LOST |
| 120 | 5% for each kill that anything drops, apart from which rung | ideal D38, owner | `T/item-drop-volume.v1.json`; built, uncalled | no gear from a kill; a captain wears what the contract promises | OVERRULED, by my reading, by "nothing falls from the sky" and "what can be won is on their backs" (legion.md 1, nomad-band.md 4) |
| 121 | How many drop grows straight with the power index; how good by the content | ideal D18, owner | `DropVolume.cs`; built+tested | always three, one may be taken | LOST |
| 122 | **Luck is not steered**: only the body type leans to who marches (never under a sixth for others); place, rung and affixes never; finds may be useless to you, for somebody you do not have yet | ssot-generation 3.3, 4.5; ratified | frame weights deferred, rest built | `DropMaker.Helps`: nothing is offered that would not help this hero now, 24 tries; half the weapons are of the kind you hold | WEAKENED: turned into its opposite; with 5 people wearing gear it is also wrong for four of them |
| 123 | Bad-luck counters in sight: heirloom sure after 43 items, sunwoven from 83 on likelier and sure at 221; top rung has a sure source; every n-th small drop is at least grafted | ssot-rarity 3.8; `T/item-drop-volume.v1.json` | `LootPity.cs`; built+tested | fabled once, at the third win | OWED (keepverse-world.md 8: "belongs to contract loot") |
| 124 | Bosses give at least one thing and better pools; rooms shift rungs up | ssot-generation 3.5; drop-tables B6, B7 | `Delve/Loot/RarityShift.cs`; built+tested | contracts: Bold is at least wrought | WEAKENED |
| 125 | Player should look at all drops and keep a fifth to a third | ssot-generation 3.7 | report | one of three kept, rest gone | KEPT in another form |
| 126 | Three kinds of thing kept for later: unique things of world events, things of a boss fought by four parties, things of the void beast | species-craft "Reserved", owner 2026-09-13 | never | none | LOST (the reservation) |

## 14. Carrying and keeping

| # | Decision | Source, who | Old code | New game today | State |
|---|---|---|---|---|---|
| 127 | One store for all of the player's people; free to pass around; no binding | ideal D5, owner; `A/item/ssot-inventory.md` 2.3, 3.3 | built+tested | `RunState.Bag`, one for all | KEPT |
| 128 | **A legion carries a list limited by places and by weight, summed from its troops** | `A/scoped-inventory-hierarchy-ideal.md` 1, owner 2026-09-13 | `T/scoped-inventory.v1.json` (50 and 2 a body); built | `Keepverse.Band` load and slots, spare gear has both | KEPT |
| 129 | At home without limit; a managing game later | ideal D5, owner | built | everything travels; nothing stays at home | OVERRULED by the nomad age (no land) |
| 130 | Plain gear is a count, rolled gear a thing of its own, so a large roster is dressed without hundreds of choices | ssot-inventory 2.2; ratified | built+tested | every piece is a thing | LOST; legion gear (132) does it for stacks |
| 131 | Lock, sets of clothes saved by name, warnings before the best is given away | ssot-inventory 3.5, 5.7 | `SalvageGuards.cs`, loadouts; built+tested | none; "make it even" may put spare gear on the scale | LOST |
| 132 | **Gear for stacks**: weapon, armour, kit; fixed, no rolls, sets or sockets, weaker than a person's; counted; works only when every body has it; the fallen take theirs along | `A/legion-build/spec-legion-equipment.md`, owner L5 | never | none | OWED (legion-sources.md 1, wave L6) |
| 133 | Made in Workshop, Armory, Foundry, tier by building; short of goods it may use the bank | same 7, 7a, owner | never | - | OWED (frozen, legion-debt.md; camp makes it instead) |
| 134 | Pack of a party as a grid of 4 x 10, things have shapes, what does not fit is left | ✝`party-dungeon/spec-loot-pack.md`, owner 2026-09-05 | `C/Delve/Pack/*` (838 lines); built+tested | nomad-band.md 7: "not a grid to puzzle in" | OVERRULED for the road; buried with the delve |
| 135 | One hidden number for an item: strength by what it does; cost and rarity kept apart | `C/Items/Power/*`; `A/item/decision-d3-cost-rarity-rebase.md` | built+tested | `worth` by rarity and level only (`band.json` `spareGear`), blind to affixes | WEAKENED: law 5 asks for one number |
| 136 | A find of a far deeper land beats an old treasure: a full investment lasts less than one land. Measured and accepted | ideal 2h.3 | report | same by level curve | KEPT |

## Conflicts only the owner can settle

1. **May an item give aptitudes?** Yes, from high rungs (ideal D8, owner, 2026-09-03). Never (ssot-requirements 4, 2026-09-09, a lane document). "Experience buys aptitudes and nothing else" (AGENTS law 5, newest) speaks of experience, not of gear. legion.md 2 already speaks of a belt with leadership.
2. **May making things better fail?** Old: a chance that falls from +9 on, a level lost from +17, a repair that destroys in 10%, and helpers that make it sure (R-G1, D1, owner). New: "no dice, the result is shown first" for gear that climbs (keepverse-world.md 3.5). The ban on dice in a fight does not decide this.
3. **Does the body limit gear?** Frames and the hybrid rule (owner D3, D11) stand against "any species may be hero", which says nothing about what fits it. Today a Gryphon wears plate.
4. **Gear of the dead:** it lies there, decays over about 112 days and can be fetched (owner, 2026-09-13), or the next captain wears it (legion.md 13, L3; the lead's, built on branch `bond`).
5. **From which rung are there uniques?** From the third on (ssot-uniques 4.6), or only the top three (party-dungeon decision 13, later). With few, hand-made records the first fits better; that is an opinion.
6. **Smart finds:** old "luck is never steered, and a find may be for somebody you do not have yet" (ratified, not an owner's quote) against today's "nothing is offered that does not help the hero".
7. **Whom does a carried charm reach** now that one hero, four commanders and eight stacks march? Old: each deployed actor by itself (D33).

## Needs first

- **15 places** before: off hand, rings, belt and consumables, the `standard`, sets of 5, 10 or 15, sockets by place. Blocked by the closed `GearSlot` (`N/Content/Words.cs`), `WornView(Weapon, Armour, Charm)` (`N/Views/CampPages.cs:98, 121`),
  `Person.WornWith` (one item for a place, no reserve for two hands), `band.json` `spareGear` by place (`Keepverse.Band/BandTuning.cs:42`), and `DropMaker.Table`/`Peddlers.Stocked`, which make one item for each place.
- **Unique apart from rarity**, then **ten rungs**: `enum Rarity` in `Words.cs`; `DropMaker.Make` counts `rarity++` and knows `Wrought` and `Fabled` by name; `Tuning.DropTuning` has two odds; `BandTuning.cs:44` prices by enum. `Roster.Rung` already has the ten and can be shared.
- **A value that rolls** before reroll, temper, roll quality, overlap, and unique bands: `Item` keeps affix ids only (`N/Build/Build.cs`, record `Item`); it needs tier and value (or a seed) for each affix, and a save version. `GearContributor.cs:16-19` works out the tier from the level.
- **An item that changes** (a list of what was done to it) before enhance, promote, sockets, wear: same record. `CompendiumPart.Make` and `SetPart` replace or count beside the item today; set steps belong to the player, not the pieces.
- Triggers from sets, gems, words, charms: battle looks rules up only in what the content brings; `SetPart.cs:57` refuses them for that reason.
- Six elements with ring and pairs (combat-depth-debt.md) before resonances; 12 aptitudes (L5) before Strains, Splices, build sets and demands by share; pools (nomad B2, combat debt) before upkeep and girdle; `bond` (L3) before gear of the dead; ordering: prefix / suffix needs more triggers than the 9 moments and 8 effects, both closed enums.
- Several wearers: `DropMaker.Helps`, `CompendiumPart` (makes for the hero, looks only at hero and bag) and `SetPart.Feed` (hero must wear it) ask only the hero.
- No common resource (law 5): every operation needs its own goods before it can return. Parts of the species an item is made of fit made things; found things have no such source yet.

## Traps

- Counting pieces of a set at the top step only: Diablo 3 (ssot-sets 3.2). The new all-or-nothing set of two is harmless only while it has two pieces.
- Enhancing by a straight percentage turned the top of the rarity ladder round; the slowing curve is the repair (ideal 2g 0c). Do not copy `scalarPerLevelMilli` alone.
- Low-rarity base + word may be worth 35 to 75% of a body: never measured (ideal 2g "Watch").
- 102 words, but only two places hold four sockets, so 88 are useless to any one build (ideal 2h.3). The eight-socket ruling came after; measure again.
- A charm bound to "the player" strengthened the enemy too (ideal D33, 2g.1).
- Protection was a checkbox nobody paid for (✝spec-craft-assurance, Design 3). One payment, in one step with its effect.
- Two kinds of random: the value of a bad-luck counter must place the tier, not bend the odds, or the overlap breaks (ideal D31).
- Written and never wired: demands, activation, charm binding, frame mix, pity of crafts, kill drops. 95 of 109 affix families could never drop because their weight was missing (`A/item-content/spec-affix-draw-coverage.md`).
- Hundreds of generated records: 945 set files, 954 charms. The owner wants few and deep.
- An upgrade that raises the demand beyond its owner is a downgrade (gear-climb, Diablo 2).
- Old materials (`sunpetal`) name plants and zombies; take rules, not records.

## Port (pure or nearly so; lines)

| File | Lines | Note |
|---|---|---|
| `C/Items/RarityLadder.cs`, `RarityOverlapSimulator.cs`, `IlvlTierLadder.cs` | 254 | ladder, overlap check, tier window |
| `C/Items/Mutation/EnhancePolicy.cs`, `EnhancementTuning.cs`, `MilestoneTrack.cs`, `TransferPolicy.cs`, `CraftPityCounter.cs`, `RerollPolicy.cs`, `ItemUpgradePolicy.cs` | 1,087 | rules without store |
| `C/Items/Materials/CraftRiskPolicy.cs`, `RepairPolicy.cs`, `SalvagePolicy.cs` | 241 | prices must change (law 5) |
| `C/Items/Thresholds/SetEvaluator.cs`, `ThresholdEvaluator.cs`, `CharmResonance.cs`, `CharmPouchGate.cs` | 832 | one machine for sets, charms, frame mix |
| `C/Items/Sockets/ComboMatcher.cs`, `SocketGeometry.cs`, `ResonanceGenerator.cs`, `StrainSpliceGrid.cs`, `SetExclusivityValidator.cs`, `CombinationEvaluator.cs` | 979 | elements and aptitudes by id |
| `C/Items/Requirements/RequirementProfileResolver.cs`, `SetRequirementReconciler.cs`, trial evaluators | 676 | never met a real game |
| `C/Items/Activation/*` | 827 | take the three states and the health latch; the keys belong to the old hosts |
| `C/Items/Drops/LootPity.cs`, `DropRateFloor.cs`, `DropVolume.cs`, `DropTableModel.cs` | 681 | |
| `C/Items/Uniques/UniqueBudget.cs`, `UniqueParityMetric.cs`, `UniqueValidator.cs` | 621 | checks at load |
| `D/RpgStore.{CorpseCache,CacheDecay,CacheRetrieval}.cs` | 1,146 | rules only, listed in legion-sources.md 2 |

Tests: `gk-core/tests/FusionRpg.Core.Items.Tests`, 1,179 test methods.

## Not read

- Read in full or nearly: item-ideal 1-2060, and the core sections of ssot-equip-slots, rarity, affixes, sockets, sets, charms, enhancement, reroll, materials-crafting, generation, uniques, consumables, granted-actions, requirements, inventory; gear-climb; most of species-craft; the gear parts of deployment-hierarchy.
- By heading or search only: item-map, species-gear-chain-map, decision-d1 to d4, ssot-presentation, ssot-item-categories, scoped-inventory, drop-tables from section 5 on, crafting-coverage-engine, spec-set-charm-gen, decisions/*.md (rows cut at 1,500 characters).
- Not opened: item/build-log, entry-shapes, enrichment-contract, seed-contract, spec-affix-legality, spec-base-types, spec-slot-roles, item/review, item-seedgen, most module specs of species-gear-chain, most ✝ item specs, the 100+ tuning notes.
- Old code was checked by name, callers and tuning, not read line by line; no test was run. Branches `bond` and `fusion` were looked at only for gear of the dead and sets.

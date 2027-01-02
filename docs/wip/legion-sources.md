# Where the legion comes from: old mechanisms and old code

Written 2027-01-01 after six independent audits of [legion.md](legion.md). Read this before building a wave: **look here first, build second.**
Nothing is dropped unless it is too tangled to fit, a duplicate, or outdated by a newer decision of the owner; the last table says which. Delete
this file together with legion.md.

`C` is `gk-core/src/FusionRpg.Core`, `D` is `gk-core/src/FusionRpg.Data/Sqlite`, `T` is `gk-core/data/tuning`, `A` is `docs/architecture`.
**Specs marked ✝ were deleted in commit `69a91de`** because their code exists. Read them with `git show 69a91de^:docs/architecture/<path>`.

## 1. Mechanisms, and the details the plan needs

| Mechanism | Decided in | State of the old code | Details that must not be lost | Wave |
|---|---|---|---|---|
| Stack of bodies, wounds on the front one | `A/legion-build-map.md` 2 | built, tested | **Healing mends bodies and never raises the dead.** The new game's `Heal` raises them today | L1, done |
| Member settlement | `A/deployment-hierarchy-ideal.md` | built, tested | Home, recovering or gone, decided once after a fight | W1 and L3, done |
| Rout | `C/World/Turn/BattleApplication.cs` | built, tested | A beaten legion falls back the way it came and loses a day. Withdrawing is not rout | map plan |
| Altar | ✝ `creatures/spec-creature-summoning.md` | built, tested | Ten rarities; sure Heirloom by 25, Sunwoven by 55, ramp from 41; ten at once with a floor; a rite leaning to one element, which turns with time; shining one in 64. It gave individuals only: how a call yields bodies is new | L2, done |
| Traits | ✝ `creatures/spec-creature-core.md` | built, tested | 14 kinds; 1 to 3 by rarity; rolled at the call from the species' own pool | L2, done with five kinds; the other nine when depth.md V2 to V5 bring what they need |
| Capture in a fight | `A/party-dungeon-ideal.md` 1443-1466 | formula built and tested, gate shut | Seal, band of health, threat, statuses, likelier after each failed try; some species only come this way. No dice in a fight, so the draw is after it | L3, done: the seal, the chance told before the blow, drawn after the fight. Species that only come this way: a matter of the pack, none yet |
| Wild ones who join, talk, offers, moods | ✝ `party-dungeon/spec-wild-room.md` | built, tested, never called | The map plan takes them; a stack that left a legion uses the same table | map plan |
| Pact | ✝ `creatures/spec-creature-contracts.md` | built, tested | 0 to 1000, five ranks, under 200 it refuses to march; win +15, loss -10, ritual +100; five characters, each with its own gain, decay **and** upkeep; places at a rising price; released freely | L3, done. A ritual only mends now, for trust that is bought would be souls for strength |
| Loyalty that cools | the same | built, tested | By real days then. Here a **day on the map without food** is the day that cools it, never under the floor, so the characters keep all three rates | L3, done: `GameTable.Starved`; nomad-band.md B2 calls it |
| Patron | ✝ `creatures/spec-patron-creature.md` | built, tested | The first is free, a change costs 100; half as much defence as power; half again for a second element; grows with rarity, star and level; changes from the next fight; cannot be given to a fusion; **does not fight while it is patron** | L3, done |
| Wounds in tiers | `A/deployment-hierarchy/spec-injury-tiers.md` | flat recovery and a soul ritual built | Tier by the share of health lost; a wound may not block its own healing; worsens by counted days; a ritual skips the wait | L3, done, counted in nights |
| Gear of the dead | `A/deployment-hierarchy-ideal.md` 265-286 | **built, tested:** `D/RpgStore.CorpseCache.cs`, `CacheDecay`, `CacheRetrieval` | What may fall is fixed when the legion sets out; it decays by days; another legion can fetch it; out of reach it can still be sent for | L3, done for contracts: the next captain wears it. On the land it lies there, decays and can be fetched: map plan |
| Fusion | ✝ `creatures/spec-creature-fusion.md`; `A/creature-mechanism-gaps-ideal.md` 3.4 | built, tested | **Picks: as many as the result has places for traits (1, 2 or 3), each priced by the rarity it comes from, 150 to 1000 souls** (owner, 2026-09-07; the older "choose one" is outdated). Stars to 6, 8 or 10 by rarity; star n burns n+1. Recipe book: inputs show once both are known. Lock; lineage | L4, done; picks and rising ask for goods, not souls (owner, 2027-01-02) |
| Species' share of aptitudes, auto-assign | `A/species-progression-ideal.md` 539-574 | built, tested | One vector: it is the share for leadership **and** the default way points are spent | One actor, done; over twelve by depth.md V1 |
| Presets and draft of points | `gk-web/web/fusion-rpg-web/src/features/aptitudes`, `hooks/useAllocationDraft.ts` | shipped, tested | Own presets, six ways to auto-assign, a draft that can be taken back | depth.md V1 |
| Points and respec | `T/character-attributes.v1.json`; `A/class-system-ideal.md` 1935-1946 | built, tested | 12 at creation and 3 a level. Respec is always possible and **always priced**, dearer each time: with leadership a free one would refit the build before every fight | The price is done (L5); points by depth.md V1 |
| Five skill places | `A/action-ideal.md` 40 | `C/Actions/Loadout/LoadoutSet.cs`, tested | Chosen in camp, fixed for the run. The new game has none: a hero carries all ten skills | L5, done |
| Aura | `A/aura-skill-ideal.md`, `A/decisions/combat.md` | built, tested | Grows with the owner's own scores and the aura's rung; never feeds a score; costs a pool while on. Its limits were lifted on 2027-01-01 | depth.md V5 |
| Stack experience | `A/creature-scope-ideal.md` 7; `A/gameplay-tiers-ideal.md` 159 | never built | Starts at level 1; joining averages it | L2, done |
| Species tree, two paths, survivors | `A/creature-scope-ideal.md` 5 to 8 | species points built; the rest never | Path change priced like a respec; survivors by bands of health, like capture | L6: two paths and survivors done; the tree of a species by depth.md V8 |
| Legion gear | `A/legion-build/spec-legion-equipment.md` | never built | Three places; fixed pieces in tiers; **counts only when the whole stack has it** ("28 of 30, not working yet"); the fallen take theirs with them | L6, done, made of goods in camp for want of a workshop |
| Cohesion, traditions, doctrine, standard | `A/legion-build/spec-legion-*.md` | never built | One stray body does not break cohesion; six facts make traditions, ranks without a top; doctrine has one of four prices (march, hunger, sight, load) and an upkeep in goods; **standard and traditions reset when the legion is routed or disbanded** (owner, L2 of 2026-09-19) | L7: standard done; doctrine is what it is cut for, traditions are its ribbons, for only auras and items make troops stronger. Cohesion is in the last table. Hunger and sight as prices of a pattern: when nomad-band.md and the map have channels for them |
| Standing orders, escort | `A/legion-build/spec-standing-orders.md`, `spec-escort-stance.md` | stances built, orders never | A given order wins over a standing one; a blocked order waits; an escort never outruns its charge | map plan |
| War machines; creatures on two hexes | owner, 2026-09; `legion.md` 1 and 6 | never built | Machines stand outside the 13 places; nothing may assume one hex for an actor | depth.md V9 |
| Ten rungs each of threat, rarity, rank | `T/creature-threat.v2.json`, `T/creature-rank.v1.json` | built, tested | Rank is read from threat and rarity and may open gates, never a strength | One actor: rarity and tier done; threat and rank as names and gates: depth.md V9 |

## 2. Old code: move, port or rebuild

**Move** is one copy, lowered into a new library that both engines reference; `FusionRpg.Core` already stands on `Keepverse.Actor` the same way.
**Port** is the algorithm with new types. An auditor compiled the altar, pact, fusion and star files outside the old engine without a change, apart from
one stub, and ran 200,000 calls: the sure Heirloom came by 25 and the longest wait for a Sunwoven was 53.

| Code | Lines | Verdict | Why |
|---|---|---|---|
| `C/Battle/StackArithmetic.cs`, `StackBody.cs` | 73 | move | Pure. Pool to bodies and back; the rule of healing |
| `C/Creatures/SummonRoller.cs`, `SummoningTuning.cs`, `SummonBannerCatalog.cs` | 386 | port, done in `Keepverse.Roster/Calling.cs` | The same rule over ten rungs and any pool; the old engine keeps its copy, for its pool is the PvZ species. The rite turns with the contracts, and with days once the map has them |
| `C/Creatures/Contracts/*` | 336 | move | Whole numbers only. Days come from the map; the character is drawn from the seed, not from a random id |
| `C/Creatures/Fusion/StarPolicy.cs`, `FusionTuning.cs`, `FusionRoller.cs` | 369 | move | A small port in place of the PvZ species record |
| `C/Creatures/Fusion/CreatureRecipeCatalog.cs` | 462 | move matching and reading | The generator serves 759 recipes; ten species want a handful by hand, in the same shape |
| `C/Creatures/CreatureRarity*.cs`, `CreatureRank*.cs` | 351 | move | The two ladders, nothing else in them |
| `C/Creatures/CreatureTraitCatalog.cs` | 41 | port as records | Ids and sentences |
| `C/Creatures/Patron/PatronPolicy.cs` | 99 | port the flat part | The rest reads the old power ladder |
| `C/Creatures/SoulEarnPolicy.cs` | 108 | rebuild, a few lines | Souls are now the price of the fallen |
| `D/RpgStore.{Summons,Fusion,Contracts,Patron,Souls,Creatures}.cs` | 2,767 | port the refusals and their order | They are the real rules; the SQL stays behind |
| `C/Battle/Attrition/MemberSettlement.cs` | 148 | port | Outcome after a fight; the delve's inputs stay behind |
| `D/RpgStore.CorpseCache*.cs`, `CacheDecay*.cs`, `CacheRetrieval.cs` | about 1,100 | port the rules | One random stream for each cache, day and item; moved, never copied |
| `C/Battle/Capture/CaptureAction.cs` | 145 | move the formula | Drawn after the fight |
| `C/Delve/Wild/*` | 580 | move with tuning handed in | Map plan |
| `C/Stats/Aptitudes/RespecPolicy.cs`, `C/PassiveTree/State/TreeRespecPolicy.cs` | 167 | move | Pure price |
| `C/Actions/Loadout/LoadoutSet.cs` | 107 | move | Pure check |
| `C/Actors/Contributors.cs` `AurasGiver`, `C/Aura/AuraMagnitude.cs` | 90 | port, move | **On the same hub already:** reads each ally's own saved scores, so no actor resolves another. To add: who owns the aura, and change during a fight |
| `T/aura-content.v1.json`, `T/aptitude-catalog.v1.json` | - | move as records | Channel names are mapped; the loader must accept minus rows |
| `C/Actions/Cost/ResourcePoolState.cs`, `CostLedger.cs` | 362 | move, port | nomad-band.md. "Check all, then pay all" |
| `C/Creatures/Generation/SpeciesBuildPlanner.cs`, `C/Stats/Aptitudes/SpeciesAllocation.cs` | 328 | port, move the rounding | Share vectors that add up to 1000 |
| `C/World/Turn/BattleApplication.cs` `FallBack` | 40 | port | Map plan |
| Old client: `rosterSplit`, `contractView`, `fusionView`, `useAllocationDraft`, `outlinerModel` with their tests | about 430 | port the logic | Pure rules in TypeScript. The pages are React and Tailwind and the new client is not, so looks are made anew |
| Standard, traditions, doctrine, cohesion, legion gear, standing orders, stack experience, two paths | 0 | **build from the specs** | No source was found. The specs are detailed; do not design again |

**Do not move** `CreatureSpeciesDef`: it demands a side of plant or zombie and a PvZ type number. Random numbers: `SeededRng` and `RandomStream` do one
job; keep one, in `Keepverse.Kernel`.

## 3. Not taken, and the reason

| Not taken | Reason | Kind |
|---|---|---|
| One aura at a time, equal ones do not add | Owner, 2027-01-01: nothing is forbidden, it is a sum | outdated |
| One commander for a legion; no limit on legions | 1 + 4, and at most 10 split off | outdated |
| A leader's points that reach the troops by themselves (`A/aura-skill-ideal.md` 4.5, ruling R4; `Command` in the new game) | Owner, 2027-01-01: no buff out of nothing, the aura does that work | outdated |
| Bearers as a role | Anyone can carry | outdated |
| Loyalty that cools by real days | Owner's goal for summoning, rule 5: no punishment for not playing, no real time. The cooling stays, by days without food | outdated clock |
| Daily tribute in souls | Food on the road is the same burden; two would be a duplicate | duplicate |
| Souls for a discovery, a milestone, a win or a loss as such | Owner: nothing falls from the sky. **The codex itself stays** | outdated |
| Cohesion: a legion of one element gains, one of three loses | Owner, 2027-01-01: no buff out of nothing; only auras and items make anyone stronger | outdated |
| Weekly recruits, raising, loam supply, workshops, garrisons, wardens, caravans, sector storage | They need land; frozen in legion-debt.md | frozen |
| Experience scaled by the old power ladder | The new game has no such ladder | does not fit |

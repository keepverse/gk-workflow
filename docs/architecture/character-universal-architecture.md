# Universal character & one ActorSheet — architecture

**Status:** Owner ruling 2026-12-30. Wave 1 (standalone host) and **W2A absolute-number backend are implemented** (CP2A re-audit PASS WITH NOTES (no P0/P1)); **Q1–Q5 all decided 2026-12-30**; W2/W2B–W7 planned. **Master plan / task register:** [actor-engine-master-plan.md](actor-engine-master-plan.md).
Plan summary: [character-universal-plan.md](character-universal-plan.md).
**Supersedes:** [studio-sheet-ui.md](studio-sheet-ui.md), [studio-sheet-contract.md](studio-sheet-contract.md),
and the 2026-12-30 "Studio named-actor sheet UI" decision row.

This is the architecture an independent audit reads against. It states the rules, module ownership,
dependency direction, pattern intent and content bindings. "Target" means recorded decision, not yet
necessarily running code.

---

## 1. Problem it removes

1. **Two character stores/engines for one word.** `UniqueActor` (specimen / commander, read through the
   old aptitude-share/`P(Θ)` numbers) and `StudioNamedActorSheet` (`rpg_studio_sheets`, `StudioSheetEngine`,
   `/api/studio/sessions/{id}/sheets*`, a 2-tab panel). **The separate store/engine/UI is the fragmentation
   defect.** The Studio sheet's **twelve absolute-attribute number model is the owner-chosen model**
   (Q1 decided 2026-12-30) and must move into the Keepverse backend; the aptitude-share number model is
   superseded for the character (see §2.1).
2. **Contexts mint their own actor state.** A freshly created character had no durable `UniqueActor`
   identity; campaign, combat and party references were not pointers to one character. The Studio session
   was an id (`pc:{session}`) without a character record.
3. **A split screen read.** `ActorPanel` reads `GET /api/actors/{id}/sheet` for Condition / Derived /
   Shield, while Elements / Kit / Paths read an `ActorView` whose six fields are permanently `pending`
   (`contract/adapt.ts`), Status reads only the catalog, the roster reads `/api/unique/actors` (no
   profile/name), and commander rows never call `/sheet`.
4. **Generated content without a character path.** Content exists in seedsmith/generator output and
   catalogs, but several kinds never reach an actor, never affect `ActorHub`, and never appear on the sheet.
5. **A sheet that cannot stand alone.** `ActorPanel` is a controlled Dialog whose actor must be fetched and
   adapted by a page (LawnPage / CommandersLayer); there is no route, no `?actor=` entry, and Esc depends on
   AppShell's global keymap. The Studio host had to build its own host and its own sheet instead.

---

## 2. Rules (binding, from the owner ruling)

| Rule | Statement |
|---|---|
| **R1 One identity** | `UniqueActor` (+ `CreatureProfile` row and per-actor records) is the only durable character identity, addressed by `instanceId`. Creation, preset start, campaign, combat, party, lawn, commander, patron, Studio session — every context references the same row through a binding. Context is never a second actor kind, a second stat store, or a second table. General creatures (troop stacks) stay non-character. |
| **R2 One compose gate** | Every number an actor has comes from `ActorHub` and its registered `IActorStatSubsystem` / atom contributors ([actor-hub-ssot.md](actor-hub-ssot.md)). No second composer, no per-profile fold, no private derived maths in an endpoint or a UI fold. |
| **R3 One read model** | `GET /api/actors/{instanceId}/sheet` is the character read: identity + profile content + progression + aptitudes + ActorHub derived + pools + live statuses + shields + equipment/loadout + actions/auras + passive-tree summary + role/context. UI never fabricates a missing field with a client-side pending adapter when the projection can carry it. |
| **R4 One GUI** | `ActorPanel` (alias `ActorSheet`) is the only sheet and the eight catalog tabs are its only tabs. `ActorSheetStandalone` is the self-loading host: `actorId` in → actor + `/sheet` fetched → sheet out. It works inside any stage/layer and outside `AppShell`; `?actor=<instanceId>` is the standalone/embed entry. Every caller opens this host instead of re-adapting a private actor state. |
| **R5 One content path** | Every content kind declares how it binds to a character and where it surfaces. Generated content with no declared binding fails the content gate instead of shipping as dead data. |

### 2.1 Character numbers — absolute attributes (Q1 decided 2026-12-30)

**Owner direction — read with Studio ADR-0048/0049/0050/0055:** Keepverse is the RPG source of truth, and a
character's numbers are **twelve absolute attributes**, not aptitude share. My earlier recommendation
("Keepverse aptitude shares survive") was wrong; the correction stands:

- **Attributes:** Might, Fortitude, Vigor, Onslaught, Agility, Composure, Pierce, Focus, Bulwark,
  Retribution, Precision, Ferocity. Postures Force/Finesse/Bastion stay names, not fields. Each starts at 1.
- **Points:** creation allocates 12; each level grants 3; level `L` has `12 + 3×(L−1)` allocated on top of
the base 1s. No share percent is read.
- **Level/XP/HP:** newbie curve levels 1–20 (`xp-newbie.v1.json`: 100/150/200/…/3000); HP
  `hpBase 20 + hpPerVigor 2 × Vigor`. Full curve to level 300 stays open.
- **Contest:** `contestLevel = rpgLevel + 5 × stageIndex`; slope **11**:
  `accuracy = 220 + 11×contestLevel + Precision`, `dodge = 11×contestLevel + Agility`,
  `hit = sigmoid((accuracy − dodge)/100)` (same-level ~90%); `critRate = 11×contestLevel + Ferocity`,
  `critResist = 11×contestLevel + 250 + Composure` (same-level ~7.6%); save/status use the same slope 11.
- **Magnitude/contest read absolute scores; Keepverse `P(Θ)` is not multiplied on top.** Aptitude share is
  not the character number model (the old share read is legacy trail; share may only display as build
  identity, never be read — see decisions `progression.md` Class system row, amended).
- **Keepverse backend (`gk-core`) must change:** absolute scores, one sheet, slope 11, PC/NPC actors, and
  `BattleEngine` on that sheet (ADR-0048 consequences). The existing Studio absolute-rule implementation
  (`StudioSheetContest`, `StudioSheetTuning` `studio-sheet.v1.json`, `StudioNamedActorSubsystem`,
  `gk-data/packs/keepverse/content/sheet/{attributes,pc-preset,hp-rule,xp-newbie}.json`) is the reference
  semantics to promote into canonical Keepverse backend/content — not a Studio artifact to delete. **W2A built
  the canonical `AbsoluteAttributesSubsystem` wiring all 12 attributes** (Might→power.omni, Fortitude→defense.omni,
  Vigor→hp max, Onslaught→block/parry break+reflect-resist, Agility→dodge, Composure→crit resist, Pierce→penetration/shield pen,
  Focus→qi max+cooldowns, Bulwark→parry/block rate+strength, Retribution→reflect rate/damage, Precision→accuracy,
  Ferocity→crit rate/damage) and `BattleRuleset`/WebMatchService/WorldTurn compose read absolute scores; the old Studio
  reference subsystem still wires 7/12 until W5 deletes it — it is not an authority.
- **Tasks:** W2A `AE-2A.1`–`AE-2A.4` in [actor-engine-master-plan.md](actor-engine-master-plan.md) and
  [tasks/actor-engine-todo.md](../../tasks/actor-engine-todo.md).

### 2.2 Aura — data-driven actor toggle skill (Q2 decided 2026-12-30)

**Owner decision Q2:** an aura is an industry-standard **data-driven toggle/passive skill owned by a character**;
the old player-scope runtime/implementation is rejected and re-implemented in W2B.

- **Definition is content data**, not a C# array: id, name/icon/reading, grant/contest atom container
  (`world-buff.*`/skill container), upkeep `PerTick` cost, scope (who/where — side-wide via
  `Battlefield × Ally` scope), slot/max-active/exclusivity rules, scaling from level/rung + absolute
  attribute scores (Q1). The twelve aptitude auras (including Focus/Retribution) are authored rows/data;
  no `if (aura == Focus)`-style branches.
- **Owned by the actor:** 1 of the actor's 5 skill slots, active toggle persisted per `instanceId`
  (commander/patron aura belongs to the role-holding actor, not a player-scope cache); active state
  survives reopen.
- **One effect path:** active aura → grant with scope → atoms / `ActorHub` contributors → sheet
  Derived/Standing AND battle/lawn read the same contributions with `aura:{id}`-style source ids; no
  parallel battle-scoped ledger path. `world-buff`/skill container must be readable by the one delivery
  path, not left unreachable.
- **Magnitude** reads absolute attribute scores + level/rung — never aptitude share and never multiplies
  `P(Θ)`.
- **Sheet/gate:** Kit/Actions tab shows the actor's equipped auras, active state, upkeep and toggles
  through the owning gate; toggle validates equipped/max-active/cost and invalidates `/sheet`.
- **Rejected/superseded:** player-scope RAM runtime `/api/aura-runtime/{playerId}` (keyed `playerId`,
  `OwnerKind.Player` bindings), hardcoded `AuraContentCatalog` 12-row static array (grant/contest
  channels, Focus reversed, Retribution unbacked), never-authored `world-buff.aura-*` containers,
  `ActiveCommanderAura`/`BattleDerivedModifierLedger` parallel path, `AuraMagnitude` `k(rung)·share^γ·P(Θ)`,
  RAM-only active state, and the `LoadoutEndpoints` aura special-case.
- **Tasks:** W2B `AE-2B.1`–`AE-2B.5` in [actor-engine-master-plan.md](actor-engine-master-plan.md) and
  [tasks/actor-engine-todo.md](../../tasks/actor-engine-todo.md); decision row `decisions/combat.md`
  "Aura — data-driven actor toggle skill (2026-12-30)".

---

## 3. Domain model (target)

### 3.1 Character aggregate (identity, durable)

```text
UniqueActor (instanceId, side, typeId, phase, level, xp, revision, …)   ← one row per character
  ├─ absolute attribute scores (12 ids, base 1; 12 creation + 3/level points; no share read)
  ├─ HP current/max + XP (pack HP rule / newbie XP curve)
  ├─ CreatureProfile (speciesId, rarity, rank, variant, elements, traits, origin, nickname, star, promoted)
  │    — optional for a PC/NPC actor without a species; required for creatures
  ├─ equipment assignments + item instances (bound atoms)
  ├─ action loadout + aura runtime / active auras
  ├─ passive tree nodes (per-actor layer)
  └─ role bindings: commander role · patron · contract
```

All of these are keyed by `instanceId`. `phase` (Roster → Deploying → ActiveBound → Recovering → Retired) is
the one lifecycle FSM (`UniqueActorService`).

### 3.2 Context bindings (same actor, different places)

| Context | Binding (reference to `instanceId`) | Owner |
|---|---|---|
| New character / preset start | one creation record: `presetId` (species optional for PC/NPC + starting absolute scores + starting points + HP/XP + gear + actions) → new `UniqueActor` | `CharacterCreation` service (W4) |
| Campaign / world | campaign/world refs store `instanceId` + place; never a copy | world store |
| Combat (party/web/delve/legion) | party/battle member refs carry `instanceId`; battle resolves stats through `BattleHubCompose` → `ActorHub` | party/battle services |
| Lawn | `UniqueBindings` `instanceId ↔ ptr`; deploy binding (`match_key`) | MatchRuntime + `UniqueActorService` |
| Commander | `rpg_commander_role` row; directory stable id `commander:unique:{instanceId}` resolves to the actor | `UniqueCommanderSource` |
| Patron | patron binding | patron store |
| Studio Game Mode session | chat session ↔ character actor binding (session id → `instanceId`), stored by the character registry; not a second actor table | Studio bridge + `CharacterCreation` (W3/W4) |

Rule: a context may add a role row or a pointer; it may not add a field that redefines the character.

### 3.3 Read model — `ActorSheetView` (one projection, many sections)

The server projection (`ActorSheetProjection`, currently `UniqueActorHubCompose.ProjectSheet`) is a pure read
that fans in the aggregate + `ActorHub` + catalogs. Sections — each row states **built today** (audited
2026-12-30) vs **target**; built means running code, target means the wave that lands it:

```text
Identity:    instanceId, displayName, speciesId/speciesName, rarity, rank, variant, traits,
             elementPrimary/Secondary, origin, star, promoted, phase, roleLabel, level, xp, xpToNext
Progression: level, xp, xpToNext, HP current/max, unspent attribute points
Attributes:  twelve absolute scores (Might…Ferocity), base 1, creation 12 + 3/level, postures
Derived:     derived channel rows (displayName, reading, composeKind, value, unitClass, default, cap,
             renderState, contributions) — ActorHub output only
Resources:   resourcePools from resource-catalog (all ids, e.g. poise)
LiveState:   liveStatuses, shieldSummary, shieldLayers (Hot bag; empty = honest cold)
Equipment:   slots + item refs + compiled mods; loadout
Actions:     action loadout, auras (catalog + runtime)
Paths:       species bloodline vs shared corpus, owned tree nodes summary
Roles:       commander/patron, context labels (e.g. campaign name, party slot) — labels, not rules
```

| Section | Built today (2026-12-30) | Target |
|---|---|---|
| Identity | **built W2 (AE-2.4/2.2)**: displayName, speciesId/speciesName, rarity, rank, rankDisplayName, variant, origin, star, promoted, traits rows, elementTyping, phase, roleLabel, level/xp/xpToNext | keep |
| Progression | **built W2 (AE-2.4)**: level, xp, xpToNext, HP current/max, unspent attribute points | keep |
| Attributes | **built W2A/W2 (AE-2A.1–2A.4 + AE-2.4)**: canonical store + 12/12 ActorHub + `/sheet` `Attributes` (12 scores, base, creation points, per-level grants, total, unspent) | W3 Attributes tab UI |
| Derived | **built W2**: ActorHub channels + GG-49 contributions; traits read-time `trait:{id}` (AE-2.2), species-magnitude/equip source isolation (AE-2.1), aura `aura:{id}` bound atoms (AE-2B.3) | keep |
| Resources | **built W2**: resourcePools all catalog ids + sheet invalidation on owning writes/signals (AE-2.5) | keep |
| LiveState | built (liveStatuses, shieldSummary, shieldLayers from Hot bag) | keep |
| Equipment | **built W2 (AE-2.4)**: slots/refs/container ids, compiled mods JSON + Hub equipment mods, loadout from assignments | W3 Kit UI |
| Actions | **built W2/W2B**: actor-scoped action loadout via shared `ActorActionLoadout`; `Auras` section rows with authored data/state/upkeep/owning gate (AE-2.8); actor `/auras` enable/disable gate | W3 Actions UI uses projection |
| Paths | **built W2 (AE-2.4)**: species bloodline fields + owned tree summary via live tree state | W3 Paths UI |
| Roles | **partial W2 (AE-2.4)**: `Roles` section `RoleLabel`, `IsCommander`, `CommanderEmpireId`, current labels (commander) | campaign/battle/party/lawn/Studio context labels (W3 AE-3.8) |

Consumers depend on the sections they render; they do not re-query a second source for the same identity.

**Catalog files booted:** `Program.cs:98-116` boots `derived-stat-catalog.v3.json` and
`element-catalog.v2.json`; the web fixture compiles `derived-stat-catalog.v2.json` today (`actorSurfaceCatalog.ts`)
— drift recorded and fixed in W2 AE-2.6.

### 3.4 Command paths (no private writes)

| Action | Owning gate |
|---|---|
| Allocate unspent attribute points (creation 12 + 3/level) | `CharacterCreation` + absolute-attribute allocation gate (new owning gate, AE-2A/AE-4.1); old aptitude-share allocate/respec is legacy and not the unified actor path |
| Equip / unequip / loadout | equipment/item loadout services |
| Aura enable/disable, action loadout | aura runtime / action loadout services |
| Passive tree | passive-tree store/service |
| Lifecycle (deploy / retire / recover) | `UniqueActorService` FSM |
| Create from preset / blank | `CharacterCreation` (single creation owner) |

The sheet calls the owning gate; it never writes a sheet row, a stat field, or an actor copy.

---

## 4. Modules, responsibilities and dependency direction

```text
gk-web UI (ActorSheetStandalone host → ActorPanel → tabs + GUI-Lego recipes)
        │  reads: /api/actors/{id}/sheet, /api/unique/actors/{id}, /api/catalogs/*
        ▼
Server read/command surface (endpoints → ActorSheetProjection, owning gates)
        │  depends on
        ▼
Core (ActorHub compose · FSM rules · catalogs · content binding contracts · preset resolution)
        │  depends on
        ▼
Data (RpgStore: one repository per aggregate; SQL only here)
```

Content tuning catalogs are injected at the composition root (`Program.cs` / Injector); Core reads objects,
never files. UI imports the contract/DTO types, never Data/Core internals. Studio's `rpg-engine` consumes the
same server contract (client → `ActorSheetView` → its own projection); `rpg-ui` only embeds the host.
Marinara only proxies `/keepverse-menu/` + `/api/studio/*` on the same origin (CSP).

| Module | Owns | Does not own |
|---|---|---|
| `UniqueActor` store (`FusionRpg.Data`) | durable row, profile, FSM fields, equipment, loadout, tree, role bindings | stat composition, presentation |
| `UniqueActorService` | FSM transitions (deploy/bind/recover/retire) | UI actions, numbers |
| `ActorHub` | the one derived/stat fold | storage, HTTP, rendering |
| `ActorSheetProjection` (Server) | fan-in read model `ActorSheetView` | rules, writes, per-tab maths |
| `ActorSurface` catalogs | ids, names, order, icons, presentation tokens | balance numbers |
| `AbsoluteAttributes` subsystem (W2A) | twelve absolute scores → `ActorHub` channels + slope-11 contest/magnitude; no share/P(Θ) multiply | storage, presentation |
| `CharacterCreation` (W4) | blank / preset creation → one `UniqueActor` with absolute scores, points, HP, XP | a second actor store |
| `ActorSheetStandalone` (gk-web) | fetch actor + sheet by id, mount sheet, standalone lifecycle | stage layout, per-context layout |
| `ActorPanel` + tabs | render the read model; read-only folds; open commands | fetching actor state from a page, writing physics |
| `Studio Game Mode host` | embed the ActorSheet URL for the session actor; pass context label | redrawing sheet, its own actor store |
| `Studio rpg-engine` keepverse client | consume unified actor/sheet for game-view receipts | its own sheet store/engine |
| `Content binding gate` (W6) | require a binding + producer→actor→surface test per generated kind | content authoring itself |

---

## 5. SOLID and design-pattern intent (auditable)

- **S — Single responsibility.** Store persists; `ActorHub` composes; projection reads; host loads; panel
  renders; tabs fold view-models; catalogs label; creation creates. Each has one reason to change. A module
  that both persists and presents, or fetches and renders a second time, is a violation.
- **O — Open/closed.** New content: catalog row + content binding + registered `IActorStatSubsystem` / recipe
  piece. New context: a binding row + context label. Neither edits a `switch` over actor kinds, a per-context
  actor class, or the sheet body. New tab kind is a reviewed contract change (closed structural vocabulary).
- **L — Liskov.** Every context presents the same `ActorSheetView` semantics for the same actor id; a context
  or host cannot substitute a weaker DTO, a different id grammar, or a second "character" implementation.
- **I — Interface segregation.** The read model is sectioned; a consumer takes the section it renders, not
  the whole aggregate. Commands use the owning gate's port, not a sheet-wide write interface.
- **D — Dependency inversion.** UI depends on the HTTP read contract + catalogs; Core depends on
  `IActorStatSubsystem` / catalog injection; creation depends on the creation port, not a concrete store; Studio
  depends on the Keepverse contract, not the Keepverse web build's internals.

**Patterns the architecture uses (intended):** Repository (one `RpgStore` area per aggregate) · Read
Model / Projection (`ActorSheetProjection`) · Facade (`ActorSheetStandalone` host) · Registry/Strategy
(`ActorSurface` catalogs, `IActorStatSubsystem`, GUI-Lego recipes) · State machine (`UniqueActor` FSM,
the sheet's UI phase) · Factory (`CharacterCreation` from preset) · Adapter (Studio `rpg-engine` projection,
catalog loaders) · Composition root (`Program.cs`, `AppProviders`).

**Anti-patterns this architecture forbids:** a second actor store/engine; per-host `adaptActor`-style
pending adapters where the projection has data; per-tab direct entity fetches bypassing the projection; a
per-context actor fork (`StudioActor`); business rules in endpoint lambdas; content rows that reach no
actor; UI writing actor state outside the owning gate; an "immutable" copy of the actor for a context.

---

## 6. Content architecture and wiring gate

State column: **built** = reaches actor + sheet/runtime in running code today; **partial** = some path exists; **target** = recorded plan only (wave).

| Content kind | Producer → source | Binding record | Actor path | Sheet surface | Runtime consumer | State (built / target) |
|---|---|---|---|---|---|---|
| Species | seedsmith/generated → `gk-data/.../generated/creatures` → `CreatureSpeciesImport` → species store → `CreatureSpeciesCatalog` | `CreatureProfile.speciesId` | profile, species layers, type | Condition identity (species, elements) | `ActorHub` species layer subsystem | **built** (profile/species layer/identity); species layers not shown in full — target W2/W6 |
| Traits | seedsmith creature corpus → trait catalog; `profile.traitIds` | profile.traitIds | `TraitAtomSource` | Derived + sheet `Traits` rows | `ActorHub` | **built W2 AE-2.1/2.2**: read-time `BattleTraitSubsystem` contributor from profile traits; `Traits` rows on `/sheet`; deploy bindings no longer read (no double count); labels `trait:{id}` |
| Elements | element catalog + profile typing | profile elementPrimary/Secondary | element typing / matchup | Condition, Elements | element hub / combat | **partial**: Condition built from sheet; Elements tab reads pending `ActorView` — target W3 AE-3.1 |
| Items | item corpus/seedgen, item instances | `rpg_unique_equipment` assignment + item instance | bound atoms `equip:` | Kit | `ActorHub` / battle | **partial**: equip atoms compose; not on `/sheet`; Kit has no equipment — target W2/W3 |
| Actions / auras | action/aura corpus → authored `gk-core/data/tuning/aura-content.v1.json` (12 rows) | action loadout, actor-owned aura state (`rpg_unique_actor_auras`) + actor loadout | `aura:{id}` bound atoms via `ActorAuraContributions`/`AuraContributionReader`; actor `/api/actors/{id}/auras*` gate | Actions tab / sheet `Auras` rows | one ActorHub/scope path (sheet/battle/lawn-ready), side-wide Ally in battle | **built W2B AE-2B.1–2B.5 + AE-2.8**: data-driven catalog/loader, actor-owned persisted state, absolute-score magnitude, actor-scoped UI/gate, legacy player cache/route/special-case retired, guard R11 |
| Passives | passive-tree corpus | tree-node save rows | `TreeBoundAtoms` (player/actor layer) | Paths | `ActorHub` | **partial**: tree nodes compose; sheet Paths has no tree summary/species view — target W2/W3 |
| Effects / statuses | effect/status catalogs | runtime status instances / live bag | `IActorStatSubsystem` / status runtime | Condition, Derived, Status | Funnel / status runtime | **partial**: derived + live status on Condition built; Status tab catalog-only — target W2/W3 |
| Character numbers (attributes/points/HP/XP) | `gk-data/packs/keepverse/content/sheet/*` reference → canonical Keepverse tuning `character-attributes.v1.json`, `character-xp.v1.json` | absolute scores on the unified actor; `presetId` | `AbsoluteAttributes` subsystem in `ActorHub`; level/XP/HP rules | Attributes tab (12 scores + leftover), Condition HP/level/XP | contest/magnitude (slope 11), `BattleEngine` | **W2A built** (store+subsystem+slope-11+XP); DTO/UI surface target W2/W3; old Studio tuning reference still on disk until W5 |
| Presets | character preset content (species optional for PC/NPC + starting absolute allocation/points/HP/XP + gear + actions) | `presetId` resolved by `CharacterCreation` | new `UniqueActor` + absolute scores + starting records | create → Attributes / Kit | creation gate | **target** W4 AE-4.1/4.2 |

**Gate status: built 2026-12-30 (W6 AE-6.1/6.4, content-binding gate).** Today `seedsmith.metrics.content_completeness` is a
missing-field registry only (`Content/FieldMissing` / `ContentFieldStale`); the separate **content-binding gate** (`content-binding-registry.v1.json` + `check-content-bindings.py` + guard rule `content-binding`, 2026-12-30) covers producer→actor→sheet→runtime binding coverage
exists. The binding gate is a W6 deliverable: every generated content kind names a binding row and has a
producer→actor→surface→consumer test; an unbound kind fails naming the kind.

---

## 7. What "good" looks like for the audit (UX / game design standard)

Sources the audit applies: [game-gui-principles.md](game-gui-principles.md) (GG-1 stage+layers, GG-9 one home
per concept, GG-60 legibility, GG-61 dense entity scrolls inside its shell, GG-63 inspector not dialog,
GG-64 spark caps), [actor-sheet-ideal.md](actor-sheet-ideal.md), design plate
[13-actor-sheet.html](../design/13-actor-sheet.html), [actor-sheet-ui-refs-2026-09-07.md](../research/actor-sheet-ui-refs-2026-09-07.md),
[the-loops.md](../guide/the-loops.md).

Checklist:

1. **One identity, always visible.** Portrait/name/species/level/role/elements are on the sheet header for
   every context; a context adds a label (campaign, battle, party slot), not a second header or second sheet.
2. **No dead information.** No "pending"/placeholder copy where the projection already carries data; no dead
   buttons (Release/Deploy currently only close the panel); no "not shown yet" stub fields.
3. **First paint is real.** Each tab's first paint shows the content the ideal names (Condition: HP + shield
   overlay + pools + standing + live statuses; Aptitudes: tiles + leftover; Derived: families + inspector;
   Kit: actions + paper-doll; Status: live/catalog/mastery; Elements: typing + mastery; Paths: species vs
   corpus). Catalog-only or empty tabs are findings.
4. **Draft + confirm honesty.** Allocation uses draft + leftover + Confirm; over-spend is refused, never
   clamped; empty leftover is legal. Respec price is shown before commit.
5. **Traceability.** Every number expands to its sources (GG-49); numbers come from ActorHub and the projection,
   never from an endpoint lambda or a UI fold.
6. **Context is a lens, not a copy.** Opening the sheet from campaign/combat/party/lawn/Studio shows the same
   id, name, stats and state after reopen; switching context never changes the numbers.
7. **Content is visible where it acts.** Gear/actions/auras/traits/species that the character has are shown on
   the sheet and affect the actor; generated content that never reaches a character is a content-consistency
   failure.
8. **Modern game GUI references** from the research note: left-docked sheet over live play, pools first,
   colored element/resist chips, one-open collapse groups, inspector not wiki table, unspent + plus + confirm,
   shield as colour on HP, icon grid. Rejected patterns: page-length derived lists first, auto-grant, six fake
   cap radials, fullscreen book covering the board.

---

## 8. Open / target items (W2–W7)

**Owner decision gate:** **Q1/Q3/Q4/Q5 decided 2026-12-30** (Q1 absolute attributes §2.1; Q3 session binding table; Q4 traits read-time; Q5 web catalog v3) and **Q2 decided 2026-12-30** (aura data-driven actor toggle skill §2.2). All Q1–Q5 are decided.

- W2A Keepverse backend absolute-number model (AE-2A.1–2A.4): **implemented** — absolute scores + point
  budget on the unified actor, `ActorHub` absolute subsystem (all 12 attributes), slope-11 contest/magnitude/HP/XP
  rules, `BattleEngine` (web squad + world-turn assault) on that sheet; legacy share path guarded out of the
  default actor path (CP2A re-audit PASS WITH NOTES (no P0/P1)).
- W2B Aura as data-driven actor toggle skill (AE-2B.1–2B.5): content data definitions, actor-owned
  persisted toggles, one ActorHub/scope delivery, absolute magnitude, sheet/gate surface, retire legacy
  player-scope runtime + hardcoded catalog.
- W2 compose + one read model (attribution, traits read-time, projection, sections incl. attributes,
  invalidation, catalog v3, id normaliser, aura scope).
- W3 one GUI at modern standard (tabs from sheet, header identity, no placeholders/dead controls, commander,
  roster, remove pending adapters, modern GUI pass, context labels).
- W4 creation/preset path + Studio session binding + Studio engine/host on unified sheet.
- W5 loader split first, then delete the Studio actor sheet in Keepverse/Studio; data migration; guards.
- W6 content binding gate + missing kind wiring.
- W7 E2E + independent re-audit.

W2 read model completeness + tab data sources + commander `/sheet` + roster endpoint.
W3 unified creation & preset path + Studio session binding.
W4 creation/preset/Studio consumer (unified endpoints; session actor binding).
W5 delete the Studio actor sheet, split world/loot loader, migrate legacy rows (done 2026-12-30).
W6 content binding gate + missing bindings.
W7 E2E one character across contexts, PF2e control unchanged.

Wave acceptance and deletions: [character-universal-plan.md](character-universal-plan.md).

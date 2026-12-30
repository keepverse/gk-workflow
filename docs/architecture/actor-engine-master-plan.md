# Actor Engine — master plan

**Program:** `actor-engine` — one character, one compose, one read, one sheet, wired content.
**Status:** Owner mandate 2026-12-30, long-running. **W1 built**. **W0 (owner decisions + record corrections) is the open gate**; W2–W7 are planned.
**Architecture record:** [character-universal-architecture.md](character-universal-architecture.md)
**Detailed task graph & durable state (RTDGP):** [tasks/actor-engine-todo.md](../../tasks/actor-engine-todo.md)
**Prior slice plan (context):** [character-universal-plan.md](character-universal-plan.md) — its wave table is superseded by this task register.
**Independent audit (2026-12-30):** [character-universal-audit-20261230.md](../../tasks/reports/character-universal-audit-20261230.md) — verdict OK with notes. Every finding and open question maps to a task below.

This is the task register for the program. It turns the owner complaints and the audit findings into one standard, one wave order, one acceptance gate per wave, and a traceability matrix. A task is done only when its acceptance is demonstrated on the build, not when a module compiles.

## Goal Contract (RTDGP)

```yaml
goal_id: G-AE
title: "Actor Engine đạt chuẩn — one character universal from data to GUI"
objective: >
  One Keepverse ActorSheet and one character identity (UniqueActor) across creation, preset, campaign,
  combat and party; standalone Keepverse sheet; Studio actor sheet removed; generated content wired into
  characters; SOLID architecture and modern game GUI standard.
required_outcomes:
  - { id: S1, description: "one UniqueActor identity with recorded context bindings" }
  - { id: S2, description: "one compose gate ActorHub with correct GG-49 attribution" }
  - { id: S3, description: "one /sheet read model every tab consumes" }
  - { id: S4, description: "one standalone ActorPanel/ActorSheet at modern GUI standard" }
  - { id: S5, description: "one creation/preset path and Studio session binding" }
  - { id: S6, description: "one content binding path with gate and runtime test" }
  - { id: S7, description: "SOLID guards, Studio sheet deleted, E2E evidence" }
success_criteria: "each S1–S7 row in §1 with its proof"
constraints:
  hard:
    - "SOLID non-negotiable"
    - "ActorHub sole compose gate; no persisted derived"
    - "one Keepverse ActorSheet; delete Studio sheet only after replacement"
    - "do not delete world/bag loader files before loader split"
    - "character numbers are twelve absolute attributes, not aptitude share; P(Θ) not multiplied on top (Q1 decided 2026-12-30)"
  soft: [ "buy-before-build presentation libs", "no scope expansion into combat/cultivation/PF2e" ]
non_goals: "§8 Out of scope"
approval_required_for:
  - "Q1–Q5 owner decisions (§2)"
  - "any change to the Goal Contract, success criteria, or program scope"
state_files:
  architecture: "docs/architecture/character-universal-architecture.md"
  task_register: "docs/architecture/actor-engine-master-plan.md (§4 tasks, §9 status ledger)"
  decisions: "docs/architecture/decisions/{stats,presentation}.md"
  verification: "tasks/reports/character-universal-audit-20261230.md + per-wave reports"
```

## Execution contract (owner directive 2026-12-30)

- **No giant task.** The master plan is never executed as one task: execute by task ID in dependency order. When a task is not ready — too broad, missing inputs, or would overload reasoning — stop and decompose it during work into smaller sub-tasks with new IDs in [tasks/actor-engine-todo.md](../../tasks/actor-engine-todo.md) until each is bounded and verifiable. Do not treat the whole plan as one un-doable task.
- **Completion = wired + outcome.** A task is `completed` only when it is wired into the larger system and that system has an end-user output, or delivered to the end user directly. A task completed without an outcome is not completed; acceptance is reviewed by the value it delivers (player-visible result, sheet/state after reopen, receipt, playable behavior), not by a green unit test, a built module or a merged PR.
- **Independent auditor throughout.** A fresh-context, read-only auditor verifies at every wave boundary — CP2A, CP2, CP2B, CP3, CP4, CP5, CP6, CP7 — and mid-wave if a P1 lands, against standard S1–S7, the 2026-12-30 audit closure matrix, and whether completed tasks actually deliver the stated outcome. Audit findings become tasks with IDs; a wave cannot exit with an open P1 unless the owner explicitly accepts the deferral. The auditor is never the implementer of the work it audits.
- **Evidence discipline.** Every completed task records its verification evidence (test/build/UI/playthrough) in the todo Verification log and states the end-user outcome gained; unverified work is reported as unverified.

---

## 1. The standard — definition of "Actor Engine đạt chuẩn"

A character system is accepted when all seven hold on the default path. Each row names what proves it.

| # | Standard | Proof |
|---|---|---|
| S1 | **One identity.** One `UniqueActor` per character; creation, preset, campaign, combat, party, lawn, commander, patron, Studio session all reference that `instanceId` through recorded bindings. No second actor table, engine or sheet. | Schema/symbol audit + tests that two contexts resolve the same `instanceId` and `/sheet`; no `StudioNamedActorSheet` / `rpg_studio_sheets` writes. |
| S2 | **One compose.** Every actor number comes from `ActorHub`; every contribution carries the correct GG-49 source id/label; battle and sheet share the same fold; no private maths in endpoints, store or UI fold. | Attribution tests: trait/species/equip labels correct on `/sheet`, Standing and battle; `guard-actor-hub.py` green. |
| S3 | **One read.** `GET /api/actors/{id}/sheet` carries every section the sheet shows (identity/profile, progression (level/XP/HP/unspent), twelve absolute attribute scores, derived, pools, live statuses/shields, equipment/loadout, actions/auras, paths, roles/context). No tab bypasses it; no client pending adapter fabricates state; writes invalidate the sheet read; catalog versions match the booted server. | Contract test per section; per-tab fetch count 0 in `ui/actor`; invalidation test per owning write; fixture/store parity test. |
| S4 | **One GUI, stands alone.** `ActorPanel`/`ActorSheet` is the only sheet; `ActorSheetStandalone` opens from `?actor=<id>` with no AppShell/router; all eight tabs first paint real content; header always shows portrait/name/species/level/role/elements; no placeholder copy, no dead button, no "not shown yet"; commander and roster resolve to the same sheet; modern game GUI standard (plate 13 / ideal / research / GG-1/9/60/61/63/64) met. | Standalone test and router-free test; per-tab first-paint tests; visual/viewport check at 1280×720 and 1920×1080; audit checklist in architecture §7 signed off. |
| S5 | **One creation & preset path.** Blank or preset creation produces one `UniqueActor` with twelve absolute attribute scores (base 1, 12 creation points), HP/XP rules, optional profile for PC/NPC (species for creatures) and starting gear/actions; the preset content has a consumer; a Studio session binds to a unified actor and never writes a second sheet store. | Create (blank + preset) API tests; reopened actor shows preset values; Studio session create → same `instanceId`; no `rpg_studio_sheets`. |
| S6 | **One content path.** Every generated content kind (species, traits, elements, items, actions, auras, passives, effects/statuses, presets) has a declared character binding and a producer→actor→sheet→runtime test; unbound generated content fails the gate. Traits apply before deploy and show on the sheet. | Content-binding registry + coverage check failing on an unbound fixture; per-kind integration test; seedsmith gate output. |
| S7 | **SOLID shape, clean deletion, evidence.** Module responsibilities and dependency direction match the architecture; no god class, no second actor contract, no endpoint business rules; Studio actor sheet deleted after replacement (loader split first); fresh clone builds; PF2e control unchanged; E2E on the delivered build. | Guard scripts green; legacy symbol grep clean outside history; repo build/test/verify commands; W7 E2E report + independent re-audit closure matrix. |

---

## 2. Owner decision gate — all Q1–Q5 decided (2026-12-30)

**Q1 is decided (owner, 2026-12-30):** Keepverse is the RPG source of truth; a character's numbers are **twelve absolute attributes**, not aptitude share; **Keepverse backend `gk-core` must be changed** (absolute scores, one sheet, slope 11, PC/NPC actors, `BattleEngine` on that sheet). The earlier recommendation ("Keepverse aptitude shares win") was wrong and is retracted; Studio's absolute-rule implementation is the reference semantics to promote into Keepverse, not an artifact to delete. Decision row: `decisions/stats.md` "Character number model — absolute attributes (2026-12-30)".

Q1, Q2, Q3, Q4 and Q5 are all decided by the owner (2026-12-30). Q2 is a redesign: aura becomes a data-driven industry-standard toggle/passive skill (W2B).

| ID | Decision | Answer / recommendation | Blocks / status |
|---|---|---|---|
| **Q1** | Character number model: absolute attributes or aptitude share? | **DECIDED 2026-12-30 (owner): twelve absolute attributes** (Might…Ferocity; base 1; creation 12 + 3/level; newbie XP 1–20; HP 20+2×Vigor; contestLevel = rpgLevel + 5×stageIndex; slope 11 accuracy 220+11×contestLevel+Precision / dodge 11×contestLevel+Agility; crit/save/status slope 11; contest & magnitude read absolute scores; `P(Θ)` not multiplied on top). **Keepverse backend must change** — W2A tasks AE-2A.1–2A.4. | **decided** — unblocks AE-2.4, AE-4.1, AE-4.2, AE-6.3 (now depend on W2A) |
| **Q2** | Aura design: data-driven toggle/passive skill owned by the actor. | **DECIDED 2026-12-30 (owner): data-driven industry-standard toggle/passive skill; re-implement per W2B AE-2B.1–2B.5.** Definition is canonical content data (atom container, upkeep, scope, slot/max-active, scaling from level/rung + absolute scores); owned by the actor (1 of 5 skill slots, toggle persisted per `instanceId`, commander/patron aura on the role-holding actor); one ActorHub/scope delivery for sheet + battle; magnitude reads absolute scores (no share/P(Θ)); retire player-scope RAM runtime `/api/aura-runtime/{playerId}`, hardcoded `AuraContentCatalog`, never-authored `world-buff` containers, parallel `ActiveCommanderAura`/`BattleDerivedModifierLedger`. Decision row `decisions/combat.md`. | **decided** — AE-2.8 + new W2B AE-2B.1–2B.5 |
| **Q3** | Studio session→actor binding and id normalisation owner. | **DECIDED 2026-12-30 (owner): binding table in `RpgStore`** — `rpg_studio_session_actor(session_id PK, actor_id, created_utc)`; one server-side resolver (`ActorRefs.Normalize`) resolves `commander:unique:{instanceId}` and the session ref to `instanceId`; `/api/actors/{id}/sheet` accepts only resolved id; world/bag resolve through the same binding. Decision row: `decisions/persistence.md`. | **decided** — AE-2.7, AE-4.3, AE-5.4 unblocked (wave deps remain) |
| **Q4** | Traits read-time and sheet-visible? | **DECIDED 2026-12-30 (owner): yes — read-time.** Traits are an `ActorHub` contributor and `/sheet` rows from creation/mint; deploy-time reconcile is not the authority; labels `trait:{id}`, no `equip:`. Decision row: `decisions/stats.md`. | **decided** — AE-2.2 unblocked (still depends AE-2.1), AE-6.2 |
| **Q5** | Surface catalog drift: Server boots `derived-stat-catalog.v3.json`, web fixture compiles v2. | **DECIDED 2026-12-30 (owner): web reads booted v3** (same file) + parity test vs `/api/catalogs/actor-surface`; remove retired `progression.bonus.atk`; `versionStamp` from v3. Decision row: `decisions/presentation.md`. | **decided** — AE-2.6 ready |

Recorded answers go on the decision rows + architecture doc, not only in chat.

---

## 3. Wave map

```text
W0  Decisions + record corrections                       (Q1/Q3/Q4/Q5 decided 2026-12-30; Q2 open; AE-0.6 done)
W1  Standalone ActorSheet [BUILT]                        (AE-1.1 + AE-1.2 done)
W2A Keepverse backend absolute-number model              depends Q1 (decided); AE-2A.1–2A.4
W2  Compose + one read model (server)                    depends W0; read DTO depends W2A
W2B Aura as data-driven actor toggle skill               depends W2A + W2 contract; AE-2B.1–2B.5
W3  One GUI: sheet complete at modern standard          depends W2
W4  Creation, preset, session binding, Studio consumer  depends Q3 + W2A + W2 contract
W5  Delete Studio actor sheet + loader split + migration depends W4 (promote absolute rules first)
W6  Content binding gate + wiring                       depends W2/W4 + W2A (attributes 12/12)
W7  E2E + evidence + independent re-audit               depends W3/W4/W5/W6
```

W2A and W2 READY tasks (AE-2.1 attribution, AE-2.3 projection extract, AE-2.5 invalidation, AE-2.6 catalog v3, AE-2.7 id normaliser) can run in parallel. W2B (aura reimplementation) starts after W2A's absolute subsystem/rules and the W2 read contract; it can run parallel to W3/W4. W4 can start once W2A and W2's DTO shape are frozen; W5 never starts before W4 replacement is proven and the absolute rules/content are promoted.

---

## 4. Tasks

### W0 — Owner decisions & record corrections (no code)

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-0.1 ✅ | Record Q1 — **absolute attributes** | Decision row `decisions/stats.md` "Character number model — absolute attributes (2026-12-30)"; class-system share row amended/superseded for the default actor; architecture §2.1 "Character numbers — absolute attributes"; old share recommendation retracted. **Done 2026-12-30.** | C2, Q1 |
| AE-0.2 | Record Q2 | Decision row + architecture §6 aura row says player-scope or actor-scope and the sheet shows that scope. | C7, Q2 |
| AE-0.3 ✅ | Record Q3 — binding table in RpgStore | **Owner answer 2026-12-30.** Row `decisions/persistence.md` "Studio session↔actor binding (2026-12-30)": `rpg_studio_session_actor(session_id PK, actor_id, created_utc)` + `ActorRefs.Normalize`; architecture §3.2 updated (tasks AE-2.7/4.3/5.4). | D3, D5, Q3 |
| AE-0.4 ✅ | Record Q4 — traits read-time | **Owner answer 2026-12-30.** Row `decisions/stats.md` "Traits are read-time contributors (2026-12-30)"; task AE-2.2 / AE-6.2. | C1, Q4 |
| AE-0.5 ✅ | Record Q5 — web reads booted v3 | **Owner answer 2026-12-30.** Row `decisions/presentation.md` "Surface catalog fixture follows booted v3 (2026-12-30)"; task AE-2.6. | C4, Q5 |
| AE-0.6 ✅ | Correct the architecture record | `built / target` column on §3.3 sections and §6 content table; file-layout table names booted files (v3 / element v2); content gate restated as **to build** (no existing `ContentBinding`; `content_completeness` is missing-field only); W5 deletion list adds loader split. **Done 2026-12-30** (architecture §3.3, §6 state + gate status, §8; `actor-sheet-ideal.md` v3/v2; plan order rule). | D1, D2, D4, C5, D6 |

**Checkpoint CP0:** Q1 recorded as decided (absolute attributes) and Q2–Q5 recorded or explicitly left open; architecture record no longer claims target as built; master plan accepted by owner.

### W1 — Standalone ActorSheet (done, one test open)

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-1.1 ✅ | `ActorSheetStandalone` + `?actor=<instanceId>` entry + local Esc + closed/reopen + empty rung | `ActorSheetStandalone.test.tsx` 4/4; `vitest src/ui/actor src/app` 271/271; `tsc --noEmit` clean. Built. | U2 |
| AE-1.2 ✅ | Router-free standalone test | One test renders `ActorSheetStandalone` under `I18nProvider`/`QueryClientProvider` with **no** `MemoryRouter`, matching `App.tsx`. **Done 2026-12-30**: test 5/5 pass, tsc exit 0. | B8 |
| AE-1.3 | Missing-actor state contract | Empty/unknown actor stays honest; the create/preset action is designed only after W4 creation API exists (not in W1). | — |

**Checkpoint CP1:** AE-1.2 green.

### W2A — Keepverse backend absolute-number model (Q1 decided 2026-12-30)

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-2A.1 | **Absolute scores on the unified actor:** persist twelve absolute attribute scores (base 1), unspent points, HP current/max and level/XP on the canonical Keepverse actor store (keyed by `instanceId`), not a Studio `rpg_studio_sheets` table; point budget `12 + 3×(L−1)`; creation defaults from canonical content; one store/repository; migration path for the current Studio rows (AE-5.4). | Minted actor has 12 scores = 1, unspent 12, HP 20+2×Vigor, level 1, xp 0 persisted in canonical data; allocate changes one score and lowers unspent; restart reads the same; no `rpg_studio_sheets` write. | C2, Q1, S1 |
| AE-2A.2 | **`AbsoluteAttributes` ActorHub contributor (all 12):** promote `StudioNamedActorSubsystem` semantics into a canonical Core subsystem keyed by the unified actor's scores; wire **all twelve** attributes to their channels (today only 7: Might→combat.power.omni, Fortitude→combat.defense.omni, Vigor→hp max, Precision→accuracy, Agility→dodge, Ferocity→crit rate, Composure→crit resist; add Onslaught, Pierce, Bulwark, Retribution, Focus); absolute scores read directly, `P(Θ)` not multiplied on top; no aptitude-share read for the unified actor; correct GG-49 source id. | `/sheet` derived values and Standing come from the absolute subsystem via ActorHub; every one of the 12 attributes maps to its declared channel (or a named missing-channel task in W6 — never silent); no share/P(Θ) multiply; tests + guard. | C2, C1, S2 |
| AE-2A.3 | **Slope-11 contest + HP/XP/point rules in Keepverse Core/Server:** `contestLevel = rpgLevel + 5×stageIndex`; `accuracy = 220 + 11×contestLevel + Precision`, `dodge = 11×contestLevel + Agility`, `hit = sigmoid((accuracy − dodge)/100)`; `critRate = 11×contestLevel`, `critResist = 11×contestLevel + 250`; save/status slope 11; HP 20+2×Vigor; newbie XP 1–20 curve; level-up grants 3 points; move these rules from `StudioSheetTuning`/`studio-sheet.v1.json`/pack sheet files into canonical Keepverse tuning/content/loader. | Checkpoint hit table (gap +5/10/20/50) matches; same-level hit ~90%, crit parity ~7.6%; `BattleRuleset`/`BattleEngine` and sheet contest read absolute scores with slope 11; HP/XP/point rules come from canonical Keepverse content; doc rows match; no Studio-only tuning source. | C2, Q1, S2 |
| AE-2A.4 | **Retire share/P(Θ) from the default actor path + guard:** document the shared legacy trail; actor's numbers never read aptitude share or multiply `P(Θ)`; add a guard/check (e.g. to `guard-actor-hub.py`) that the unified actor path uses the absolute subsystem and not the legacy share resolver; update decisions/architecture/doc examples (no share allocation wording in tasks/docs as a rule). | Grep/test shows the unified character sheet/creation/combat path reads absolute scores; a fixture that wires share/P(Θ) into the default path fails the guard; docs no longer claim share as the model. | C2, Q1, S7 |

**Checkpoint CP2A:** Keepverse backend persists absolute scores and composes from them; slope-11 contest/HP/XP/points live in canonical rules; old share path is legacy only; tests + guards green.

### W2 — Compose + one read model (server)

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-2.1 | **Fix attribution:** `EquippedBoundAtoms.InputsFromStore` filters `Source == "unique-equip"`; trait and species-magnitude bindings route to their own source-id arm (`trait:{id}`, species source) / contributor. | Trait/species atoms never render as `equip:` on `/sheet` or Standing; battle labels and sheet labels match (`trait:{id}`); regression test with a deployed trait actor. | A1 |
| AE-2.2 | **Traits read-time (Q4 decided):** register a trait contributor in `UniqueActorHubCompose.Build` independent of deploy; add `traits` rows to the projection (id, displayName, reading, contributions); trait list comes from `CreatureProfile traitIds`. Depends AE-2.1. | Newly minted, never-deployed actor: traits visible on `/sheet`, appear in Derived with correct sources, affect Standing/compose as authored; deploy-time reconcile not required. | C1, Q4 |
| AE-2.3 | **Extract `ActorSheetProjection`:** move `ProjectSheet`, `ProjectStanding`, `ProjectResourcePools`, `ProjectHotLive` out of `UniqueActorHubCompose`; build/projection classes each one reason; one `ServerPowerIndexProvider` + one profile read per projection; `UniqueActorHubCompose.Build` stays the compose entry only. | New module owns read only; no stat fold code inside it; no double provider/profile reads; existing sheet/derived tests green. | A4, S7 |
| AE-2.4 | **Full `ActorSheetDto` read model:** add sections (identity/profile incl. rarity, rank, variant, traits, elements, origin, star, promoted — species optional for PC/NPC; progression level/XP/HP/unspent; twelve absolute attribute scores + point budget; equipment/loadout; actions/auras; paths summary; roles/context labels). Keep derived/pools/live/shield sections. Depends AE-2.3 + W2A.1/2A.2. | Contract tests per section against a real minted actor; DTO maps 1:1 from aggregate via ActorHub/absolute subsystem; nothing persisted; no aptitude-share field read as the number model. | A2, U6, C2 |
| AE-2.5 | **Cache invalidation:** every owning-gate write invalidates `["actorSheet", instanceId]` (attribute allocate/level-up, tree save, equipment put/clear, item loadout, aura runtime enable/disable, action loadout set, XP grant) via one shared helper; not only the Hot signal. | Test per mutation: after success, sheet query refetches/updates; no 5-second stale standing/derived. | A3 |
| AE-2.6 | **Catalog alignment (Q5 decided):** web `actorSurfaceCatalog.ts` imports the booted `derived-stat-catalog.v3.json`; retired `progression.bonus.atk` absent from fixture; `versionStamp` from v3. | Fixture/GET `/api/catalogs/actor-surface` parity test; no retired family offline. | C4, Q5 |
| AE-2.7 | **One id normaliser (Q3 decided):** server-side `ActorRefs.Normalize` resolves `commander:unique:{instanceId}` and the Studio session ref (via `rpg_studio_session_actor`) to `instanceId`; sheet endpoint accepts normalised id only and refuses others by name; all callers use it. | Commander role-holder resolves to its `/sheet`; invalid ref returns named refusal, not HTML/404 confusion; tests. | D3, Q3 |
| AE-2.8 | **Aura section (Q2 decided — W2B):** after AE-2B.2/2B.3, projection lists the actor's aura rows + active state + upkeep; actions loadout actor-scoped. | Sheet Actions section shows the actor's own auras and active toggles from the projection; no player-scope mix-up. | C7, Q2 |

**Acceptance gate W2:** `/sheet` carries every section; no tab needs another actor-state call; every GG-49 label correct; every write invalidates the read; catalog parity green; commander id resolves; W2 suite + guards green.

### W2B — Aura as data-driven actor toggle skill (Q2 decided 2026-12-30)

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-2B.1 | **Aura content schema + authored data definitions:** define the aura content schema (id, displayName, icon, reading, attribute/prereq, grant/contest atom container, upkeep `PerTick` cost, scope who/where, slot/max-active/exclusivity, scaling table from level/rung + absolute scores); loader + validation; author all twelve aptitude auras (incl. Focus/Retribution as data rows, no code branches); retire the hardcoded `AuraContentCatalog` 12-row static array and the `AuraContentCatalog.IsKnown` special-case; hook the aura kind into the content-binding registry (W6). | Loader validates 12 aura definitions; a fixture with an unknown channel/scope/id fails by name; `/api/auras` reads authored data; no aura content in C# static arrays; content-binding row exists. | C7, C5, Q2 |
| AE-2B.2 | **Actor-owned aura state + persistence:** aura equipped from the actor's 5 skill slots; active toggle persisted per `instanceId` (durable rows + revision); runtime keyed by actor, not `playerId`; commander/patron aura belongs to the role-holding actor (`commander:unique:{id}` resolves via AE-2.7); API/gate per actor (read/enable/disable) validating equipped, max active, FIFO eviction, upkeep; migrate/clean up legacy player-scope aura state and bindings. | Actor A enables an aura → persisted; actor B unaffected; restart/reopen keeps active state; only the role-holding actor owns its auras; legacy `/api/aura-runtime/{playerId}` is no longer the default. | C7, Q2, S1 |
| AE-2B.3 | **One effect delivery path:** active aura → grant/withdraw through the one content/effect pipeline (container → scope grant e.g. `Battlefield × Ally` → ActorHub contributor/derived); sheet Derived/Standing and battle/lawn read the SAME contributions with `aura:{id}` source ids; make the `world-buff`/skill container path readable (no unreachable container); delete/retire the parallel `ActiveCommanderAura`/`BattleDerivedModifierLedger` aura path. | Aura shows on `/sheet` Derived + Standing and changes battle numbers identically; GG-49 labels `aura:{id}`; no parallel aura ledger path in production; tests. | C7, S2, Q2 |
| AE-2B.4 | **Aura magnitude on absolute scores (Q1):** replace `AuraMagnitude.Compute` `k(rung)·share^γ·P(Θ)` with data-driven scaling from absolute attribute scores + level/rung; remove `share`/`P(Θ)` inputs; tests for attribute/level deltas and authored scaling table. | Magnitude tests reflect absolute scores/level/rung; no share/P(Θ) call in aura formula; scaling matches authored table; golden re-bless report if numbers move. | C2, C7, Q1, Q2 |
| AE-2B.5 | **Sheet + gate surface + retire legacy + guards:** Kit/Actions tab shows the actor's equipped auras, active state, upkeep and toggles through the owning gate; toggle invalidates `/sheet` and refreshes Derived; remove `/api/aura-runtime/{playerId}` player-scope cache/endpoints, `AuraContentCatalog` hardcode, `LoadoutEndpoints` coarse special-case, old `AuraBindingProducer` player-scope path; guards fail on player-scope aura or share/P(Θ) in the default path. | Sheet toggle works and refreshes Derived; legacy symbols only in history; guard fails on a fixture wiring player-scope aura/share/P(Θ); docs updated. | C7, Q2, S7 |

**Checkpoint CP2B:** aura content is authored data; active toggles are actor-owned and persisted; sheet + battle read the same ActorHub/scope contributions; magnitude uses absolute scores; legacy aura paths gone; tests + guards green.

### W3 — One GUI: sheet complete at modern standard

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-3.1 | **Tabs take projection sections:** Elements from `sheet.elementTyping`; Kit from `sheet.equipment` + `sheet.actions/auras`; Status from `sheet.liveStatuses` (+ catalog + mastery state); Paths from `sheet` species/typing/tree summary; Aptitudes budget spent/leftover/links from `sheet` (writes still hit owning gate); Derived receives the sheet, lean `/derived` fallback deleted; Shield/Condition unchanged from projection. | No `data.elementTyping`/`data.equipSlots` pending reads remain; per-tab fetch count 0 in `ui/actor`; each tab renders a real minted actor's content; unit tests per tab. | A2, B1, B3, C1, C7 |
| AE-3.2 | **Always-on identity header:** `ActorSummarize` shows portrait/name/species/level/role/elements from sheet; context chip (campaign/battle/party/lawn/Studio) from roles/context labels; collapsed form accessible (tooltip/aria). | Header renders all identity fields for an actor with profile; context label appears without changing values; tests. | B4, U6 |
| AE-3.3 | **No dead information/controls:** delete stale Kit copy; remove "not shown yet"/placeholder strings where data exists; commander location/legion rows real from sheet or designed locked state; Release/Deploy either call real FSM gates (`deploy`/`retire` with confirm) or are removed; Status mastery is an explicit designed state, never a sentence in the inspector. | Static copy audit over `ui/actor` finds no placeholder/empty "pending" strings; dead controls gone or wired to endpoints with receipts; tests. | B2, B3, B5, B6 |
| AE-3.4 | **Commander sheet resolves to the actor:** `CommanderListRow` carries/knows its actor `instanceId` (via AE-2.7 normaliser) for role-holders; ActorPanel commander fetches `/sheet`; level/xp/phase/pools/derived no longer fabricated; authored (non-actor) commanders show honest state. | Commander sheet for `commander:unique:{instanceId}` renders that actor's `/sheet` (level/HP/standing/etc.); no `typeId:0/phase:Idle/level:1` fabrication for role-holders; tests. | A5, B6 |
| AE-3.5 | **Roster from profiles:** `CreaturesLayer`/SanctumHome use `useCreatureRoster` (`/api/creatures/{playerId}`) with name/species/rarity; open sheet from roster/creatures through the same host; remove "names aren't resolved" copy. | Roster shows names/species; clicking a specimen opens the same ActorSheet for that `instanceId`; no `#id` name fallback where profile exists; test. | B7 |
| AE-3.6 | **Remove per-host pending adapters:** `adaptActor`/`adaptCommanderSheet` pending fabrication replaced by projection-backed data (or reduced to wire identity only); `ActorView` contractGuard updated; all call sites migrated. | No permanently `pendingWithReason` fields on the sheet path; no caller fabricates actor state; `tsc`/guards green. | A5 |
| AE-3.7 | **Modern game GUI pass:** plate 13 first paint per tab; InspectSplit; one-open collapse; leftover + Confirm + respec price; shield radials; element radials + mastery; live status glyphs; 1280×720 / 1920×1080 no page scroll; focus/aria/reduced-motion; honest loading/empty/error. | Checklist architecture §7 item-by-item with screenshots; viewport test; no placeholder content; independent visual review note. | U6, B1–B4 |
| AE-3.8 | **Context labels:** sheet shows the context it was opened from (campaign name, battle/party slot, lawn, Studio session) as label/chip from projection roles/context, same id/values. | Opening same id from two contexts shows same data + different context label only; test/E2E. | U3 |
| AE-3.9 | **Live update refresh:** SignalR live-state + owning writes refresh the open sheet sections (ties AE-2.5). | After allocate/tree/equip/status push, open sheet shows updated numbers without reopening. | A3, S3 |

**Acceptance gate W3:** `?actor=<id>` shows the complete character in all eight tabs from the projection; no dead info; header standard; commander/roster open the same sheet; viewport/a11y evidence; W2 regression green.

### W4 — Creation, preset, session binding, Studio consumer

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-4.1 | **`CharacterCreation` single owner:** one service/port creates blank or preset character → `UniqueActor` + twelve absolute score rows (base 1, 12 creation points) + HP/XP from canonical rules + optional profile (species for creatures; PC/NPC optional) + starting gear/actions + default preset resolution; one API (`POST /api/actors` or `/api/characters`), idempotency key; returns actor + sheet. Depends W2A.1–2A.3. | Blank create → 12 scores = 1, unspent 12, HP 20+2×Vigor, level 1, XP 0, no second store; preset id resolved and applied; duplicate request idempotent; tests. | C2, C6, U3 |
| AE-4.2 | **Creation preset content:** define preset schema (speciesId optional, starting level/xp, twelve-attribute starting allocation/points, HP/XP rules, starting equipment/loadout/actions, display metadata); promote the `gk-data/packs/keepverse/content/sheet/*` + `studio-sheet.v1.json` rules into canonical Keepverse content/tuning; loader + validation; attribute vocabulary = the existing 12 ids/labels/postures (from aptitude catalog metadata where reused). | A preset row in canonical content creates a character with twelve absolute scores, level/XP/HP and gear visible on `/sheet`; unknown preset refused by name; no retired Studio number file remains as a second authority. | C2, C6, Q1 |
| AE-4.3 | **Studio session→actor binding (Q3):** add the recorded binding table (owner `RpgStore`), idempotent ensure-create for `(sessionId)`; world/bag routes key by the unified `actorId` (no `pc:` store); tests. | First Character tab open in a new Studio session creates/ensures one actor; reopening session returns same actor; world/bag and sheet share the actor id. | D5, C3, Q3 |
| AE-4.4 | **Studio `rpg-engine` unified consumer:** replace `src/keepverse/sheet-contract.ts`/`sheet-view.ts`/`projection.ts` fabricated fields with unified `/api/actors/{id}/sheet` client + honest projection; replace old sheet RPCs with unified create/allocate (or owning-gate calls); no `temp:0/inventory:[]/ac:0/coins:0/quests:[]/flags:{}` fabrication. | Game-view reads the unified sheet; create/allocate work from Studio; missing data is absent/named, not invented; rpg-engine tests. | D7, U3 |
| AE-4.5 | **Studio UI host:** `KeepverseMenuHost` embeds the unified sheet URL (`/keepverse-menu/?actor=<id>`); remove the Studio-only create/allocate sheet flow; labels from Keepverse catalogs; remove `keepverse-sheet-locales` once unused. | Studio Character tab shows unified Keepverse ActorSheet for the session actor via proxy; create/allocate from the embedded sheet; no Studio-drawn tab body. | U1, U3 |
| AE-4.6 | **Marinara proxy allowlist:** drop `/api/studio/sessions/.../sheets*`; allow the unified actor endpoints the sheet uses (`/api/actors/*/sheet`, `/api/unique/actors/*`, `/api/catalogs/*`, owning-gate write routes as needed) on same origin; keep world/bag allowed; regression test. | Embedded sheet loads and writes through proxy; old sheet routes 404; world/bag regression green. | U1 |

**Acceptance gate W4:** Studio Game Mode new session → Character tab → unified sheet for the session actor; create (blank/preset) and allocate through unified endpoints; reopen returns same actor; world/bag keyed to same actor; PF2e control unchanged.

### W5 — Delete the Studio actor sheet, split loader, migrate

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-5.1 | **Split the pack loader first + promote absolute-rule content:** separate world+loot pack loader from the sheet pack loader (`StudioKeepversePackLoader` requires 4 sheet files + preset); move `StudioWorld`/`StudioBag` + `StudioWorldBagEndpoints` to the world pack; **do not delete** the sheet rule files — W2A.3/W4.2 promote them into canonical Keepverse tuning/content and canonical loaders; keep world/bag tests green. | World fill + bag load without any `content/sheet/*` file; absolute rules/content live in canonical Keepverse config; loader tests. Must land before AE-5.2. | C3, D6, Q1 |
| AE-5.2 | **Keepverse deletions (Studio-only paths, after promotion):** `ui/studio-sheet/*` + App `studioSession/studioActor` branch; Studio-only `StudioNamedActorSheet`/`StudioSheetEngine` persistence/records, `StudioNamedActorHubCompose`, `StudioSheetEndpoints`, `StudioSheetLocaleLoader`, `StudioSheetDtos.cs`, `RpgStore.StudioSheets.cs`, their tests. **Keep/promoted:** the absolute-attribute vocabulary/formulas (`StudioSheetIds`, `StudioSheetContest`, `StudioSheetTuning`, `studio-sheet.v1.json`, `content/sheet/*`) are already moved to canonical Keepverse modules in W2A/W4 and their old Studio paths then go. | Solution builds/tests green; `rpg_studio_sheets` no longer created or written; absolute attribute rules live in canonical Keepverse code/content; no Studio-only symbol outside history docs. | U1, C2 |
| AE-5.3 | **Studio deletions:** old keepverse sheet contract/RPC client (`rpg-engine`), old `KeepverseMenuHost` contract code if any, `keepverse-sheet-locales` unused keys, old Marinara allowlist entries; update ADR trail. | Studio builds/tests green; no old sheet client calls. | U1 |
| AE-5.4 | **Data migration:** one-off migration for existing `rpg_studio_sheets` rows → unified actors: twelve absolute scores, unspent points, level, xp, HP current mapped into canonical actor records + Studio session→actor binding table (or documented drop if no production data, owner decision); dry-run report. | Migration tool test on fixture rows (all 12 scores, points, HP, level/XP preserved); report counts/rules; no orphan rows. | D5, C2, Q1 |
| AE-5.5 | **Docs reconcile + guards:** one truth in decisions/docs/INDEX; add checks to `gk-core/scripts` enforcement/registry (no second actor sheet engine/store; no per-tab actor fetch in `ui/actor`; no pending fabrication on sheet path; content-binding gate check). | Guards fail on a fixture violating each rule; `verify-change.py` runs them; docs have no current claim of the old sheet. | U1, U4, D1–D7 |

**Acceptance gate W5:** fresh clone builds all repos; legacy symbols only in history docs; world/bag works on split loader; Studio world map + bag still work per slice 2; PF2e unaffected.

### W6 — Content binding gate & wiring

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-6.1 | **Content-binding registry + contract:** every content kind (species, traits, elements, items, actions, auras, passives, effects/statuses, presets) declares: producer → binding record → actor path → sheet surface → runtime consumer. Add seedsmith metric/spec and check tooling. | Registry covers all kinds; unbound fixture fails; metric/spec documented; `content_completeness` restated as missing-field only. | C5, D4 |
| AE-6.2 | **Wire missing kinds:** traits read-time (AE-2.2); species layers visible on sheet; the five absolute attributes without a channel today (Onslaught, Pierce, Bulwark, Retribution, Focus) wired to their declared channels; items on Kit from equipment; actions/auras shown with Q2 scope; passives summary/paths; effects/status live on Condition/Status; presets through AE-4.2. Each kind gets a producer→actor→sheet→runtime test. | A character created with each kind shows it on the sheet and it affects compose/combat; no dead content kind; tests. | C1, C7, U5 |
| AE-6.3 | **Vocabulary consistency:** one vocabulary for the twelve absolute attributes across canonical Keepverse content, catalogs and the sheet (ids, displayName, reading, posture, icon where reused from the aptitude catalog); no duplicate/retired vocabulary in `rpg-engine` or pack; labels/readings match; ids immutable. | Grep/test finds one vocabulary; sheet labels match canonical attribute catalog; no duplicate `attributes.v1.json` authority. | C2 |
| AE-6.4 | **Gate integration:** add binding coverage to `verify-change.py`/CI; seedsmith report names unbound generated kinds as failure; owners/migration rules for a new content kind written. | Running verify on a tree with an unbound generated kind fails naming the kind; default tree passes. | C5, U5 |

**Acceptance gate W6:** generated species/trait/item/action/passive/preset reaches a character (create → sheet → compose/combat) on the default build; unbound content fails; one vocabulary.

### W7 — E2E, evidence, independent re-audit

| ID | Task | Acceptance | Closes |
|---|---|---|---|
| AE-7.1 | **Player E2E on delivered build** (WPF/Chrome, Keepverse + Studio): create blank + preset character → standalone sheet (`?actor=`) → allocate absolute attribute point/confirm → reopen; campaign → combat → party same id/name/stats (absolute scores, slope-11 contest); commander role/roster opens same sheet; Studio Game Mode new session Character tab through proxy → same actor; PF2e control session unchanged. | Report with steps, receipts, before/after state, reopen, control; evidence in `tasks/reports/`. | U1–U7, S1–S7 |
| AE-7.2 | **Evidence + re-audit:** closure matrix for every audit finding (A1–D7, Q1–Q5) with test/evidence; independent auditor re-run against §1 standard; update plan statuses; commits/pushes per repo rules. | Audit verdict clean or owner-accepted deferrals; matrix complete; repos clean/built. | S7 |

**Acceptance gate W7 = program delivered:** standard §1 all proven on the build the user receives.

---

## 5. Traceability matrix

### Owner complaints

| Complaint | Tasks |
|---|---|
| Keep one Keepverse ActorSheet; delete Studio actor sheet; fragmentation | AE-4.5, AE-4.6, AE-5.1, AE-5.2, AE-5.3, AE-5.4, AE-5.5 |
| Keepverse must stand alone | AE-1.1, AE-1.2, AE-3.7, AE-4.5 |
| One character: new / preset / campaign / combat / party — universal data→GUI | AE-0.3, AE-2.4, AE-3.2, AE-3.8, AE-4.1, AE-4.2, AE-4.3, AE-7.1 |
| SOLID / design patterns (current design severely violates) | AE-2.3, AE-2.7, AE-3.6, AE-4.4, AE-5.5, AE-6.1 |
| Generated content not wired into character | AE-2.2, AE-6.1, AE-6.2, AE-6.3, AE-6.4 |
| Actor holds much info but user is not given it | AE-2.4, AE-3.1, AE-3.2, AE-3.7 |
| Wired from seedsmith → FSM → GUI | AE-2.1, AE-2.2, AE-3.4, AE-4.1, AE-6.2, AE-7.1 |
| Modern game GUI standard | AE-3.2, AE-3.3, AE-3.7 |

### Audit findings

| Finding | Task | Finding | Task |
|---|---|---|---|
| A1 attribution | AE-2.1 | B8 router-free test | AE-1.2 |
| A2 `/sheet` not full read / bypass fetches | AE-2.4, AE-3.1 | C1 traits dead | AE-2.2, AE-3.1, AE-6.2 |
| A3 no sheet cache invalidation | AE-2.5, AE-3.9 | C2 12-id semantics + number collisions | AE-0.1 ✅, AE-2A.1–2A.4, AE-2B.4, AE-4.1, AE-4.2, AE-6.3 |
| A4 god class | AE-2.3 | C3 loader breaks on delete | AE-5.1, AE-4.3 |
| A5 pending adapters | AE-3.4, AE-3.6 | C4 catalog v2/v3 drift | AE-2.6 |
| B1 Elements pending | AE-3.1 | C5 content gate nonexistent | AE-0.6, AE-6.1, AE-6.4 |
| B2 stale Kit copy | AE-3.3 | C6 preset no consumer | AE-4.1, AE-4.2 |
| B3 Status catalog-only | AE-3.1, AE-3.3 | C7 aura owner | AE-0.2 ✅, AE-2B.1–2B.5, AE-2.8, AE-3.1, AE-6.2 |
| B4 header missing species/elements | AE-3.2 | D1 built/target mix | AE-0.6 |
| B5 dead footer buttons | AE-3.3 | D2 stale file layout | AE-0.6 |
| B6 commander stub rows | AE-3.3, AE-3.4 | D3 three id grammars | AE-0.3, AE-2.7 |
| B7 roster names unresolved | AE-3.5 | D4 tool named with absent capability | AE-0.6, AE-6.4 |
| Q1–Q5 | all decided 2026-12-30: AE-0.1✅ (Q1→W2A), AE-0.2✅ (Q2→W2B), AE-0.3/0.4/0.5✅ (Q3/Q4/Q5) | D5 no session binding table | AE-4.3 |
| D6 deletion vs kept world/bag | AE-5.1 | D7 Studio engine second contract | AE-4.4 |

Every row of the audit must be closed or explicitly deferred by the owner in W7's matrix.

---

## 6. Guards, verification and checkpoints

**Per-wave verification (Keepverse):** `python gk-core/scripts/verify-change.py --paths <files> --session <id>` from workspace root; `dotnet test` on touched server/core/data suites; web: `npx tsc --noEmit -p tsconfig.json`, `npx vitest run <paths>`, `npm run build` in `gk-web/web/fusion-rpg-web`; `guard-actor-hub.py` and new guards registered in `gk-core/scripts/verification-boundaries.v1.json` / `enforcement-registry.v1.json`.

**Studio:** `rpg-engine` tests, `rpg-ui` checks/build, Marinara targeted regressions (`scripts/run-regressions.mjs`), WPF/Chrome playthrough per existing workspace evidence conventions.

**Guards to exist by W5/W6 (prove each fails on a fixture):**
1. no second actor sheet engine/store symbol or table (allowlist only history docs/tests);
2. no per-tab actor-state fetch inside `ui/actor` (sheet sections come from props);
3. no permanently-pending sheet field in the adapter path;
4. one compose: `guard-actor-hub.py` plus no private compose in projection/endpoints;
5. content binding coverage: unbound generated content kind fails naming the kind.

**Checkpoints / independent review:** CP0 (decisions + record), CP1 (W1 test), CP2A (W2A absolute backend), CP2 (W2 read model + attribution), CP2B (W2B aura redesign), CP3 (W3 GUI standard), CP4 (W4 Studio on unified sheet), CP5 (W5 deletion clean), CP6 (W6 content gate), CP7 = W7 E2E. A fresh-context, read-only independent auditor runs at **every wave boundary** (and mid-wave on a P1), reports against §1, the audit closure matrix and task outcomes; its findings become tasks; no wave exits with open P1 unless the owner accepts the deferral.

---

## 7. Risks and controls

| Risk | Control |
|---|---|
| Scope explosion inside `ActorPanel` / `UniqueActorHubCompose` | Tasks touch one module at a time; AE-2.3 splits projection before W2 grows it; GUI-Lego folds keep tabs thin; one writer per hot file. |
| Number semantics mix (C2) | Q1 recorded (absolute attributes, 2026-12-30); W2A changes Keepverse backend before DTO/creation; tests assert twelve absolute scores/slope-11 rules; share/P(Θ) path guarded out of the default actor; Studio sheet store deleted after promotion in W5. |
| Deleting Studio sheet before replacement | Strict order W4 before W5; AE-5.1 loader split before any deletion; world/bag regression gate. |
| Trait fix mislabels or double-counts | AE-2.1 source filter + dedicated trait contributor; golden tests for `/sheet` labels, Standing, battle parity. |
| Content gate reads green while content is dead | AE-6.1 registry + per-kind producer→actor→sheet→runtime tests + fail-on-unbound fixture; do not reuse `content_completeness` as the binding gate. |
| Catalog drift server vs web | AE-2.6 single v3 source (or generated mirror) + parity test; remove hardcoded fixture facts. |
| Migration data loss | AE-5.4 dry-run report + fixture test; owner decision for drop vs migrate; binding table backfill. |
| Studio proxy CSP/allowlist regression | AE-4.6 regression on embedded sheet through same-origin proxy; PF2e control path untouched. |
| Two task registers drift | This master plan is authoritative; `character-universal-plan.md` points here; decisions rows point here. |

---

## 8. Out of scope (do not expand into this program)

Party-turn combat mechanics, cultivation C# port, VCMI legion combat, world generator, PF2e content and
migration, general creature troop-stack redesign, the separate `build-preset` program (save-loadout
composer — different from this program's **creation preset**), Battle/VFX/asset-stream programs, new art
pipeline. ActorHub fold semantics and DerivedStatCatalog channel set stay as locked; only attribution,
contributors, the absolute-attribute subsystem and the sheet projection change. The old aptitude-share/P(Θ)
number model is legacy trail for the default actor (not the model); do not restore it in this program.

---

## 9. Status ledger (keep current)

| Wave | State | Evidence |
|---|---|---|
| W0 | **Q1–Q5 all decided** (AE-0.1/0.2/0.3/0.4/0.5 done); AE-0.6 done | §2; decision rows; [todo](actor-engine-todo.md) |
| W1 | Built; AE-1.1 + AE-1.2 done | `ActorSheetStandalone.tsx` + `.test.tsx` **5/5**; 271 tests; tsc clean |
| W2A | **Completed 2026-12-30** (AE-2A.1–2A.4); CP2A re-audit **PASS WITH NOTES** (no P0/P1); P2 follow-ups AE-2A.5–2A.10 recorded | [todo](actor-engine-todo.md); audits `tasks/reports/actor-engine-cp2a-audit-20261230.md` and `actor-engine-cp2a-reaudit-20261230.md` |
| W2 | **Completed 2026-12-30** (AE-2.1–2.8); CP2 final audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); audits `tasks/reports/actor-engine-cp2-audit-20261230.md`, `actor-engine-cp2b-audit-20261230.md`, `actor-engine-cp2cp2b-final-reaudit-20261230.md` |
| W2B | **Completed 2026-12-30** (AE-2B.1–2B.5 + AE-2.8); CP2B final audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); generated tests Core.Aura 40/40, Server aura+standing 17/17+ |
| W3 | **Completed 2026-12-30**; CP3 final re-audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); `tasks/reports/actor-engine-cp3-final-reaudit-20261230.md` |
| W4 | **Completed 2026-12-30**; CP4 final re-audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); `tasks/reports/actor-engine-cp4-final-reaudit-2-20261230.md` |
| W5 | **Completed 2026-12-30** (AE-5.1–5.5); CP5 re-audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); `tasks/reports/actor-engine-cp5-reaudit-20261230.md` |
| W6 | **Completed 2026-12-30** (AE-6.1–6.4); CP6 re-audit **PASS WITH NOTES** (no P0/P1) | [todo](actor-engine-todo.md); `tasks/reports/actor-engine-cp6-reaudit-20261230.md` |
| W7 | **Completed 2026-12-30** (AE-7.1/7.2); CP7 final audit **PASS WITH NOTES** (no P0/P1); repos clean/committed/pushed | [todo](actor-engine-todo.md); `tasks/reports/actor-engine-w7-e2e-evidence-20261230.md`, `tasks/reports/actor-engine-cp7-final-audit-20261230.md`, `tasks/reports/actor-engine-closure-matrix-20261230.md` |
| Audit report | Recorded | [character-universal-audit-20261230.md](../../tasks/reports/character-universal-audit-20261230.md) |

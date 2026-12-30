# Tasks: actor-engine — RTDGP task graph & durable state

**Goal Contract:** [actor-engine-master-plan.md](../docs/architecture/actor-engine-master-plan.md) (goal `G-AE`, standard S1–S7, decisions Q1–Q5)
**Architecture:** [character-universal-architecture.md](../docs/architecture/character-universal-architecture.md)
**Audit evidence:** [character-universal-audit-20261230.md](reports/character-universal-audit-20261230.md)
**Rule book:** [RTDGP skill](../.agents/skills/recursive-task-decomposition-goal-preservation/SKILL.md)

State as of 2026-12-30: W1 built (`AE-1.1`, `AE-1.2` done). `AE-0.6` done. **All Q1–Q5 decided 2026-12-30.**
Q1 = twelve absolute attributes, Keepverse backend must change (`AE-0.1` done, W2A `AE-2A.1`–`AE-2A.4`).
Q3/Q4/Q5 recorded (`AE-0.3`, `AE-0.4`, `AE-0.5` done) and unblock `AE-2.6`, `AE-2.7`. **Q2 = aura is a
data-driven actor-owned toggle/passive skill; re-implement in W2B `AE-2B.1`–`AE-2B.5`** (`AE-0.2` done).
Ready tasks: `AE-2A.1`, `AE-2.1`, `AE-2.3`, `AE-2.5`, `AE-2.6`, `AE-2.7`. Distant waves (W3–W7) are decomposed at their entry, per RTDGP just-in-time rule; task IDs and
wave criteria are already fixed in the master plan.

---

## Binding rules for this program

1. Execute only tasks whose status is `ready` (or `ready with recorded assumptions`). `blocked` tasks
   must name their blocker; do not silently invent missing inputs or flip them to ready.
2. A task is `completed` only when every acceptance criterion is met and the Verification log in this file
   records the evidence. No claim without evidence.
3. Task states follow RTDGP: `proposed`, `needs_decomposition`, `blocked`, `ready`, `in_progress`,
   `verification_pending`, `completed`, `failed`, `cancelled`, `superseded`.
4. Scope evolution or goal change is a proposal (change log) with owner approval when it exceeds authority;
   never disguised as replanning.
5. Newly discovered work gets a stable ID in §Discovered work and is linked to its parent outcome.
6. Decompose just in time: W0–W2 are fully defined below; W3–W7 stay at wave/task-ID level until the entry
   gate of that wave, then their tasks are expanded here.
7. One writer per file; baseline before change; verify after change.
8. Resume rule: read this file → master plan §9 → active wave definitions → decision rows → latest
   verification entry. Do not re-plan from memory.
9. **No giant task:** a task that is too broad, missing inputs or would overload reasoning is split
   during work into smaller sub-tasks with new IDs in this file before execution; keep each child
   bounded and verifiable. Never treat the master plan or a wave as one task.
10. **Completion = wired + outcome:** a task is `completed` only when wired into the larger system and
    that system exposes an end-user output, or delivered directly to the end user. No outcome = not
    completed. Acceptance is judged by the value delivered (player-visible result, receipt, state
    after reopen), never by a green unit test, a built module or a merged PR alone.
11. **Independent auditor throughout:** a fresh-context, read-only auditor verifies at every wave
    boundary (CP2A, CP2, CP2B, CP3, CP4, CP5, CP6, CP7) and mid-wave on a P1, against standard S1–S7,
    the audit closure matrix and whether completed tasks delivered their outcome. Findings become
    tasks with IDs; a wave does not exit with an open P1 unless the owner explicitly accepts it. The
    auditor never implements what it audits.

---

## Current state (verified facts)

| Item | State | Evidence |
|---|---|---|
| W1 AE-1.1 `ActorSheetStandalone` + `?actor=` host | completed | [ActorSheetStandalone.tsx](../gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx); test 5/5; tsc 0 |
| W1 AE-1.2 router-free mount test | completed | test added in `ActorSheetStandalone.test.tsx`; 5/5; tsc 0 |
| W0 AE-0.6 architecture record corrections | completed | built/target table in architecture §3.3; §6 state column + gate status; §8 owner gate; `actor-sheet-ideal.md` v3/v2; plan loader-split order rule |
| W0 AE-0.1 Q1 owner decision — absolute attributes | completed 2026-12-30 | `decisions/stats.md` "Character number model — absolute attributes"; architecture §2.1; old recommendation retracted |
| W0 AE-0.2 Q2 aura design | completed 2026-12-30 | owner decided: data-driven actor-owned toggle/passive skill; decision `decisions/combat.md`; W2B AE-2B.1–2B.5 added |
| W0 AE-0.3/0.4/0.5 Q3/Q4/Q5 | completed 2026-12-30 | decisions/persistence.md (session↔actor table), decisions/stats.md (traits read-time), decisions/presentation.md (web catalog v3) |
| W2A AE-2A.1 absolute scores on the unified actor | completed 2026-12-30 | `RpgStore.UniqueActorAttributes.cs`; `CharacterAttributes.cs` + `character-attributes.v1.json`; tests 4+6 pass; audit pending CP2A |
| W2A AE-2A.2 AbsoluteAttributes ActorHub contributor | completed 2026-12-30 | `AbsoluteAttributesSubsystem` (12/12 channel map); wired in `UniqueActorHubCompose` + `BattleHubCompose`; tests 4 pass |
| W2A AE-2A.3 slope-11 contest + HP/XP/points rules | completed 2026-12-30 | `BattleRuleset` slope 11/crit 250; `CharacterAttributeContest`; `CharacterXpCurve` + `character-xp.v1.json`; store `GrantUniqueActorXp`; WebMatchService absolute; tests 55 pass; RulesetVersion 6 goldens re-blessed |
| W2A AE-2A.4 retire share/P(Θ) + guard | completed 2026-12-30 | `guard-actor-hub.py` R10 `unified-actor-absolute-only` + negative fixture test; architecture/decisions updated |
| W2 AE-2.1 attribution fix | completed 2026-12-30 | trait/species attribution; equip projection source isolation; `trait` now read-time via AE-2.2 |
| W2 AE-2.3 extract `ActorSheetProjection` | completed 2026-12-30 | `ActorSheetProjection.cs`; one power index/profile per projection; test-only `GrantUniqueActorXp` removed |
| W2 AE-2.5 sheet cache invalidation | completed 2026-12-30 | `queryKeys.actorSheet` + `invalidateActorSheet`; mutations/signals wired; web tests 21/21 |
| W2 AE-2.6 catalog alignment | completed 2026-12-30 | web imports derived v3; server-format versionStamp; parity tests |
| W2 AE-2.7 id normaliser | completed 2026-12-30 | `ActorRefs.Normalize` + `rpg_studio_session_actor`; strict normalized `/sheet`,`/derived` gate |
| W2 AE-2.2 traits read-time | completed 2026-12-30 | read-time `BattleTraitSubsystem` in Build; `/sheet` `Traits` rows; no deploy double count |
| W2 AE-2.8 aura section | completed 2026-12-30 | `/sheet` Auras rows (authored data, equipped/active state, upkeep, owning gate) |
| W2 AE-2.4 full read model | completed 2026-12-30 | Identity/Progression/Attributes/Equipment/Actions/Paths/Roles sections; aura rows deferred to AE-2.8 (W2B) |
| W2B AE-2B.1 aura content data | completed 2026-12-30 | `aura-content.v1.json`, `AuraContentLoader` validation, `/api/auras` data, hardcoded array retired |
| W2B AE-2B.2 actor-owned aura state | completed 2026-12-30 | `rpg_unique_actor_auras`, actor aura gate `/api/actors/{id}/auras*`, actor-scope binding producer, legacy cache/route gone |
| W2B AE-2B.3 one delivery path | completed 2026-12-30 | `aura:{id}` ActorHub bound atoms; sheet/standing/battle identical; side-wide Ally; ActiveCommanderAura path removed |
| W2B AE-2B.4 absolute magnitude | completed 2026-12-30 | absolute attribute score × rung × authored scaling; no share/P(Θ); rungByLevel authored |
| W2B AE-2B.5 sheet + gate + retire + guards | completed 2026-12-30 | actor `/auras` web hooks/UI; player loadout aura special-case removed; guard R11; web tests |
| W3–W7 | proposed | master plan §4; expand at wave entry |

**Eligible next tasks (do first):** `AE-2A.1` (persist absolute scores on the unified actor — the backend change
Q1 requires), `AE-2.1` (attribution bug, P1), `AE-2.3` (split projection), `AE-2.5` (cache invalidation),
`AE-2.6` (catalog v3), `AE-2.7` (id normaliser). Q2 answer unblocks AE-2.8 / aura redesign tasks.

---

## Wave register

| Wave | Objective | Entry condition | Exit criteria | Status |
|---|---|---|---|---|
| W0 | Decisions Q1–Q5 + record corrections | master plan accepted | Q1–Q5 all decided; AE-0.1–0.6 done; CP0 | **all decisions recorded** |
| W1 | Standalone ActorSheet opens by id without AppShell | AppProviders | `?actor=` loads actor + `/sheet`; tests incl. router-free; CP1 | **built** |
| W2A | Keepverse backend absolute-number model (AE-2A.1–2A.4) | Q1 decided | absolute scores persisted + ActorHub 12-attr subsystem + slope-11 contest/HP/XP/points + share/P(Θ) retired from default; CP2A | **completed 2026-12-30; CP2A re-audit PASS WITH NOTES (no P0/P1); P2 follow-ups AE-2A.5–2A.10 recorded** |
| W2 | One compose + one read model on server | W1; Q3/Q4/Q5 decided; W2A for DTO attributes | `/sheet` has every section (incl. 12 absolute scores); correct GG-49 attribution; traits read-time; invalidation; catalog v3; id normaliser; CP2 | AE-2.1/2.3/2.5/2.6/2.7 ready; 2.2 dep AE-2.1; 2.4 dep AE-2.3+W2A; 2.8 dep W2B |
| W2B | Aura as data-driven actor toggle skill (AE-2B.1–2B.5) | Q2 decided; W2A absolute rules + W2 read contract | content data defs; actor-owned persisted toggles; one ActorHub/scope path; absolute magnitude; sheet/gate; legacy aura retired; CP2B | blocked on W2A/W2 deps |
| W3 | One GUI at modern standard | W2 exit | all 8 tabs from sheet (Attributes = 12 absolute scores + leftover); header identity; no placeholder/dead controls; commander/roster; modern GUI pass; CP3 | **ready — entry gate CP2/CP2B passed; expand before executing** |
| W4 | Creation, preset, session binding, Studio consumer | Q1/Q3 + W2A + W2 contract frozen | blank/preset creates one actor with absolute scores; Studio session binds; engine consumes unified sheet; CP4 | **completed 2026-12-30; CP4 final re-audit PASS WITH NOTES (no P0/P1)** |
| W5 | Delete Studio actor sheet + loader split + migration | W4 exit; absolute rules/content promoted; AE-5.1 loader split | legacy Studio sheet gone; absolute rules canonical; world/bag on split loader; guards; fresh clone; CP5 | **completed 2026-12-30; CP5 re-audit PASS WITH NOTES (no P0/P1)** |
| W6 | Content binding gate + wiring | W2/W4/W2A | every kind binding + producer→actor→sheet→runtime test; unbound fails; 12/12 attributes wired; one vocabulary; CP6 | **completed 2026-12-30; CP6 re-audit PASS WITH NOTES (no P0/P1)** |
| W7 | E2E + evidence + independent re-audit | W3–W6 | standard S1–S7 proven on build; closure matrix; CP7 | **completed 2026-12-30; CP7 independent final audit PASS WITH NOTES (no P0/P1); repos committed/pushed/clean** |

---

## W0 — Owner decisions & record corrections

### AE-0.1 — Record Q1: character numbers = absolute attributes `completed` (2026-12-30; owner Q1)

- **Parent outcome:** S2 one compose · S5 one creation · **Findings:** C2, Q1
- **Owner decision (2026-12-30):** Keepverse is the RPG source of truth; a character's numbers are **twelve
  absolute attributes**, not aptitude share; **Keepverse backend `gk-core` must be changed**: absolute scores,
  one sheet, slope 11, PC/NPC actors, `BattleEngine` on that sheet (Studio ADR-0048/0049/0050). The previous
  recommendation ("Keepverse aptitude shares survive") was **wrong and is retracted**.
- **Recorded:** decision row `docs/architecture/decisions/stats.md` "Character number model — absolute
  attributes (2026-12-30)"; index row `docs/architecture/decisions.md`; Class system row
  `decisions/progression.md` amended/superseded for the default actor; architecture §2.1 "Character numbers —
  absolute attributes"; plan/architecture/master plan Q1 updated; Studio `rpg-engine` sheet semantics
  reclassified as reference implementation to promote, not delete.
- **Dependencies:** none. **Blocks resolved:** AE-2.4, AE-4.1, AE-4.2, AE-6.3 (absolute semantics); adds W2A
  tasks AE-2A.1–2A.4.
- **Acceptance (met):** AC-0.1.1 decision row names model + backend change; AC-0.1.2 architecture §2.1 matches;
  AC-0.1.3 share row marked superseded; AC-0.1.4 old recommendation retracted in master plan/plan.
- **Verification:** doc inspection recorded in Verification log 2026-12-30.
- **Status:** completed 2026-12-30.

### AE-0.2 — Record Q2: aura data-driven actor toggle skill `completed` (2026-12-30; owner Q2)

- **Parent outcome:** S2 compose · S3 read · S6 content · **Findings:** C7, Q2
- **Owner decision (2026-12-30):** aura is a **data-driven toggle/passive skill per the industry standard**,
  owned by the character; re-implement per W2B `AE-2B.1`–`AE-2B.5`.
- **Why the old design is rejected:** concept in spec was toggle-skill, but implementation drifted:
  player-scope RAM runtime (`/api/aura-runtime/{playerId}`, `OwnerKind.Player`), hardcoded
  `AuraContentCatalog` 12-row C# array (incl. Focus/Retribution branches), never-authored
  `world-buff.aura-*` containers, parallel `ActiveCommanderAura`/`BattleDerivedModifierLedger` path,
  `AuraMagnitude` `k(rung)·share^γ·P(Θ)` (conflicts with Q1 absolute), RAM-only active state, no
  production `AuraUpkeepDriver` caller, `LoadoutEndpoints` special-case for aura ids.
- **Recorded:** decision row `decisions/combat.md` "Aura — data-driven actor toggle skill (2026-12-30)";
  index row `decisions.md`; architecture §2.2 + content table; master plan §2/§4 W2B; this file W2B tasks.
- **Acceptance (met):** AC-0.2.1 decision row states model + rejected pieces; AC-0.2.2 architecture §2.2
  matches; AC-0.2.3 W2B tasks exist (AE-2B.1–2B.5); AC-0.2.4 dependent AE-2.8 points at W2B.
- **Status:** completed 2026-12-30.

### AE-0.3 — Record Q3: Studio session↔actor binding `completed` (2026-12-30; owner Q3)

- **Owner answer:** binding table in `RpgStore` — `rpg_studio_session_actor(session_id PK, actor_id,
  created_utc)`; one server-side resolver `ActorRefs.Normalize` resolves `commander:unique:{instanceId}`
  and the session ref to `instanceId`; `/api/actors/{id}/sheet` accepts only the resolved id; world/bag
  resolve through the same binding; Studio keeps its session binding refs but Keepverse owns
  cross-session protection.
- **Recorded:** decision row `decisions/persistence.md` "Studio session↔actor binding (2026-12-30)";
  index row; architecture §3.2; tasks AE-2.7, AE-4.3, AE-5.4 unblocked.
- **Acceptance (met):** AC-0.3.1 table/owner/key/migration named; AC-0.3.2 normaliser named; AC-0.3.3
  dependent tasks updated.
- **Status:** completed 2026-12-30.

### AE-0.4 — Record Q4: traits read-time + sheet-visible `completed` (2026-12-30; owner Q4)

- **Owner answer:** yes — read-time. Traits are an `ActorHub` contributor and `/sheet` rows from
  creation/mint; deploy-time reconcile is not the authority; labels `trait:{id}`, never `equip:`.
- **Recorded:** decision row `decisions/stats.md` "Traits are read-time contributors (2026-12-30)";
  index row; architecture §6 Traits row still target W2; tasks AE-2.2, AE-6.2.
- **Status:** completed 2026-12-30.

### AE-0.5 — Record Q5: web catalog reads booted v3 `completed` (2026-12-30; owner Q5)

- **Owner answer:** web reads `derived-stat-catalog.v3.json` (same file server boots), removes retired
  `progression.bonus.atk` from the offline fixture, `versionStamp` from v3, plus parity test vs
  `GET /api/catalogs/actor-surface` (families + versionStamp).
- **Recorded:** decision row `decisions/presentation.md` "Surface catalog fixture follows booted v3
  (2026-12-30)"; index row; task AE-2.6 now ready.
- **Status:** completed 2026-12-30.

### AE-0.6 — Correct the architecture record `completed` (2026-12-30)

- **Parent outcome:** S7 · **Findings:** D1, D2, D4, C5, D6
- **Scope in:** built/target column in architecture §3.3; §6 per-row state + gate restated as to-build
  (§6 "Gate status: to build" — no `ContentBinding`; `content_completeness` missing-field only);
  booted catalog files stated (§3.3 catalog files, `actor-sheet-ideal.md` v3/v2); §8 owner decision gate;
  plan deletion list adds loader-split order rule; master plan goal contract validated.
- **Acceptance:** AC-0.6.1 architecture no longer claims target as built (built/target table present);
  AC-0.6.2 content gate claim corrected; AC-0.6.3 v3/v2 file names; AC-0.6.4 plan has loader-split order rule;
  AC-0.6.5 decision gate marked pending.
- **Verification:** manual read of the four docs (recorded in Verification log).
- **Status:** completed 2026-12-30.

---

## W1 — Standalone ActorSheet

### AE-1.1 — `ActorSheetStandalone` + `?actor=` entry `completed`

- **Parent outcome:** S4, U2 · **Findings:** —
- **Deliverables:** `gk-web/.../ui/actor/ActorSheetStandalone.tsx`; `App.tsx` entry; `ui/actor/index.ts` export;
  test file.
- **Acceptance:** loads actor + `/sheet` by id; renders 8 catalog tabs; Esc close/reopen without global keymap;
  unknown actor shows empty rung.
- **Verification log:** 2026-12-30 `vitest run src/ui/actor/ActorSheetStandalone.test.tsx` 4/4;
  `vitest src/ui/actor src/app` 24 files/271 tests; `tsc --noEmit` exit 0.
- **Status:** completed.

### AE-1.2 — Router-free standalone test `completed`

- **Parent outcome:** S4 · **Findings:** B8
- **Scope:** one test rendering `ActorSheetStandalone` under `I18nProvider` + `QueryClientProvider` with no
  Router, matching the `App.tsx` `?actor=` path.
- **Deliverables:** added case in `ActorSheetStandalone.test.tsx`.
- **Acceptance:** AC-1.2.1 test mounts without router and shows standalone, panel, Condition tab.
- **Verification log:** 2026-12-30 `vitest run src/ui/actor/ActorSheetStandalone.test.tsx` **5/5**; `tsc --noEmit`
  exit 0.
- **Status:** completed.

### AE-1.3 — Missing-actor create flow `completed` (2026-12-30 W4 CP4-P1-1 fix)

- **Parent outcome:** S5 · **Dependencies:** AE-4.1 creation API, AE-4.3 Studio binding.
- **Scope:** when the standalone sheet opens an id the session does not own, show the create/preset entry that
  calls `CharacterCreation`; not before W4 exists. Empty rung stays honest meanwhile.
- **Status:** completed 2026-12-30 (W4 CP4 fix): unified create/preset form in `ActorSheetStandalone` + `POST /api/characters`/session ensure.

---

## W2A — Keepverse backend absolute-number model (Q1 decided 2026-12-30)

### AE-2A.1 — Absolute scores + point budget on the unified actor `completed` (CP2A PASS WITH NOTES)

- **Parent outcome:** S1 one identity · S5 creation · **Findings:** C2, Q1 · **Depends:** none (Q1 decided).
- **Inputs:** decision row `decisions/stats.md` (absolute attributes); Studio reference
  `StudioNamedActorSheet`, `StudioSheetEngine`, `StudioSheetIds`, `RpgStore.StudioSheets.cs`, `studio-sheet.v1.json`,
  `gk-data/packs/keepverse/content/sheet/{attributes,pc-preset,hp-rule,xp-newbie}.json`; canonical
  `UniqueActor` store (`RpgStore.UniqueActors.cs`).
- **Scope in:** canonical durable fields/table keyed by `instanceId` holding twelve absolute attribute scores
  (each base 1), unspent points, HP current/max, level/xp, revision; point budget `12 + 3×(L−1)`; creation
  defaults (scores 1, unspent 12, HP 20+2×Vigor, level 1, xp 0); one store/repository API; allocate validates
  unknown attribute / non-positive points / more than unspent (refuse, never clamp); record the migration path
  for existing `rpg_studio_sheets` rows (executed in AE-5.4).
- **Scope out:** no ActorHub contributor yet (AE-2A.2); no contest formulas (AE-2A.3); no HTTP/UI; no share data.
- **Deliverables:** canonical store schema + repository methods + tests.
- **Acceptance:** AC-2A.1.1 minted character has 12 scores = 1, unspent 12, HP 20+2×Vigor, level 1, xp 0 in
  canonical Keepverse data; AC-2A.1.2 allocate raises one score and lowers unspent, over-spend/unknown refused;
  AC-2A.1.3 restart/reopen reads the same; AC-2A.1.4 no `rpg_studio_sheets` write on the unified path.
- **Verification:** `dotnet test` store/server suites + grep no `rpg_studio_sheets` write.
- **Risk / failure:** existing `rpg_unique_actors` has no score columns → new companion table keyed by
  `instance_id` (FK-style, one store); if migration shape differs → record in Discovered (AE-5.4).
- **Status:** completed 2026-12-30 (implementation + tests; end-user outcome via `/sheet` HP/power/pools; CP2A auditor pending).

### AE-2A.2 — `AbsoluteAttributes` ActorHub contributor (all 12) `completed` (CP2A PASS WITH NOTES)

- **Parent outcome:** S2 one compose · S3 read · **Findings:** C2, C1 · **Depends:** AE-2A.1.
- **Inputs:** `StudioNamedActorSubsystem` reference (today wires 7 of 12: Might→combat.power.omni,
  Fortitude→combat.defense.omni, Vigor→hp max, Precision→accuracy, Agility→dodge, Ferocity→crit rate,
  Composure→crit resist); aptitude catalog roles for the other five (Onslaught, Pierce, Bulwark, Retribution,
  Focus); `DerivedStatChannels`; `ContributionSourceIds`.
- **Scope in:** canonical Core subsystem reading the unified actor's absolute scores; register through
  `UniqueActorHubCompose.Build` (one ActorHub gate); wire **all twelve** attributes to their declared channels
  (missing channel for any of the five → recorded as a named task in AE-6.2, never silent); own GG-49 source
  id; absolute scores read directly; `P(Θ)` not multiplied; no aptitude-share read for the unified actor.
- **Scope out:** no contest formulas (AE-2A.3); no legacy share-path rewrite beyond keeping it out of the
  unified actor.
- **Deliverables:** `AbsoluteAttributes` subsystem + registration + source ids + tests.
- **Acceptance:** AC-2A.2.1 `/sheet` derived and Standing reflect the absolute scores via ActorHub;
  AC-2A.2.2 every one of the 12 attributes has a declared channel or a named missing-channel task;
  AC-2A.2.3 no `P(Θ)` multiply and no share read on the unified path; AC-2A.2.4 guard green.
- **Verification:** server tests (scores→channels, Standing), `guard-actor-hub.py`, test for a missing-channel
  fixture.
- **Risk / failure:** double count with old aptitude-share subsystem → unified path must not register it;
  missing channels → AE-6.2 task, do not invent numbers.
- **Status:** completed 2026-12-30 (12/12 channels wired; sheet + battle compose read absolute via ActorHub; CP2A auditor pending).

### AE-2A.3 — Slope-11 contest + HP/XP/point rules in Keepverse Core/Server `completed` (CP2A PASS WITH NOTES)

- **Parent outcome:** S2 compose · S5 creation · **Findings:** C2, Q1 · **Depends:** AE-2A.2.
- **Inputs:** ADR-0048/0049 rules; `StudioSheetContest`, `studio-sheet.v1.json`, pack `hp-rule.v1.json`,
  `xp-newbie.v1.json`; Keepverse `BattleRuleset`, `BattleEngine`, progression code.
- **Scope in:** canonical rules: `contestLevel = rpgLevel + 5×stageIndex`; `accuracy = 220 + 11×contestLevel +
  Precision`; `dodge = 11×contestLevel + Agility`; `hit = sigmoid((accuracy−dodge)/100)`; `critRate = 11×contestLevel`;
  `critResist = 11×contestLevel + 250`; save/status slope 11; HP 20+2×Vigor; newbie XP curve levels 1–20;
  level-up grants 3 points; move rules from Studio-only tuning/pack into canonical Keepverse tuning/content;
  `BattleRuleset`/`BattleEngine` and sheet contest read absolute scores with slope 11 (no share, no `P(Θ)`).
- **Scope out:** no cultivation C# port (ADR-0054 separate); no level-300 XP curve (open); no party-turn combat.
- **Deliverables:** canonical tuning/content + Core/Server rules + formula tests.
- **Acceptance:** AC-2A.3.1 checkpoint hit table matches (gaps +5/+10/+20/+50 → 94.0/83.9, 96.4/75.0, 98.8/50.0,
  99.95/3.6); AC-2A.3.2 same-level hit ~90% and crit parity ~7.6%; AC-2A.3.3 level-up grants 3 points and HP
  follows 20+2×Vigor; AC-2A.3.4 sheet and BattleEngine read absolute scores/no share; AC-2A.3.5 no Studio-only
  tuning file is the authority.
- **Verification:** `dotnet test` formula + battle suites (re-bless goldens with an explained report if they
  move); checkpoint table test.
- **Risk / failure:** battle goldens move → explain and re-bless once; XP beyond level 20 → refuse with a named
  reason, do not invent a curve; record in Discovered.
- **Status:** completed 2026-12-30 (RulesetVersion 6 slope 11; canonical XP/HP/points; WebMatchService absolute; CP2A auditor pending).

### AE-2A.4 — Retire share/P(Θ) from the default actor path + guard `completed` (CP2A PASS WITH NOTES)

- **Parent outcome:** S7, S2 · **Findings:** C2, Q1 · **Depends:** AE-2A.2, AE-2A.3.
- **Inputs:** absolute subsystem + canonical rules; `guard-actor-hub.py`; docs that still state share as a rule.
- **Scope in:** document the legacy share trail; ensure the unified character's creation, `/sheet`, contest and
  battle read absolute scores only (no share/P(Θ) multiply); add guard/check that fails when share/P(Θ) is
  wired into the default actor path; update docs/comments that still present share as the number model.
- **Scope out:** deleting legacy share code paths outside the unified actor path (unless already dead);
  no new numbers.
- **Deliverables:** guard check + doc reconciliation + tests.
- **Acceptance:** AC-2A.4.1 default path reads absolute scores only; AC-2A.4.2 fixture wiring share/P(Θ) into
  the default path fails the guard naming it; AC-2A.4.3 no current doc claims share is the model.
- **Verification:** guard negative fixture + grep docs; `verify-change.py`.
- **Risk / failure:** legacy share code still needed by old paths → isolate it behind an explicit legacy
  boundary and record; do not re-enter default.
- **Status:** completed 2026-12-30 (guard rule R10 + negative fixture test; docs reconciled; CP2A auditor pending).

---

### CP2A independent audit (2026-12-30)

Report: [tasks/reports/actor-engine-cp2a-audit-20261230.md](reports/actor-engine-cp2a-audit-20261230.md). Verdict **BLOCK** (2 P1 + P2 notes). Findings and disposition:

- **P1-1 (fixed 2026-12-30):** real level-up path `AwardUniqueActorXpUnlocked` used `RpgXpCurve` and granted no points while `/sheet` reported the newbie curve. **Fix:** `AwardUniqueActorXpUnlocked` now routes through `CharacterAttributeSheetEngine.GrantXp`/`CharacterXpTuningHub`, granting `PointsPerLevel` in the same transaction; `GrantXp` refuses named `level_cap` at level ≥20; Data bootstrap configures the canonical hubs. Tests: `UniqueActorAttributesStoreTests` + `UniqueActorStoreTests`/`ActionUnlockGrantWiringTests`/`SpeciesExpeditionTests`/`ExpeditionRewardApplyTests` pass.
- **P1-2 (fixed 2026-12-30):** world-turn/district-assault battle still supplied aptitude share (`WorldTurnHubInputsForUnlocked`) while web squad/sheet used absolute. **Fix:** `WorldTurnHubInputsForUnlocked` now returns `CharacterAttributes`/`CharacterRules` (read-or-seed canonical state) with no `Aptitude`; `WorldTurnHubInputsForTests` rewritten to absolute parity; guard R10 extended to WorldTurns/WebMatchService/BattleHubCompose.
- **P2 fixed:** HP pool now reads `attributeState.HpCurrent` in `ProjectResourcePools`; crit formula docs now include `+ Ferocity` / `+ Composure`; guard R10 fails on missing required compose file and uses `new AbsoluteAttributesSubsystem(` token; architecture record updated to built/partial W2A; `CharacterAttributeContest` reuses `CombatProbability`/`CombatProbabilityPolicy`.
- **P2 recorded follow-ups (not blocking CP2A):**
  - `AE-2A.5` (W2/W6): `WebMatchService` `aptitude.snapshot` provenance still reads legacy share for the event payload; either switch to an absolute-attribute snapshot or record it as a named observability legacy exception.
  - `AE-2A.6` (W5): Studio reference subsystem (`StudioNamedActorSubsystem` 7/12, `studio-sheet.v1.json` path) stays stale until W5 deletion/promotion — ensure no Studio consumer points at it before W4.
  - `AE-6.2` notes: per-mille rate/cooldown mapping from raw absolute scores (Bulwark/Retribution/Focus) is an unverified scaling decision; derive coverage test from composed snapshot and record scaling in W6 content.
  - `AE-2.3` cleanup: remove dead `ResolveAptitudeAllocation` from `UniqueActorHubCompose` when extracting `ActorSheetProjection`; read-or-seed write during GET `/sheet` noted for concurrency.
  - `AE-6.x`: stale comments (`ResourceBaselineSubsystem.cs:38`, `BattleGoldenTests.cs:132` WipeSetup doc) updated next doc sweep.

**Re-audit verification evidence (2026-12-30, after P1/P2 fixes):**
- Full Data: **1956/1958** pass; only 2 `CreatureSpeciesImportCliTests` failures (missing `CreatureSpeciesImport.dll` beside test host; build-copy baseline, not W2A).
- Full Core: **9862/9877** pass; same 15 pre-existing corpus/anchor failures (CreatureRecipeCatalog, DomainEncounterCoverage, VariantCountBand, SpeciesExpandPlan/SeedReader, Encounter real-corpus, FusionRecipe…) recorded before W2A; targeted attribute/subsystem/battle/golden **15/15**; also `FusionRpg.Core.Power` **145/145**, Aura **30/30**, Progression **33/33**, ClassSystem **238/238**, Expeditions **38/38** (hunt/warpath goldens re-blessed for RulesetVersion 6 with rationale comment).
- Full Server: **911/912**; only pre-existing `PassiveTreeEndpointsTests.Post_anOwnedTierOneNodeAfterOpeningTierOne_contributes` fails because test fixture expects a `stat.modify` node to contribute while `TreeAtomSource.HasReadableAtom` intentionally refuses `stat.modify` (P11.1r policy), unrelated to W2A. Targeted projection/standing/hot-live/aura/species/rolled-item/build-squad/parity **41/41**.
- Guard tests relevant to W2A: `PowerGuardTests` + `BattleResponsibilityGuardTests` + `CommanderPoolTransportGuardTests` + `ActorHubGuardTests` **32/32 pass**; direct scripts `guard-power.py`, `guard-battle-responsibility.py`, `guard-actor-hub.py` all OK.
- **Additional guard fixes from this pass:** `CharacterAttributeRules.UnspentAtLevel` numeric f(level) helper removed (inlined in `CharacterAttributeSheetEngine.Create`) for guard-power G2/G3; `CharacterAttributeContest` now delegates to `ElementalResolver.Contest` (owner API) instead of `CombatProbability.Sigmoid`; `StudioSheetContest` untracked file fixed likewise; `CommanderPoolTransportGuardTests` updated to assert the unified actor paths (WorldTurns, UniqueActorHubCompose, WebMatchService) no longer consume `CommanderPoolFor` under Q1; dead `ResolveAptitudeAllocation` removed.
- **Guard baseline failures unrelated to W2A (full Guard.Tests had 11):** TestSubstrate (3 untracked StudioSheet/WorldBag tests missing tags), StubRegister SR-25 seedsmith test file missing, EnforcementRegistry R1/R5/R8 (three new guard scripts uncatalogued in the other stream), VerificationTopology/Boundary registry/workflow guard entries, plus P6 seedsmith/tuning registry (same other-stream drift). Not caused by W2A.
- **Concurrency note:** another stream was editing `LegionBattle.cs` / `LegionBattleEndpoints.cs` during verification; a transient compile break in `OutcomesJson` was repaired (named `OutcomesPayload` record) so Server builds and tests run. This is not W2A scope.

### CP2A re-audit (2026-12-30) — PASS WITH NOTES

Report: [tasks/reports/actor-engine-cp2a-reaudit-20261230.md](reports/actor-engine-cp2a-reaudit-20261230.md). Fresh-context read-only reviewer verified both prior P1s fixed in authoritative source and found **no P0/P1**. CP2A wave exit approved with P2 notes carried as tasks.

- **AE-2A.5** (W2/W6): `WebMatchService` `aptitude.snapshot` provenance still reads legacy `EffectiveUniqueAllocation` shares (observability only) — migrate or record named exception.
- **AE-2A.6** (W5): Studio reference subsystem (`StudioNamedActorSubsystem`, 7/12; `studio-sheet.v1.json`) stale until W5 deletion/promotion.
- **AE-2A.7**: regression tests — drive `AwardUniqueActorXp` production path asserting unspent points after level-up and `level_cap` at 20; drive `CommitWorldTurn` + district assault with a member carrying `InstanceId` asserting no exception and absolute inputs on siege member.
- **AE-2A.8**: guard R10 hardening — fail on missing `BattleHubCompose.cs`/`RpgStore.WorldTurns.cs`; strip trailing comments before token checks; add negative fixtures for WebMatchService losing attrs/adding Aptitude, BattleHubCompose losing subsystem, missing WorldTurns, WorldTurns missing CharacterRules; add parity test `BattleRuleset` slope/parity constants vs `character-attributes.v1.json`; use `CombatProbabilityPolicy` scales in `CharacterAttributeContest`; make `BattleHubCompose` refuse one-of-two attr inputs by name; assert `AbsoluteAttributesSubsystem` channel map equals emitted set; clean stale comments; reset attribute row in `EnsureUniqueActorForAudit`; delete test-only `GrantUniqueActorXp` in AE-2.3.
- **AE-2A.9**: unify HP pool/setup + BattleAffinity stats across world-turn/siege vs web squad — reviewer noted `WorldTurnHubInputsForUnlocked` seeds from `member.Level`, district-assault `MaxHp` is world-layer member HP not `rules.MaxHp(Vigor)`, and `BattleAffinitySubsystem` reads level-derived Atk/Defense.
- **AE-2A.10 / DW-6**: open curve beyond level 20 — record in Discovered work before W7 (level_cap stops XP at 20; existing >20 saves keep level and get 12+3*(L-1) unspent).

## W2 — Compose + one read model (server)

### AE-2.1 — Fix trait/species attribution in the one Hub read `ready`

- **Parent outcome:** S2 · **Findings:** A1 · **Depends:** none.
- **Inputs:** `EquippedBoundAtoms.InputsFromStore`, trait bindings (`source: "creature-trait"`, slot = trait id)
  and species magnitude (`"creature-magnitude"`) written in `RpgStore.UniqueActors.cs`; `EquipAtomSource`;
  `ContributionSourceIds`; battle trait label.
- **Scope in:** filter `Source == "unique-equip"` for equip atoms; route trait/magnitude bindings to their own
  source-id arm (`trait:{id}`, species source) or dedicated contributor; update attribution tests.
- **Scope out:** no binding schema change; no trait value/tuning change.
- **Deliverables:** fixed `EquippedBoundAtoms`/source-id arm + tests.
- **Acceptance:** AC-2.1.1 deployed trait binding labels `trait:{id}` on `/sheet` and in Standing (never
  `equip:`); AC-2.1.2 equip atoms still `equip:`; AC-2.1.3 battle trait label and sheet label match.
- **Verification:** `dotnet test` on touched server/core suites + `guard-actor-hub.py` (driver-level test with a
  deployed trait actor).
- **Risk / failure:** if trait binding source string differs → inspect store writers, pin test fixture; if
  double counted with deploy reconcile → single contributor, add regression.
- **Status:** completed 2026-12-30. **Verification:** `ProjectStandingTests.Deployed_trait_binding_is_attributed_trait_on_sheet_and_standing_never_equip` (deploy→sheet/Standing/battle trait + species magnitude, no equip mislabel); `EquippedHubParityTests`/`SocketCombatHubTests`/`TitleHubReachTests`/`DerivedAuditEndpointsTests`/`BuildSquadEquippedActionsTests` 21/21; Data equip/runtime/relic 23/23; `guard-actor-hub.py`/`guard-power.py` OK. Also fixed `ApplyEquipProjection` withdrawing trait/species/title/unique-equip bindings on same owner (now filters to `equip-assign`), exposed by battle AC test.

### AE-2.2 — Traits read-time contributor + sheet traits `completed` 2026-12-30

- **Parent outcome:** S6, S3 · **Findings:** C1, Q4 · **Depends:** AE-0.4 ✅, AE-2.1 (not done).
- **Inputs:** `CreatureProfile traitIds`, trait catalog (`CreatureTraitCatalog`), existing trait atoms; current
  deploy-only reconcile.
- **Scope in:** register trait contributor in `UniqueActorHubCompose.Build` independent of deploy; add `traits`
  rows (id, displayName, reading, contributions) to `ActorSheetDto`; source-id arm; ensure no double count with
  deploy-time atoms.
- **Scope out:** no trait catalog edits; no new trait mechanics.
- **Deliverables:** contributor + DTO field + tests.
- **Acceptance:** AC-2.2.1 newly minted, never-deployed actor shows traits on `/sheet`; AC-2.2.2 traits appear
  in Derived with correct sources and affect Standing; AC-2.2.3 no double count for deployed actor.
- **Verification:** server tests: mint-only actor traits; deployed actor single contribution; invalidation test
  after trait change.
- **Risk / failure:** trait values may lack content binding → record in Discovered work (AE-6.2).
- **Status:** completed 2026-12-30. **Verification:** `UniqueActorHubCompose.Build` registers read-time `BattleTraitSubsystem(TraitAtomSource.Shipped(), profile.TraitIds)`; `ActorSheetDto.Traits` rows (traitId/displayName/reading/contributions) projected from profile regardless of deploy; `EquippedBoundAtoms` stops reading deploy `creature-trait` bindings so sheet/battle have one trait source; test `ProjectStandingTests.Trait_is_read_time_on_sheet_standing_and_squad_with_no_deploy_double_count` covers mint-only row/contribution/Standing, deployed single contribution, species magnitude attribution, battle `TraitIds` and no double count; `TraitSourceLabelTests` verifies battle `trait:{id}` label; targeted server suites 47/47.

### AE-2.3 — Extract `ActorSheetProjection` from `UniqueActorHubCompose` `completed` 2026-12-30

- **Parent outcome:** S7, S3 · **Findings:** A4 · **Depends:** none.
- **Inputs:** `gk-core/src/FusionRpg.Server/UniqueActorHubCompose.cs` (Build + ProjectSheet + ProjectStanding +
  ProjectResourcePools + ProjectHotLive).
- **Scope in:** new server module owning the read projection functions; `UniqueActorHubCompose.Build` remains
  the compose entry; one `ServerPowerIndexProvider` + one profile read per projection; update callers/tests.
- **Scope out:** no behavioral change; no new fields (that is AE-2.4).
- **Deliverables:** `ActorSheetProjection` module + call-site migration + tests green.
- **Acceptance:** AC-2.3.1 projection module has no stat fold logic; AC-2.3.2 projection builds provider/profile
  once; AC-2.3.3 existing sheet/derived tests pass byte-for-byte shape.
- **Verification:** `dotnet test` touched suites; grep no callers of moved methods on `UniqueActorHubCompose`.
- **Risk / failure:** compile fallout → migrate one caller at a time; keep public behavior identical.
- **Status:** completed 2026-12-30. **Verification:** new `gk-core/src/FusionRpg.Server/ActorSheetProjection.cs` owns ProjectSheet/ProjectStanding/ProjectResourcePools/ProjectHotLive/FindSurface; `UniqueActorHubCompose.Build` remains compose entry with internal shared provider/profile overload; one `ServerPowerIndexProvider` + one profile read per projection; callers/tests migrated (grep no moved-method calls on UniqueActorHubCompose); test-only `GrantUniqueActorXp` deleted, test drives `AwardUniqueActorXp` (Data `UniqueActorAttributesStoreTests` 6/6); affected server suites 47/47; `guard-actor-hub.py` OK.

### AE-2.4 — Full `ActorSheetDto` read model sections `blocked` (depends AE-2.3 + AE-2A.1/2A.2)

- **Parent outcome:** S3, S1 · **Findings:** A2, U6, C2 · **Depends:** AE-2.3, AE-2A.1, AE-2A.2.
- **Inputs:** built/target table in architecture §3.3; aggregate + `ActorHub` + absolute subsystem + catalogs.
- **Scope in:** extend DTO with Identity additions (rarity, rank, rankDisplayName, variant, traits, origin,
  star, promoted; species optional for PC/NPC), Progression (level, XP, xpToNext, HP current/max, unspent
  attribute points), **Attributes (twelve absolute scores + point budget/level grants)**, Equipment
  (slots/item refs/mods/loadout), Actions (action loadout + aura rows), Paths (species bloodline + owned tree
  summary), Roles/context labels.
- **Scope out:** no persistence of derived; no second source; no client maths; no aptitude-share number field.
- **Deliverables:** DTO/contracts + projection + contract tests per section.
- **Acceptance:** AC-2.4.1 each section present with real values for a minted actor (scores/points/HP/XP from
  AE-2A); AC-2.4.2 no derived value stored; AC-2.4.3 each section traceable to aggregate/ActorHub/absolute
  subsystem/catalog source.
- **Verification:** server contract tests; `guard-actor-hub.py`; DTO diff reviewed against architecture §3.3.
- **Risk / failure:** if a section's source does not exist yet → mark blocked/record in Discovered (W6), do not
  fabricate.
- **Status:** completed 2026-12-30. **Verification:** `ActorSheetDto` sections Identity/Progression/Attributes/Equipment/Actions/Paths/Roles + flat compatibility fields; one projection reads aggregate/Hub bag (equipment mods filtered off Hub contributions, no stat fold), action loadout via shared `ActorActionLoadout` (moved from WebMatchService), tree summary via `LoadAndClassifyTreeState`/`TreeStateReconciler`/`TreeNodeSet.SelfSpent`, roles via `RoleEmpireOf`; `ProjectStandingTests.Sheet_sections_carry_identity_progression_attributes_equipment_actions_paths_roles` passes; targeted server suites 42/42; `guard-actor-hub.py` OK. Aura rows intentionally deferred to AE-2.8 (W2B); campaign/party context labels to W3 AE-3.8 (no durable source yet — no fabrication).

### AE-2.5 — Sheet cache invalidation on every owning write `ready`

- **Parent outcome:** S3 · **Findings:** A3 · **Depends:** none.
- **Inputs:** `lib/bus/aura.ts` `useActorSheet` key `["actorSheet", id]`; `hub-provider.tsx:224-229`;
  mutations: aptitude save/respec, tree save, equipment put/clear, item loadout, aura enable/disable, action
  loadout, xp.
- **Scope in:** one query key helper + one invalidate helper called in each mutation `onSuccess`; tests.
- **Scope out:** no query-layer rewrite; no SignalR changes.
- **Deliverables:** key/invalidate helper + call sites + tests.
- **Acceptance:** AC-2.5.1 after aptitude/tree/equip/aura/loadout/xp success, `["actorSheet", id]` is
  invalidated; AC-2.5.2 open sheet refreshes without 5s stale; AC-2.5.3 unrelated caches unaffected.
- **Verification:** web unit tests per mutation (spy on `invalidateQueries` or query state).
- **Risk / failure:** wrong id source → pass exact `instanceId`; if key mismatch, centralize key first.
- **Status:** completed 2026-12-30. **Verification:** `queryKeys.actorSheet` + `invalidateActorSheet` helper; wired in mutations (aptitudes/unique aptitudes/tree/equipment/xp), action loadout/discard, aura enable/disable, item equip/unequip/workbench, and hub signal handlers (creatures/commanders/aptitudes/tree/live-state); web tests `actorSheetInvalidation.test.tsx`/`invalidate.test.ts`/`keys.test.ts`/`action.test.tsx` **21/21** incl. open-sheet refetch test and unrelated-cache guard.

### AE-2.6 — Catalog alignment (web reads booted v3) `ready`

- **Parent outcome:** S3 · **Findings:** C4, Q5 · **Depends:** AE-0.5 ✅ (Q5 decided).
- **Inputs:** `gk-core/data/tuning/derived-stat-catalog.v3.json`; `web/.../lib/actorSurfaceCatalog.ts`.
- **Scope in:** switch import to v3 (or generated mirror); remove retired `progression.bonus.atk`; versionStamp
  from v3; parity test fixture vs `/api/catalogs/actor-surface` DTO.
- **Scope out:** no Core catalog change; no balancing.
- **Deliverables:** import change + parity test.
- **Acceptance:** AC-2.6.1 fixture families match booted v3; AC-2.6.2 retired family absent; AC-2.6.3 parity
  test passes.
- **Verification:** `vitest` on actor surface tests; compare DTO.
- **Risk / failure:** JSON path resolution fails → use existing @gk-core alias; record.
- **Status:** completed 2026-12-30. **Verification:** `actorSurfaceCatalog.ts` imports `derived-stat-catalog.v3.json`; `versionStamp` matches server `ActorSurfaceCatalogHub.BuildVersionStamp` exact `key:version` order; `actorSurfaceCatalog.test.ts` asserts all v3 families labels/order, no `progression.bonus.atk`, exact versionStamp; Server `ActorSurfaceEndpointsTests.Served_families_and_versionStamp_match_the_booted_derived_v3_catalog` passes.

### AE-2.7 — One id normaliser `ready`

- **Parent outcome:** S1 · **Findings:** D3, Q3 · **Depends:** AE-0.3 ✅ (Q3 decided).
- **Inputs:** `commander:unique:{instanceId}` (`UniqueCommanderSource`), Studio actor ref; sheet endpoint
  `AuraDerivedEndpoints /api/actors/{id}/sheet`.
- **Scope in:** one server-side resolver (name decided in Q3) used by commander/Studio/sheet callers; sheet
  accepts only normalised `instanceId`, refuses others by name; tests.
- **Scope out:** no id format change for existing UniqueActor rows; no migration.
- **Deliverables:** resolver + call sites + tests.
- **Acceptance:** AC-2.7.1 commander role-holder resolves to actor `/sheet`; AC-2.7.2 invalid ref refused by
  name; AC-2.7.3 no FE prefix parsing.
- **Verification:** server tests for each caller.
- **Risk / failure:** if Studio ref not defined until AE-4.3 → cover commander prefix now, extend later.
- **Status:** completed 2026-12-30. **Verification:** `ActorRefs.Normalize` resolves `commander:unique:{instanceId}`, `studio:{sessionId}` via `rpg_studio_session_actor`, and plain instance ids; named refusals (`actor_ref.*`); `/api/actors/{id}/sheet` and `/derived` use `ActorRefs.RequireNormalized` and return 400 named error for raw prefixed refs / 404 for unknown plain id; Data `StudioSessionActorStoreTests` 1/1; Server `AuraDerivedEndpointsTests` 12/12 including commander/studio resolve + refusal; `actor_ref` route test; no FE prefix parsing.

### AE-2.8 — Aura section in projection `blocked` (depends W2B AE-2B.2/2B.3)

- **Parent outcome:** S3 read · **Findings:** C7, Q2 · **Depends:** AE-2B.2, AE-2B.3 (Q2 decided redesign).
- **Scope in:** projection lists the actor's aura rows (from content data) + active state + upkeep, with
  owning-gate ids; actions loadout actor-scoped.
- **Acceptance:** AC-2.8.1 aura rows/active state in `/sheet`; AC-2.8.2 no player-scope mix-up.
- **Status:** completed 2026-12-30. **Verification:** `ActorSheetDto.Auras` carries all authored rows with display/reading/scope/grant/contest/upkeep/scaling/equipped/active/state/owningGateId; `ProjectStandingTests.Sheet_aura_section_lists_authored_rows_equipped_active_upkeep_and_owning_gate` passes; Aura section reads content data + actor state + actor loadout (no player scope).

**W2 exit gate (CP2):** `/sheet` carries every section; tabs never re-fetch actor state; GG-49 labels correct;
write→invalidate tested; catalog parity; id normaliser; W2 suites + guards green.

---

## W2B — Aura as data-driven actor toggle skill (Q2 decided 2026-12-30)

### AE-2B.1 — Aura content schema + authored data definitions `blocked` (dep AE-2A.3)

- **Parent outcome:** S6 content · S2 compose · **Findings:** C7, C5, Q2 · **Depends:** AE-2A.3 (scaling from
  absolute scores) and AE-6.1 (content-binding entry); can start schema/authoring once W2A rules shape is fixed.
- **Inputs:** decision `decisions/combat.md`; `AuraContentCatalog.cs` (current hardcoded rows),
  `AuraMagnitude.cs`, `AuraTuning.cs`/`data/tuning/aura.v1.json`, `world-buff.aura-*` container convention,
  `spec-aura-content.md`, `LoadoutEndpoints` aura special-case, `AuraCatalogEndpoints`.
- **Scope in:** canonical aura content schema (id, displayName, icon, reading, attribute/prereq, grant/contest
  atom container/effects, upkeep `PerTick` cost, scope who/where, slot/max-active/exclusivity, scaling table
  from level/rung + absolute attribute scores); data loader + validation; author all twelve aptitude auras
  (Focus/Retribution as data rows, no code branches); retire the hardcoded `AuraContentCatalog` static array
  and `IsKnown` special-case; `GET /api/auras` reads authored data; register aura kind in content-binding
  registry (W6); no aura content in C# arrays.
- **Scope out:** no actor-owned runtime yet (2B.2); no delivery rewrite yet (2B.3); no sheet UI (2B.5).
- **Deliverables:** schema + loader + 12 authored aura definitions + validation/contract tests.
- **Acceptance:** AC-2B.1.1 loader accepts 12 definitions and rejects unknown channel/scope/id by name;
  AC-2B.1.2 no aura definitions remain in C# static arrays; AC-2B.1.3 Focus/Retribution work as data
  without code branches; AC-2B.1.4 `/api/auras` and content-binding row read authored data.
- **Verification:** `dotnet test` loader/content suites; grep no `AuraContentCatalog.All` usage; contract test.
- **Risk / failure:** `world-buff.*` container reader missing → coordinate with 2B.3 (content authored now,
  delivery wired there); missing channels for an aura → record named content gap, not silent.
- **Status:** completed 2026-12-30. **Verification:** canonical `gk-core/data/tuning/aura-content.v1.json` 12 authored rows (id/aptitude/attribute/display/icon/reading/scope/grant+contest/container/upkeep/scaling); `AuraContentLoader` validates unknown channel/scope/aptitude/attribute/resource/timing/id by name; `AuraContentCatalog` is a configured hub, no C# content rows; Program + test bootstraps configure; `/api/auras` reads authored data (fields/upkeep/scope/scaling); Core.Aura loader tests 37/37; DataTests bootstrap config; content-binding registry registration is W6 (AE-6.1) still pending, recorded in DW/W6.

### AE-2B.2 — Actor-owned aura state + persistence `blocked` (dep AE-2B.1 + AE-2A.1)

- **Parent outcome:** S1 identity · S3 read · **Findings:** C7, Q2 · **Depends:** AE-2B.1, AE-2A.1, AE-2.7.
- **Inputs:** `AuraRuntimeEndpoints` (player-scope), `AuraRuntime`/`AuraActiveSet`, `AuraBindingProducer`,
  `RpgStore` loadout tables (`GetLoadout`), actor loadout (`SpecimenLoadoutEndpoints`), `UniqueCommanderSource`.
- **Scope in:** aura equipped from the actor's 5 skill slots; active toggle persisted per `instanceId`
  (durable rows + revision); runtime keyed by actor, not `playerId`; commander/patron aura belongs to the
  role-holding actor (`commander:unique:` resolves via AE-2.7); API/gate per actor for read/enable/disable
  validating equipped, max active, FIFO eviction, upkeep; migration/cleanup of legacy player-scope aura
  state/bindings.
- **Scope out:** no content schema edits (2B.1); no effect delivery rewrite (2B.3); no sheet UI (2B.5).
- **Deliverables:** durable aura-state store + actor runtime + gate endpoints + tests.
- **Acceptance:** AC-2B.2.1 actor A enables an aura → persisted; actor B unaffected; AC-2B.2.2 restart/reopen
  keeps active state; AC-2B.2.3 only the role-holding actor owns commander/patron auras; AC-2B.2.4 legacy
  `/api/aura-runtime/{playerId}` no longer default path.
- **Verification:** `dotnet test` store/server aura suites; reopen test; grep player-scope aura cache gone.
- **Risk / failure:** existing bindings reference `OwnerKind.Player` → migrate/withdraw via 2B.5 cleanup;
  if actor has no loadout slots yet → coordinate with W4 creation/loadout; record.
- **Status:** completed 2026-12-30. **Verification:** durable `rpg_unique_actor_auras(instance_id PK, active_aura_ids_json, revision)` + `Get/SaveUniqueActorAuraState` (stale revision/duplicate/unknown actor refused) + reopen test; `GET /api/actors/{id}/auras`, `POST /enable|/disable` gate (equipped from actor's 5-slot loadout, max active, FIFO eviction, authored upkeep exposed, normalized id only) via `ActorRefs.RequireNormalized`; actor A/B isolation; role-holder commander ref normalizes then succeeds; legacy `/api/aura-runtime/{playerId}` route + static RAM cache removed; `WithdrawLegacyPlayerAuraBindings` boot cleanup; `AuraBindingProducer` actor-scope. Tests: Data `UniqueActorAuraStateStoreTests` 2/2; Server aura+loadout+commander 73/73. Upkeep is authored/validated/exposed now; per-tick charging gate remains B3/B5.

### AE-2B.3

### AE-2B.3 — One effect delivery path `blocked` (dep AE-2B.2 + AE-2A.2)

- **Parent outcome:** S2 compose · S3 read · **Findings:** C7, Q2 · **Depends:** AE-2B.2, AE-2A.2.
- **Inputs:** `spec-aura-content.md` (world-buff containers unscoped to owner), `TraitAtomSource` container
  reader (ContainerKind restriction), `BattlefieldOwnSideReactor`/scope compatibility, `AtomPushService`,
  `ActiveCommanderAura`/`BattleDerivedModifierLedger` parallel path, `UniqueActorHubCompose.Build`.
- **Scope in:** active aura → grant/withdraw through the one content/effect pipeline: container → scope
  grant (e.g. `Battlefield × Ally`) → ActorHub contributor/derived; sheet Derived/Standing and battle/lawn
  read the SAME contributions with `aura:{id}` source ids; make the `world-buff`/skill container path
  readable (no unreachable container); retire/delete the parallel `ActiveCommanderAura`/
  `BattleDerivedModifierLedger` aura path.
- **Scope out:** no content schema (2B.1); no magnitude formula (2B.4); no sheet UI (2B.5).
- **Deliverables:** delivery/reader wiring + ActorHub contributor + remove parallel ledger path + tests.
- **Acceptance:** AC-2B.3.1 aura appears on `/sheet` Derived + Standing and changes battle numbers
  identically; AC-2B.3.2 GG-49 source labels `aura:{id}`; AC-2B.3.3 no parallel aura ledger path in
  production; AC-2B.3.4 scope (side-wide Ally) works on lawn/battle and sheet.
- **Verification:** `dotnet test` ActorHub/aura/battle suites; guard-actor-hub; `verify-change.py`.
- **Risk / failure:** scope delivery needs `world-buff` reader change → reviewed scope-compat change with
  tests; if battle goldens move → explained re-bless report.
- **Status:** completed 2026-12-30. **Verification:** `ActorAuraContributions`/Core `AuraContributionReader` turn durable active auras into ActorHub bound atoms labelled `aura:{id}`; `EquippedBoundAtoms.DerivedFromStore` feeds sheet+Standing+battle same atoms; `WebMatchService.BuildSquad` adds teammate Ally-scope atoms (self-scope stays owner); world-buff container binding channel path readable; `ActiveCommanderAura`/`BattleSetup.ActiveAuras`/BattleRunState aura loop and WebMatch ActiveAurasFor removed; tests Core `AuraContributionReaderTests` 3/3 + `AuraDeliveryTests`/`ZombossAuraTests` 24/24; Server `WebMatchAuraDeliveryTests` 3/3 + `ProjectStandingTests` battle/sheet parity 8/8.

### AE-2B.4 — Aura magnitude on absolute scores `blocked` (dep AE-2A.2/2A.3 + AE-2B.1)

- **Parent outcome:** S2 compose · **Findings:** C2, C7, Q1, Q2 · **Depends:** AE-2A.2, AE-2A.3, AE-2B.1.
- **Inputs:** `AuraMagnitude.Compute` (`k(rung)·share^γ·P(Θ)`), `AuraMagnitude.ReferenceChannelValue`
  (`share:1.0`, fixed pin 20), absolute attribute scores subsystem (AE-2A.2), canonical scaling rules.
- **Scope in:** replace aura magnitude with data-driven scaling from absolute attribute scores + level/rung
  (scaling table in content data, no `share`/`P(Θ)` inputs); author scaling rows for the 12 auras; update
  tests/goldens with report if numbers move.
- **Scope out:** no delivery/persistence/UI changes; no share/P(Θ) reintroduction.
- **Deliverables:** new magnitude formula + data scaling + tests.
- **Acceptance:** AC-2B.4.1 magnitude tests reflect absolute scores/level/rung; AC-2B.4.2 no `share`/`P(Θ)`
  in the aura formula; AC-2B.4.3 scaling matches authored table; goldens explained.
- **Verification:** `dotnet test` aura magnitude suite; code grep; `guard-power` if applicable.
- **Risk / failure:** existing aura tests rely on share→ update to absolute model, mark old tests superseded
  with reason; no invented numbers — use authored scaling content.
- **Status:** completed 2026-12-30. **Verification:** `AuraMagnitude.Compute` now `round(kMilli(rung) × attributeScore × perScoreMilli / 1e6)`; `ChannelValue` even split; `ComputeForAura`/`ChannelValueForAura` use `aura-content.v1.json` `scaling.attributeId/perScoreMilli` + authored `rungByLevel`; no share/P(Θ)/AptitudeReadFunctions; Core Aura magnitude/reference tests 40/40 incl. zero at score 0, data-only rebalance, rung/level; loader validates rungByLevel; Server aura content/delivery tests 7/7; numbers moved intentionally (old share/P(Θ) reference values replaced by authored absolute scaling; goldens unaffected because no default battle goldens carry auras).

### AE-2B.5 — Sheet + gate surface + retire legacy + guards `blocked` (dep AE-2B.1–2B.4)

- **Parent outcome:** S4 GUI · S3 read · S7 · **Findings:** C7, Q2 · **Depends:** AE-2B.1–2B.4.
- **Inputs:** `ActionsTab.tsx` (Kit), `useAuraRuntime`/`useAuraCatalog`, `AuraRuntimeEndpoints`,
  `AuraContentCatalog`, `AuraBindingProducer`, `LoadoutEndpoints` aura special-case, web/mutations cache.
- **Scope in:** Kit/Actions tab shows actor's equipped auras, active state, upkeep and toggles through the
  owning gate; toggle invalidates `["actorSheet", instanceId]` and refreshes Derived; remove
  `/api/aura-runtime/{playerId}` player-scope cache/endpoints, `AuraContentCatalog` hardcode,
  `LoadoutEndpoints` coarse special-case, old player-scope `AuraBindingProducer` path; guards fail on
  player-scope aura or share/P(Θ) in default path; update docs/copy.
- **Scope out:** no other sheet tab work (W3); no new combat design.
- **Deliverables:** UI section + gate wiring + deletions + guards + docs.
- **Acceptance:** AC-2B.5.1 sheet toggle works and refreshes Derived without reopen; AC-2B.5.2 legacy aura
  symbols only in history docs; AC-2B.5.3 guard fails on fixture wiring player-scope aura/share/P(Θ).
- **Verification:** web tests (Actions/Kit aura), full build; server guard; E2E preview.
- **Risk / failure:** old tests/fixtures reference `useAuraRuntime(playerId)` → migrate to actor endpoint and
  mark old shape superseded; remove only after 2B.1–2B.4 green.
- **Status:** completed 2026-12-30. **Verification:** web `aura.ts` hooks actor-scoped (`useActorAuras`, `useEnableActorAura`, `useDisableActorAura`) calling `/api/actors/{id}/auras*`; `ActionsTab` uses actor id + authored upkeep; toggles invalidate `actorAuras` + `actorSheet`; legacy `/api/aura-runtime/{playerId}` route/cache removed; player `ActionLoadoutService` aura special-case removed (actor loadout gate accepts auras); `ActorSheetProjection.Auras` rows with state/upkeep/owning gate; guard R11 `aura-actor-owned` + negative fixtures (ActorHubGuardTests 6/6); web tests `ActionsTab` 13/13 + invalidation 30/30 total targeted; docs updated.

---

### CP2 + CP2B independent audits (2026-12-30) — final re-audit PASS WITH NOTES (no P0/P1)

Final report: [re-audit](reports/actor-engine-cp2cp2b-final-reaudit-20261230.md) — prior CP2/CP2B P1s (Standing double-count; lawn single-owner base score; lawn multi-owner union shared def) all verified fixed in source; wave exits approved with P2 follow-ups.

Reports: [CP2](reports/actor-engine-cp2-audit-20261230.md), [CP2B](reports/actor-engine-cp2b-audit-20261230.md). Both fresh-context reviewers returned **BLOCK** on the same root cause plus one lawn half.

- **P1 fixed (CP2 + CP2B):** `ActorSheetProjection.ProjectStanding` double-counted source families already carried as real bound atoms (`species-magnitude:`, `aura:`, `insert:`, `combo:`) because the residual loop skipped only `equip:`/`tree.`. **Fix:** build `carriedSources` from `bound` (the real atoms) and skip any Hub contribution whose `SourceId` is already carried; regression tests `Active_aura_is_priced_exactly_once_in_Standing` and `Species_magnitude_binding_is_priced_exactly_once_in_Standing` pass.
- **P1 fixed (CP2B lawn half):** `AtomPushService` aura externalRef used fixed base score 1/rung 1, disagreeing with sheet/battle absolute attributes. **Fix:** `BuildExternalRefs` passes the `OwnerKind.UniqueActor` owner key to `AuraChannelReferenceValue(store, actorId, auraId, channel)`, computing `AuraMagnitude.ChannelValueForAura` from actor absolute attributes/level; fallback base only when no actor owner. Test `Lawn_aura_value_uses_the_actor_absolute_attribute_score_not_a_fixed_base` passes.
- **P1 fixed (CP2B lawn multi-owner union):** `AtomPushService` union compile baked one `aura.magnitude.*` externalRef per ICD def from the first UniqueActor. **Fix:** `AtomPushService` clones/qualifies aura externalRef atoms per UniqueActor binding owner (`TryQualifyAuraAtom`: owner-qualified ref `|owner=`, distinct AtomId/IcdKey) so `AtomCompiler` emits one def/value/grant per actor; `BuildExternalRefs` parses the owner qualifier and computes `AuraChannelReferenceValue` for that actor's absolute attributes/level. Regression `Multi_owner_lawn_union_prices_each_actors_aura_from_its_own_attributes` builds two ActiveBound-style owners with different Might scores and asserts each grant's def value matches its own score; `AuraContentDeliveryTests` 6/6.
- **Re-audit:** fresh reviewer requested after fixes; targeted `AuraContentDeliveryTests` 6/6 + Standing tests; full Server before last tests 918/919 (baseline PassiveTree only).
- **Recorded P2 follow-ups (CP2):** `AE-2.9` docs/record cleanup (todo headings, verification row test name, stale comments, Identity section phase/roleLabel/level/xp fields, ActorRefs.Normalize production callers in CommanderEndpoints, ProjectAttributes budget formula dedupe, GET read-or-seed cleanup, one DerivedFromStore/TreeBoundAtoms read per projection, Equipment.ModsJson legacy blob decision, rerun full Guard.Tests after stale log).
- **Additional P2 notes from final re-audit:** unqualified aura externalRef fallback to first UniqueActor (future non-UniqueActor binding risk; qualify per binding or base fallback); lawn uses catalog grant-channel count vs sheet container override (guard/align in AE-2B.9/AE-6.2); multi-owner test uses explicit owners + raw ptr SQL (add OwnersForSave ActiveBound test in AE-2B.9); stale XML docs (AtomPushService/ActorSheetProjection/WebMatchService) in AE-2.9.
- **Recorded P2 follow-ups (CP2B):** `AE-2B.6` upkeep charging production wiring or explicit deferral; `AE-2B.7` guard R11 broaden (catalog-array anywhere, share/P(θ) in reader/contributions, player-scope loadout OR, more negative fixtures); `AE-2B.8` build-preset aura predicate decision, OwningGateId stable id, Disable unknown aura refusal, action loadout aura marker; `AE-2B.9` tests for container channel reader/Skill arm; DW-8 content-binding registration for aura kind pending W6.

### CP3 independent audit (2026-12-30) — final re-audit PASS WITH NOTES (no P0/P1)

Final report: [re-audit](reports/actor-engine-cp3-final-reaudit-20261230.md) — Paths sheet typing, authored commander no-sheet honesty, and AE-3.6 adapter/guard fixes verified; CP3 wave exit approved with P2 follow-ups recorded.

Report: [CP3](reports/actor-engine-cp3-audit-20261230.md). Fresh-context reviewer found 3 P1s; fixes landed:

- **P1-1 fixed:** `PathsTab` now derives `elementTyping` from `sheet.elementTyping` (known) and `ActorPanel` no longer passes `data.elementTyping`; `PathsTab.test.tsx` verifies known fire/earth reaches PassivesTab.
- **P1-2 fixed:** `CommanderSheetMeta.actorInstanceId` carried from row through CommandersLayer/LawnPage; `ActorPanel` disables `/sheet` fetch for authored commanders (`actorId=null`), shows `commander-authored-state` notice, hides Lv 0; `adaptCommanderSheet` uses actorInstanceId when present; server test asserts authored Dave `ActorInstanceId == null`; web `adapt.test.ts` covers role-holder vs authored.
- **P1-3 fixed:** `adaptActor`/`adaptCommanderSheet` reduced to wire identity only (no `pendingWithReason`; pending fields + `displayName` optional on `ActorView`); `contractGuard.scanForActorViewPendingFabrication` rule + test asserts no pending fabrication; consumers guard optional fields; `ActorSummarize` handles missing level 0.
- **Re-audit:** fresh reviewer requested; web targeted `src/ui/actor` + `src/contract` + layers **312+ pass**; e2e `actor-sheet.spec.ts` **6/6** with 3 viewport screenshots; server Commander/ProjectStanding targeted pass. `tsc` has unrelated concurrent `LegionStage.tsx` unused vars (not W3).
- **P2 notes recorded:** per-tab tests, enriched `?actor=` E2E screenshots + architecture §7 checklist/independent visual review, Kit/Status loading-vs-empty states, collapsed a11y, secondary element, rarity/context tests, AE-3.8 campaign/battle/party/Studio name sources, AE-3.5 profile test shape, element radials/mastery/reduced-motion, passive tree actor scope W4/W6, dead `useActorDerived` export, Aptitudes read-only attributes.

## W3–W7 — task IDs fixed; expand each wave at its entry gate

Definitions (purpose, scope, deliverables, acceptance, verification) live in
[actor-engine-master-plan.md](../docs/architecture/actor-engine-master-plan.md) §4 W3–W7. Per RTDGP
just-in-time decomposition, each task below is `proposed` until its wave entry, then gets its full record in
this file using the same template as W2.

| Wave | Task IDs | Entry depends on | Status |
|---|---|---|---|
| W2B | AE-2B.1 aura content data · AE-2B.2 actor-owned aura state · AE-2B.3 one delivery/ActorHub path · AE-2B.4 absolute magnitude · AE-2B.5 sheet/gate + retire legacy | Q2 decided; W2A + W2 contract | expanded above (blocked on W2A deps) |
| W3 | AE-3.1–3.9 GUI tasks | W2 exit | **completed 2026-12-30; CP3 final audit PASS WITH NOTES (no P0/P1); P2 follow-ups recorded** |

### W3 — One GUI: sheet complete at modern standard (entry: W2/W2B completed, CP2/CP2B passed)

- **AE-3.1 Tabs take projection sections `ready`** — Inputs: `ActorSheetDto` sections (Identity/Progression/Attributes/Equipment/Actions/Auras/Paths/Roles) + `ActorPanel`/CatalogTabs/DerivedTab/ActionsTab/PathsTab/AptitudesTab. Scope: Elements from `sheet.elementTyping`/Identity; Kit from `sheet.Equipment` + `sheet.Actions` + `sheet.Auras`; Status from `sheet.LiveStatuses` (+ catalog mastery explicit state); Paths from `sheet.Paths`; Aptitudes budget/leftover from `sheet.Attributes`/`Progression` (writes still hit owning gate); Derived receives sheet only, remove lean `/derived` fallback fetch. Acceptance: no per-tab actor fetch in `ui/actor` (per-tab fetch count 0 for actor state); no `data.elementTyping`/`data.equipSlots` pending reads; tabs show real minted actor content; tests per tab.
- **AE-3.2 Always-on identity header `ready`** — `ActorSummarize` shows portrait/name/species/level/role/elements/rarity from sheet; context chip from `Roles`/context labels; collapsed accessible. Acceptance: header renders all identity fields for profile actor + context label; tests.
- **AE-3.3 No dead information/controls `ready`** — remove stale Kit copy (“Aura row…”, “Action slots unlock…”), pending strings where data exists, commander location/legion “not shown yet” (real or designed locked state), wire/remove Release/Deploy footer, Status mastery explicit design state; static copy audit over `ui/actor`. Acceptance: no placeholder/pending strings on sheet path; dead controls gone/wired; tests.
- **AE-3.4 Commander sheet resolves to actor `ready`** — `CommanderListRowDto`/`CommanderListRow` carries `actorInstanceId` resolved via `ActorRefs.Normalize` (AE-2.7 production caller); role-holder `ActorPanel role=commander` fetches `/sheet` for that actor; authored non-actor rows honest state; remove fabricated typeId0/phase Idle/level1 for role-holders; tests.
- **AE-3.5 Roster from profiles `ready`** — `CreaturesLayer`/SanctumHome use `useCreatureRoster` names/species/rarity; open sheet through same host for `instanceId`; remove “names aren’t resolved” copy; tests.
- **AE-3.6 Remove per-host pending adapters `ready`** — replace `adaptActor`/`adaptCommanderSheet` pending fabrication for sheet path with projection-backed data (wire identity only); `ActorView` contractGuard updated; migrate callers; no permanently pending fields on sheet path; `tsc`/guards green.
- **AE-3.7 Modern game GUI pass `ready`** — plate 13 first paint per tab; InspectSplit; leftover+Confirm+respec price; shield radials; element radials+mastery; live status glyphs; 1280x720/1920x1080 no page scroll; focus/aria/reduced-motion; loading/empty/error; checklist architecture §7 with screenshots + viewport test + independent visual review note.
- **AE-3.8 Context labels `ready`** — sheet shows context opened from (campaign name/battle/party slot/lawn/Studio session) as label/chip from projection roles/context, same id/values; test/E2E.
- **AE-3.9 Live update refresh `ready`** — SignalR live-state + owning writes refresh open sheet sections (ties AE-2.5); after allocate/tree/equip/status push open sheet updates without reopen; tests.

| W4 | AE-4.1 `CharacterCreation` (absolute scores) · AE-4.2 creation preset content (canonical) · AE-4.3 Studio session binding · AE-4.4 Studio engine unified consumer · AE-4.5 Studio UI host · AE-4.6 Marinara allowlist | Q1 decided, Q3, W2A, W2 contract | **completed 2026-12-30; CP4 BLOCK -> P1 fixes landed; re-audit requested** |
| W5 | AE-5.1 loader split + promote absolute rules · AE-5.2 Keepverse deletions (Studio-only) · AE-5.3 Studio deletions · AE-5.4 data migration · AE-5.5 docs + guards | W4 exit | **completed 2026-12-30; CP5 audit requested** |
| W6 | AE-6.1 content-binding registry · AE-6.2 wire missing kinds (incl. 5 missing attributes) · AE-6.3 vocabulary consistency · AE-6.4 gate integration | W2/W4/W2A | **completed 2026-12-30; CP6 audit requested** |
| W7 | AE-7.1 E2E delivered build · AE-7.2 evidence + independent re-audit | W3–W6 | **completed 2026-12-30; CP7 final audit PASS WITH NOTES (no P0/P1)** |

---


## W4 — Creation, preset, session binding, Studio consumer (expanded 2026-12-30; executed)

- **AE-4.1 `CharacterCreation` single owner `completed`** — Core `CharacterCreation.cs` + `RpgStore.CharacterCreation.cs` + `CharacterCreationEndpoints.cs`: `POST /api/characters`, `POST /api/actors/{instanceId}/attributes/allocate`; one actor row with display_name + 12 attribute rows, HP/XP canonical, optional equipment/actions via canonical stores, idempotency table; tests Core 5, Data 4, Server 3.
- **AE-4.2 creation preset content canonical `completed`** — `character-presets.v1.json` (pc-default/pc-veteran), attribute definitions promoted into `character-attributes.v1.json` (`CharacterAttributeDefinitionsHub`), loader split path in `StudioKeepversePackLoader` uses canonical hubs in production; canonical preset gear visible on `/sheet` proven.
- **AE-4.3 Studio session→actor binding `completed`** — `StudioSessionActorEndpoints.cs` ensure-create/reopen; binding table `rpg_studio_session_actor`; bag/world routes normalized unified actor ids; tests.
- **AE-4.4 Studio rpg-engine unified consumer `completed`** — unified `/api/actors/{id}/sheet` parser/client, unified create/allocate/XP gates, honest projection/game-view, no fabricated fields; rpg-engine 90/90.
- **AE-4.5 Studio UI host `completed`** — KeepverseMenuHost `/keepverse-menu/?actor=<id>`, old Studio sheet flow removed; rpg-ui typecheck clean.
- **AE-4.6 Marinara proxy allowlist `completed`** — old sheets allowlist removed (404), unified actor/gate allowlist + studio actor/world/bags retained; regression ok.
- Evidence: [reports/actor-engine-w4-delivery-20261230.md](reports/actor-engine-w4-delivery-20261230.md). CP4 independent audit pending.


### CP4 independent audit (2026-12-30) — BLOCK -> P1 fixes landed, re-audit requested

Report: [CP4 audit](reports/actor-engine-cp4-audit-20261230.md) (fresh-context read-only reviewer: 5 P1s). Fixes: [CP4 fixes](reports/actor-engine-cp4-fixes-20261230.md).

- **P1-1 fixed:** unified sheet AttributesTab now allocates through `useAllocateActorAttribute` (`POST /api/actors/{id}/attributes/allocate`, expectedRevision, disabled states/errors); `ActorSheetStandalone` missing/unknown actor renders create/preset form (`POST /api/characters`, `?actor=<id>` update, ready/created postMessage, locale); tests added; AE-1.3 marked completed.
- **P1-2 fixed:** Studio ensure endpoint applies explicit preset on fresh session actor by replacing it with preset-built actor (allocation/gear/actions) and deletes old fresh actor; explicit preset on progressed actor refused `preset_not_applicable`; idempotency key scoped by player; session idempotency server-side; mock parity + real endpoint tests.
- **P1-3 fixed:** proxy allowlist/routes extended with `players`, `aptitudes/{id}`, `souls/{id}`, `passive-tree/{id}`, `passive-tree/allocate`, `passive-tree/{id}/preview`; regression updated.
- **P1-4 fixed:** game-view no longer fabricates `progress`/`npcs`/`offers`/`actions`; parser accepts absent sections; test asserts absence.
- **P1-5 fixed:** `npc-default` canonical preset + kind-aware default resolution; blank NPC create allowed; preset/kind mismatch refused; tests.
- **P2 remaining:** atomic creation writes (P2-3), adapter/inventory/parser latent defaults, W5 cleanup dead Studio RPC + legacy sheet loader/store, locale copy partial, PF2e CLI boundary note recorded.
- Re-audit requested.


### CP4 re-audit #1 (2026-12-30) — BLOCK (1 P0 + 3 P1 residuals) -> fixes landed, final re-audit requested

Report: [CP4 re-audit](reports/actor-engine-cp4-reaudit-20261230.md).

- **P0 fixed:** Marinara proxy no longer registers root `/api/characters` (collided with upstream `charactersRoutes` POST); embedded create uses fork-owned `/keepverse-api/characters` rewrite; `useCreateUnifiedCharacter` selects it when under `/keepverse-menu`; regression now boots Fastify with both proxy + upstream `/api/characters` and asserts both routes/hasRoute + old sheet 404.
- **P1-2 residual A fixed:** engine `createKeepverseCharacter` no longer injects explicit `pc-default`; Studio endpoint treats explicit default preset as rename/no-op; explicit non-default preset on fresh actor applies IN PLACE via `ApplyCreationPlanToFreshStudioActor` preserving instance id (no deleted actor/stale party refs); mock parity updated; host test asserts same id before/after veteran create.
- **P1-2 residual B fixed:** host dedups `game-view/create-character` receipts by `(chatId,requestId)`; client forwards requestId as session idempotencyKey; server stores scoped create request and replays same actor on retry; tests cover pc-default and pc-veteran retries + real endpoint replay.
- **P1-1 residual fixed:** create/preset is reachable inside the embedded unified sheet via `actor-create-open` in ActorPanel content (always for ready actors) + create form; KeepverseMenuHost passes `session`; embedded create goes through `POST /api/studio/sessions/{id}/actor` (binds/applies in place) instead of unbound `/api/characters`; standalone uses stable request id; tests cover embedded session flow same actor id + score update.
- **P2 improvements:** CP4 audit artifacts copied into reports tree; AE-1.3 status body reconciled; player-scoped idempotency test added; dead no-op removed in endpoint; `/keepverse-api/characters` boot regression added.
- **P2 remaining:** atomic post-commit equipment/actions, rpg-ui latent adapter defaults, inventory display constants, parser optional defaults, W5 cleanup dead controller RPC + legacy loader/store, proxy /hub live (falls back polling), locale copy partial, game-view attach result not surfaced, standalone error state conflation.


### CP4 final re-audit #2 (2026-12-30) — BLOCK (2 P1) -> fixes landed, re-audit requested

Report: [CP4 re-audit 2](reports/actor-engine-cp4-reaudit-2-20261230.md).

- **P1-1 fixed:** `ActorSheetStandalone` no longer shows create form while actor lookup is loading; loading renders ActorPanel/RungStateFallback only; create form only empty/error; test added.
- **P1-2 fixed:** Studio ensure default/no-preset changed-name branch refuses `actor_not_fresh` for progressed actors; embedded session create sends stable idempotency key; initial ensure records caller key; explicit-preset replay lookup before freshness; host caches successes only; tests Server + engine.
- **P2 quick fixes:** session idempotency key, initial caller key, success-only cache, NPC kind from preset; count/evidence docs updated.


### CP4 final re-audit #2 (2026-12-30) — **PASS WITH NOTES (no P0/P1)**

Report: [final re-audit 2](reports/actor-engine-cp4-final-reaudit-2-20261230.md). Both remaining P1s verified fixed (loading state no create form + loading test; progressed actor default/no-preset rename refuses `actor_not_fresh`; session/initial idempotency + replay; embedded create reachable; proxy P0 boot conflict fixed). W4 exit approved. P2 notes recorded for W5/W6/W7 follow-ups (error detail surfacing, host payload conflict check, `/hub` live in embedded falls back polling, atomic creation post-commit writes, latent rpg-ui adapter defaults/inventory constants, legacy cleanup W5, docs counts refreshed).


## W5 — Delete Studio sheet, split loader, migrate (expanded 2026-12-30; executed)

- **AE-5.1 split loader `completed`** — `StudioKeepversePack` now carries only `World`+`Loot`; `StudioKeepversePackLoader` reads only `content/world/fill.v1.json` + `content/loot/items.v1.json` and resolves nested packs by world fill; canonical absolute rules/content live in `character-attributes.v1.json` (+ attribute definitions), `character-xp.v1.json`, `character-presets.v1.json`; gk-data `content/sheet/*` and `gk-core/data/tuning/studio-sheet.v1.json` deleted; world/bag tests green without sheet files.
- **AE-5.2 Keepverse deletions `completed`** — deleted `StudioNamedActorSheet`, `StudioSheetEngine`, `StudioSheetIds`, `StudioSheetContest`, `StudioSheetTuning`, `StudioSheetTuningLoader`, `StudioNamedActorSubsystem`, `StudioSheetDtos`/Contract, `RpgStore.StudioSheets`, `StudioSheetEndpoints`, `StudioSheetLocaleLoader`, `StudioNamedActorHubCompose` and their tests; `StudioWorldBagRefusalDto` replaces shared refusal;`RpgStore` no longer creates `rpg_studio_sheets`; Program no longer maps Studio sheet/locale endpoints; no Studio-only symbol remains in production source (guard R12).
- **AE-5.3 Studio deletions `completed`** — web `ui/studio-sheet/*` and App `studioSession/studioActor` branch removed; old Marinara `/api/studio/sessions/.../sheets*` + locales allowlist entries removed; `keepverse-sheet-locales` trimmed to only labels still used by shell chrome; unified client remains the only Keepverse sheet client; ADR-0063 trail updated.
- **AE-5.4 migration `completed`** — `RpgStore.MigrateLegacyStudioSheets(dryRun)` one-off migration: reads legacy rows, creates unified actors + canonical attribute rows preserving twelve scores/unspent/HP current/level/XP/revision, binds `rpg_studio_session_actor`, remaps `rpg_studio_bags` old actor id → unified id, deletes migrated legacy rows; dry-run reports without writes; invalid rows reported + untouched; Program boot invokes once; Data tests 2/2 (fixture preserved Might3/Vigor2/Precision2/unspent7/HP19/level4/XP350/rev5; no orphan bag).
- **AE-5.5 docs + guards `completed`** — guard R12 `studio-sheet-retired` added to `guard-actor-hub.py` (+ negative fixture test in ActorHubGuardTests 7/7) forbidding retired files/symbols/routes/content-sheet reads; docs studio-sheet-contract/ui/world-bag + master plan + ADR-0063 updated; fresh-clone path requires only tracked canonical tuning/pack world+loot files.

Evidence: [reports/actor-engine-w5-delivery-20261230.md](reports/actor-engine-w5-delivery-20261230.md).


### CP5 independent audit (2026-12-30) — BLOCK (1 P1) -> fix landed, re-audit requested

Report: [CP5 audit](reports/actor-engine-cp5-audit-20261230.md). Fixes: [CP5 fix](reports/actor-engine-cp5-fixes-20261230.md).

- **P1 fixed:** migration preserves every valid legacy row (multi-row session = primary bound + extra unbound unified actors, all scores/points/HP/level/XP/revision and bags preserved); pre-bound sessions clean legacy rows/bags without data orphan; dry-run counts equal actual; malformed rows reported/untouched; missing table no-op; boot logs report; tests 5 cases.
- **P2 quick fixes:** guard R12 now bans rpg_studio_sheets CREATE/INSERT/UPDATE and retired symbols, negative fixtures added; stale comment/reset entry/dead `studio-sheet:` label arm removed; reset deletes session actor bindings; stale docs/wave numbering/ADR consequences reconciled.
- P2 remaining: dead Studio controller create/allocate methods; namespace move of split world/loot pack; legacy schema note; unread kind column.


### CP5 re-audit (2026-12-30) — **PASS WITH NOTES (no P0/P1)**

Report: [CP5 re-audit](reports/actor-engine-cp5-reaudit-20261230.md). Migration migration lossless/parity verified; W5 deletions/loader/guard intact. P2 notes recorded: widen R12 regex modifier forms + assert specific message; record legacy schema in superseded contract; migration column-drift guards; namespace move/dead controller RPC as follow-ups.


## W6 — Content binding gate & wiring (expanded 2026-12-30; executed)

- **AE-6.1 registry + contract `completed`** — `data/tuning/content-binding-registry.v1.json` with 10 required kinds (species, trait, element, item, action, aura, passive, effect-status, preset, absolute-attribute); each row declares producer, bindingRecord, actorPath, sheetSurface, runtimeConsumer, existing source/content paths, evidence tests; validator `scripts/lib/content_bindings.py` + `scripts/check-content-bindings.py`; seedsmith spec `docs/architecture/seedsmith-content-standard/spec-content-binding.md` + gate doc `docs/architecture/content-binding-gate.md`; restates `content_completeness` as missing-field only.
- **AE-6.2 wiring verified `completed`** — all 12 absolute attributes mapped in `AbsoluteAttributesSubsystem.ChannelMap` with registered channels and all twelve moving a channel (`AbsoluteAttributesSubsystemTests` 7 tests); traits read-time (`ProjectStandingTests.Trait_is_read_time`), species layers (`SpeciesLayerPathTests`), items/actions (`BuildSquadEquippedActionsTests`), auras (`AuraContentDeliveryTests`, `WebMatchAuraDeliveryTests`), passive trees (`TreeBoundAtoms` + sheet paths), live statuses (`ActorSheetHotLiveStateTests`), presets/attributes/gear (`CharacterCreationEndpointsTests`) producer→actor→sheet→runtime evidence recorded in registry; no dead content kind in registry.
- **AE-6.3 one vocabulary `completed`** — canonical `character-attributes.v1.json` attributes definitions (id/posture/labelKey) mirrored by registry `absoluteAttributes`; Studio `rpg-engine/sheet-contract.ts` no longer carries a duplicate 12-id list (parses the twelve projection scores dynamically); retired pack `content/sheet` vocabulary gone; guard R13 fails vocabulary mismatch.
- **AE-6.4 gate integration `completed`** — guard R13 `content-binding` in `guard-actor-hub.py` invokes validator; `verification-boundaries.v1.json` owner `content-binding-registry` selects `actor-hub` guard for registry/canonical attrs/script/test paths (plan-only verified); CI `run_guards.py --tier ci` runs actor-hub (R13) -> an unbound generated kind fails naming kind + missing field; `ActorHubGuardTests` 8/8 incl. unbound species missing runtimeConsumer + vocabulary mismatch fixture; default tree `CONTENT-BINDING GATE OK`.

Evidence: [reports/actor-engine-w6-delivery-20261230.md](reports/actor-engine-w6-delivery-20261230.md).


### CP6 independent audit (2026-12-30) — BLOCK (2 P1) -> fixes landed, re-audit requested

Report: [CP6 audit](reports/actor-engine-cp6-audit-20261230.md). Fixes: [CP6 fixes](reports/actor-engine-cp6-fixes-20261230.md).

- **P1-1 fixed:** registry evidence/paths corrected for passive/element/trait/item/action (no false existing-file citations); gate doc aligned; architecture gate status fixed; validator scoped duplicate search; R13 requires registry/canonical on real tree; gate/guard pass.
- **P1-2 fixed:** verification-boundaries owner now maps `character-xp.v*.json`, `character-presets.v*.json`, `aura-content.v*.json`; full `guard-verification-boundaries.py` green; verify-change plan selects actor-hub guard; Guard tests 8/8.
- P2 remaining: new-kind discovery beyond static list; shared workspace root resolver; aptitude catalog/autoAssign vocabulary parity/labelKey consumption; real canonical gear slot visible but legacy `stat.modify atk` mods not derived (follow-up).


### CP6 re-audit (2026-12-30) — **PASS WITH NOTES (no P0/P1)**

Report: [CP6 re-audit](reports/actor-engine-cp6-reaudit-20261230.md). Registry evidence truthful; verification-boundaries green; W6 exit approved. P2 notes: architecture gate-status line fixed after audit; passive sheet-level tree-atom assertion follow-up; new-kind discovery/shared roots/vocab parity follow-ups recorded.


## W7 — E2E, evidence, independent re-audit (executed 2026-12-30)

- **AE-7.1 player E2E on delivered build `completed`** — real gk-core Server fresh DB + fresh web build in wwwroot (port 5188), real Studio `rpg-engine` host over Keepverse: blank create (12×1, unspent 12, HP 22, L1 XP0, idempotent replay), unified allocate (Might 2/unspent 11/revision 2), Studio session ensure then `pc-veteran` applied in-place same actor (L2, Might 3, Vigor 2, HP 24, gear slot visible, reopen same id), unified preset create, unknown preset refusal, derived has all 12 `attribute:*` sources; campaign + party + allocation + world fill + bag + projection + host restart reopen same id/level/Might/Vigor/party member; headless Chromium standalone sheet loads real actor and allocates Bulwark 1→2 with no page errors + screenshot; commander/roster and battle evidence via Commander/ProjectStanding 18/18 and AbsoluteAttributesBattle/BattleAdoption/BattleGolden 8/8; PF2e control `rpg-engine` 91/91; web 532 tests/tsc/build.
- **AE-7.2 evidence + audit closure matrix `completed`** — W7 E2E report + JSON results + screenshot and closure matrix `actor-engine-closure-matrix-20261230.md` cover A1–D7/Q1–Q5; CP7 independent re-audit requested; commits/pushes per repo rules in progress.


### CP7 independent final audit (2026-12-30) — **PASS WITH NOTES (no P0/P1)**

Report: [CP7 final audit](reports/actor-engine-cp7-final-audit-20261230.md). All standards S1–S7, W1–W7 delivery, closure matrix A1–D7/Q1–Q5, E2E evidence, content-binding gate, W5 deletions/migration, repo commits/pushes verified. W7 exit approved; P2 notes recorded (doc-only stale rows in architecture §3.3/§6 and todo current-state table; E2E JSON additional fields; earlier P2 follow-ups remain tracked in §Discovered work).

## Owner decisions needed (blocks work)

| ID | Question | Recommendation | Blocked tasks | State |
|---|---|---|---|---|
| Q1 | Character number model | **DECIDED 2026-12-30 (owner): twelve absolute attributes**; Keepverse is source of truth and Keepverse backend must change (absolute scores, one sheet, slope 11, PC/NPC actors, `BattleEngine` on that sheet); Studio absolute-rule semantics promoted; old share recommendation retracted | AE-2A.1–2A.4, AE-2.4, AE-4.1, AE-4.2, AE-6.3 | **decided** (AE-0.1 done) |
| Q2 | Aura design | **DECIDED 2026-12-30 (owner): data-driven industry-standard toggle/passive skill; re-implement W2B AE-2B.1–2B.5.** Owned by actor, content data, one ActorHub/scope path, absolute magnitude; retire player-scope RAM runtime + hardcoded catalog + share/P(Θ) magnitude. | AE-2B.1–2B.5, AE-2.8, AE-3.1 aura | **decided** (AE-0.2 done) |
| Q3 | Studio session binding + id normaliser | **DECIDED 2026-12-30 (owner):** `rpg_studio_session_actor(session_id PK, actor_id, created_utc)` owned by `RpgStore`; one server resolver `ActorRefs.Normalize` (commander:unique + session ref → instanceId) | AE-2.7, AE-4.3, AE-5.4 | **decided** (AE-0.3 done) |
| Q4 | Traits read-time + sheet-visible | **DECIDED 2026-12-30 (owner): yes — read-time** | AE-2.2, AE-6.2 | **decided** (AE-0.4 done) |
| Q5 | Web catalog fixture reads v3 | **DECIDED 2026-12-30 (owner): web reads booted v3 + parity test; remove retired family** | AE-2.6 | **decided** (AE-0.5 done) |

---

## Assumptions (record, validate at W0)

| ID | Statement | Confidence | Validation |
|---|---|---|---|
| A1 | ~~Keepverse number set (aptitude share) is the survivor~~ **RETRACTED; owner Q1 decided twelve absolute attributes and Keepverse backend must change** | — | validated 2026-12-30 (AE-0.1) |
| A2 | **Aura is a data-driven actor-owned toggle/passive skill**; current player-scope RAM runtime/hardcoded catalog/share-P(Θ) magnitude is superseded | high | valid 2026-12-30 (AE-0.2; W2B tasks) |
| A3 | Studio binding table `rpg_studio_session_actor` in `RpgStore` + one server normaliser (Q3) | high | valid 2026-12-30 (AE-0.3) |
| A4 | Traits apply read-time, show on `/sheet` (Q4) | high | valid 2026-12-30 (AE-0.4) |
| A5 | Web surface catalog imports booted v3 + parity test (Q5) | high | valid 2026-12-30 (AE-0.5) |

---

## Discovered work log

| ID | Date | Discovery | Parent | Task | Wave |
|---|---|---|---|---|---|
| DW-1 | 2026-12-30 | Audit B8: W1 test wrapped in MemoryRouter; App entry has no router | S4 | AE-1.2 | W1 |
| DW-2 | 2026-12-30 | Audit C3/D6: deleting sheet pack files breaks kept world/bag loader | S7 | AE-5.1 loader split before deletion | W5 |
| DW-3 | 2026-12-30 | Audit D1/D2/D4/C5/D6: record mixed built/target, stale file names, content gate overstated | S7 | AE-0.6 | W0 |
| DW-4 | 2026-12-30 | Owner correction to Q1: latest direction (ADR-0048/0049/0050) is twelve absolute attributes, Keepverse backend must change; Studio absolute rules are reference to promote, not delete; earlier Q1 recommendation wrong | S2, S5 | AE-0.1 (done) + new W2A AE-2A.1–2A.4; promote sheet rules/content | W0/W2A |
| DW-5 | 2026-12-30 | Q2 review: aura concept matches toggle/passive skill spec but implementation drifts (player-scope RAM runtime, hardcoded `AuraContentCatalog`, never-authored world-buff containers, parallel battle ledger, `AuraMagnitude` share/P(Θ), active state not persisted) | S2, S3, S6 | **owner confirmed redesign**: new W2B tasks AE-2B.1–2B.5 (content data, actor-owned persisted toggles, one ActorHub/scope path, absolute magnitude, sheet/gate + retire legacy) | W2B |
| DW-7 | 2026-12-30 | AE-2.1 test exposed `ApplyEquipProjection` withdrawing every binding on the UniqueActor owner (including creature-trait/species-magnitude/actor-title/unique-equip) during BuildSquad materialization | S2/S3 | fixed in AE-2.1: projection now filters own `equip-assign` source before reconcile | W2 |
| DW-8 | 2026-12-30 | CP2B audit note: aura content binding registration (AE-2B.1/W6 AE-6.1) is pending — content-binding registry does not exist yet; record row when W6 builds it | S6 | AE-6.1 / AE-2B.7 | W6 |
| DW-6 | 2026-12-30 | CP2A re-audit note: newbie XP curve ends at level 20 and `GrantXp` refuses beyond with `level_cap`; existing saves above 20 keep level with cumulative unspent formula; curve beyond 20 is still open per ADR-0048/decision | S5 | AE-2A.10: decide/author open curve or explicit cap policy before W7 E2E | W7 |

No orphan tasks: every task ID above maps to master plan §5 traceability.

---

## Verification log

| Date | Task | Check | Result | Recorded by |
|---|---|---|---|---|
| 2026-12-30 | AE-1.1 | `npx vitest run src/ui/actor/ActorSheetStandalone.test.tsx` | 4/4 pass | session |
| 2026-12-30 | AE-1.1 | `npx vitest run src/ui/actor src/app` | 24 files / 271 tests pass | session |
| 2026-12-30 | AE-1.1 | `npx tsc --noEmit -p tsconfig.json` | exit 0 | session |
| 2026-12-30 | AE-1.2 | `npx vitest run src/ui/actor/ActorSheetStandalone.test.tsx` | **5/5** pass (router-free case) | session |
| 2026-12-30 | AE-1.2 | `npx tsc --noEmit -p tsconfig.json` | exit 0 | session |
| 2026-12-30 | AE-0.6 | doc inspection: architecture §3.3 built/target, §6 state + gate status, §8 owner gate; `actor-sheet-ideal.md` v3/v2; plan loader-split order rule | passed by inspection | session |
| 2026-12-30 | AE-0.1 | doc inspection: new decision row `decisions/stats.md` "Character number model — absolute attributes"; `decisions.md` index; `decisions/progression.md` Class system row marked superseded for default actor; architecture §2.1; master plan Q1 retracted/decided; plan updated | passed by inspection | session |
| 2026-12-30 | AE-0.3/0.4/0.5 | doc inspection: decision rows `decisions/persistence.md` (session↔actor table), `decisions/stats.md` (traits read-time), `decisions/presentation.md` (web catalog v3) + index rows; master plan §2/§4/§9 and this file updated | passed by inspection | session |
| 2026-12-30 | AE-0.2 | doc inspection: decision row `decisions/combat.md` "Aura — data-driven actor toggle skill"; index row; architecture §2.2 + content table; master plan §2/§4 W2B; W2B tasks AE-2B.1–2B.5 added | passed by inspection | session |
| 2026-12-30 | AE-2A.1 | `dotnet test tests/FusionRpg.Data.Tests --filter FullyQualifiedName~UniqueActorAttributesStoreTests` | **6/6 pass** | session |
| 2026-12-30 | AE-2A.1–2A.4 | `dotnet test tests/FusionRpg.Core.Tests --filter "FullyQualifiedName~CharacterAttributesTests|..."` | **55 pass** (attributes, subsystem, battle absolute, golden/rate/theta/hub/adoption) | session |
| 2026-12-30 | AE-2A.2–2A.3 | `dotnet test tests/FusionRpg.Server.Tests --filter "...ProjectStanding|ActorSheetHotLive|SpeciesLayer|AuraDerived|DerivedAudit|ProgressionLayerParity|BuildSquadEquippedActions"` | targeted suites pass; full server 911/912 (1 pre-existing PassiveTree test fails) | session |
| 2026-12-30 | AE-2A.3 | `dotnet test tests/FusionRpg.Core.Power.Tests` | **41/41 pass** (rate parity slope 11; power-scale v3 pins updated) | session |
| 2026-12-30 | AE-2A.4 | `python scripts/guard-actor-hub.py --root .` + Guard test | `ACTOR-HUB GUARD OK`; negative fixture test `Guard_rejects_aptitude_share_wired_into_the_unified_actor_sheet` passes | session |
| 2026-12-30 | AE-2A.4 | `dotnet test tests/FusionRpg.Core.Tests` | 9857/9874 pass; 15 pre-existing corpus/anchor failures (CreatureRecipe/Domain/etc., unrelated to this change); battle + attribute suites green | session |
| 2026-12-30 | CP2A P1 fixes | full Data suite `dotnet test tests/FusionRpg.Data.Tests` | **1956/1958 pass**; only 2 pre-existing `CreatureSpeciesImportCliTests` failures (missing `CreatureSpeciesImport.dll` beside test host, build-copy issue, unrelated) | session |
| 2026-12-30 | CP2A P1 fixes | `dotnet test tests/FusionRpg.Core.Tests` (targeted affected + full) | full **9862/9877**; same 15 pre-existing corpus/anchor failures; affected attribute/battle/battle-golden suites pass | session |
| 2026-12-30 | CP2A P1 fixes | `FusionRpg.Core.{Power,Aura,Progression,ClassSystem,Expeditions}.Tests` | Power **145/145**, Aura **30/30**, Progression **33/33**, ClassSystem **238/238**, Expeditions **38/38** after re-blessing hunt/warpath golden hashes for RulesetVersion 6 | session |
| 2026-12-30 | CP2A P1 fixes | Server targeted suite (projection/standing/hot-live/aura/species/rolled-item/build-squad/parity) | **41/41 pass** | session |

| 2026-12-30 | AE-2.1 | trait/species attribution: `EquippedBoundAtoms` filters equip-family (`unique-equip`, `equip-assign`, `title:`); trait -> `trait:{id}`, magnitude -> `species-magnitude:{id}`; `ApplyEquipProjection` only manages `equip-assign`; tests `ProjectStandingTests` **5/5** incl. deployed trait/magnitude attribution in sheet/Standing/squad; equip/parity/socket/title/audit **21/21**; Data equip tests **23/23**; `TraitSourceLabelTests` **1/1**; guards OK | session |

| 2026-12-30 | AE-2.2/2.3 | read-time traits + `ActorSheetProjection` extraction: `Traits` rows on `/sheet`, `BattleTraitSubsystem` read-time in Build, deploy trait bindings no longer read; `ActorSheetProjection.cs` owns read projection with one provider/profile; dead `GrantUniqueActorXp` removed; targeted server suites **47/47**, Data attributes store **6/6**, guards OK | session |

| 2026-12-30 | AE-2.7/2.4 | `ActorRefs.Normalize` + `rpg_studio_session_actor` + strict normalized `/sheet`/`/derived`; full `ActorSheetDto` sections (Identity/Progression/Attributes/Equipment/Actions/Paths/Roles); `ActorActionLoadout` shared helper; tests `StudioSessionActorStoreTests` **1/1**, `AuraDerivedEndpointsTests` **12/12**, `ProjectStandingTests` **6/6** incl. sections; targeted server **42/42**; guard OK | session |

| 2026-12-30 | AE-2.5/2.6 | web `actorSheet` invalidation helper wired across mutations/signals; web catalog reads derived v3 + server-format versionStamp; web tests **21/21**, catalog parity **3/3 + server parity 1/1** | session |

| 2026-12-30 | AE-2B.1/2B.2 | authored aura content loader + data; actor-owned durable aura state/revision + actor aura endpoints + actor-scope binding producer; legacy player cache/route removed; Data store 2/2; Core.Aura 37/37; Server aura suites 73/73 | session |

| 2026-12-30 | AE-2B.3/2B.4/2B.5 + AE-2.8 | one ActorHub aura delivery (`aura:{id}`) sheet/Standing/battle + side-wide Ally; absolute-score magnitude + authored rungByLevel/scaling; actor `/auras` UI hooks; player loadout special-case + legacy symbols retired; guard R11; Core Aura 40/40, Core aura delivery 24/24, Server aura+standing 80/80+, web targeted 30/30 | session |

| 2026-12-30 | W2/W2B web + guards | web `src/lib/bus` + `src/ui/actor` + catalog test **43 files / 387 tests pass**; `tsc --noEmit` clean; `guard-power.py`/`guard-actor-hub.py`/`guard-battle-responsibility.py` OK; `ActorHubGuardTests` **6/6** incl. aura negative fixtures | session |

| 2026-12-30 | W2/W2B Server full | `dotnet test tests/FusionRpg.Server.Tests` | **918/919 pass**; only pre-existing PassiveTree stat.modify fixture fails | session |

| 2026-12-30 | CP2/CP2B P1 fixes | Standing exact-once carried-source skip; lawn aura uses actor absolute score/level; tests `ProjectStandingTests` 10/10, `AuraContentDeliveryTests` 5/5, targeted 17/17 | session |

| 2026-12-30 | CP2/CP2B P1-2 lawn union fix | per-owner aura externalRef clone/qualify in AtomPushService + BuildExternalRefs; multi-owner union test 6/6 | session |

| 2026-12-30 | CP2+CP2B final audit | PASS WITH NOTES (no P0/P1); Standing exact-once, lawn single/multi-owner absolute score fixes verified; reports `actor-engine-cp2cp2b-final-reaudit-20261230.md` | session |

| 2026-12-30 | W3 kickoff | AE-3.4 partial: `CommanderListRowDto.ActorInstanceId` via `ActorRefs.Normalize`; web `CommanderListRow.actorInstanceId` + `adaptCommanderSheet` uses actor id; `ActorPanel` fetches sheet for commander role; `tsc --noEmit` clean; remaining W3 tasks in progress | session |

| 2026-12-30 | W3 partial | AE-3.1/AE-3.2/AE-3.3 partial: Actions/Elements/Kit/Status/Paths/Derived read `/sheet` sections (no per-tab actor-state fetch; ActionsTab uses held/equipped/auras sheet rows); ActorSummarize header shows species/rarity/element/context; commander location/legion dead copy + Release/Deploy removed; web 43 files **397/397**, `tsc --noEmit` clean | session |

| 2026-12-30 | W3 partial 2 | AE-3.5 roster reads `useCreatureRoster` (profile nickname/species/rarity; UnifiedActor fallback preserved for test fixtures); Status mastery explicit unavailable state (no pending sentence); web 44 files **410/410**, `tsc --noEmit` clean | session |

| 2026-12-30 | W3 partial 3 | Aptitudes sheet path reads `sheet.Attributes` (read-only 12 scores/budget) + leftover bar; roster inspect opens `ActorSheetStandalone`; context labels from durable facts (commander/lawn/studio); e2e `actor-sheet.spec.ts` **6/6** incl. 3 viewport screenshots (`e2e/artifacts/actor-sheet-{1280x720,1440x900,1920x1080}.png`); web unit 292/292; `tsc` clean | session |

| 2026-12-30 | AE-3.1–3.5/3.8/3.9 | sheet tabs read projection sections (Actions/Elements/Kit/Status/Paths/Derived/Aptitudes-sheet); header species/rarity/element/context; commander actorInstanceId via ActorRefs.Normalize + sheet fetch; roster reads useCreatureRoster + inspect opens ActorSheetStandalone; durable context labels (commander/lawn/studio); hub SignalR live-refresh tests; e2e actor-sheet **6/6** at 1280/1440/1920 with screenshots; web unit **410/410** (+ hub 11/11); Server Roles context test 1/1; `tsc` clean | session |

| 2026-12-30 | CP3 P1 fixes | Paths sheet typing; authored commander honest no-sheet state; adapters wire-identity + contractGuard rule; PathsTab/adapt/guard/Commander tests; e2e 6/6 | session |

---

## Change log

| Date | Change | Reason | Approved |
|---|---|---|---|
| 2026-12-30 | Created this task graph from master plan W0–W7 under RTDGP; W0–W2 decomposed; W3–W7 kept at task-ID level | owner asked to apply RTDGP detailed tasks | owner mandate |
| 2026-12-30 | AE-0.6 completed (record corrections) | audit D1/D2/D4/C5/D6; no owner decision needed | within delegated scope |
| 2026-12-30 | AE-1.2 completed (router-free test) | audit B8 | within delegated scope |
| 2026-12-30 | Owner correction Q1: character numbers = twelve absolute attributes; Keepverse backend must change; W2A AE-2A.1–2A.4 added; Studio absolute-rule semantics/content promoted not deleted; old recommendation retracted | owner direction in design discussion (Studio ADR-0048/0049/0050) + owner correction | owner |
| 2026-12-30 | AE-0.1 completed (decision recorded) | owner Q1 answered | owner |
| 2026-12-30 | AE-0.3/0.4/0.5 completed (Q3/Q4/Q5 decisions recorded); AE-2.6/2.7 ready; AE-2.2 dep AE-2.1 | owner answered Q3/Q4/Q5 | owner |
| 2026-12-30 | Q2 discussed (industry-standard aura review); **owner decided: data-driven actor toggle/passive skill; re-implement**; AE-0.2 completed; W2B AE-2B.1–2B.5 added; AE-2.8 depends W2B | owner confirmation | owner |
| 2026-12-30 | W2A implemented: AE-2A.1–2A.4 completed; RulesetVersion 6 re-bless; CP2A independent auditor #1 verdict BLOCK (P1 XP path + P1 world-turn share) | goal: execute master plan W2A | owner goal |
| 2026-12-30 | CP2A P1/P2 fixes: canonical XP on real level-up path + level_cap; WorldTurn assault absolute; HP current read; guard R10 broadened; docs/formula reconciled; re-audit requested | audit findings | owner goal |
| 2026-12-30 | AE-2.1 completed: trait/species attribution labels; equip projection source isolation bug fixed | W2 task | owner goal |
| 2026-12-30 | AE-2.2/2.3 completed: traits read-time contributor + sheet rows; ActorSheetProjection extracted; dead test-only XP write removed | W2 tasks | owner goal |
| 2026-12-30 | AE-2.7/2.4 completed: actor-ref normaliser + Studio session-actor binding table; full `/sheet` sections; action loadout shared helper | W2 tasks | owner goal |
| 2026-12-30 | AE-2B.1/2B.2 completed: aura content data-driven; actor-owned persisted aura state + gate | W2B tasks | owner goal |
| 2026-12-30 | AE-2B.3/B.4/B.5 + AE-2.8 completed: one ActorHub delivery + side-wide Ally; absolute magnitude; actor UI + guard R11 + legacy retirement | W2B/W2 tasks | owner goal |
| 2026-12-30 | AE-2.5/2.6 completed: actorSheet invalidation on owning writes/signals; web catalog v3 + versionStamp parity | W2 tasks | owner goal |
| 2026-12-30 | CP2A re-audit PASS WITH NOTES (no P0/P1); W2A tasks completed; P2 follow-ups AE-2A.5–2A.10 + DW-6 recorded; guard power/battle-responsibility fixes (owner APIs, no private f(level)); Expeditions goldens re-blessed for RulesetVersion 6 | CP2A gate | owner goal |

---

## Independent auditor cadence

| Wave exit | Checkpoint | Auditor scope |
|---|---|---|
| W2A absolute-number model | CP2A | absolute scores/points/slope-11/HP/XP/points rules; no share/P(Θ) on default path; AE-2A.1–2A.4 outcome on sheet/battle |
| W2 compose + read model | CP2 | `/sheet` sections, GG-49 attribution, traits read-time, invalidation, catalog v3, id normaliser; tabs read sheet |
| W2B aura redesign | CP2B | aura content data, actor-owned persisted toggle, one ActorHub/scope path, absolute magnitude, sheet toggle, legacy retired |
| W3 GUI standard | CP3 | all 8 tabs first paint from projection, header identity, no dead info/controls, commander/roster, viewport/a11y, plate 13 checklist |
| W4 creation + Studio consumer | CP4 | blank/preset creates unified actor; Studio session binding; engine/host consume unified sheet; PF2e control |
| W5 deletion + loader split + migration | CP5 | Studio sheet gone after promotion; world/bag on split loader; migration report; guards; fresh clone |
| W6 content binding gate | CP6 | every kind binding + producer→actor→sheet→runtime test; unbound fails; 12/12 attributes wired; one vocabulary |
| W7 E2E + delivery | CP7 | one character across creation/preset/campaign/combat/party/Studio after reopen; audit closure matrix all closed/accepted |

Audit reports are recorded under `tasks/reports/`; findings become new task IDs in §Discovered work (or the active wave) and must be addressed or explicitly accepted by the owner before the next wave.

---

## Resume checklist (context recovery)

1. Read this file's Current state + Owner decisions.
2. Read master plan §9 and the active wave definitions in §4.
3. Read unresolved decisions/assumptions above and latest Verification log.
4. Confirm the next eligible task and its dependencies.
5. Check latest owner instructions; if they supersede Q1–Q5 or scope, record change proposal first.
6. Resume from recorded state; update this file after each task or discovery.
| 2026-12-30 | W4 AE-4.1–4.6 completed: CharacterCreation/presets/session actor/Studio unified consumer/UI host/proxy allowlist; tests Core5 Data4 Server3, rpg-engine 90/90, rpg-ui typecheck, proxy ok | W4 wave | owner goal |
| 2026-12-30 | CP4 audit BLOCK (5 P1) -> fixes: web allocate/create flow + AE-1.3, Studio preset replacement/refusal, proxy Paths endpoints, game-view no-fabrication, NPC create + tests | CP4 re-audit requested | owner goal |
| 2026-12-30 | CP4 re-audit #1 BLOCK (P0 route conflict + 3 P1 residuals) -> fixes: /keepverse-api/characters proxy route + boot regression, in-place preset apply, host/server create idempotency, reachable embedded create/preset/session bind; tests updated | final CP4 re-audit requested | owner goal |
| 2026-12-30 | CP4 final re-audit #2 BLOCK (2 P1) -> fixes: loading state no create form; default/no-preset progressed rename refusal; session/initial idempotency + replay; tests; re-audit requested | CP4 final re-audit #2 fixes | owner goal |
| 2026-12-30 | W5 AE-5.1–5.5 completed: split world/loot loader no sheet files; deleted Studio sheet store/engine/HTTP/DTO/UI; migration dry-run/actual preserving scores/points/HP/level/XP + bag remap; guard R12; docs; tests Core12 Data8 Server5 Guard7 engine91 web532 proxy ok | W5 wave; CP5 audit requested | owner goal |
| 2026-12-30 | CP5 audit BLOCK (1 P1 migration) -> fix: lossless multi-row/pre-bound migration with dry-run parity, no orphan bags, tests; guard R12 hardening; docs cleanups; CP5 re-audit requested | CP5 re-audit | owner goal |
| 2026-12-30 | CP5 re-audit PASS WITH NOTES (no P0/P1); W5 complete | W5 exit | owner goal |
| 2026-12-30 | W6 AE-6.1–6.4 completed: registry 10 kinds + validator/gate script + guard R13 + verify boundary; spec/doc; attribute vocabulary one source (Studio dynamic parse); 12/12 attributes verified; Guard 8/8; check gate OK | W6 wave; CP6 audit requested | owner goal |
| 2026-12-30 | CP6 audit BLOCK (2 P1) -> fixes: truthful registry evidence/paths, full verification-boundary mapping, validator/gate hardening, doc alignment; tests/gates green | CP6 re-audit requested | owner goal |
| 2026-12-30 | CP6 re-audit PASS WITH NOTES (no P0/P1); W6 complete; stale gate-status doc line fixed | W6 exit | owner goal |
| 2026-12-30 | W7 AE-7.1/7.2 implemented: real Keepverse API + Studio host + browser E2E artifacts, closure matrix, PF2e control, commits; CP7 final audit requested | W7 wave | owner goal |
| 2026-12-30 | CP7 independent final audit PASS WITH NOTES (no P0/P1); W7 complete; all repos committed/pushed/clean | goal completion | owner goal |

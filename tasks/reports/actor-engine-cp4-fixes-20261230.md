# CP4 P1 fixes (after independent audit BLOCK)

**Date:** 2026-12-30. Source audit: [CP4](actor-engine-cp4-audit-20261230.md).

## Fixed
- **CP4-P1-1 (create/preset + allocate delivered to the embedded sheet; AE-1.3 closed):**
  - Web `useAllocateActorAttribute` owning-gate mutation (`POST /api/actors/{id}/attributes/allocate`, expectedRevision, invalidates/sets sheet); `AttributesSheetPanel` renders per-attribute allocate controls (`attribute-allocate-<id>`) with no-unspent/pending disable + error.
  - `ActorSheetStandalone` missing/unknown actor state now renders unified create form (`actor-create-form`, name, preset pc-default/pc-veteran/npc-default, submit -> `POST /api/characters`), updates `?actor=<id>`, opens sheet; emits `keepverse-studio-sheet` ready/created messages to embedding parent; consumes `locale` query (`document.lang`).
  - Tests: `ActorSheetStandalone.test.tsx` 7/7 (allocate gate verifies POST body expectedRevision and UI update; create verifies POST body preset/name and sheet opens; unknown actor shows create entry).
  - `AE-1.3` marked completed in tasks/actor-engine-todo.md.
- **CP4-P1-2 (Studio preset no-op):**
  - `StudioSessionActorEndpoints` existing-binding branch: explicit `presetId` on a fresh session actor replaces it with the preset-built unified actor (allocation/gear/actions applied) and removes the old fresh actor (`TryDeleteFreshStudioActor`) / re-binds; explicit preset on a progressed actor is refused by name `preset_not_applicable` instead of accepted:true. Caller-supplied idempotency keys ignored for session ensure (per-session key).
  - `CreateUnifiedCharacter` scopes idempotency keys by player (`playerId:key`) so a replay cannot bind another player's actor.
  - Tests: Server `CharacterCreationEndpointsTests` 4/4 includes fresh replacement + progressed refusal; rpg-engine host test mock parity applies `pc-veteran` and asserts level 2/Might 3/Vigor 2/gear via preset create; client createCharacter/grantXp test added -> rpg-engine 91/91.
- **CP4-P1-3 (proxy allowlist missing Paths endpoints):** Marinara proxy UNIFIED_API_ALLOWLIST + routes now include `GET players`, `GET aptitudes/{id}`, `GET souls/{id}`, `GET passive-tree/{id}`, `POST passive-tree/allocate`, `POST passive-tree/{id}/preview`, plus existing unified endpoints; regression asserts all and negative methods. Proxy regression ok.
- **CP4-P1-4 (game-view fabricated sections):** `rpg-engine/src/keepverse/game-view.ts` no longer emits `npcs`, `progress` (`quests/flags/rolls`), `offers`, `actions`; only honest absent sections plus slice capability/pack. `rpg-ui` game-view parser accepts absent sections; host test asserts absence on real game-view response; rpg-ui typecheck clean; engine 91/91.
- **CP4-P1-5 (NPC create refused):** canonical `npc-default` preset added; `CharacterCreationEngine.Resolve` default-preset selection honours explicit kind (blank NPC allowed even without preset; explicit preset-kind mismatch refused by name); Core tests 6/6 incl. blank NPC + mismatch; Server test creates NPC `kind:"npc"`.
- **Additional P2 fixes landed:** speciesId request refused by named code `species_profile_not_supported` until creature profile wiring (no silent accept); game-view ensures/attaches session actor to game-flow party so projection works after first open; lifecycle message + locale consumption on standalone sheet; Sheet type `revision` carried.

## P2 notes remaining (recorded in todo for W5/W6)
- Atomicity of creation equipment/actions after actor commit (CP4-P2-3); Studio adapter keepverse Parse defaults (P2-1); inventory projection display constants (P2-9); parser optional defaults (P2-8); dead Studio controller create/allocate RPC (W5 cleanup P2-6); legacy content/sheet fallback + old StudioSheet endpoints (W5 AE-5.1/5.2); labels locale copy partial (P2-12); PF2e boundary note recorded (P2-11).

## Verification
- gk-core: Core CharacterCreation 6/6; Data CharacterCreationStore 4/4; Server CharacterCreationEndpoints 3/4 -> 4/4; StudioWorldBag/StudioSheet 5/5.
- Studio: rpg-engine 91/91; rpg-ui tsc clean; proxy regression ok.
- Web: targeted actor+contract 26 files 307/307; new allocate/create tests included; tsc only unrelated concurrent BattlefieldScene errors (not W4 files).


## CP4 re-audit #1 follow-up fixes (2026-12-30, second BLOCK -> fixed)
- **P0 route conflict:** proxy removed root `/api/characters`; `app.post("/keepverse-api/characters")` rewrites to Keepverse `/api/characters`; web `useCreateUnifiedCharacter` uses `/keepverse-api/characters` under `/keepverse-menu`; regression boots Fastify with upstream `/api/characters` + proxy and asserts routes/404.
- **P1 residual A/B:** engine no longer sends explicit default preset; Studio endpoint explicit default = rename no-op; explicit non-default on fresh = `ApplyCreationPlanToFreshStudioActor` IN PLACE (same id, no stale party refs); host create receipts dedup by chatId+requestId; client forwards requestId/idempotencyKey; server scoped request replay; tests: Server CharacterCreationEndpoints passes 4/4 incl replay + refusal; Data 5/5 incl player-scoped idempotency; rpg-engine 91/91 incl same-id veteran create + retries.
- **P1 residual C:** create/preset reachable inside embedded sheet (`actor-create-open` inside ActorPanel + form); KeepverseMenuHost passes `session`; embedded create uses session-aware `POST /api/studio/sessions/{id}/actor`; standalone create stable request id; `ActorSheetStandalone.test.tsx` 9/9 incl embedded session/named actor update.


## CP4 final re-audit #2 follow-up fixes (2026-12-30)
- **CP4F-P1-1 fixed:** `ActorSheetStandalone` loading state now renders `ActorPanel` loading rung only (no create form while `useUniqueActor` is unresolved); create form renders only for `empty`/`error`; leftover no-op spread removed; loading test added -> `ActorSheetStandalone.test.tsx` 10/10; `contractGuard` 26/26; actor+contract 525/525.
- **CP4F-P1-2 fixed:** Studio ensure default-preset and no-preset branches now return 400 `actor_not_fresh` when a changed display name cannot be applied to a progressed actor (same/no name still returns existing); embedded session create sends stable `idempotencyKey`; initial ensure records caller idempotency key; existing explicit-preset branch checks scoped create-request replay before freshness; host caches successes only; mock parity refusal added; Server tests 4/4 include progressed rename/default/no-preset refusals and initial replay; engine 91/91 includes progressed rename refusal.
- **P2F-P2-1/P2-2/P2-4/P2-5 fixed:** session branch sends requestId; initial ensure uses caller key; host refuses-not-cached; engine create kind derives from npc preset.
- Evidence counts updated: Core 6/6, Data 5/5, Server 4/4, rpg-engine 91/91, rpg-ui tsc clean, web actor+contract 525/525, proxy regression ok (boot conflict test + `/keepverse-api/characters`).

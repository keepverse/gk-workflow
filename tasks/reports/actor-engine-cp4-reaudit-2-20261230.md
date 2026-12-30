```json
{
  "checkpoint": "CP4-Final-Reaudit",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    {
      "id": "CP4F-P1-1",
      "title": "ActorSheetStandalone renders the unified create form in place of the sheet while ?actor= is loading / has no data yet (regression from the second-round edit)",
      "location": [
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:235-245 (state: isLoading -> loading; isError -> error; data null -> empty)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:270,274-293 (`readyWithActor = state.kind === \"ready\"`; `{!readyWithActor ? <CreateCharacterEntry/> : ...}`)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/lib/bus/queries.ts:369-378 (useUniqueActor has no placeholderData; enabled only when id non-empty)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.test.tsx:83,182,194 (all actor-present tests pre-seed the query cache via clientWith; none exercise loading)"
      ],
      "evidence": "The create entry is rendered whenever `!readyWithActor`, which includes `state.kind === \"loading\"` and also the initial render where query data is still undefined (React Query v5 computes `isLoading` only while fetching, so the first snapshot falls to `actor.data == null` -> `{kind:\"empty\"}`). In the embedded flow the iframe starts a fresh QueryClient (KeepverseMenuHost builds `/keepverse-menu/?actor=...` in a new document), so every Character-tab open paints `actor-create-form` (prefilled name \"Adventurer\" / preset \"pc-default\", ActorSheetStandalone.tsx:82-83) before the sheet appears. The prior re-audit recorded the old condition as 'actor id empty or lookup null/error' (re-audit P1-1-RESIDUAL), so the `!readyWithActor` form is a regression introduced by this fix round. Line 285 also still contains a leftover no-op spread `{...(state.kind === \"error\" ? {} : {})}` confirming the branch was meant to special-case only error.",
      "smallest_fix": "Render `CreateCharacterEntry` only when `state.kind === \"empty\" || state.kind === \"error\"` and let `loading` fall through to `<ActorPanel state={state} ...>` (its RungStateFallback already shows the loading state); remove the no-op spread; add a test with an unresolved `useUniqueActor` fetch asserting `actor-create-form` is absent and the panel is shown."
    },
    {
      "id": "CP4F-P1-2",
      "title": "Default-preset (and no-preset) create on a non-fresh session actor still returns accepted:true/created:false while discarding the rename: reachable silent no-op through the new embedded create button",
      "location": [
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:65-82 (explicit default preset branch calls store.TryNameFreshStudioActor at :71 and ignores its bool; returns accepted=true, created=false)",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:118-132 (no-preset branch calls TryNameFreshStudioActor at :121 and ignores its bool; returns accepted=true, created=false)",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.CharacterCreation.cs:196-237 (TryNameFreshStudioActor returns false once level>1/xp!=0/revision!=1/scores!=base/assignments/grants exist)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorPanel.tsx:241-253 (actor-create-open rendered for any ready actor)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:82-83,112-123,146-150 (form defaults to pc-default; success path closes the form and applies the returned sheet, no created==false handling)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/commands.ts:28-43 (createKeepverseCharacter ignores ensured.created and returns ok:true)"
      ],
      "evidence": "After the player uses the W4 allocate gate (or applies pc-veteran), the session actor is no longer fresh. Clicking the embedded 'Create / preset character' (default preset pc-default, typed name) posts /api/studio/sessions/{id}/actor; the endpoint takes the explicit-default branch, TryNameFreshStudioActor returns false, the result is discarded, and the endpoint answers 200 {accepted:true, created:false, actorId:same, sheet:unchanged}. The form treats this as success, closes, and the sheet shows the old name with no error. The engine path behaves the same: ensureActor no-preset on a progressed actor answers accepted:true and createKeepverseCharacter returns ok:true with the unchanged actor. This is the same silent-accepted-no-op class the CP4-P1-2 remediation asked to eliminate ('return an explicit refusal when a non-fresh actor cannot take a preset, instead of accepted:true/no-op'); it was fixed only for explicit non-default presets (StudioSessionActorEndpoints.cs:84-117 -> ApplyCreationPlanToFreshStudioActor), and becomes newly reachable in this round because the embedded sheet now offers create on every ready actor.",
      "smallest_fix": "In both existing-binding branches, when the requested DisplayName differs from the actor and TryNameFreshStudioActor refuses, return a named 400 (e.g. `actor_not_fresh` / `name_not_applied`) instead of accepted:true, and have the engine/form surface it; add a test asserting default-preset create on a progressed session actor refuses by name."
    }
  ],
  "p2": [
    {
      "id": "VERIFIED-FIXED",
      "note": "Source-verified from the second-round fixes: (1) P0 route conflict gone - keepverse-menu-proxy.service.ts no longer registers root `/api/characters`; `app.post(\"/keepverse-api/characters\")` (lines 168-177) rewrites to Keepverse `/api/characters`; web useCreateUnifiedCharacter selects `/keepverse-api/characters` under `/keepverse-menu` (mutations.ts:704-708); regression boots Fastify with `app.post(\"/api/characters\")` + proxy and asserts hasRoute + 404 on old sheet routes (ext-keepverse-menu-proxy.regression.ts:38-56). Grep of srcs/marinara/packages/server/src found no upstream route for `/api/players`, `/api/actors`, `/api/unique`, `/api/catalogs`, `/api/auras`, `/api/aptitudes/*`, `/api/passive-tree/*`, `/api/souls/*`, `/api/studio/*` or `/keepverse-api*`; routes/index.ts prefixes list checked, so no remaining duplicate-method URL conflict found (synthetic regression rather than real charactersRoutes plugin and no rewrite-target assertion). (2) commands.ts no longer injects explicit pc-default (commands.ts:23-27); Studio default preset = rename/no-op (StudioSessionActorEndpoints.cs:65-82); explicit non-default on fresh = ApplyCreationPlanToFreshStudioActor in place, same instance id (StudioSessionActorEndpoints.cs:84-117; RpgStore.CharacterCreation.cs:319-460), server test asserts same id/level/Might 3/gear + replay + progressed refusal (CharacterCreationEndpointsTests.cs:210-260); mock parity updated with fresh/in-place/refusal branches (keepverse-sheet-host.test.ts:137-178). (3) host createReceipts by chatId+requestId (host.ts:27,102-110,234-242); client forwards requestId as idempotencyKey (client.ts:45-57); server scoped replay keyed `{playerId}:{requestId}` (RpgStore.CharacterCreation.cs:49,57-66,335-348,397-405); Data test Idempotency_keys_are_scoped_by_player (CharacterCreationStoreTests.cs:94-107). (4) create/preset reachable in embedded sheet: actor-create-open in ActorPanel.tsx:241-253, CreateCharacterEntry, KeepverseMenuHost passes session (KeepverseMenuHost.tsx:25), embedded create posts /api/studio/sessions/{id}/actor (ActorSheetStandalone.tsx:112-123), stable per-mount requestId for standalone (ActorSheetStandalone.tsx:86-90,136), web tests 9/9 include actor-create-open + embedded session same id (ActorSheetStandalone.test.tsx:182-252). (5) prior fixes intact: allocate gate + expectedRevision (AptitudesTab.tsx:64-128; mutations.ts:663-681; test :141-180); proxy allowlist has players/aptitudes/{id}/souls/{id}/passive-tree read+allocate+preview (keepverse-menu-proxy.service.ts:29-47; regression :15-33); game-view emits no progress/npcs/offers/actions (game-view.ts:95-121) and rpg-ui parser accepts absent (shell-adapters.ts:363-396); npc-default preset + kind-aware Resolve (character-presets.v1.json:30-42; CharacterCreation.cs:176-198; Core test :78-95; Server test :164-175). AE-1.3 status body reconciled (actor-engine-todo.md:207-212)."
    },
    {
      "id": "CP4F-P2-1",
      "note": "Embedded session create sends no request id, so a retry of a non-default preset apply after a lost response is refused instead of replayed: ActorSheetStandalone.tsx:112-123 posts `{displayName, presetId}` (requestIdRef at :86-90 is only used in the standalone mutation at :136); StudioSessionActorEndpoints.cs:95-97 receives null idempotencyKey so ApplyCreationPlanToFreshStudioActor records no request row, and the retry hits IsFresh=false -> 400 preset_not_applicable (RpgStore.CharacterCreation.cs:350-351). Fix: send `idempotencyKey: requestIdRef.current` in the session branch too."
    },
    {
      "id": "CP4F-P2-2",
      "note": "The server initial ensure branch ignores the caller idempotency key: StudioSessionActorEndpoints.cs:145-148 fixes spec.RequestId to `studio-session:{sessionId}`, so a first-touch explicit-preset create (story-tool create_character on a session whose game-view never ran) is recorded under that internal key; a retry of the caller requestId after the engine host's createReceipts cache is lost (restart) finds no scoped row and is refused preset_not_applicable instead of replaying."
    },
    {
      "id": "CP4F-P2-3",
      "note": "Idempotency table is shared between POST /api/characters and the Studio apply path under `{playerId}:{requestId}` (RpgStore.CharacterCreation.cs:27,49,57-66,335-348,397-405) and the Apply lookup runs before the freshness check: a caller key equal to the internal ensure key (`studio-session:<sessionId>`) matches the same actor and returns 200 replayed:true appliedPreset:<preset> without applying it (level-1 actor); a later /api/characters with the same key replays the session actor instead of creating. Scope operation in the key or verify the plan applied before reporting replayed."
    },
    {
      "id": "CP4F-P2-4",
      "note": "Host createReceipts caches refusals as well as successes and is an unbounded per-process Map (host.ts:27,102-110,234-242): a transient refusal (Keepverse down / session_actor_unavailable) for a requestId is replayed forever, and the same chatId+requestId with a different displayName/preset silently returns the first response (no payload conflict check)."
    },
    {
      "id": "CP4F-P2-5",
      "note": "rpg-engine create-character hardcodes kind:\"pc\" (commands.ts:26), so `presetId: \"npc-default\"` supplied through /api/rpg/game-view/create-character or story-tool create_character args.presetId is refused preset_kind_mismatch by CharacterCreationEngine.Resolve (CharacterCreation.cs:180-183); NPC creation works only through the unified sheet / POST /api/characters."
    },
    {
      "id": "CP4F-P2-6",
      "note": "KeepverseMenuHost ignores the posted actorId and refreshes on ready/created/allocated (KeepverseMenuHost.tsx:30-35), but postSheetMessage('allocated') has no caller (ActorSheetStandalone.tsx:54-62; AttributesSheetPanel in AptitudesTab.tsx:64-128 does not post) and the 'ready' message causes an extra game-view GET on every iframe mount; Studio parent chips read view.character.sheetView (shell-pages.tsx:243-244) and stay stale after an embedded allocate (only the iframe updates)."
    },
    {
      "id": "CP4F-P2-7",
      "note": "Create-form errors show raw codes: sendJson throws `body.error` not `body.detail` (rest.ts:28-44), so a 400 {error:'preset_not_applicable', detail:'session actor already has progression...'} surfaces as 'preset_not_applicable' in the form (ActorSheetStandalone.tsx:121-127). Include detail in httpErrorMessage for these API refusals."
    },
    {
      "id": "CP4F-P2-8",
      "note": "Dead/no-op leftovers from the two fix rounds: `{...(state.kind === \"error\" ? {} : {})}` (ActorSheetStandalone.tsx:285); unused local function IsFresh (StudioSessionActorEndpoints.cs:169-180); unused TryDeleteFreshStudioActor and GetCharacterCreateRequestActor (RpgStore.CharacterCreation.cs:240,302) with the stale `COUNT(1) > 1` binding guard."
    },
    {
      "id": "CP4F-P2-9",
      "note": "Test gaps / truthfulness: engine 'retry' assertions only exercise the host cache (keepverse-sheet-host.test.ts:362-372,433-441) and never the server scoped replay after cache loss; no test asserts ensureActor sends idempotencyKey (client.ts:45-57); web tests never hit the `/keepverse-api/characters` branch (mutations.ts:704-708; ActorSheetStandalone.test.tsx:254+ runs at pathname `/`) and never render the loading state; proxy regression registers a synthetic `app.post(\"/api/characters\")` instead of importing charactersRoutes and does not assert the rewrite target (ext-keepverse-menu-proxy.regression.ts:38-56)."
    },
    {
      "id": "CP4F-P2-10",
      "note": "Evidence/docs stale after the second round: actor-engine-w4-delivery-20261230.md:6,9,14-15 still lists `/api/characters` in the unified allowlist, a KeepverseMenuHost URL without `session`, pc-default/pc-veteran only, and counts Core 5/5, Data 4/4, Server 3/3, engine 90/90 (current: 6/6, 5/5, 4/4, 91/91, `/keepverse-api/characters`, session param, npc-default). No ADR/context note was updated for the `/keepverse-api/characters` fork route or the in-place preset-apply default (Studio ADR-0063 only names the `/keepverse-menu/` proxy)."
    },
    {
      "id": "CP4F-P2-11",
      "note": "game-view auto-attach is a write inside GET /api/rpg/game-view and still ignores the applyCommands result (game-view.ts:42-58); createKeepverseCharacter skips invite entirely once session.characterIds includes the actor even if the party lacks the member (commands.ts:34-58). Prior P2-GAMEVIEW-ATTACH-SILENT remains."
    },
    {
      "id": "CP4F-P2-12",
      "note": "While the sheet query is loading, ActorPanel mounts AptitudesTab with sheet undefined -> LegacyAptitudesTab (AptitudesTab.tsx:58-62,131+), which can issue legacy requests not in UNIFIED_API_ALLOWLIST (keepverse-menu-proxy.service.ts:29-47 has no aptitude-presets/legacy tree-save routes; prior P2-PROXY-HUB-LEGACY remains)."
    },
    {
      "id": "CP4F-P2-13",
      "note": "Prior P2s unchanged from the previous re-audit: starting equipment/actions applied after tx.Commit (RpgStore.CharacterCreation.cs:144-190 and 397-441, non-atomic on produce/grant failure); inventory-view.ts display constants; sheet-contract.ts optional defaults; dead Studio controller create/allocate RPC (shell-controller.ts:415-437); legacy content/sheet fallback + App StudioSheetHost branch (App.tsx:35-43); keepverse-sheet-locales copy still used (KeepverseMenuHost.tsx:2,17,26; shell-pages.tsx:243-244)."
    },
    {
      "id": "CP4F-P2-14",
      "note": "Read-only review; no tests/build/shell were executed. Supervisor reruns: Keepverse `dotnet test` CharacterCreationTests (6), CharacterCreationStoreTests (5), CharacterCreationEndpointsTests (4), StudioWorldBag/StudioSheet; Studio `cd rpg-engine && npm test` (includes keepverse-sheet-host.test.ts and kernel-boundaries.test.ts); Marinara proxy regression; rpg-ui `tsc --noEmit`; gk-web targeted vitest for ActorSheetStandalone.test.tsx (9) + contractGuard."
    }
  ]
}
```
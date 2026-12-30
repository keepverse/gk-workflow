{
  "checkpoint": "CP4-Reaudit",
  "verdict": "BLOCK",
  "p0": [
    {
      "id": "NEW-P0-1",
      "title": "Marinara boot route conflict: fork proxy registers exact /api/characters while upstream charactersRoutes also owns POST /api/characters",
      "location": "srcs/marinara/packages/server/src/services/game/ext/keepverse-menu-proxy.service.ts:168-170; srcs/marinara/packages/server/src/routes/index.ts:156,186; srcs/marinara/packages/server/src/routes/characters.routes.ts:425",
      "evidence": "registerKeepverseMenuProxy(app) (routes/index.ts:156) runs app.all(\"/api/characters\"), and Fastify expands all to every supported method including POST (node_modules/fastify/fastify.js:225-227,361-368). routes/index.ts:186 then registers charactersRoutes with prefix \"/api/characters\", and characters.routes.ts:425 defines app.post(\"/\"). In Fastify 5.12.8 the default prefixTrailingSlash \"both\" registers that as POST /api/characters (node_modules/fastify/lib/route.js:253-267); a duplicate method+URL throws FST_ERR_DUPLICATED_ROUTE (route.js:364-376). Child plugins share the root router (node_modules/fastify/lib/plugin-override.js:31-48 Object.create(old); fastify.js:117 single router). The proxy regression only imports the allowlist predicates (srcs/marinara/scripts/regressions/ext-keepverse-menu-proxy.regression.ts:15-33) and never boots a Fastify app, so the conflict is untested. This blocks the embedded /api/characters path and the whole Game Mode proxy.",
      "fix": "Remove the exact duplicate route: route the embedded create call through a fork-owned path that the proxy rewrites to Keepverse /api/characters (or otherwise avoid registering exact POST /api/characters on root), then add a regression that registers both the proxy and charactersRoutes and injects requests. Supervisor must confirm by booting the Marinara server / route-registration test (expected FST_ERR_DUPLICATED_ROUTE if unpatched)."
    }
  ],
  "p1": [
    {
      "id": "CP4-P1-2-RESIDUAL-A",
      "title": "Explicit pc-default create replaces the session's fresh actor; old actor stays attached in game-flow session/party after server deletion; mock parity test hides the divergence",
      "location": "rpg-engine/src/keepverse/commands.ts:23-43; rpg-engine/src/keepverse/game-view.ts:40-50; D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:58-99,152-170; rpg-engine/test/keepverse-sheet-host.test.ts:159,359",
      "evidence": "createKeepverseCharacter always sends an explicit preset, defaulting to \"pc-default\" (commands.ts:23-27). The real Studio endpoint replaces ANY fresh bound actor whenever body.PresetId is non-null, including pc-default (StudioSessionActorEndpoints.cs:58-99): it creates a new actor, rebinds the session (line 89), deletes the old actor (line 91). The engine then only appends the new actor id to session.characterIds/party (commands.ts:35-43) and game-view does the same (game-view.ts:40-50); projectPartyForChat maps all stored members without existence filtering (rpg-engine/src/party-service.ts:16-37) and projection for the deleted id refuses (projection.ts:31-37). The engine mock explicitly exempts pc-default from replacement (keepverse-sheet-host.test.ts:159), which is why line 359 (characterId === initialActorId) passes; the real endpoint would return the new id. No test exercises pc-default explicit replacement or stale party refs.",
      "fix": "Do not send an explicit default preset from the engine unless the caller chose one (commands.ts:25), and/or treat an explicit same-as-default preset on a fresh actor as rename/no-op in StudioSessionActorEndpoints.cs. If replacement still occurs, replace/remove the old actor id from game-flow session.characterIds and party. Remove the mock's pc-default exemption and add a test covering the real endpoint branch."
    },
    {
      "id": "CP4-P1-2-RESIDUAL-B",
      "title": "create-character is not requestId-idempotent after the replacement fix: pc-default retries create a new actor each time and pc-veteran retries are refused preset_not_applicable",
      "location": "rpg-engine/src/keepverse/host.ts:85-100; rpg-engine/src/keepverse/commands.ts:23-43; rpg-engine/src/api-host.ts:269; D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:58-99,129-131",
      "evidence": "The host has no requestId dedup for /api/rpg/game-view/create-character (host.ts:85-100; extraRoutes is called before anything else at api-host.ts:269), and createKeepverseCharacter calls ensureActor without any request key (commands.ts:23-27). The endpoint ignores caller IdempotencyKey: initial ensure uses a fixed per-session key (StudioSessionActorEndpoints.cs:129-131) but the replacement path uses a random Guid (line 81). A pc-default replacement actor is itself fresh (IsFresh: level 1, xp 0, revision 1, base scores, no grants/assignments, lines 152-170), so every retry of the same requestId replaces it again and creates another actor; each later game-view attaches/invites the new actor (game-view.ts:40-50) while old ids remain. A pc-veteran retry finds level 2, fails IsFresh and returns 400 preset_not_applicable (lines 66-74), which the engine surfaces as a refusal instead of replaying the earlier success receipt.",
      "fix": "Carry the create requestId/idempotencyKey into the session ensure endpoint and make replacement idempotent (lookup previous scoped request key and replay/bind its actor instead of creating a new one), or dedup create-character by requestId in the host before calling ensureActor. Add retry tests for both pc-default and pc-veteran and for repeated calls after an explicit preset create."
    },
    {
      "id": "CP4-P1-1-RESIDUAL",
      "title": "Create/preset is still not reachable/delivered in the embedded Studio menu; an actor created from the standalone form is not bound to the Studio session and the parent ignores its actorId",
      "location": "gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:46-75,190-199; rpg-ui/src/KeepverseMenuHost.tsx:21-44; gk-web/web/fusion-rpg-web/src/lib/bus/mutations.ts:693-708; rpg-engine/src/keepverse/game-view.ts:28-38",
      "evidence": "Allocate is truly delivered (AptitudesTab.tsx:64-128 -> useAllocateActorAttribute mutations.ts:663-681 -> POST /api/actors/{id}/attributes/allocate, test ActorSheetStandalone.test.tsx:145-180). Create/preset renders only when the actor id is empty or the actor lookup returns null/error (ActorSheetStandalone.tsx:190-199). KeepverseMenuHost mounts the iframe only when game-view supplied keepverseUi.actorId (KeepverseMenuHost.tsx:21,24,40-44), and game-view always ensure-creates a live session actor before returning it (game-view.ts:28-38); therefore in the embedded Studio Character tab the create/preset form is unreachable and only allocate is offered. If the form is reached via a stale/missing ?actor=, it POSTs /api/characters directly (mutations.ts:703) which creates an actor without session binding, sets the iframe URL and posts {type:'keepverse-studio-sheet', action:'created', actorId} (ActorSheetStandalone.tsx:67-69,167-179), but KeepverseMenuHost ignores data.actorId and only calls controller.refresh() (KeepverseMenuHost.tsx:29-35); refresh's game-view ensureActor returns the previously bound actor, so the created actor is not adopted by the session. The standalone idempotencyKey also embeds Date.now() (ActorSheetStandalone.tsx:61), so each click is a fresh key.",
      "fix": "Wire created actors into the session (bind the created actorId to the Studio session, or route the embedded create through the session-aware create-character path) and consume data.actorId in KeepverseMenuHost to update the game view; alternatively expose create/preset in the embedded host. Replace Date.now() with a stable per-submission idempotency key and add a message/actorId + session-rebind test."
    }
  ],
  "p2": [
    {
      "id": "VERIFIED-FIXED",
      "note": "Verified fixed from source: P1-1 allocate owning gate + expectedRevision + tests (AptitudesTab.tsx:64-128; mutations.ts:663-681; ActorPanel.tsx:296-303; ActorSheetStandalone.test.tsx:145-180); P1-3 unified allowlist now covers PassivesTab/PathsTab endpoints players, passive-tree/{id}, passive-tree/allocate, passive-tree/{id}/preview, aptitudes/{id}, souls/{id} (keepverse-menu-proxy.service.ts:33-61,185-195; PassivesTab.tsx:2; regression lines 15-33) - subject to P0 boot conflict and notes below; P1-4 game-view/projection no longer emit progress/npcs/offers/actions (game-view.ts:95-121; projection.ts:45-73; sheet-view.ts:21-34; tests keepverse-sheet-host.test.ts:368-370,424-426; rpg-ui shell-adapters.ts:371-385 accepts absent sections); P1-5 kind-aware default preset + npc-default + blank NPC/mismatch tests (CharacterCreation.cs:166-195; character-presets.v1.json:32-42; CharacterCreationTests.cs:80-95; CharacterCreationEndpointsTests.cs:197-208; Program.cs:416-418); P1-2 server-side explicit pc-veteran on a fresh actor and progressed refusal work as reported (CharacterCreationEndpointsTests.cs:210-238)."
    },
    {
      "id": "P2-AUDIT-FILE-MISSING",
      "note": "The prior audit report D:/Works/source/Keepverse/tasks/reports/actor-engine-cp4-audit-20261230.md does not exist (ENOENT) although actor-engine-todo.md:643 and the fixes report header link to it; CP4 audit evidence is not preserved in the reports tree."
    },
    {
      "id": "P2-AE13-STATUS",
      "note": "actor-engine-todo.md:207 heading says AE-1.3 completed but the item body at line 212 still says '- **Status:** proposed.'; reconcile the status line."
    },
    {
      "id": "P2-MOCK-COVERAGE",
      "note": "keepverse-sheet-host.test.ts mock's replacement branch (lines 153-166) is never exercised because the test creates chatB before any game-view ensure (lines 408-412) and its existing branch exempts pc-default; add a mock-parity case that ensures first and then creates with pc-veteran/pc-default and matches the real Studio endpoint semantics."
    },
    {
      "id": "P2-RPGUI-TESTS",
      "note": "rpg-ui has no tests for shell-adapters accepting absent progress/npcs/offers/actions; only engine host assertions and tsc exist. Absent-section handling is untested in rpg-ui."
    },
    {
      "id": "P2-DATA-IDEMPOTENCY-TEST",
      "note": "RpgStore.CharacterCreation.cs:49 scopes idempotency keys by player (playerId:requestId) but CharacterCreationStoreTests.cs has no test for player scoping (only 4 Facts; duplicate test uses one player)."
    },
    {
      "id": "P2-REPLACEMENT-GUARDS",
      "note": "StudioSessionActorEndpoints.cs:66-67 contains a dead no-op statement (if (...); // explicit name...). RpgStore.CharacterCreation.cs:268-270 refuses only when binding count > 1 after the session was already rebound to the new actor by StudioSessionActorEndpoints.cs:89; the stated 'another binding' guard should be > 0 (not currently reachable via the standard single-session flow). Also deletion is attempted after rebinding; failure leaves the old actor orphaned (no cleanup)."
    },
    {
      "id": "P2-GAMEVIEW-ATTACH-SILENT",
      "note": "game-view.ts:42-58 ignores the result of gameFlow.applyCommands for attach/invite (no refusal surfaced); a failed attach silently leaves the actor unattached while game-view still returns ok:true."
    },
    {
      "id": "P2-PROXY-HUB-LEGACY",
      "note": "The embedded iframe cannot connect to /hub/rpg (hub.ts:8 targets same origin; proxy has no /hub route); HubProvider ends in status 'err' and queries fall back to polling (hub-provider.tsx:292-301; queries.ts:40-42), so live refresh is unavailable in embedded mode. Legacy /api/aptitude-presets/* is also not allowlisted; LegacyAptitudesTab (AptitudesTab.tsx:59-61, mounted while sheet loads at ActorPanel.tsx:293-303) can issue those requests in the embedded menu."
    },
    {
      "id": "P2-STANDALONE-ERROR-STATE",
      "note": "ActorSheetStandalone.tsx:190-197 shows the create form for state.kind 'error' as well as 'empty', but the missing-actor note renders only for 'empty'; a failed actor fetch conflates transport error with unknown actor."
    },
    {
      "id": "P2-PRIOR-NOTES-UNCHANGED",
      "note": "Prior P2s still present: creation equipment/actions are applied after tx.Commit() (RpgStore.CharacterCreation.cs:144-196, non-atomic on produce/grant failure); inventory-view.ts:20-42 still hardcodes capacity/weight defaults; sheet-contract.ts optional defaults remain; KeepverseMenuHost no longer uses controller.createKeepverseCharacter/allocateKeepversePoint (left as dead controller RPC per fixes report); locale query only sets document.documentElement.lang (ActorSheetStandalone.tsx:131) and web i18n ships en only (src/i18n/index.ts:74-75)."
    }
  ]
}
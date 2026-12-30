# W7 E2E evidence — delivered build, one character, PF2e control

**Date:** 2026-12-30. **Build under test:** current gk-core Server (`FUSIONRPG_DATA` fresh temp dir, port 5188, `FUSIONRPG_ACTION_CORPUS_IMPORT=0`), fresh web build output (`npm run build` -> gk-core/src/FusionRpg.Server/wwwroot), built Studio `rpg-engine` host (`startKeepverseHost`) over real HTTP to Keepverse 5188.

## 1. Real Keepverse API E2E (`actor-engine-w7-api-e2e-20261230.json`)
- Blank create `POST /api/characters {displayName, presetId:"pc-default", kind:"pc", idempotencyKey}` -> actor `106f3482…`, 12 scores all 1, unspent 12, HP 22/22, level 1 XP 0, revision 1; replay same idempotencyKey returns `replayed:true` same actor id.
- Allocate through unified owning gate `POST /api/actors/{id}/attributes/allocate {attributeId:"Might", points:1, expectedRevision:1}` -> accepted, Might 2, unspent 11, revision 2.
- Studio session ensure/reopen `POST/GET /api/studio/sessions/e2e-studio-{suffix}/actor`: new session actor bound; explicit `pc-veteran` applies IN PLACE same actor id (reopenedSameId true), level 2, Might 3, Vigor 2, HP 24/24, unspent 12, starting equipment slot `armament-primary` (`containerId:item.fx-passive-atk-flat`) visible; GET `/api/studio/sessions/{id}/actor` and GET `/api/actors/{id}/sheet` reopen same id/state.
- Unified preset create `POST /api/characters {presetId:"pc-veteran"}` -> level 2, Might 3, equipment slot visible.
- Unknown preset refused by name (`unknown_preset`, detail `unknown preset 'pc-unknown'`).
- `/api/actors/{id}/derived` contains `attribute:*` contributions for all twelve attributes (Might, Fortitude, Vigor, Onslaught, Agility, Composure, Pierce, Focus, Bulwark, Retribution, Precision, Ferocity).
- Note: canonical starting gear container's legacy `stat.modify channel atk` atom shows the equipment slot but no derived mods on the sheet (recorded follow-up; gear is visible; attributes drive all derived channels).

## 2. Real Studio host E2E over Keepverse (`actor-engine-w7-studio-e2e-20261230.json`)
`startKeepverseHost` (built dist) with real `keepverseUrl=http://127.0.0.1:5188`, SQLite db persisted across restart:
- Campaign `campaign:w7` + chat session `session-w7`; first game-view ensures one unified actor `fbd7d146…`, `keepverseUi.actorId == character.id`.
- `POST /api/rpg/game-view/create-character` with `presetId:"pc-veteran"` + displayName "W7 Hero" -> same actor id (in-place apply), level 2, Might 3, unspent 12, equipment slot 1, sameAsInitial true; attaches actor to campaign party.
- `POST /api/rpg/game-view/allocate` Vigor -> accepted revision 4, Vigor 3, HP max 26 (20+2×3), unspent 11.
- World fill (`POST /api/rpg/keepverse/world`) 2 nodes, loot command adds `keepverse.item.earth-tablet` to the session bag keyed by same actor id.
- Projection `GET /api/rpg/characters/{id}/projection?chatSessionId=session-w7` -> same character id/name/level/Might; forbidden fabricated keys `ac/coins/quests/flags/rolls/starter` absent (`fabricatedKeysAbsent:true`).
- Host restart + reopen game-view -> same actor id, level 2, Might 3, Vigor 3, party member same id; world/bag persisted.

## 3. Browser E2E on delivered build (`actor-engine-w7-browser-e2e-20261230.json`, `actor-engine-w7-standalone.png`)
Playwright Chromium headless 1440x900 against `http://127.0.0.1:5188/?actor=686b6dbd…` (actual created pc-veteran actor):
- Sheet loads standalone: name `E2E Veteran 1798666030`; Aptitudes tab shows twelve absolute attributes.
- Click allocate Bulwark (+1) -> `attribute-score-value-Bulwark` changes 1 -> 2 from the real response; page errors `[]`.
- Screenshot `tasks/reports/actor-engine-w7-standalone.png` recorded.

## 4. Combat / commander / roster / PF2e control evidence
- Same actor absolute battle + slope-11 + goldens: Core `AbsoluteAttributesBattleTests` + `BattleAdoptionTests` + `BattleGoldenTests` **8/8** pass (current binaries), plus `AbsoluteAttributesSubsystemTests` 7 (all 12 attributes move registered channels) and `WebMatchAuraDeliveryTests`/`BuildSquadEquippedActionsTests` for actor delivery/actions.
- Commander/roster same sheet: Server `CommanderListEndpointsTests` + `ProjectStandingTests` **18/18** pass; fresh save authored commander `commander:dave` has `actorInstanceId:null` and honest authored state (web `actorLadder`/`CommanderListEndpointsTests`); role-holder commanders resolve through `ActorRefs.Normalize` and open the same sheet.
- Web actor + contract + invalidation suites **43 files / 532 tests** pass (incl. standalone host create/allocate/loading/embedded session flows and contractGuard); tsc clean; web build succeeded.
- PF2e control unchanged: Studio `rpg-engine` full suite **91/91** (includes PF2e canonical/host/persistence/play/real-doc/pack tests plus kernel boundary allowlist unchanged); PF2e default CLI remains `pf2e`; only host CLI profile dispatch imports Keepverse host.
- Guard/gate: `guard-actor-hub.py` `ACTOR-HUB GUARD OK`; `check-content-bindings.py` `CONTENT-BINDING GATE OK`; `guard-verification-boundaries.py` `VERIFICATION BOUNDARY GUARD OK`; ActorHubGuardTests 8/8; proxy regression ok (Fastify boot + old sheet routes 404 + unified/Paths allowlist).

## 5. Limits / open notes
- Actual Marinara UI browser session not driven (Marinara server not started in this run); same-origin proxy allowlist/boot verified via regression and Studio host E2E uses the real Keepverse server. Embedded iframe live hub falls back to polling (CP4 note).
- Real canonical gear container slot visible; its legacy `stat.modify channel atk` mod does not surface in derived mods (follow-up content binding of that atom).
- Pre-existing baseline failures noted in earlier audits (Data 2 CLI missing DLL, Core 15 corpus/anchors, Server PassiveTree fixture) remain unrelated; targeted suites above pass.

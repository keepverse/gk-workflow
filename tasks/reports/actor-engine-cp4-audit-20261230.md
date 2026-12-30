{
  "checkpoint": "CP4",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    {
      "id": "CP4-P1-1",
      "title": "W4 acceptance gate not delivered to the user: embedded unified sheet has no create/preset or allocate flow, and AE-1.3 (missing-actor create flow) is still `proposed`",
      "location": [
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/AptitudesTab.tsx:56-86 (AttributesSheetPanel is read-only; comment says writes land in W4, but no allocate control exists)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorPanel.tsx:168-174 (actor-leftover-readonly only)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:55-70 (empty/unknown actor state renders RungStateFallback, no create entry)",
        "D:/Works/source/Keepverse/tasks/actor-engine-todo.md:207-212 (AE-1.3 status still `proposed`, deferred to W4)",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/KeepverseMenuHost.tsx:20-49 (embeds the read-only standalone sheet)",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-controller.ts:81-82,415-437 (create/allocate controller methods have no UI caller)",
        "D:/Works/source/Keepverse/docs/architecture/actor-engine-master-plan.md:201 (gate: create (blank/preset) and allocate through unified endpoints)"
      ],
      "evidence": "The embedded unified ActorSheet rendered by KeepverseMenuHost (`/keepverse-menu/?actor=<id>` -> App.tsx:26-32 -> ActorSheetStandalone -> ActorPanel) exposes its Attributes tab as a read-only score list and read-only leftover bar. No Keepverse web file calls `/api/actors/{id}/attributes/allocate` or `/api/characters` (grep across gk-web/src finds none). In Studio, `shell-controller.ts` createKeepverseCharacter/allocateKeepversePoint are only defined and wired into adapters; no component calls them (grep of rpg-ui/src shows only shell-controller, shell-adapters, shell-ports). Therefore a Game Mode player opening a new session's Character tab can see the auto-created blank actor but cannot allocate its 12 unspent points, cannot create a preset character, and cannot create an actor when the sheet opens an unbound/missing id.",
      "smallest_fix": "Add the allocate action (with expectedRevision) to the unified sheet's Attributes panel and a create/preset entry for the missing/empty actor state (implementing deferred AE-1.3), calling the unified endpoints/owning gates; add a test that allocates and creates from the embedded host."
    },
    {
      "id": "CP4-P1-2",
      "title": "Preset creation through the Studio path is silently a no-op once the session actor exists (auto-ensured by game-view), and the rpg-engine test mock hides the divergence",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/commands.ts:16-27 (createKeepverseCharacter calls ensureActor with presetId, never POST /api/characters)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/game-view.ts:28-35 (ensureActor binds a blank actor on first game-view read)",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:51-73 (existing-binding branch returns accepted=true, created=false; ignores presetId, only TryNameFreshStudioActor renames)",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.CharacterCreation.cs:195-230 (rename only, never applies preset allocation/gear)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/client.ts:78-87 (createCharacter -> POST /api/characters is unused/untested)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/test/keepverse-sheet-host.test.ts:116-135 (mock accepts/renames on existing actor with no preset semantics; test only requests pc-default)"
      ],
      "evidence": "In the real server, a new session's game-view first calls POST /api/studio/sessions/{id}/actor with no preset and binds a pc-default level-1 actor. Any later create request with `presetId: pc-veteran` (rpg-engine create-character route, story-tools create_character, or Studio game-view) hits StudioSessionActorEndpoints existing-binding branch, returns accepted=true/created=false, and only renames the fresh actor. The response therefore looks like a successful create while level/XP/allocated scores/starting gear remain level-1 blank. The rpg-engine test's mock renames a fresh actor and never models preset application, so 90/90 passing does not prove preset create works against the real endpoint.",
      "smallest_fix": "Either route Studio create with an explicit preset to `POST /api/characters` (or an owning-gate replace/apply-preset for a fresh session actor), or make the ensure endpoint accept `presetId` on the fresh actor branch and return an explicit refusal when a non-fresh actor cannot take a preset, instead of accepted:true/no-op. Add a test against the real endpoint/mock parity for preset creation."
    },
    {
      "id": "CP4-P1-3",
      "title": "AE-4.6 proxy allowlist is missing endpoints the embedded unified sheet actually calls (Paths/Passives tab cannot load or write through the same-origin proxy)",
      "location": [
        "D:/Works/source/dynamic-story-studio/srcs/marinara/packages/server/src/services/game/ext/keepverse-menu-proxy.service.ts:33-43 (UNIFIED_API_ALLOWLIST)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/PathsTab.tsx:4,20 (mounts PassivesTab in the unified sheet)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/PassivesTab.tsx:65-71 (usePlayers, usePassiveTree, useAptitudes, useSoulBalance, useSaveTreeNodes, usePreviewTree)",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/lib/bus/queries.ts:53-58 (/api/players), 99-104 (/api/aptitudes/{playerId}), 123-129 (/api/passive-tree/{playerId}); creatures.ts:136-141 (/api/souls/{playerId})",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/lib/bus/mutations.ts:306-333 (POST /api/passive-tree/allocate, POST /api/passive-tree/{playerId}/preview)",
        "D:/Works/source/dynamic-story-studio/srcs/marinara/scripts/regressions/ext-keepverse-menu-proxy.regression.ts:13-27 (only asserts allowlist predicates; no coverage for these routes)"
      ],
      "evidence": "UNIFIED_API_ALLOWLIST permits actors/*, characters, unique/*, catalogs/*, auras and aptitudes/unique/* only. PassivesTab (the body of the unified sheet's Paths tab) issues GET /api/players, /api/aptitudes/{playerId}, GET /api/passive-tree/{playerId}, GET /api/souls/{playerId}, POST /api/passive-tree/allocate and POST /api/passive-tree/{playerId}/preview. None is allowlisted; grep of srcs/marinara/packages/server/src finds no such routes either, so in the Studio origin they return 404 rather than reaching Keepverse. Acceptance 'Embedded sheet loads and writes through proxy' therefore fails for one of the eight unified tabs.",
      "smallest_fix": "Add the exact read/write patterns the unified sheet uses (players GET, aptitudes/{policy-visible id} GET, passive-tree read/allocate/preview, souls read, and aptitude-presets if exposed) to UNIFIED_API_ALLOWLIST and the regression, keeping method+path narrow."
    },
    {
      "id": "CP4-P1-4",
      "title": "AE-4.4 no-fabrication rule violated: rpg-engine game-view still returns fabricated progress/npcs/offers/actions/capabilities; evidence claim is false",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/game-view.ts:91-97 (`npcs: []`, `progress: { quests: [], flags: {}, rolls: [] }`, `offers: []`, `actions: []`, `capabilities: { canCommand: true, canRest: false, canLevelUp: false }`, `packs: [{ id: \"keepverse\", version: \"1\" }]`)",
        "D:/Works/source/Keepverse/docs/architecture/actor-engine-master-plan.md:197 (explicitly forbids `quests:[]/flags:{}` fabrication)",
        "D:/Works/source/Keepverse/tasks/reports/actor-engine-w4-delivery-20261230.md:9 (claims game-view no longer fabricates these)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/test/keepverse-sheet-host.test.ts:279-310 (asserts fabricated-field absence only on projection, not on game-view)"
      ],
      "evidence": "game-view.ts literally returns the exact forbidden empty `quests`/`flags`/`rolls` shape (plus invented empty npcs/offers/actions and hardcoded capability flags) whenever Keepverse has no such data. The W4 evidence report states the opposite. The new test checks `projection` for forbidden keys but never checks game-view.body.progress/npcs/actions/capabilities.",
      "smallest_fix": "Do not emit invented progress/npcs/offers/actions/capabilities: update the shared rpg-ui game-view parser to accept absent sections as named absence (or pass an explicit 'not-modelled-in-this-profile' marker) and add a game-view no-fabrication assertion to keepverse-sheet-host.test.ts."
    },
    {
      "id": "CP4-P1-5",
      "title": "AE-4.1 single owner cannot create an NPC: blank create with `kind:\"npc\"` is refused by preset_kind_mismatch because the default pc preset is auto-applied and no npc preset exists",
      "location": [
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/Characters/CharacterCreation.cs:177-187 (auto-applies DefaultPreset when presetId empty, then refuses when kind != preset.Kind)",
        "D:/Works/source/Keepverse/gk-core/data/tuning/character-presets.v1.json (only pc-default and pc-veteran, both kind `pc`)",
        "D:/Works/source/Keepverse/docs/architecture/actor-engine-master-plan.md:194 (AE-4.1 creates blank or preset character with PC/NPC optional)",
        "D:/Works/source/Keepverse/gk-core/tests/FusionRpg.Core.Tests/Characters/CharacterCreationTests.cs / FusionRpg.Server.Tests/CharacterCreationEndpointsTests.cs (no npc case)"
      ],
      "evidence": "CharacterCreationEngine.Resolve sets `preset = presets.DefaultPreset` whenever `presetId` is empty, even when `spec.Kind == \"npc\"`; the next check rejects `npc` against the pc preset (`preset_kind_mismatch`). Since the canonical catalog has no npc preset, POST /api/characters and the Studio ensure endpoint cannot produce an NPC actor at all, and no test covers kind=npc. This is a concrete failure of the stated single-owner mode contract.",
      "smallest_fix": "Only default-apply a preset when `kind` is absent or matches the preset kind; allow an explicit `kind:\"npc\"` blank plan with no preset (or author an `npc` preset), and add core/server tests for blank npc creation."
    }
  ],
  "p2": [
    {
      "id": "CP4-P2-1",
      "title": "rpg-ui keepverse sheet adapter fabricates forbidden fields (latent, CharacterPage intercepts keepverse)",
      "location": "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-adapters.ts:82-110",
      "evidence": "parseSheetView keepverse branch fills `ac: 0`, `hp.temp: 0`, `speed: null`, `size: null`, `perception: { mod: 0, dc: 10 }`, `inventory: []`, `actions: []`, empty saves/skills/traits/etc. AE-4.4 explicitly forbids `ac:0/temp:0/inventory:[]`. Currently CharacterPage returns KeepverseMenuHost before RpgSheetView and CampaignOverview switches away from AC for keepverse, so values are not rendered, but the parsed model is invented rather than absent/named.",
      "smallest_fix": "Make keepverse SheetView fields optional/absent instead of zero-filled; guard RpgSheetView and other consumers for keepverse."
    },
    {
      "id": "CP4-P2-2",
      "title": "Optional species profile from AE-4.1 is accepted into the plan but never persisted or validated",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/Characters/CharacterCreation.cs:210-230 and gk-core/src/FusionRpg.Data/Sqlite/RpgStore.CharacterCreation.cs:90-128",
      "evidence": "plan.SpeciesId is resolved (request over preset) but CreateUnifiedCharacter writes only rpg_unique_actors/attributes/equipment/actions; no rpg_creature_profiles row or species validation. Currently both canonical presets set speciesId null, so the gap is latent.",
      "smallest_fix": "Either refuse non-null speciesId by name until a creature-profile writer exists, or create/validate the profile through the canonical creator."
    },
    {
      "id": "CP4-P2-3",
      "title": "Creation writes are not atomic: starting equipment/actions run after the actor transaction commits",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.CharacterCreation.cs:130-176",
      "evidence": "The actor+attributes+requestId commit at tx.Commit(), then ProduceAndBind/UpsertGrant run outside the tx. A failure returns `starting_equipment_failed`/`starting_action_failed` while the actor row already exists; replaying the same requestId returns a 'successful' replayed actor missing the preset gear/actions. Pre-validation catches missing containers/actions but not ProduceAndBind failure.",
      "smallest_fix": "Move production/assignment/grant into the same transaction (or delete the actor and idempotency row on failure) so a failed create leaves nothing."
    },
    {
      "id": "CP4-P2-4",
      "title": "Idempotency key namespace is global: reusing a key across players/sessions replays and binds another actor",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.CharacterCreation.cs:55-69,130-138; gk-core/src/FusionRpg.Server/StudioSessionActorEndpoints.cs:84-95",
      "evidence": "rpg_character_create_requests PK is request_id only; CreateUnifiedCharacter returns the stored actor regardless of playerId. StudioSessionActorEndpoints lets the caller supply IdempotencyKey and then binds the replayed actor to the current session; a caller-supplied shared key could bind two sessions/players to one actor. Normal rpg-engine calls use the per-session default key, so this is an input-trust edge.",
      "smallest_fix": "Scope the idempotency row by owner (player + session or operation) and/or ignore caller idempotency keys that do not belong to this session."
    },
    {
      "id": "CP4-P2-5",
      "title": "Test coverage gaps/fidelity: createCharacter and grantXp untested, mock diverges from real ensure semantics, Studio proxy regression only checks allowlist predicates",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-engine/test/keepverse-sheet-host.test.ts:111-135 (POST /api/characters mocked but never called; ensure mock ignores preset)",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/client.ts:78-87,157-180 (`createCharacter`, `grantXp` have no test call)",
        "D:/Works/source/dynamic-story-studio/srcs/marinara/scripts/regressions/ext-keepverse-menu-proxy.regression.ts:1-28"
      ],
      "evidence": "No rpg-engine test exercises POST /api/characters or /api/unique/actors/{id}/xp; the ensure mock returns a renamed fresh actor, unlike the real server, so it cannot catch the preset no-op in CP4-P1-2. Proxy regression asserts only allowlist functions, not route registration/404 behavior or the Paths-tab endpoints.",
      "smallest_fix": "Add tests for client.createCharacter/grantXp, make the ensure mock match real server behavior or run against the real Keepverse server, and add negative/positive assertions for every endpoint the unified sheet calls."
    },
    {
      "id": "CP4-P2-6",
      "title": "Leftover Studio-only create/allocate RPC wiring and dead parent postMessage/refresh contract",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-controller.ts:81-82,415-437",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-adapters.ts:565-570,854-859",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/KeepverseMenuHost.tsx:6,28-39",
        "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/ActorSheetStandalone.tsx:1-80 (no postMessage; ignores locale query)"
      ],
      "evidence": "shell-controller/adapters still carry the create/allocate RPC path with no UI caller (W5 cleanup scope; CharacterPage no longer draws the Studio sheet, so this is not an active Studio-only flow). KeepverseMenuHost listens for 'keepverse-studio-sheet' ready/created/allocated messages, but the unified standalone sheet emits none, so host refresh never fires after embedded writes; the locale query passed at line 25 is not consumed by ActorSheetStandalone.",
      "smallest_fix": "Remove dead controller/port methods in W5 or wire them intentionally; have the unified standalone sheet post lifecycle messages (or remove the listener) and consume locale."
    },
    {
      "id": "CP4-P2-7",
      "title": "Legacy content/sheet fallback remains a second authority outside production boot; old StudioSheetEndpoints/rpg_studio_sheets still live",
      "location": [
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/StudioSheet/StudioKeepversePackLoader.cs:24-70,140-152",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/Program.cs:408-437,1502",
        "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheets.cs"
      ],
      "evidence": "Production Program configures CharacterAttributeRules/Definitions/Xp/Preset hubs before loading the pack (Program.cs:408-432), so production reads canonical hubs; but StudioKeepversePackLoader still reads content/sheet/attributes.v1.json, pc-preset.v1.json, xp-newbie.v1.json, hp-rule.v1.json whenever hubs are not configured, and ResolvePackRoot still requires content/sheet/pc-preset.v1.json for nested packs. Old StudioSheet endpoints/store remain mapped. This is planned W5 deletion (AE-5.1/5.2), not a W4 production failure.",
      "smallest_fix": "Track under AE-5.1/5.2: split world/loot from sheet loader, remove the legacy fallback and content/sheet dependency on the production path."
    },
    {
      "id": "CP4-P2-8",
      "title": "sheet-contract parser defaults several absent fields instead of failing as its comment claims",
      "location": "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/sheet-contract.ts:137-231",
      "evidence": "Missing playerId/side/typeId/phase default to 0/\"\", attributes baseScore/creationPoints/pointsPerLevel/totalPoints default to 0, equipment.modsJson defaults to \"\", roles fields default to \"\"/false/[]. The header says no field is invented and parser fails when the server omits something, but these silently fill defaults. No current server path omits them, so latent.",
      "smallest_fix": "Require these fields (throw with field name) or mark them explicitly optional in the interface."
    },
    {
      "id": "CP4-P2-9",
      "title": "Inventory projection still invents capacity/weight/category/name constants (slice-2 pre-existing)",
      "location": "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/inventory-view.ts",
      "evidence": "projectKeepverseInventory invents capacity baseSlots 100/baseWeight 50, weight 1, equipped false, `name: item.itemId`, and a 2-item category map; `projection.ts` inventory passes nameKey but inventory-view discards it for name. Outside the named W4 file list, but relevant to the no-fabrication rule.",
      "smallest_fix": "Expose only real bag fields (itemId/nameKey/quantity/revision) or name the projection as display convenience."
    },
    {
      "id": "CP4-P2-10",
      "title": "New-session game-view ensures an actor but does not attach it to the game-flow session/party; projection refuses it until create-character runs",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/game-view.ts:28-35,73-85",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/commands.ts:34-59",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/keepverse/projection.ts:41-44"
      ],
      "evidence": "readKeepverseGameView calls ensureActor and returns the sheet even though gameFlow session.characterIds excludes the actor; only createKeepverseCharacter attaches it. With no UI caller of create (CP4-P1-1), a new Game Mode session has a bound Keepverse actor but an empty session.party/characterIds, and readKeepverseProjection returns character_not_attached. Verified in the host test only because the test explicitly calls /game-view/create-character first.",
      "smallest_fix": "Attach the ensured session actor to the chat session/party on ensure (idempotent command) instead of relying on the create RPC, or expose the attach step from the UI."
    },
    {
      "id": "CP4-P2-11",
      "title": "PF2e boundary allowlist change assessed: legitimate CLI host composition, not a boundary weakening, but should be recorded/top-level",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-engine/test/kernel-boundaries.test.ts:20-24",
        "D:/Works/source/dynamic-story-studio/rpg-engine/src/pf2e/cli.ts:5-87"
      ],
      "evidence": "The only change is exact-file/exact-specifier `../keepverse/host.js` on `pf2e/cli.ts`, the CLI executable/composition boundary. `head -n` of cli.ts still defaults profile `pf2e` and only dispatches `--profile keepverse` to startKeepverseHost; no PF2e kernel/adapter module imports keepverse, no keepverse file contains PF2e/dnd5e literals (grep verified), so scanGenericViolations/scanPf2eViolations remain clean. Boundary test fixture does not cover cli.ts, and package bin still points at pf2e/cli.js. Acceptable as host composition; cleaner would be a top-level src/cli.ts so the PF2e adapter executable does not import the keepverse host.",
      "smallest_fix": "Optional: move profile dispatch to a neutral CLI module or add a fixture row asserting the allowlist is exact-file only; record the decision in an ADR note."
    },
    {
      "id": "CP4-P2-12",
      "title": "AE-4.5 label source partial: hardcoded Studio keepverse label copy still used instead of Keepverse catalogs",
      "location": [
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/keepverse-sheet-locales.ts:1-57",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/KeepverseMenuHost.tsx:22-26",
        "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-pages.tsx:241-247"
      ],
      "evidence": "KeepverseMenuHost and CampaignOverview still read the Studio copy table for `keepverse.sheet.attributes/xp/unspentPoints`; embedded sheet receives `locale` but ActorSheetStandalone ignores it. Minor dev from 'labels from Keepverse catalogs'.",
      "smallest_fix": "Read labels from the Keepverse catalog/locale source or keep only the iframe title and document the temporary copy until W5."
    }
  ],
  "notes": [
    "Read-only fresh-context audit; no files modified and no shell/tool commands executed. Test claims in the W4 evidence report (Core 5, Data 4, Server 3, rpg-engine 90/90, rpg-ui typecheck, proxy regression) were not re-run in this environment; verdict is based on static inspection of the working tree at 2026-12-30. Suggested supervisor reruns: gk-core CharacterCreationTests/CharacterCreationStoreTests/CharacterCreationEndpointsTests + StudioWorldBag/StudioSheet tests; `cd rpg-engine && npm test` (includes kernel-boundaries.test.js and keepverse-sheet-host.test.js); Marinara `ext-keepverse-menu-proxy` regression; rpg-ui `tsc --noEmit`.",
    "Verified correct in source: CharacterCreation blank create writes one rpg_unique_actors row + twelve rpg_unique_actor_attributes rows (base 1, unspent 12, HP 20+2*Vigor = 22, level 1, XP 0), no second actor store; canonical pc-veteran applies level 2/Might 3/Vigor 2/unspent 12/HP 24 with starting gear bound via canonical ProduceAndBind+assignment and visible on /sheet; idempotency table prevents duplicate actors for the same request id; unified `POST /api/actors/{id}/attributes/allocate` is revision-guarded and uses ActorRefs.RequireNormalized; Program boots hubs before StudioKeepversePackLoader.Load (Program.cs:408-432); Studio session binding table rpg_studio_session_actor persists one actor per session and bag/world routes normalize unified ids; old /api/studio/sessions/.../sheets* allowlist entries are removed (regression asserts false) and proxy returns 404; rpg-engine sheet parser maps the actual ActorSheetDto shape (instanceId/attributes/equipment/actions/paths/roles/progression/revision) and rejects PF2e keys; rpg-engine commands use unified ensure/allocate and PATCH-free owning gates; PF2e default CLI profile remains pf2e.",
    "Evidence report accuracy: statements about `game-view.ts` not fabricating quests/flags/rolls are contradicted by game-view.ts:91-97; 'create/allocate work from Studio' is only backend-tested, not reachable through the embedded sheet or real ensure endpoint; rpg-engine test's ensure mock does not match real server preset behavior."
  ]
}
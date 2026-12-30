{
  "checkpoint": "CP5",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    {
      "id": "CP5-P1-1",
      "severity": "P1",
      "title": "Legacy sheet migration silently deletes unbound multi-row sessions, leaves orphan bags, and its dry-run report disagrees with the real run",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:38-42,86-105,109,151,157-183",
      "evidence": "Legacy table is keyed per named actor: fixture PK is (session_id, actor_id) (StudioSheetLegacyMigrationTests.cs:21-23) and the retired contract says 'One sheet per named actor' with refusal only for 'duplicate actor in the same session' (docs/architecture/studio-sheet-contract.md:23-40). Rows are read ORDER BY session_id, actor_id (:42). In the loop, the first row of an unbound session mints an actor and inserts the session binding (:151); every later row of the same session then hits `if (alreadyBound is not null)` (:94), increments `skipped` (:96) and executes `DELETE FROM rpg_studio_sheets WHERE session_id = $s AND actor_id = $a;` (:100-103) even though that row was never migrated. Consequences: (a) its twelve scores/unspent/HP current/level/XP/revision are destroyed, not preserved; (b) the bag remap/ensure block (:157-183) never runs, so the `rpg_studio_bags` row for the dropped legacy actor id stays orphaned; the skipped branch also leaves the old bag orphaned for any session already bound before migration; (c) dry-run never inserts the binding, so for the same data dry-run reports Migrated=2, SkippedAlreadyBound=0, RemovedLegacyRows=0 while the real run reports Migrated=1, SkippedAlreadyBound=1, RemovedLegacyRows=2. This violates AE-5.4 acceptance ('all 12 scores, points, HP, level/XP preserved ... no orphan rows') and makes the dry-run report — the master plan §7 control for 'Migration data loss' — untruthful.",
      "smallest_fix": "Decide session binding from a snapshot of sessions already bound before the run (and track bindings made this run in memory so dry-run and actual follow the same branch): (1) pre-bound session → cleanup delete legacy row AND remap/delete its legacy bag row; (2) second legacy row in a session that was not pre-bound → do not delete it; add an Errors entry naming `sessionId/actorId` and leave the row and its bag untouched (or obtain an explicit owner decision that extra named actors are dropped). Add a fixture test with two rows in one session and one pre-bound session asserting dry-run counts equal actual counts and no `rpg_studio_bags` orphan remains."
    }
  ],
  "p2": [
    {
      "id": "CP5-P2-1",
      "title": "Guard R12 does not enforce 'no rpg_studio_sheets CREATE/write'",
      "location": "D:/Works/source/Keepverse/gk-core/scripts/guard-actor-hub.py:560-609; D:/Works/source/Keepverse/gk-core/tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs:136-166",
      "evidence": "R12 checks deleted file paths, retired symbols (`StudioNamedActorSheet|StudioSheetEngine|StudioNamedActorSubsystem|StudioNamedActorHubCompose`, `StudioSheetTuningHub|StudioSheetIds|StudioSheetContest`), the old `/api/studio/sessions/.../sheets` route and the split loader reads. It has no pattern for `rpg_studio_sheets`, so a re-added `CREATE TABLE rpg_studio_sheets` or `INSERT INTO rpg_studio_sheets` in any src file would pass; `StudioSheetDtos` is not in the symbol regex (only its exact file path is). The negative fixture covers only one symbol/route case and one loader-content case.",
      "smallest_fix": "Add an R12 rule scanning `src/**/*.cs` for `rpg_studio_sheets` permitting only SELECT/DELETE in `RpgStore.StudioSheetMigration.cs` (fail on CREATE/INSERT/UPDATE anywhere else), add `StudioSheetDtos|StudioSheetEndpoints|StudioSheetLocaleLoader` to the symbol set, and extend the negative fixture test."
    },
    {
      "id": "CP5-P2-2",
      "title": "Migration fixture schema is self-authored from the migration's own SELECT; coverage misses the branches above",
      "location": "D:/Works/source/Keepverse/gk-core/tests/FusionRpg.Data.Tests/StudioSheetLegacyMigrationTests.cs:17-55,59,128",
      "evidence": "The test creates `rpg_studio_sheets` itself with the exact columns the migration selects; with `RpgStore.StudioSheets.cs` deleted there is no remaining authoritative legacy schema to compare the fixture with, so the test cannot catch a schema mismatch against real saves. Only two cases exist: one clean row and one malformed row (the invalid test asserts no binding but not that the legacy row is still present). Not covered: missing table no-op, already-bound cleanup, multi-row session, negative hp/unspent, level<1, dry-run/actual count parity for skipped rows.",
      "smallest_fix": "Record the retired legacy schema in the superseded contract/ADR so the fixture is verifiable, add the missing cases (at minimum multi-row session, pre-bound session, missing table), and assert the malformed row is still in `rpg_studio_sheets` after the run."
    },
    {
      "id": "CP5-P2-3",
      "title": "Migration report is silent at boot, misstates table presence on the unconfigured path, and ignores the legacy `kind` column",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:27-28,38,121-135,208; D:/Works/source/Keepverse/gk-core/src/FusionRpg.Server/Program.cs:749-751",
      "evidence": "`MigrateLegacyStudioSheets` returns `LegacyTablePresent: true` when `CharacterAttributeRulesHub` is not configured even if the table does not exist. Program boot discards the whole report (`_ = store.MigrateLegacyStudioSheets(dryRun: false);`), so Errors from invalid rows or a failed pre-condition are never logged. `kind` is selected and carried in `LegacyRow.Kind` but never read; the insert hardcodes `side='plant'`, `type_id=0`, `phase=Roster` (unified creation likewise persists no pc/npc kind, so this is a dead read rather than a data regression). Dry-run `RemovedLegacyRows` is always 0.",
      "smallest_fix": "Log/emit the boot migration report (counts and Errors) instead of discarding it; compute `LegacyTablePresent` from the actual table check; drop the unused `Kind` column read (or comment that the unified actor has no kind column)."
    },
    {
      "id": "CP5-P2-4",
      "title": "Reset list keeps a dead rpg_studio_sheets DELETE and omits rpg_studio_session_actor; stale schema comment",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.cs:1009-1011,1138-1242",
      "evidence": "Line 1191 `DELETE FROM rpg_studio_sheets;` is now dead (per-statement try/catch at 1236-1242 makes it harmless if the table is absent). The Reset list never deletes `rpg_studio_session_actor` (W4 table), so `/api/test/reset` leaves bindings pointing at deleted UniqueActors in a reused DB (pre-existing W4 test-hygiene gap, not introduced by W5). Comment at 1009 still announces `rpg_studio_sheets` while only `EnsureStudioSessionActorSchemaUnlocked` runs.",
      "smallest_fix": "Drop the stale comment and `DELETE FROM rpg_studio_sheets;` entry; add `DELETE FROM rpg_studio_session_actor;` to the Reset list."
    },
    {
      "id": "CP5-P2-5",
      "title": "Retired `studio-sheet:` label arm still in ContributionSourceIds",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/Stats/Derived/ContributionSourceIds.cs:205-206",
      "evidence": "`ContributionSourceIds.StudioSheet` const is gone and `StudioNamedActorSubsystem` is deleted, but the `sourceId.StartsWith(\"studio-sheet:\")` → `\"Studio sheet · ...\"` arm remains; no production writer can emit that prefix any more.",
      "smallest_fix": "Remove the arm, or comment it explicitly as compatibility for saved legacy bindings only."
    },
    {
      "id": "CP5-P2-6",
      "title": "Docs/ledger still contradict the deleted state claimed in AE-5.5",
      "location": "D:/Works/source/Keepverse/docs/architecture/actor-engine-master-plan.md:328; D:/Works/source/Keepverse/docs/architecture/character-universal-architecture.md:75,344-346; D:/Works/source/dynamic-story-studio/docs/adr/0063-unified-keepverse-character-sheet.md:55,58-59",
      "evidence": "Master plan §9 still has `| W3–W7 | Proposed (decompose at wave entry) |` although W3/W4 are recorded completed and W5 delivery report says 'master plan W5 ledger' was updated. Architecture §2.1 states 'the old Studio reference subsystem still wires 7/12 until W5 deletes it' (file is deleted) and the wave list still says 'W4 delete the Studio actor sheet ... W5 content binding gate' (old numbering). ADR-0063 consequences still says 'PF2e remains on the existing Studio sheet until the cutover' and lists the old W4–W6 sequence. Superseded docs (studio-sheet-contract/ui, world-bag note, ADR-0063 W5 trail) are otherwise correctly marked.",
      "smallest_fix": "Update master plan §9 ledger rows for W3/W4/W5; reword the architecture §2.1 / wave-list and ADR-0063 consequence lines as historical trail or with current wave numbering."
    },
    {
      "id": "CP5-P2-7",
      "title": "Studio shell-controller keeps dead create/allocate entry points (now routing to unified client)",
      "location": "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-controller.ts:415-437,462; shell-ports.ts:50-51; shell-adapters.ts:569-573,858-862",
      "evidence": "No active rpg-ui component calls `controller.createKeepverseCharacter` / `controller.allocateKeepversePoint` (grep across rpg-ui/src finds only controller, ports and adapters definitions; `CharacterPage` renders `KeepverseMenuHost` whenever the keepverse pack/keepverseUi is present, shell-pages.tsx:441-444). The adapters call rpg-engine host routes `/game-view/create-character` and `/game-view/allocate` (host.ts:87-136), which already call the unified Keepverse client (`/api/characters`, `/api/actors/{id}/attributes/allocate`), so this is dead controller surface, not an old sheet RPC.",
      "smallest_fix": "Remove the two controller methods and their port/adapter entries, or annotate them as test-only."
    },
    {
      "id": "CP5-P2-8",
      "title": "Split world/loot pack still lives in the `FusionRpg.Core.StudioSheet` namespace",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/StudioSheet/StudioKeepversePack.cs:1,34-37; StudioKeepversePackLoader.cs:4; FusionRpg.Core/StudioWorld/StudioWorldEngine.cs:5; FusionRpg.Core/StudioBag/StudioBagEngine.cs:2; FusionRpg.Server/StudioWorldBagEndpoints.cs:3",
      "evidence": "All retired Studio sheet types are deleted from this directory, but the remaining world-fill+loot records and loader keep the `StudioSheet` namespace and callers still `using FusionRpg.Core.StudioSheet`, suggesting the deleted Studio sheet pack dependency. Functional behavior is correct (record has only ProfileId/World/Loot; loader reads only `content/world/fill.v1.json` + `content/loot/items.v1.json`).",
      "smallest_fix": "Move the two files to a world/loot namespace (e.g. `FusionRpg.Core.StudioWorld`) and update the three usings; follow-up refactor, not blocking."
    },
    {
      "id": "CP5-P2-9",
      "title": "Verification limits of this audit",
      "location": "n/a",
      "evidence": "Read-only static inspection of D:/Works/source/Keepverse and D:/Works/source/dynamic-story-studio; no builds, dotnet/vitest/proxy runs, or shell were available. `watchdog_diff` cannot inspect the Keepverse working tree or committed ranges, so git-tracked status of canonical tuning/pack files (a fresh-clone criterion) and the untracked/committed state of deleted files could not be directly verified; findings rely on the source files present on disk.",
      "smallest_fix": "Supervisor should rerun after the P1 fix: `dotnet test` Core `StudioWorldEngineTests`/`StudioBagEngineTests`/`CharacterCreationTests`, Data `StudioSheetLegacyMigrationTests`/`StudioWorldBagStoreTests`, Server `StudioWorldBagEndpointsTests`, Guard `ActorHubGuardTests`; `python gk-core/scripts/guard-actor-hub.py --root .`; Studio `rpg-engine` tests + proxy regression + `rpg-ui` tsc; gk-web targeted vitest; plus a `git status`/`git ls-files` check on the canonical `gk-core/data/tuning/character-*.v1.json`, `gk-data/packs/keepverse/content/{world,loot}/*` and deleted Studio sheet paths."
    }
  ]
}
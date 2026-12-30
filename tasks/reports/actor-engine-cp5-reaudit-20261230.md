{
  "checkpoint": "CP5-Reaudit",
  "verdict": "PASS WITH NOTES",
  "p0": [],
  "p1": [],
  "p2": [
    {
      "id": "CP5R-P2-1",
      "title": "Guard R12 write ban misses modifier forms inside the one allowed file, and the CREATE negative fixture does not actually prove the banned regex",
      "location": "D:/Works/source/Keepverse/gk-core/scripts/guard-actor-hub.py:600-613; gk-core/tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs:159-168",
      "evidence": "The banned regex is `(?i)(CREATE\\s+TABLE[^;]*rpg_studio_sheets|INSERT\\s+INTO\\s+rpg_studio_sheets|UPDATE\\s+rpg_studio_sheets)` (:607) and is applied to raw text of `gk-core/src/**/*.cs` only. `INSERT OR REPLACE INTO rpg_studio_sheets`, `UPDATE OR REPLACE rpg_studio_sheets` and `CREATE TEMP/TEMPORARY TABLE ... rpg_studio_sheets` do not match; the fallback `elif not is_migration` (:611-613) catches those forms in any other file, but inside `RpgStore.StudioSheetMigration.cs` (the one allowed file) such a write would pass R12 silently — the fix report claims CREATE/INSERT/UPDATE is forbidden 'anywhere'. The negative fixture (:159-166) only asserts `Assert.Contains(\"rpg_studio_sheets\", stderrTable)`, which is still true when the banned branch is skipped and the `elif not is_migration` finding fires, so the fixture does not lock the banned pattern itself.",
      "smallest_fix": "Widen the alternations to `INSERT\\s+(?:OR\\s+\\w+\\s+)?INTO\\s+rpg_studio_sheets`, `UPDATE\\s+(?:OR\\s+\\w+\\s+)?rpg_studio_sheets`, `CREATE\\s+(?:TEMP(?:ORARY)?\\s+)?TABLE[^;]*rpg_studio_sheets`, and assert on the specific message 'must not be created or written' in the fixture."
    },
    {
      "id": "CP5R-P2-2",
      "title": "Legacy `rpg_studio_sheets` fixture schema is still undocumented; the fix report's claim that it was recorded is not true; row reads are unguarded against column type drift",
      "location": "D:/Works/source/Keepverse/gk-core/tests/FusionRpg.Data.Tests/StudioSheetLegacyMigrationTests.cs:17-27; gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:46-61,55; docs/architecture/studio-sheet-contract.md:53-55; tasks/reports/actor-engine-cp5-fixes-20261230.md:16",
      "evidence": "A repo-wide docs grep for `scores_json` / `unspent_points` finds no occurrence outside audit reports; the superseded contract only lists human field names (Persistence, :55) and never the storage columns/PK that `SeedLegacy` fabricates (`session_id, actor_id, display_name, kind, level, xp, unspent_points, hp_current, revision, scores_json, PK(session_id, actor_id)`). With `RpgStore.StudioSheets.cs` deleted the fixture is still self-authored from the migration's own SELECT, so it cannot catch a mismatch with real saves. Related: the reader casts (`r.GetInt32(4..8)`, `r.GetString(2,3,9)`, :55-61) are outside any try/catch and Program.cs:751 calls the migration unguarded at boot, so a legacy row whose column type differs from the assumed TEXT/INTEGER would throw out of boot instead of being reported as an invalid row.",
      "smallest_fix": "Record the retired column list/types in the superseded contract (reasoning trail) so the fixture is verifiable; wrap the per-row read in a try/catch that emits an Errors entry and `continue`s."
    },
    {
      "id": "CP5R-P2-3",
      "title": "Duplicate invalid-row test whose name overstates its assertions",
      "location": "D:/Works/source/Keepverse/gk-core/tests/FusionRpg.Data.Tests/StudioSheetLegacyMigrationTests.cs:119-139 vs :259-277",
      "evidence": "`Invalid_legacy_rows_are_reported_and_left_untouched` (:119) asserts LegacyRows=1, Migrated=0, one Error and no binding, but never checks that the legacy row is still in `rpg_studio_sheets`, despite its name; the second, near-identical test `Invalid_legacy_row_error_is_reported_and_actual_keeps_it_untouched` (:259) does assert the surviving row count. Both also use `DataTestStore.Create()` (shared-memory) and then seed via a raw `new SqliteConnection($\"Data Source={HotPath}\")` string built from a memory URI.",
      "smallest_fix": "Merge into one test that keeps the row-count assertion (and the dry-run variant), delete the weaker duplicate."
    },
    {
      "id": "CP5R-P2-4",
      "title": "Pre-bound cleanup drops legacy scores/level/XP by design and does not verify the bound actor exists before remapping bags to it",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:85-86,113-160",
      "evidence": "For a session already in `rpg_studio_session_actor`, every valid legacy row is counted `SkippedAlreadyBound`, deleted, and its bag remapped to `preBoundActor` or deleted; the legacy row's twelve scores/unspent/HP/level/XP/revision are not preserved. This is the remediation direction the original CP5 audit asked for and the re-audit brief expects, and it only affects sessions the W4 unified path already bound, but no doc states the rule and `preBoundActor` is never checked against `rpg_unique_actors` — a stale binding (binding to a deleted actor) would move bags to a missing actor id and leave an orphan pointing at nothing.",
      "smallest_fix": "Document the pre-bound rule in the superseded contract/migration XML doc; before remapping, treat a `preBoundActor` missing from `rpg_unique_actors` as an error and leave the row/bag untouched."
    },
    {
      "id": "CP5R-P2-5",
      "title": "Unconfigured-rules path still misstates LegacyRows as 0 although the legacy table exists",
      "location": "D:/Works/source/Keepverse/gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:37-44",
      "evidence": "`LegacyTablePresent` is now computed from the real sqlite_master check before the rules gate (fix confirmed), but the early return at :43 reports `LegacyRows: 0` with the error 'character attribute rules are not configured' even when rows exist, so a dry-run report from an unconfigured host (tools/tests) understates pending legacy data.",
      "smallest_fix": "Count the legacy rows first (or include the count in the error message) before returning on the unconfigured path."
    },
    {
      "id": "CP5R-P2-6",
      "title": "Two docs lines still describe the deleted Studio reference subsystem as current",
      "location": "D:/Works/source/Keepverse/docs/architecture/character-universal-architecture.md:75; docs/architecture/actor-engine-master-plan.md:330",
      "evidence": "§2.1 still says 'the old Studio reference subsystem still wires 7/12 until W5 deletes it — it is not an authority' although `StudioNamedActorSubsystem` is deleted (the W5 wave list at :345 and ADR-0063 consequences/W5 trail were updated). Master plan §9 W5 row (:330) still reads 'CP5 audit/P1 fix in progress'.",
      "smallest_fix": "Reword :75 to past tense/historical trail; update the W5 ledger cell with the re-audit verdict after this pass."
    },
    {
      "id": "CP5R-P2-7",
      "title": "Previously recorded P2s still open (no regression, tracked)",
      "location": "D:/Works/source/dynamic-story-studio/rpg-ui/src/shell-controller.ts:81-82,415-437,462; rpg-ui/src/shell-ports.ts:50-51; rpg-ui/src/shell-adapters.ts:569-573,858-862; D:/Works/source/Keepverse/gk-core/src/FusionRpg.Core/StudioSheet/StudioKeepversePack.cs:1, StudioKeepversePackLoader.cs:4, FusionRpg.Core/StudioWorld/StudioWorldEngine.cs:5, FusionRpg.Core/StudioBag/StudioBagEngine.cs:2, FusionRpg.Server/StudioWorldBagEndpoints.cs:3; gk-core/src/FusionRpg.Data/Sqlite/RpgStore.StudioSheetMigration.cs:55,188-197",
      "evidence": "Dead Studio shell-controller create/allocate methods and their port/adapter entries remain; the split world/loot pack + loader and their three callers still live in `FusionRpg.Core.StudioSheet`; `LegacyRow.Kind` (:268) is read but never used and migrated actors hardcode `side='plant'`, `type_id=0` (the unified actor has no kind column). None of these affects the migration behavior or W5 acceptance.",
      "smallest_fix": "Follow-up rename/cleanup wave, not blocking."
    },
    {
      "id": "CP5R-P2-8",
      "title": "Verification scope and what was re-verified (read-only, no builds/tests/guard CLI run)",
      "location": "n/a",
      "evidence": "Static inspection of D:/Works/source/Keepverse and D:/Works/source/dynamic-story-studio only. Re-verified correct in source: (1) CP5-P1-1 closed — migration groups legacy rows by session (RpgStore.StudioSheetMigration.cs:75-81), snapshots pre-bound bindings (:64-70), validates per row and leaves invalid rows untouched (:89-112), binds the primary row (preferring `pc:{session}`) and migrates extra valid rows as unbound unified actors with all twelve scores/unspent/HP/level/XP/revision (:148-212), remaps/ensures each bag (:224-247), deletes a legacy row only after its transaction commits (:250-259); pre-bound sessions delete the row and remap/delete the old bag without creating orphans (:113-160); dry-run follows the same branches with an in-memory `boundBagState` so counts match (hand-traced fixture totals 4 rows / 2 migrated / 1 unbound / 2 skipped / 4 removed / 3 remapped / 1 deleted = the assertions at StudioSheetLegacyMigrationTests.cs:177-206, and the 5 tests' expected numbers check out against the code); missing table returns a no-op report (:37-39); `LegacyTablePresent` comes from the real table check; Program logs counts and each error at boot (Program.cs:749-755). (2) Guard R12 enforces deleted paths, the extended symbol set (`StudioSheetDtos|StudioSheetEndpoints|StudioSheetLocaleLoader|StudioSheetLocale`, guard-actor-hub.py:588), the old route, the split loader reads, and an rpg_studio_sheets raw scan over gk-core/src (:600-613) — only the migration file references the table (grep of gk-core/src), so the CLI should still be green. (3) W5 deletions intact: only StudioKeepversePack(+Loader) remain under FusionRpg.Core/StudioSheet, loader reads content/world/fill.v1.json + content/loot/items.v1.json only, gk-data pack has only world/ + loot/, no studio-sheet*.json tuning, no retired symbols in gk-core src/tests; Studio has no ui/studio-sheet, Marinara regression asserts the old sheets routes 404 (ext-keepverse-menu-proxy.regression.ts:51-56), keepverse client only calls actor/world/bags/actors routes. (4) P2 cleanups correct: ContributionSourceIds has no `studio-sheet:` arm (compose-time only, nothing persists that prefix); RpgStore.cs:1009 comment no longer announces rpg_studio_sheets and the reset list now has `rpg_studio_session_actor` (:1190) with no dead rpg_studio_sheets DELETE; master plan §9 W5/W6-W7 rows and architecture wave list and ADR-0063 consequences/W5 trail updated. No new P0/P1 defect found. Supervisor must still run: `dotnet test` FusionRpg.Data.Tests StudioSheetLegacyMigrationTests + StudioWorldBagStoreTests, Core StudioWorldEngineTests/StudioBagEngineTests/CharacterCreationTests, Server StudioWorldBagEndpointsTests, Guard ActorHubGuardTests (7), `python gk-core/scripts/guard-actor-hub.py --root gk-core`, plus Studio rpg-engine/rpg-ui/proxy regression.",
      "smallest_fix": "Supervisor executes the listed test/guard commands on the delivered build."
    }
  ]
}
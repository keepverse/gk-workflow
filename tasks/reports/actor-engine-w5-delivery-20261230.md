# W5 delivery evidence — loader split, Studio sheet deletion, migration, guard

**Date:** 2026-12-30. **Scope:** AE-5.1–AE-5.5.

## AE-5.1 loader split + canonical promotion
- `StudioKeepversePack` now only `{ProfileId, World, Loot}`; `StudioKeepversePackLoader` reads ONLY `content/world/fill.v1.json` + `content/loot/items.v1.json`; nested resolve checks world fill; no sheet fallback.
- Canonical absolute rules live in `gk-core/data/tuning/character-attributes.v1.json` (rules + twelve attribute definitions posture/labelKey), `character-xp.v1.json`, `character-presets.v1.json` (`pc-default`, `pc-veteran`, `npc-default`) + `FusionRpg.Core.Characters`; promoted definitions verified by Core/Server tests.
- Deleted `gk-data/packs/keepverse/content/sheet/*.json`, `gk-core/data/tuning/studio-sheet.v1.json`, and fixture `content/sheet/*`; world/bag tests load the pack without sheet files.

## AE-5.2 Keepverse deletions
- Deleted: Core `StudioNamedActorSheet.cs`, `StudioSheetEngine.cs`, `StudioSheetIds.cs`, `StudioSheetContest.cs`, `StudioSheetTuning.cs`, `StudioSheetTuningLoader.cs`, `StudioNamedActorSubsystem.cs`; Contracts `StudioSheetDtos.cs`; Data `RpgStore.StudioSheets.cs`; Server `StudioSheetEndpoints.cs`, `StudioSheetLocaleLoader.cs`, `StudioNamedActorHubCompose.cs`; tests `StudioSheetEngineTests`, `StudioSheetStoreTests`, `StudioSheetEndpointsTests`.
- `RpgStore` no longer creates `rpg_studio_sheets`; `Program` no longer configures `StudioSheetTuningHub` or maps Studio sheet/locale endpoints; `StudioWorldBagRefusalDto` is the only refusal type for world/bag; `ContributionSourceIds.StudioSheet` removed.
- `rg` production source has no retired Studio sheet symbols; guard R12 `studio-sheet-retired` passes.

## AE-5.3 Studio deletions
- Deleted web `src/ui/studio-sheet/*` and the App `readStudioSheetEmbed`/`StudioSheetHost` branch (actor standalone branch remains).
- Marinara proxy allowlist dropped old `/api/studio/sessions/.../sheets*` + `/api/studio/locales/*`; regression asserts both 404; `/keepverse-api/characters` + unified actor/Paths endpoints remain.
- `rpg-ui/src/keepverse-sheet-locales.ts` trimmed to the three labels still used by shell chrome; unified `rpg-engine` client/sheet contract is the only Keepverse sheet client (no old sheet RPC calls).

## AE-5.4 migration
- `RpgStore.MigrateLegacyStudioSheets(dryRun)` in `RpgStore.StudioSheetMigration.cs`: dry-run reports `{DryRun, LegacyTablePresent, LegacyRows, Migrated, SkippedAlreadyBound, RemovedLegacyRows, RemappedBags, Errors}` without writes; actual run creates unified actors with canonical 12-score attributes preserving scores/unspent/HP current/level/XP/revision, binds `rpg_studio_session_actor`, remaps `rpg_studio_bags` old actor id → unified id, deletes migrated legacy rows; already-bound sessions skipped; malformed rows reported and untouched; missing table no-op. Program boot calls once.
- Fixture test preserved: Might 3, Vigor 2, Precision 2 (others 1), unspent 7, HP current 19 (max 24 via rules), level 4, XP 350, revision 5; bag item+quantity preserved under unified id; no old actor bag; legacy table empty after reopen.

## AE-5.5 docs + guards
- Guard R12 `studio-sheet-retired` added to `scripts/guard-actor-hub.py`: forbids deleted files/symbols/routes/content-sheet reads, requires world fill loader; negative fixture test in `ActorHubGuardTests` (7/7).
- Docs updated: `studio-sheet-contract.md` / `studio-sheet-ui.md` superseded trail, `studio-world-bag-contract.md` identity+split-loader note, master plan W5 ledger, Studio ADR-0063 W5 deletion trail.

## Verification
- gk-core: Core `StudioWorldEngineTests`+`StudioBagEngineTests`+`CharacterCreationTests` **12/12**; Data `StudioSheetLegacyMigrationTests`+`StudioWorldBagStoreTests`+`CharacterCreationStoreTests` **8/8**; Server `StudioWorldBagEndpointsTests`+`CharacterCreationEndpointsTests` **5/5**; Guard `ActorHubGuardTests` **7/7**; `guard-actor-hub.py` OK; Server build succeeded.
- Studio: rpg-engine **91/91**; rpg-ui `tsc --noEmit` clean; proxy regression **ok** (Fastify boot + old sheet routes 404 + unified routes).
- Web: actor + contract + invalidation **43 files / 532 tests pass**; `tsc --noEmit` clean.


## CP5 P1 follow-up (post-audit)
- Migration rewritten for lossless multi-row sessions + pre-bound cleanup + dry-run/actual count parity; Program logs report; tests `StudioSheetLegacyMigrationTests` 5/5 (filtered Data with WorldBag/Pack 6/6); guard R12 hardened + negative fixtures; P2 cleanups (stale comment/reset entry, label arm, docs wave numbering/ADR trail). Details: `actor-engine-cp5-fixes-20261230.md`.

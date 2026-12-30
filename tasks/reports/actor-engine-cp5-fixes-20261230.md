# CP5 P1 fix (after independent audit BLOCK)

**Date:** 2026-12-30. Source audit: [CP5](actor-engine-cp5-audit-20261230.md).

## CP5-P1-1 fixed — honest, lossless, dry-run-consistent migration
`RpgStore.StudioSheetMigration.cs` rewritten:
- Migration groups legacy rows by session and takes a snapshot of sessions already bound before the run. The primary legacy row (preferring `pc:{session}`) binds to the session; additional named actors in the same unbound session are preserved as **unbound unified actors** with their twelve scores/unspent/HP/level/XP/revision, and each old-actor bag is remapped to its new unified actor id. No row is deleted without being migrated.
- Pre-bound sessions keep their existing binding; every legacy row is removed and its legacy bag remapped to the bound actor (if it has no bag) or deleted when the bound actor already has a bag — no orphan bags.
- Dry-run follows the same branch decisions and state (including simulated bound-bag presence) so counts match actual exactly (fixture: 4 rows, 2 migrated, 1 migrated-unbound, 2 skipped, 4 removed, 3 remapped bags, 1 deleted bag in both dry and actual).
- Program logs the boot report counts/errors; `LegacyTablePresent` comes from the actual sqlite table check even when rules are unconfigured; missing table is a no-op report; malformed rows reported and left untouched.
- Tests (`StudioSheetLegacyMigrationTests` 5): single-row preserve + dry no-write + reopen; multi-row unbound + pre-bound parity/no orphan/pre-bound binding unchanged/extra actor+bags preserved; invalid row left in table; missing table no-op; multi-row dry counts parity. Data filtered run **6/6** including StudioWorldBagStore.
- Guard R12 extended: forbids `CREATE TABLE`/`INSERT`/`UPDATE` of `rpg_studio_sheets` anywhere and any read/delete outside the migration file; added retired contract symbol names; negative fixture tests CREATE/write + retired symbols + loader reading; ActorHubGuardTests **7/7**, guard CLI OK.
- P2 cleanups: removed stale `rpg_studio_sheets` comment/reset entry and dead `studio-sheet:` label arm; reset list now deletes `rpg_studio_session_actor`; master plan §9 + architecture wave-list + ADR-0063 consequence text updated to current completed waves; migration logs boot report.

## Remaining P2 (recorded)
- Studio dead shell-controller create/allocate RPC methods (no active caller); split world/loot pack still in `FusionRpg.Core.StudioSheet` namespace (follow-up rename); migration fixture schema recorded in superseded contract; `Kind` legacy column unread (unified actor has no kind column); audit read-only limitations.

# CP6 P1 fixes (after independent audit BLOCK)

**Date:** 2026-12-30. Source audit: [CP6](actor-engine-cp6-audit-20261230.md).

## CP6-P1-1 fixed — truthful registry evidence/paths
- passive row: evidence `ProjectStandingTests.cs` + `PassiveTreeEndpointsTests.cs`; paths `passive-tree/identity`, `Server/TreeBoundAtoms.cs`, `Core/PassiveTree/Resolve/TreeAtomSource.cs` (removed false ActorSheetHotLiveState claim).
- element row: evidence `AuraDerivedEndpointsTests.cs` + `Core/Combat/ElementalResolverTests.cs`; path `Core/Combat/Element/ElementalResolver.cs` (removed CharacterAttributeContest false path).
- trait row: paths `Core/Battle/TraitAtomSource.cs`, `Core/Stats/Derived/Subsystems/BattleTraitSubsystem.cs`, `Core/Creatures/CreatureTraitCatalog.cs` (removed CharacterAttributes false path).
- item/action rows: add `ProjectStandingTests.cs` sheet Equipment/Actions evidence.
- Gate doc evidence list aligned to registry; stale architecture "to build" line fixed to built 2026-12-30.
- Validator scoped duplicate vocabulary search to `gk-data` subtree; R13 requires registry/canonical on real tree (`RpgStore.cs` present).

## CP6-P1-2 fixed — mapping enforced-root tuning files
- `scripts/verification-boundaries.v1.json` owner `content-binding-registry` now also maps `data/tuning/character-xp.v*.json`, `character-presets.v*.json`, `aura-content.v*.json` to guard `actor-hub`.
- Full `python scripts/guard-verification-boundaries.py` -> `VERIFICATION BOUNDARY GUARD OK`; `verify-change.py --plan-only --paths data/tuning/content-binding-registry.v1.json` still selects `actor-hub`; `python scripts/guard-actor-hub.py` -> `ACTOR-HUB GUARD OK`; `check-content-bindings.py` -> `CONTENT-BINDING GATE OK`; ActorHubGuardTests 8/8.

## Remaining P2 noted
- New generated kind discovery beyond static REQUIRED_KINDS; validator workspace resolution using shared roots helper; aptitude-catalog/autoAssign vocabulary parity test and unused labelKey consumption; item gear mods in real canonical container show slot but legacy `stat.modify channel atk` not derived (observed during W7 E2E; slots visible, note follow-up); missing-both absent guard fixture.

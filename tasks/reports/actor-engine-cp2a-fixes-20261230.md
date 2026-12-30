# CP2A re-audit evidence — W2A P1/P2 fixes

**Date:** 2026-12-30. **Auditor request:** fresh-context read-only re-audit of W2A after the CP2A #1 BLOCK report (`actor-engine-cp2a-audit-20261230.md`).

## Changes made after CP2A #1
1. **P1-1 canonical XP on the real level-up path:** `RpgStore.AwardUniqueActorXpUnlocked` now reads/seeds the canonical `CharacterAttributeState` in the same transaction, calls `CharacterAttributeSheetEngine.GrantXp` with `CharacterAttributeRulesHub.Rules` / `CharacterXpTuningHub.Tuning`, writes state + actor level/xp atomically; `GrantXp` refuses `level_cap` at level >= `NewbieLevelCap` (20); `ContractTuningTestBootstrap` and `RolledItemEquipRuntimeTests` configure the canonical hubs. Attribute state seeding helpers accept a transaction.
2. **P1-2 world-turn/district-assault no share:** `RpgStore.WorldTurnHubInputsForUnlocked` now returns `CharacterAttributes` + `CharacterRules` (read-or-seed canonical state, no `Aptitude` share); `WebMatchService.BuildSquad` already uses absolute; `UniqueActorHubCompose.Build` registers `AbsoluteAttributesSubsystem` and no aptitude allocation. `WorldTurnHubInputsForTests` rewritten to absolute parity assertions.
3. **Guard R10 (`scripts/guard-actor-hub.py`)** broadened: checks `UniqueActorHubCompose.cs`, `WebMatchService.cs`, `RpgStore.WorldTurns.cs`, `BattleHubCompose.cs`; fails if required compose file missing or share wiring returns; negative fixture test added (`ActorHubGuardTests` 5/5).
4. **P2 fixes:** `ProjectResourcePools` reads `attributeState.HpCurrent`; contest formulas in architecture/decision docs add Ferocity/Composure; `CharacterAttributeContest` delegates to `ElementalResolver.Contest` (battle-responsibility owner) instead of rewriting sigmoid; guard-power f(level) heuristic fixed by inlining unspent-point creation in `CharacterAttributeSheetEngine.Create`; `CommanderPoolTransportGuardTests` updated to assert retirement of commander-pool share from unified actor paths; dead `ResolveAptitudeAllocation` removed.
5. **Expected golden moves:** BattleGolden re-blessed at RulesetVersion 6; Expeditions hunt/warpath goldens re-blessed for the slope-11 ruleset bump (scout/forage unchanged).

## Verification evidence
- Data full: 1956/1958 pass; 2 baseline CLI apphost-copy failures (`CreatureSpeciesImportCliTests` missing DLL beside test host).
- Core full: 9862/9877 pass; 15 pre-existing corpus/anchor failures; targeted CharacterAttributes/AbsoluteAttributes/Battle/Golden 15/15.
- Power 145/145; Aura 30/30; Progression 33/33; ClassSystem 238/238; Expeditions 38/38.
- Server full: 911/912; 1 pre-existing PassiveTree fixture vs `HasReadableAtom` stat.modify policy failure. Targeted sheet/aura/standing/parity/rolled-equip/squad suite 41/41.
- Guard relevant: PowerGuardTests + BattleResponsibilityGuardTests + CommanderPoolTransportGuardTests + ActorHubGuardTests 32/32; scripts guard-power.py, guard-battle-responsibility.py, guard-actor-hub.py OK.
- Other Guard.Tests baseline failures (unrelated to W2A, from concurrent stream): TestSubstrate untagged Studio tests, StubRegister SR-25 missing seedsmith file, EnforcementRegistry R1/R5/R8 uncatalogued new guard scripts, VerificationTopology/Boundary/P6 registry drift.

## P2 follow-ups recorded (not blocking CP2A)
- `AE-2A.5`: WebMatchService `aptitude.snapshot` provenance still reads legacy `EffectiveUniqueAllocation` shares for the event payload (observability only; not combat/sheet math) — migrate or record as named exception.
- `AE-2A.6`: Studio reference subsystem (`StudioNamedActorSubsystem` 7/12, `studio-sheet.v1.json`) stale until W5 deletion/promotion.
- `AE-6.2`: raw absolute-score -> per-mille rate/cooldown mapping (Bulwark/Retribution/Focus) scaling decision to verify in W6.
- `AE-2.3`: read-or-seed write on GET `/sheet` concurrency cleanup when extracting `ActorSheetProjection`.

## Re-audit request
Verify the two P1 fixes in the real source paths (not only this report), check no share/P(Theta) on default unique-actor sheet/web-squad/world-turn battle paths, check numeric rules (12 absolute attributes, slope-11, HP, XP 1–20, points), guard R10, and whether any residual P0/P1 remains at CP2A.

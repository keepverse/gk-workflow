# Independent re-audit — CP2A (W2A absolute-attribute backend), after P1/P2 fixes

**Date:** 2026-12-30. **Auditor:** fresh-context read-only reviewer subagent.
**Verdict:** PASS WITH NOTES (no P0/P1; prior P1-1 and P1-2 verified fixed in source).

---

## Review

```json
{
  "checkpoint": "CP2A (W2A absolute-attribute backend)",
  "verdict": "PASS WITH NOTES",
  "p1_findings": [],
  "prior_p1": {
    "P1-1_real_levelup_xp_path": "VERIFIED FIXED (code), regression test gap at production entry point (P2)",
    "P1-2_worldturn_district_assault_share": "VERIFIED FIXED, in-transaction path untested (P2)"
  },
  "p0_findings": [],
  "p2_notes": [
    "No test asserts the P1-1 fix through the production entry point AwardUniqueActorXp (unspent points on level-up) nor the new level_cap refusal at level 20; only GrantUniqueActorXp (test-only public path) covers level-up points.",
    "No test drives CommitWorldTurn + district assault with a member carrying an InstanceId, so the in-transaction WorldTurnHubInputsForUnlocked path (read/seed attribute row with tx=null while CommitWorldTurn holds a transaction) is unproven.",
    "Guard R10 still fails open for BattleHubCompose.cs and RpgStore.WorldTurns.cs (checked only if path.is_file()); patterns are narrow substring/exact-expression matches; code_of strips whole-line comments only, so a trailing comment mentioning 'new AbsoluteAttributesSubsystem(' would satisfy the token check.",
    "ActorHubGuardTests negative fixtures cover only sheet share wiring, WorldTurns 'Aptitude = commander + specimen' and missing UniqueActorHubCompose; no fixture for WebMatchService losing CharacterAttributes/adding Aptitude, BattleHubCompose losing AbsoluteAttributesSubsystem, missing WorldTurns file, or WorldTurns missing CharacterRules.",
    "CharacterAttributeContest HitChance/CritChance still hardcode sigmoid scale 100.0 instead of CombatProbabilityPolicy.AccuracyScale/CritRateScale (both 100.0 today); BattleRuleset slope/parity constants duplicate character-attributes.v1.json with no parity test.",
    "BattleHubCompose silently falls back to the theta baseline when only one of CharacterAttributes/CharacterRules is supplied.",
    "WorldTurnHubInputsForUnlocked seeds from member.Level (not the actor row level) and writes during TurnEngine.Step; district-assault BattleActorSetup.MaxHp is the world-layer member HP, not rules.MaxHp(Vigor), so the same actor has a different HP pool in campaign vs web squad battle; BattleAffinitySubsystem element channels still read level-derived Atk/Defense.",
    "ChannelMap still duplicates the emitted channel list inside AbsoluteAttributesSubsystem; coverage test reads composed contributions for all 12 ids but does not assert ChannelMap == emitted set.",
    "Stale comments/last-authority notes overtaken by the fix (RpgStore.UniqueActors.cs:2178-2188, ResourceBaselineSubsystem.cs:38, BuildSquadEquippedActionsTests.cs:62-64, ProgressionLayerSelectorGuardTests.cs:15-16, WorldTurns.cs:481-492).",
    "EnsureUniqueActorForAudit resets level/xp of a reused debug actor but leaves the old rpg_unique_actor_attributes row (debug/audit only).",
    "level_cap refusal at 20 stops XP for every unique actor (incl. specimens/lawn/expeditions); consistent with Q1 and the 'refuse named' direction, but existing saves past 20 keep their level and get 12+3*(L-1) unspent; open curve beyond 20 should be recorded in Discovered before W7.",
    "GrantUniqueActorXp (RpgStore.UniqueActorAttributes.cs:107-144) is now a second production-unused level-up write path (no action-unlock roll, separate lock); keep/delete in AE-2.3.",
    "Recorded follow-ups AE-2A.5 (aptitude.snapshot provenance reads legacy share), AE-2A.6 (stale Studio reference subsystem), AE-6.2 (raw-score -> per-mille scaling), AE-2.3 (GET read-or-seed write): none is a P1 for CP2A."
  ],
  "cp2a_wave_exit": "Justified with notes; both CP2A #1 P1s are fixed in source. Add the two regression tests and fix guard fail-open in the next cleanup wave; no P1 blocks exit."
}
```

## Evidence

### Verdict summary
**PASS WITH NOTES** for CP2A. Both CP2A audit-#1 P1s are fixed in the authoritative worktree source lines cited below. No new P0/P1 was found. Remaining issues are P2 (test gaps, guard heuristics, scaling/doc hygiene, plus already-recorded follow-ups). The wave exit is justified provided the notes are carried as tasks; nothing needs to be fixed before CP2A can be called green.

### Prior P1-1 — real level-up uses canonical XP curve and grants attribute points: **verified fixed**

- `gk-core/src/FusionRpg.Data/Sqlite/RpgStore.UniqueActors.cs:2214-2258` — `AwardUniqueActorXpUnlocked` now reads `CharacterAttributeRulesHub.Rules`/`CharacterXpTuningHub.Tuning` (`:2225-2226`), read-or-seeds the attribute row **inside the caller's transaction** (`:2229-2230`), calls `CharacterAttributeSheetEngine.GrantXp` (`:2231-2232`), refuses with the grant's named code (`:2233-2234`), writes the attribute state with `tx` (`:2235`), then updates `rpg_unique_actors.xp/level` (`:2240-2254`) and re-reads the actor for the return (`:2258`). All three production callers (`:1197`, `:1259`, `:2199`, plus `RpgStore.Expeditions.cs:440`) pass their transaction through.
- `gk-core/src/FusionRpg.Data/Sqlite/RpgStore.UniqueActorAttributes.cs:150-166,168-190,192-212` — tx-aware seed/read/write exist and are used by the award path.
- `gk-core/src/FusionRpg.Core/Characters/CharacterAttributes.cs:184-228` — `GrantXp` grants `rules.PointsPerLevel` per level crossed (`:215`), uses the canonical `XpToNext` curve (`:212`), sets `HpMax = rules.MaxHp(Vigor)` (`:218`), and refuses at `level >= NewbieLevelCap` with code `level_cap` (`:202-205`). `Create` inlines `12 + 3*(L-1)` (`:132`).
- `gk-core/src/FusionRpg.Data/Sqlite/RpgStore.UniqueActors.cs:2178-2188` is now a stale doc comment only (still claims the `RpgXpCurve` specimen ladder); no `RpgXpCurve` call remains in the unique-actor XP path (grep confirms only the comment).
- Tests: `tests/FusionRpg.Data.Tests/UniqueActorAttributesStoreTests.cs:121-150` covers `GrantUniqueActorXp` (level 2, 60 xp, unspent 15, HP 26) but not the production `AwardUniqueActorXp`; `tests/FusionRpg.Data.Tests/UniqueActorStoreTests.cs:575-579` drives `AwardUniqueActorXp(150)` and asserts only level/xp, not unspent. `tests/FusionRpg.Data.Tests/ContractTuningTestBootstrap.cs:128-135` configures both hubs (matches `gk-core/data/tuning/character-xp.v1.json`); `gk-core/src/FusionRpg.Server/Program.cs:404-409` configures them at boot. **Regression-test gap = P2 (note 1).**

### Prior P1-2 — world-turn/district-assault battle no longer composes from aptitude share: **verified fixed**

- `gk-core/src/FusionRpg.Data/Sqlite/RpgStore.WorldTurns.cs:494-519` — `WorldTurnHubInputsForUnlocked` returns `CharacterAttributes = state`, `CharacterRules = rules` (`:513-518`) and no `Aptitude`; read-or-seed canonical state (`:509-511`). Wired at `:618`. No `ProgressionLayerSelector`/`EffectiveSpeciesAllocation`/`Aptitude` code remains in the file (grep: only doc comments at `:481-492`).
- `gk-core/src/FusionRpg.Core/Battle/BattleHubCompose.cs:78-110` — `absolute = CharacterAttributes != null && CharacterRules != null` (`:80`); `resourceBaselineIncludesHp: !absolute` (`:101`); when absolute, registers `AbsoluteAttributesSubsystem` and skips `BattleBaselineSubsystem` (`:107-108`), so no θ/shape double count; `AptitudeSubsystem` is registered only if `inputs.Aptitude` is supplied.
- `gk-core/src/FusionRpg.Server/WebMatchService.cs:650-698` — `BuildSquad` supplies `characterRules`/`characterAttributes` (`:664-666`) into `HubInputs` (`:690-693`) and no `Aptitude`; `MaxHp/Atk/Defense` from the absolute state (`:684-686`).
- `gk-core/src/FusionRpg.Server/UniqueActorHubCompose.cs:32-107` — registers `new AbsoluteAttributesSubsystem` (`:107`), passes `aptitudeTuning: null`/`aptitudeAllocation: null` (`:100-101`), so `ActorHubBootstrap.CreateDefault` registers no `AptitudeSubsystem` (`ActorHub.cs:165-173`).
- Tests: `tests/FusionRpg.Data.Tests/WorldTurnHubInputsForTests.cs:79-115,130-155,261-312` asserts `hub.Aptitude == null`, absolute scores, rules, Zomboss-owned and no-θ cases; `tests/FusionRpg.Server.Tests/ProgressionLayerParityTests.cs:117-210` asserts squad + sheet share the same absolute state and no `aptitude.*` sources; `tests/FusionRpg.Core.Tests/Characters/AbsoluteAttributesBattleTests.cs` covers absolute battle compose and θ fallback for non-absolute actors.
- Residual (P2): no test drives `CommitWorldTurn` with a district-assault member that has an `InstanceId`; `WorldTurnHubInputsForTests.Invoke` opens a raw connection with no transaction, and `DistrictAssaultCommandWireTests.cs:88-124` fights template legion members. The new in-transaction read/seed (`RpgStore.WorldTurns.cs:510-511`, methods default `tx = null`) has the same shape as the pre-existing `SpecimenOwnerEmpireUnlocked(db, ...)` at `:502`, so it is likely legal under Microsoft.Data.Sqlite, but it is unverified; worth one commit-turn test. Also seeds from `member.Level` (`:511`).

### AE-2A acceptance re-check

- **AE-2A.1 (store/points/HP/level/xp):** schema hook `RpgStore.cs:1003`; table `RpgStore.UniqueActorAttributes.cs:14-27`; defaults `CharacterAttributes.cs:118-141` from `gk-core/data/tuning/character-attributes.v1.json` (base 1, 12 creation, 3/level, 20+2×Vigor, 20 cap, slope 11, parity 220, crit-resist 250); mint seeding `RpgStore.UniqueActors.cs:60`/`RpgStore.Creatures.cs:110`; allocate/refusals `CharacterAttributes.cs:143-179`, `RpgStore.UniqueActorAttributes.cs:80-102`; reopen + isolation tests `UniqueActorAttributesStoreTests.cs:44-118`; `rpg_studio_sheets` writes remain only in Studio endpoints/engine (legacy). **Met.**
- **AE-2A.2 (12-attribute ActorHub contributor):** `AbsoluteAttributesSubsystem.cs:40-98` emits all 12 with `attribute:{id}` ids (`:89-93`, `ContributionSourceIds`), channels are registered (`AbsoluteAttributesSubsystemTests.cs:25-37`), composed output checked with contributions for all 12 ids (`:41-87`). No share/P(Θ) on the sheet (`UniqueActorHubCompose.cs:100-107`; `ProgressionLayerParityTests.cs:107-113,138-142`); Standing reads the same Hub contributions (`UniqueActorHubCompose.ProjectStanding:293-328`; `ProjectStandingTests.cs:109-160`). **Met** (raw-score per-mille scaling stays AE-6.2, recorded).
- **AE-2A.3 (slope-11 / HP / XP / points):** `CharacterAttributeContest.cs:12-35` (`ContestLevel = L + 5×stage`, accuracy 220+11L+Precision, dodge 11L+Agility, critRate 11L+Ferocity, critResist 11L+250+Composure, hit/crit via `ElementalResolver.Contest`), `BattleModels.cs:302-306` (`RulesetVersion = 6` with rationale) and `:382-388`; parity ~90% / crit ~7.6% and checkpoint table bands `CharacterAttributesTests.cs:43-77` (values check out numerically: 0.940/0.839, 0.964/0.750, 0.988/0.500, 0.99955/0.0357, 0.076); HP/XP/points canonical and now on the real level-up path (above); `WebMatchService` absolute; `BattleHubCompose` absolute; canonical tuning vs Studio reference copy noted AE-2A.6. **Met.**
- **AE-2A.4 (retire share + guard + docs):**
  - Docs: `decisions/stats.md:25` formulas now include `+ Ferocity`/`+ Composure`; `decisions/progression.md:21` amended; `architecture/character-universal-architecture.md:3,53-77,169,278` updated to built/partial W2A and lists all 12 mappings; `:71-75` correctly notes Studio reference is stale 7/12 until W5. **Met.**
  - Guard R10 is present and passes by inspection against the real tree: `guard-actor-hub.py:437-509`, registered in `RULES` at `:514`; real files satisfy every assertion (`UniqueActorHubCompose.cs:107`, `:100-101`; `WebMatchService.cs:692-693` and no `Aptitude = actorCommander`; `BattleHubCompose.cs:108`; `WorldTurns.cs:515-516` and no `Aptitude = commander + specimen`). Missing-file findings now emitted for `UniqueActorHubCompose.cs`/`WebMatchService.cs` (`:442-444,465-467`). **Met with P2 guard notes (above):** `:480` and `:488` still skip silently when `BattleHubCompose.cs`/`RpgStore.WorldTurns.cs` are absent; the patterns are narrow and comment-stripping is whole-line only.
  - Guard tests: `tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs` has 5 tests — happy path (`:15-26`), GameHooks negative (`:28-54`), wiring reachability (`:56-60`), negative sheet share fixture (`:63-77`), negative WorldTurns share + missing compose file (`:81-104`). **Present and meaningful**, coverage incomplete (P2).
  - Legacy share provenance `WebMatchService.cs:493-503` (`aptitude.snapshot` event only, not combat/sheet math) is recorded as AE-2A.5 (`tasks/actor-engine-todo.md:308`); it is not on the number path, so P2 not P1.
  - HP current read by `/sheet`: `UniqueActorHubCompose.cs:367` clamps `attributeState.HpCurrent` to Hub max; `Build` baseline `Hp` at `:44`. Fixed from prior P2.
  - Dead `ResolveAptitudeAllocation` removed (grep: no matches in `UniqueActorHubCompose.cs`).

### Guard R10 behaviour / test assessment
R10 now fails on a missing `UniqueActorHubCompose.cs` / `WebMatchService.cs` (`ActorHubGuardTests.cs:96-103` proves the first) and fails on share tokens in the sheet compose and world-turn provider (`:81-93`). It remains a heuristic: two of four required files still fail open, exact-token checks can be evaded by renaming, and the negative-fixture set does not exercise `WebMatchService` or `BattleHubCompose` regressions (see P2 list).

### Tests the supervisor must run (I have no shell and did not run them)
- `dotnet test gk-core/tests/FusionRpg.Data.Tests` and `FusionRpg.Server.Tests` (targeted `UniqueActorAttributesStoreTests|WorldTurnHubInputsForTests|UniqueActorStoreTests|ProgressionLayerParityTests|ProjectStandingTests|AuraDerivedEndpointsTests|ActorSheetHotLiveStateTests|BuildSquadEquippedActionsTests|DerivedAuditEndpointsTests`).
- `dotnet test gk-core/tests/FusionRpg.Core.Tests --filter "FullyQualifiedName~Characters"` and the battle/golden suites.
- `dotnet test gk-core/tests/FusionRpg.Guard.Tests --filter "FullyQualifiedName~ActorHubGuardTests|ProgressionLayerSelectorGuardTests|CommanderPoolTransportGuardTests|PowerGuardTests|BattleResponsibilityGuardTests"`.
- `python gk-core/scripts/guard-actor-hub.py --root gk-core --json` and `python gk-core/scripts/verify-change.py --paths <W2A files> --session <id>`.
- Recommend adding before/with those runs: (a) one assertion in `UniqueActorStoreTests.cs:575-585` that after `AwardUniqueActorXp(150)` the attribute row has `UnspentPoints == 15` and after a level-20 award returns `level_cap`; (b) one `CommitWorldTurn` district-assault test with an attached commander `InstanceId` asserting no exception and absolute inputs on the siege member.

### Merge verdict
**OK with notes** — CP2A may exit with the P2 notes carried as tasks. No P0/P1 blocks the wave; the two items that most deserve follow-up are the missing regression test on the fixed `AwardUniqueActorXp` path and the R10 fail-open for `BattleHubCompose.cs`/`RpgStore.WorldTurns.cs`.
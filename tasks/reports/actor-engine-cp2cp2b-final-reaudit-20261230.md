# Independent final re-audit — CP2 + CP2B

**Date:** 2026-12-30. **Verdict:** PASS WITH NOTES (no P0/P1). Prior CP2 Standing double-count and CP2B lawn single/multi-owner P1s verified fixed.

---

## Review

```json
{
  "checkpoints": "CP2+CP2B",
  "verdict": "PASS WITH NOTES",
  "p0": [],
  "p1": [],
  "p2": [
    "AtomPushService.BuildExternalRefs still resolves any unqualified aura.magnitude.* ref from the first UniqueActor owner (gk-core/src/FusionRpg.Server/AtomPushService.cs:175-185). Current production aura bindings are UniqueActor-scoped only (AuraBindingProducer.cs:51,95), so this is not reachable today, but a future non-UniqueActor aura binding would reintroduce the first-owner bug; qualify per binding regardless of owner kind, or fall back to the base reference instead of another owner.",
    "Lawn AuraChannelReferenceValue uses row.GrantChannels order/count (AtomPushService.cs:255-283), while sheet/battle can override channels from the bound container (ActorAuraContributions.cs:26,68-103; AuraContributionReader.cs:36-46). All 12 authored auras currently match (aura-content.v1.json:160-161,348-349,457-458 vs containers/aura.json:16-17,46-47), but a future channel reorder in a container would make lawn and sheet/battle diverge silently.",
    "New multi-owner test (AuraContentDeliveryTests.cs:153-215) calls Build directly with an explicit owner list and writes last_ptr via raw SQL; it does not exercise OwnersForSave ActiveBound selection or a first-owner-aura-less/second-owner-with-aura case. The qualifier logic handles both by construction, but only this one shape is pinned.",
    "Stale XML docs: the BuildExternalRefs summary is stranded above TryQualifyAuraAtom (AtomPushService.cs:126-145), and AuraChannelReferenceValue's summary still references the removed AuraMagnitude.ReferenceChannelValue and a WebMatchService caller that no longer exists as code (AtomPushService.cs:242-249; WebMatchService.cs:723-725).",
    "Baseline unrelated failures remain as reported (15 Core corpus, 2 Data CLI apphost, 1 PassiveTree fixture, Guard registry baseline); this read-only audit inspected source/tests and did not execute the suites."
  ]
}
```

### Correct (evidence)

- **CP2 Standing double-count fix remains in place.**
  - `gk-core/src/FusionRpg.Server/ActorSheetProjection.cs:483-496`: `bound` comes from `EquippedBoundAtoms.DerivedFromStore` + `TreeBoundAtoms.ForPlayer`; `carriedSources` is built from those real atoms (line 490) and any Hub contribution already carried is skipped (line 496).
  - `gk-core/src/FusionRpg.Server/EquippedBoundAtoms.cs:168-170`: `DerivedFromStore` appends `ActorAuraContributions.BoundAtomsFor`, so `aura:{id}` labels are in `carriedSources`.
  - Regression tests still present: `gk-core/tests/FusionRpg.Server.Tests/ProjectStandingTests.cs:475`, `:498`, `:534`.

- **CP2B multi-owner lawn fix is correct for the production path.**
  - `AtomPushService.cs:149-172`: `TryQualifyAuraAtom` clones only `aura.magnitude.*` externalRef atoms, appending `|owner=<instanceId>` and an owner-token suffix to both `AtomId` and `IcdKey` (`:163-168`).
  - `AtomPushService.cs:411-422`: the clone is used only for `OwnerKind.UniqueActor` bindings; `distinct`, `acceptedRows`, and `ownersByAtom` all key on the clone, so the compiler's `grantOwnerKeys` lookup (`:435`) sees a per-owner key set.
  - `AtomPushService.cs:220-239`: `TryAuraMagnitudeRef` strips and returns `|owner=` as `qualifiedActorId`; `:179-184` passes it to `AuraChannelReferenceValue`, which computes from that actor's own `GetUniqueActorAttributes`/level (`:270-278`). Base reference remains only when no actor id is present (`:281`).
  - `AtomCompiler.cs:105` groups by `EffectiveIcdKey()` (now owner-distinct); `:253` emits one grant per `OwnerKeysFor`; `:290-298` matches member atoms to the clone's owner key, producing one def/value/grant per actor. Instance ids are 32-char GUID `"N"` (`RpgStore.UniqueActors.cs:37`), so the token sanitization at `AtomPushService.cs:163` cannot collide in production.
  - Production seam: `AuraBindingProducer.cs:51` creates `OwnerScope(OwnerKind.UniqueActor, instanceId)` and `:95-108` binds aura containers; no other production caller binds `world-buff.aura-*` containers (verified by grep).

- **Lawn value now matches sheet/battle formula for any actor, including first-owner-aura-less.**
  - Sheet/battle path: `WebMatchService.cs:691-696` and `EquippedBoundAtoms.cs:162-170` → `ActorAuraContributions.cs:24-30` (same store attributes and `Math.Max(1, level)`) → `AuraContributionReader.cs:42-46` (`RungForLevel`, `attributes.Score`, `ChannelValue`).
  - Lawn path: `AuraMagnitude.cs:29-66` (`ChannelValue`/`ChannelValueForAura`) and `AtomPushService.cs:274-278` use the same rung/score/channel arithmetic. For a second owner with the aura and a first owner without, the clone carries `|owner=<second id>` (`AtomPushService.cs:163-168`) and resolves from the second actor (`:179-184`, `:270-278`), independent of owner order.
  - Current authored content agrees on channel order/count: `aura-content.v1.json:160-161`, `:348-349`, `:457-458` match `containers/aura.json:16-17`, `:46-47`.

- **Regression test is non-vacuous.**
  - `gk-core/tests/FusionRpg.Server.Tests/AuraContentDeliveryTests.cs:153-215`: two owners, `last_ptr` written for both (`:171-183`), `expectedB > expectedA` asserted (`:196-202`), and `ValueForPtr` uses `Assert.Single` plus the grant's own def lookup (`:204-215`). The pre-fix behavior (both grants pointing at one first-owner def) would return `expectedA` for `ptrB` and fail `Assert.Equal(expectedB, ...)` at `:215`. Test count 6/6 in this class was reported by the fixer; not re-run here due to the read-only/no-shell instruction.

### Merge verdict
**OK with notes (`PASS WITH NOTES`)** — no P0/P1 remain; the CP2 Standing fix is intact, the CP2B per-owner aura diagnostic/value issue is resolved, and no new P0/P1 was introduced.
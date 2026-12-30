# Independent re-audit — CP2+CP2B (P1 fixes)

**Verdict:** BLOCK on remaining P1-2 multi-owner lawn union; fixed afterward (per-owner aura externalRef clone/qualify in `AtomPushService`). Final re-audit requested.

---

```json
{
  "checkpoints": "CP2+CP2B",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    "'CP2B P1-2' remains open on the real lawn push path: AtomPushService.BuildExternalRefs resolves ALL aura.magnitude.* refs from owners.FirstOrDefault(UniqueActor) — AtomPushService.cs:144-153 — while the production lawn push is a multi-owner union (AtomPushService.cs:49-61; RpgHub.cs:162-171; UniqueActorService.cs:264-265). One externalRef value is baked once per ICD-group def at compile time (AtomCompiler.cs:127-131,173-190,253,645-655), so with two or more ActiveBound UniqueActors (normal multi-specimen lawn, including another empire's specimen, AtomPushServiceOwnersForSaveTests.cs:52-64) every aura def carries the FIRST owner's attributes/level. Lawn aura value therefore still disagrees with sheet/battle for any actor that is not first in OwnersForSave (and even for the aura carrier if the first owner is an aura-less ActiveBound specimen). The new test proves only a hand-built single-owner Build, not the production union: AuraContentDeliveryTests.cs:88-97,134-151."
  ],
  "p2": [
    "Stale XML doc left by the ProjectStanding fix: ActorSheetProjection.cs:468-476 still describes the residual loop as skipping only equip:/tree prefix atoms; the code now skips every carried SourceId (ActorSheetProjection.cs:486-499).",
    "Stale XML docs left by the aura fix: AtomPushService.cs:141,202-204 reference the non-existent AuraMagnitude.ReferenceChannelValue and describe a fixed 'structural reference/full share' value; the code now computes actor attributes via AuraMagnitude.ChannelValueForAura (AtomPushService.cs:210-243)."
  ]
}
```

## Review

**Correct**

- **CP2 P1 (Standing double count) is properly fixed.** `ActorSheetProjection.ProjectStanding` builds `carriedSources` from the actual bound atoms and skips any Hub contribution whose `SourceId` is already carried (`ActorSheetProjection.cs:486-499`). This generalizes past the old two-prefix allowlist (`equip:`/`tree.`) to `insert:`, `combo:`, `species-magnitude:` and `aura:`.
  - The suppression is exact, not a guess: for every carried family the Hub contribution source is the *same* `BoundDerivedAtom` list — `UniqueActorHubCompose.cs` BoundAtoms delegate (`EquippedBoundAtoms.DerivedFromStore` + `TreeBoundAtoms.ForPlayer`) → `AtomDerivedSubsystem.ContributeDerived` passes `atom.SourceId` verbatim (`AtomDerivedSubsystem.cs:53-64`). No other subsystem mints `equip:`/`insert:`/`combo:`/`species-magnitude:`/`aura:`/`tree.` ids (grep of `ContributionSourceIds.*` and `new DerivedModifier` in `Subsystems/`).
  - Both `DerivedFromStore` calls (Hub built at `ActorSheetProjection.cs:36`, `ProjectStanding` bound list at `ActorSheetProjection.cs:484-486`) read identical deterministic state; the only write between them is `EnsureUniqueActorAttributes` (attributes only).
  - No residual double count found for any other Hub family: `attribute:`, `trait:`, `rpg.star-loyalty`, species layers, etc. are not in `bound` and are still priced once as residuals. `combat.power.omni`/`combat.power.fire` membership filtering still runs once on the combined list (`ActorSheetProjection.cs:505-507`).

- **CP2B P1-1 (Standing aura/species double price) is fixed** for the sheet projection by the same mechanism (`ActorSheetProjection.cs:490-499`).

- **Aura formula parity is exact when an actor owner is resolved.** `AuraChannelReferenceValue` uses `GetUniqueActorAttributes ?? CharacterAttributeSheetEngine.Create`, `(int)Math.Max(1, actor.Level)`, and `AuraMagnitude.ChannelValueForAura` (`AtomPushService.cs:226-239`), which is arithmetically identical to `AuraContributionReader.BoundAtomsFor` → `AuraMagnitude.ChannelValue` (`AuraContributionReader.cs:40-50`; `AuraMagnitude.cs:57-66`): same rung, same absolute attribute score, same even split.

- **The new Standing tests are non-vacuous and prove exact single pricing.**
  - `Active_aura_is_priced_exactly_once_in_Standing` (`ProjectStandingTests.cs:475-497`): level 1 → rung 7 (k=5359, `data/tuning/aura.v1.json:26`), Might perScoreMilli 1000 (`data/tuning/aura-content.v1.json:64-65`), base Might score 1 → aura magnitude 5, so a double price would exceed `expected.Offense` and fail. The test computes `expected` from `AuraMagnitude.ComputeForAura` (not from sheet output), and a suppressed/zero value would also fail.
  - `Species_magnitude_binding_is_priced_exactly_once_in_Standing` (`ProjectStandingTests.cs:498-526`): binds a 250-atom `species-magnitude:` container and asserts the Standing Offense delta equals the price of exactly one 250 atom; available both to bound atom pricing and to the Hub contribution before the fix, so it would fail pre-fix.

**Finding: P1 — CP2B P1-2 is only fixed for single-owner pushes; the production lawn union still prices every aura from the first UniqueActor owner**

- Location: `gk-core/src/FusionRpg.Server/AtomPushService.cs:144-153` (plus `AtomPushService.cs:49-61`, `:379-386`).
- Mechanism:
  - `BuildExternalRefs(owners)` ignores which actor owns the atom and returns `AuraChannelReferenceValue(_store, actorOwner.Key, auraId, channel)` where `actorOwner = owners.FirstOrDefault(o => o.Kind == OwnerKind.UniqueActor && …)` (`AtomPushService.cs:150-152`). `TryAuraMagnitudeRef` IDs carry only aura id + channel (`AtomPushService.cs:188-199`); no owner identity exists in the ref id.
  - `AtomCompiler.ResolvedParams` resolves `spec.ExternalRef` once per member into the group action params (`AtomCompiler.cs:645-655`), and `EmitDefAndGrant` emits ONE def whose action params carry that baked number plus one grant per owner (`AtomCompiler.cs:173-190`, `:253`). `OwnerKeysFor` exists precisely because the def is shared (`AtomCompiler.cs:290-313`).
  - Therefore in a push that includes ≥2 `OwnerKind.UniqueActor` owners, every aura def on the wire carries the first owner's attribute-derived value; all grants referencing that def apply the same number.
- Reachability (production path, not hypothetical):
  - Lawn Hello: `RpgHub.BuildApplyCommand` builds `OwnersForSave` + `Build(owners, Lawn)` (`RpgHub.cs:162-171`).
  - Mid-session re-push (aura enable/disable via `AuraBindingProducer.SyncAsync` → `PushAtomUnionAsync`): `UniqueActorService.cs:264-265`.
  - `OwnersForSave` returns Player plus every `ActiveBound` specimen across every empire in the save (`AtomPushService.cs:49-61`), explicitly proven to include another empire's specimen (`AtomPushServiceOwnersForSaveTests.cs:52-64`). Ordering is storage order, so the first UniqueActor is arbitrary and need not be the aura carrier.
  - Concrete failing case: actor A (ActiveBound, Might 1) and actor B (ActiveBound, Might 5, active Might aura). Push resolves `aura.magnitude.Might.combat.power.omni` from A → 5, so B's lawn aura grant applies 5 instead of sheet/battle's 27 (5·k/1e6 rounding: 5359·5·1000/1e6 = 26.795 → 27). Sheet (`ActorAuraContributions.cs:13-31`) and battle (`WebMatchService.cs:684-697`, `EquippedBoundAtoms.cs:162-171`) both compute per-actor, so the lawn still disagrees with them.
  - Also when actors hold different auras (A Might, B Fortitude), B's Fortitude value is computed from A's Composure score since `actorOwner` is unrelated to the aura's owner.
- Why the new test does not catch this: `AuraContentDeliveryTests.cs:88-97` builds with one scope `new OwnerScope(OwnerKind.UniqueActor, _actorId)`; `Lawn_aura_value_uses_the_actor_absolute_attribute_score_not_a_fixed_base` (`AuraContentDeliveryTests.cs:134-151`) only asserts that single-owner push. It never calls `AtomPushService.OwnersForSave`/the union path that the server actually sends.
- Smallest viable fix direction: resolve aura magnitude per aura-owning actor rather than per `owners` list — either (a) qualify `aura.magnitude.*` refs with the owning actor (or pass the atom's owner key into `externalRefs` in `AtomCompiler`), or (b) compile aura atoms in a per-owner compile (same shape as `ownerLevel`/`OwnerElements`, which carry a named scope limit at `AtomPushService.cs:254-283`). Adding a regression that builds the union (`OwnersForSave`) with two ActiveBound actors of different scores and asserts each actor's grant/value is from its own score is required to close P1-2.

**Merge verdict: BLOCK** (one P1 remains: CP2B P1-2 is closed only for single-owner pushes; the production lawn union still prices auras from the first UniqueActor owner. CP2 P1 and CP2B P1-1 are verified fixed in authoritative source; no P0 and no other new P1 found.)
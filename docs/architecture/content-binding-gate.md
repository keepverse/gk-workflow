# Content-binding gate (AE-6.1–AE-6.4)

**Status:** Built 2026-12-30. Registry: `gk-core/data/tuning/content-binding-registry.v1.json`.
Validator: `gk-core/scripts/lib/content_bindings.py` + `gk-core/scripts/check-content-bindings.py`;
enforced by guard rule **content-binding** in `gk-core/scripts/guard-actor-hub.py` (run by
`verify-change.py`/CI with the other actor-hub guard rules).

## Contract

Every content kind declares one row in the registry:

| Field | Meaning |
|---|---|
| `kind` | closed required kinds: species, trait, element, item, action, aura, passive, effect-status, preset, absolute-attribute |
| `producer` | canonical source/seed/catalog that produces the rows |
| `bindingRecord` | durable record that binds produced content to a `UniqueActor` instance (creation/profile/assignment/grant/tree/aura/live state) |
| `actorPath` | the resolved actor path from `UniqueActor.InstanceId` to the consumed value |
| `sheetSurface` | the `/api/actors/{id}/sheet` section where the character shows it |
| `runtimeConsumer` | the ActorHub subsystem / battle / runtime consumer that prices or acts on it |
| `paths` | existing source/content paths (relative to workspace root) |
| `evidenceTests` | existing producer→actor→sheet→runtime test files |

`absoluteAttributes` in the registry must equal the canonical `attributes` rows (id, posture,
labelKey) of `gk-core/data/tuning/character-attributes.v1.json` in order; Studio `rpg-engine`
parses the twelve scores from the projection and keeps no second id vocabulary. Retired
`gk-data/packs/keepverse/content/sheet/*` vocabulary is forbidden.

## Gate behaviour

`python gk-core/scripts/check-content-bindings.py` (or `guard-actor-hub.py`) fails naming the kind
and missing field when:

- a required kind is absent or duplicated;
- any producer/bindingRecord/actorPath/sheetSurface/runtimeConsumer/evidenceTests/paths is missing
  or empty (an **unbound generated kind**);
- a declared source/content/evidence path does not exist;
- the attribute vocabulary differs from canonical tuning or a retired duplicate vocabulary exists.

The live tree passes (`CONTENT-BINDING GATE OK`); fixture tests in
`tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs` assert an unbound kind and vocabulary mismatch
fail by name.

## Seedsmith spec / `content_completeness`

`content_completeness` stays a **missing-field metric only** (`Content/FieldMissing`,
`Content/FieldStale`, language contamination) — it does not prove that generated content reaches a
character. For any new generated kind, seedsmith/import must add a registry row (and producer→
actor→sheet→runtime test) before the kind is considered deliverable; the binding gate fails the
default tree until that row exists and its paths/tests resolve. New-kind migration rule: author
content + binding record + actor path + sheet projection + runtime consumer + evidence test, then
register the row; unbound content is a gate failure, never a warning.

## Wired kinds verified by existing tests

- species — `SpeciesLayerPathTests`; trait — `ProjectStandingTests.Trait_is_read_time…`;
  element — `AuraDerivedEndpointsTests` + `ElementalResolverTests`; item/action — `BuildSquadEquippedActionsTests` + `ProjectStandingTests`;
  aura — `AuraContentDeliveryTests` + `WebMatchAuraDeliveryTests`;
  passive — `ProjectStandingTests` + `PassiveTreeEndpointsTests` (TreeBoundAtoms); effect-status — `ActorSheetHotLiveStateTests`;
  preset/absolute-attribute — `CharacterCreationEndpointsTests` + `CharacterCreationTests` +
  `AbsoluteAttributesSubsystemTests` (all 12 attributes move a registered channel).

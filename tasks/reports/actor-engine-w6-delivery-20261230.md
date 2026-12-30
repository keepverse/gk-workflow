# W6 delivery evidence — content binding gate & wiring

**Date:** 2026-12-30. **Scope:** AE-6.1–AE-6.4.

## AE-6.1 registry + contract
- `gk-core/data/tuning/content-binding-registry.v1.json` (profile keepverse v1) lists all ten required kinds: species, trait, element, item, action, aura, passive, effect-status, preset, absolute-attribute. Each row declares `producer`, `bindingRecord`, `actorPath`, `sheetSurface`, `runtimeConsumer`, `paths` (existing content/source), `evidenceTests` (existing tests).
- Validator `gk-core/scripts/lib/content_bindings.py`; CLI `gk-core/scripts/check-content-bindings.py` (human or `--json`, exit 1 naming every missing kind/field/path/vocabulary error).
- Docs: `docs/architecture/content-binding-gate.md`; seedsmith spec `docs/architecture/seedsmith-content-standard/spec-content-binding.md` + map link; `content_completeness` explicitly restated as missing-field only; new-kind migration rule written.

## AE-6.2 wired kinds evidence
- Absolute attributes: `AbsoluteAttributesSubsystem.ChannelMap` has all 12 with registered channels; `AbsoluteAttributesSubsystemTests` asserts all twelve move a channel (Might/Fortitude/Vigor/Onslaught/Agility/Composure/Pierce/Focus/Bulwark/Retribution/Precision/Ferocity; no silent attribute).
- Traits read-time + sheet+standing: `ProjectStandingTests.Trait_is_read_time…`; species layers: `SpeciesLayerPathTests`; items/actions: `BuildSquadEquippedActionsTests`; auras: `AuraContentDeliveryTests` + `WebMatchAuraDeliveryTests`; passive trees: `TreeBoundAtoms`/`ProjectStandingTests`/sheet paths; live statuses: `ActorSheetHotLiveStateTests`; presets/creation attributes/gear: `CharacterCreationEndpointsTests` + `CharacterCreationTests`. All listed in registry evidence.

## AE-6.3 one vocabulary
- Canonical `character-attributes.v1.json` carries the twelve attribute definitions (id/posture/labelKey); registry `absoluteAttributes` equals them in order; validator rejects mismatch.
- Studio `rpg-engine/src/keepverse/sheet-contract.ts` removed duplicated `KEEPVERSE_ATTRIBUTE_IDS` vocabulary; parser reads exactly twelve unique non-empty score ids from the canonical projection and preserves order; engine tests 91/91.
- Retired `gk-data/packs/keepverse/content/sheet` vocabulary deleted; R12/R13 forbid duplicate vocabulary.

## AE-6.4 gate integration
- Guard rule `content-binding` (R13) in `scripts/guard-actor-hub.py` calls the validator; `scripts/verification-boundaries.v1.json` owner `content-binding-registry` maps registry/canonical/script/test paths to `actor-hub` guard (`verify-change.py --plan-only --paths data/tuning/content-binding-registry.v1.json` selects guard `actor-hub`); CI `run_guards.py --tier ci` executes gating guards including actor-hub.
- Negative fixtures in `tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs`: unbound `species` missing `runtimeConsumer` and vocabulary mismatch fail `content-binding` naming the kind/field; R12 retired-sheet fixtures too. Guard suite **8/8**, CLI `ACTOR-HUB GUARD OK`, gate `CONTENT-BINDING GATE OK`.
- Owners/migration rules documented in `content-binding-gate.md` + seedsmith spec.

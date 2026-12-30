# Seedsmith spec — content binding coverage

**Status:** Built 2026-12-30 (AE-6.1/6.4). Companion to the missing-field completeness specs.

## Metric split

- `Content/FieldMissing`, `Content/FieldStale`, language contamination: **missing-field only**. They
  say authored/generated rows have their schema fields; they do NOT claim the content reaches a
  character.
- **Content binding coverage** (Keepverse gate): each generated content kind (species, trait,
  element, item, action, aura, passive, effect-status, preset, absolute-attribute) must be listed
  in `gk-core/data/tuning/content-binding-registry.v1.json` with producer → binding record → actor
  path → sheet surface → runtime consumer, existing source/content/evidence paths, and a
  producer→actor→sheet→runtime test. An unbound generated kind is a gate failure naming the kind
  and missing field (`gk-core/scripts/check-content-bindings.py`; guard rule `content-binding`).
- Seedsmith report must not mark a generated kind deliverable until the binding row passes; report
  findings for unbound kinds are failures, not warnings.

## New kind migration rule

1. Author schema/content and canonical seed.
2. Add the durable binding record and actor path.
3. Project it on `GET /api/actors/{id}/sheet`.
4. Add runtime consumer (ActorHub subsystem / battle) and a producer→actor→sheet→runtime test.
5. Add the registry row; run the binding gate.
6. If the concept is a number, extend `character-attributes.v1.json` + registry `absoluteAttributes`
   together (one vocabulary); never add a Studio/pack duplicate attribute list.

See [content-binding-gate.md](../content-binding-gate.md).

{
  "checkpoint": "CP6-Reaudit",
  "verdict": "PASS WITH NOTES",
  "p0": [],
  "p1": [],
  "p2": [
    {
      "id": "CP6-RE-P2-1",
      "title": "Architecture gate-status line still says 'to build' although the fixes report claims it was changed to built; gate doc evidence list is aligned",
      "location": "D:/Works/source/Keepverse/docs/architecture/character-universal-architecture.md:281-284; D:/Works/source/Keepverse/tasks/reports/actor-engine-cp6-fixes-20261230.md:10; docs/architecture/content-binding-gate.md:55-59",
      "evidence": "character-universal-architecture.md:281 still reads '**Gate status: to build (W6 AE-6.1/6.4).**' and :282-284 then describe the content-binding gate as existing and covering producer→actor→sheet→runtime binding. The fixes report line 10 says the stale architecture 'to build' line was fixed to built 2026-12-30, but the source line is unchanged. content-binding-gate.md:55-59 was aligned to the corrected registry evidence rows (trait -> ProjectStandingTests.Trait_is_read_time at ProjectStandingTests.cs:110; passive -> ProjectStandingTests + PassiveTreeEndpointsTests).",
      "smallest_fix": "Reword character-universal-architecture.md:281-284 to 'Gate status: built (W6 AE-6.1/6.4, content-binding gate 2026-12-30)' and fix the sentence grammar; optionally update tasks/actor-engine-todo.md:172."
    },
    {
      "id": "CP6-RE-P2-2",
      "title": "Passive row evidence is now truthful to real test files but still lacks a sheet-level tree-atom assertion",
      "location": "gk-core/data/tuning/content-binding-registry.v1.json:165-178; gk-core/tests/FusionRpg.Server.Tests/ProjectStandingTests.cs:374-377; gk-core/tests/FusionRpg.Server.Tests/PassiveTreeEndpointsTests.cs:483-506",
      "evidence": "The passive row now cites ProjectStandingTests.cs + PassiveTreeEndpointsTests.cs (the false ActorSheetHotLiveStateTests citation is gone). PassiveTreeEndpointsTests:483-506 proves the bound-atoms wire equals TreeBoundAtoms.ForPlayer using a real stat.derived tree atom; ProjectStandingTests:377 only asserts NotNull(sheet.Paths.Trees). No test asserts a bound tree atom reaches sheet.Paths.Trees or sheet.Derived, so the contract phrase 'producer→actor→sheet→runtime test' is only partially exercised for the sheet surface.",
      "smallest_fix": "Add one sheet-Derived assertion from a real tree atom in ProjectStandingTests or PassiveTreeEndpointsTests, or state the weaker sheet proof in the registry."
    },
    {
      "id": "CP6-RE-P2-3",
      "title": "Acknowledged remaining P2 validator weaknesses remain unchanged",
      "location": "gk-core/scripts/lib/content_bindings.py:18-22,25-28,111-118; gk-core/scripts/guard-actor-hub.py:633-635",
      "evidence": "REQUIRED_KINDS is still the static 10-kind tuple (:18-21); resolve_workspace still hand-rolls core_root.parent when the dir is gk-core (:25-28); the duplicate-vocabulary rglob is now scoped to workspace/gk-data (:114-118) as recommended but still assumes the workspace layout; R13 skips only when a real RpgStore.cs is absent AND registry and canonical are both absent (:633-635), and gk-core/src/FusionRpg.Data/Sqlite/RpgStore.cs exists so the real-tree run always validates. The missing-both fixture is still absent from ActorHubGuardTests.cs:174-198.",
      "smallest_fix": "Follow-up only: derive/validate REQUIRED_KINDS from seed kinds, use the shared keepverse_roots workspace helper, and add a missing-both negative fixture."
    },
    {
      "id": "CP6-RE-P2-4",
      "title": "Verified fixes by static inspection; guard tests and CLIs were not executed",
      "location": "gk-core/tests/FusionRpg.Guard.Tests/ActorHubGuardTests.cs:9,22,48,55,80,107,135,174; gk-core/scripts/check-content-bindings.py; gk-core/scripts/guard-actor-hub.py:627-645; gk-core/scripts/guard-verification-boundaries.py:1109-1150; gk-core/scripts/verify-change.py:835-916; gk-core/scripts/verification-boundaries.v1.json:7282-7298",
      "evidence": "Static verification confirms: (1) all registry evidenceTests/paths exist and match the claims — passive paths gk-data/packs/fusion/data/seed/passive-tree/identity, Server/TreeBoundAtoms.cs, PassiveTree/Resolve/TreeAtomSource.cs; element AuraDerivedEndpointsTests.cs:323-325 (ElementTyping) + Core.Tests/Combat/ElementalResolverTests.cs + Combat/Element/ElementalResolver.cs; trait ProjectStandingTests.cs:110-206 + Battle/TraitAtomSource.cs + Stats/Derived/Subsystems/BattleTraitSubsystem.cs + Creatures/CreatureTraitCatalog.cs; item/action ProjectStandingTests.cs:362-372 (Equipment/Actions); absoluteAttributes equals canonical character-attributes.v1.json; no gk-data attributes.v1.json and no gk-data/packs/keepverse/content/sheet, so duplicate/retired checks are clean. (2) R13 on real gk-core runs validate because RpgStore.cs exists (guard-actor-hub.py:633). (3) verification-boundaries.v1.json:7290-7292 maps character-xp.v*.json, character-presets.v*.json, aura-content.v*.json alongside :7285-7286 exact paths; wildcard grammar is legal, no collision with existing patterns (only tuning-aura :4250 and no character-* pattern), derived level 'module' matches stored level because guards ['actor-hub'] exists in enforcement-registry.v1.json:39-45; resolve_owner gives one owner for exact and wildcard paths, so plan-only stays valid. (4) ActorHubGuardTests has 8 [Fact] tests. (5) R13 skips on the no-RpgStore/no-registry fixture used by test_guard_actor_hub.py, so its measured 11-finding contract is unaffected.",
      "smallest_fix": "Supervisor must run: ActorHubGuardTests (8/8), `python gk-core/scripts/check-content-bindings.py`, `python gk-core/scripts/guard-actor-hub.py --root gk-core`, `python gk-core/scripts/guard-verification-boundaries.py` (full walk), `python gk-core/scripts/verify-change.py --plan-only --allow-unscoped --paths data/tuning/content-binding-registry.v1.json data/tuning/character-xp.v1.json`, and the affected dotnet test projects. These were not executed in this read-only audit."
    }
  ]
}
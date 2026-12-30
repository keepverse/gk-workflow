# Actor Engine audit closure matrix (2026-12-30)

Source audit: [character-universal-audit-20261230.md](character-universal-audit-20261230.md). Decisions Q1–Q5 all owner-decided 2026-12-30 and implemented; CP2A/CP2/CP2B/CP3/CP4/CP5/CP6 each closed P1s through re-audit (final verdicts PASS WITH NOTES, no P0/P1). Evidence paths are under `tasks/reports/` and `gk-core`/`gk-web`/Studio tests.

| Finding | Status | Closure evidence |
|---|---|---|
| **A1** trait/species bindings misattributed as equip | fixed | `AtomBindingSources` (`Trait`, `SpeciesMagnitude`, `Aura`, `TitlePrefix`), `EquippedBoundAtoms` filters source family; `ProjectStandingTests` trait/species/aura exact-once label tests; CP2B final re-audit |
| **A2** one read model not running; tabs bypass | fixed | `ActorSheetDto` sections + `ActorSheetProjection`; all W3 tabs consume `sheet` props; web tests 532; CP3 final |
| **A3** no `/sheet` cache invalidation | fixed | `invalidateActorSheet` wired to mutations/hub handlers; `actorSheetInvalidation.test.tsx`, `hub-provider.test.tsx`; AE-2.5 |
| **A4** `UniqueActorHubCompose` god class | fixed | `ActorSheetProjection` owns ProjectSheet/Standing/ResourcePools/HotLive/FindSurface; single provider/profile per projection; AE-2.3 |
| **A5** per-host pending adapters | fixed | `adaptActor`/`adaptCommanderSheet` wire-identity only; `contractGuard` Guard 3; AE-3.6 |
| **B1** Elements tab permanent pending | fixed | `ElementsTab` uses `sheet.elementTyping`; W3 tests; CP3 |
| **B2** stale Kit placeholder copy | fixed | placeholder copy removed; `KitTab` equipment/slots from sheet; AE-3.3; CP3 |
| **B3** Status catalog-only placeholder | fixed | `StatusTab` reads `sheet.liveStatuses`; explicit "Mastery unavailable" designed state; AE-3.1 |
| **B4** header missing species/elements | fixed | `ActorSummarize` species/rarity/element/context from sheet; `ActorSummarize.test.tsx`; AE-3.2 |
| **B5** dead Release/Deploy footer | fixed | replaced by close (`actor-panel-close`); actorLadder tests; AE-3.3 |
| **B6** dead commander location/legion rows | fixed | honest "Not placed on the lawn"/"No legion assigned"; AE-3.3 |
| **B7** roster unresolved names copy | fixed | `CreaturesLayer` reads `useCreatureRoster` + opens `ActorSheetStandalone`; AE-3.5 |
| **B8** W1 router-free test | fixed | `ActorSheetStandalone.test.tsx` NoRouter case; AE-1.2 |
| **C1** traits reach no sheet | fixed | Q4 read-time `BattleTraitSubsystem` + `ActorSheetDto.Traits`; `ProjectStandingTests.Trait_is_read_time…`; AE-2.2 |
| **C2** twelve ids two meanings / rules collide | fixed | Q1 absolute attributes canonical (`CharacterAttributes`, `character-attributes.v1.json`, XP, HP 20+2×Vigor, slope 11, points 12+3×(L−1)); `AbsoluteAttributesSubsystemTests` 7, `AbsoluteAttributesBattleTests`; AE-2A.1–4 |
| **C3** loader deletion breaks kept world/bag | fixed | AE-5.1 split world+loot loader no content/sheet; `StudioWorldEngineTests`/`StudioBagEngineTests`/`StudioWorldBagStoreTests`/Endpoints pass; CP5 re-audit |
| **C4** server v3 vs web v2 catalog | fixed | web `actorSurfaceCatalog.ts` imports derived v3; versionStamp parity test; AE-2.6 |
| **C5** content-binding gate missing | fixed | W6 registry 10 kinds + validator + guard R13 + verification-boundaries owner; `check-content-bindings.py` OK, `ActorHubGuardTests` 8/8; CP6 re-audit PASS WITH NOTES |
| **C6** preset content no consumer | fixed | `CharacterCreation` + `character-presets.v1.json` (pc-default/veteran/npc); `/api/characters` + session apply; real E2E W7 records; AE-4.1/4.2 |
| **C7** aura runtime player-owned on creature tab | fixed | Q2 actor-owned persisted state/gate; legacy player cache/route retired; `AuraContentDeliveryTests`/`AuraRuntimeEndpointsTests`; AE-2B.1–5 |
| **D1** binding rule/target mixed | fixed | §3.3/§6 built/target columns + gate status built; AE-0.6/W6 |
| **D2** stale file-layout catalog names | fixed | v3/v2 names recorded; AE-0.6 |
| **D3** three id grammars no owner | fixed | Q3 `ActorRefs.Normalize`/`RequireNormalized`; `AuraDerivedEndpointsTests` 12; AE-2.7 |
| **D4** tool lacks named capability | fixed | W6 binding gate + seedsmith spec restates `content_completeness` missing-field only; CP6 |
| **D5** no character registry table/module | fixed | Q3 `rpg_studio_session_actor` owned by `RpgStore`, `StudioSessionActorEndpoints`; real W7 Studio E2E reopen same actor; AE-4.3 |
| **D6** deletion list vs kept world/bag | fixed | AE-5.1 loader split before AE-5.2 deletion; world/bag tests + W7 E2E |
| **D7** Studio second actor contract/fabrication | fixed | AE-4.4 unified `/api/actors/{id}/sheet` client/projection/game-view; no fabricated fields; rpg-engine 91/91; W7 E2E |
| **Q1** number model | decided+built | absolute twelve attributes/slope 11/HP/XP/points; W2A/W4/W7 evidence |
| **Q2** aura design | decided+built | data-driven aura-content.v1.json, actor-owned state, one ActorHub delivery, absolute magnitude, gate/UI; W2B |
| **Q3** session binding + id normaliser | decided+built | `rpg_studio_session_actor` + `ActorRefs.Normalize`; AE-2.7/4.3 |
| **Q4** traits read-time | decided+built | AE-2.2; trait rows on sheet/standing |
| **Q5** web catalog v3 | decided+built | AE-2.6; parity/versionStamp tests |

**Open P2/notes tracked in `tasks/actor-engine-todo.md`:** item gear legacy `stat.modify atk` atom mod visibility; embedded iframe hub polling fallback; dead Studio shell-controller create/allocate RPC; split pack namespace rename; creation post-commit atomicity; latent rpg-ui adapter defaults/inventory display constants; new-kind discovery beyond static registry list; passive sheet-level tree-atom assertion; baseline unrelated test failures.

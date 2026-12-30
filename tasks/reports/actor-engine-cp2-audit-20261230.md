# Independent audit — CP2 wave gate

**Date:** 2026-12-30. **Verdict:** BLOCK (P1 fixes landed; re-audit requested).

---

## Review

```json
{
  "checkpoint": "CP2",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    "ActorSheetProjection.ProjectStanding double-counts source families that EquippedBoundAtoms.DerivedFromStore now already carries (species-magnitude — W2 AE-2.1; aura — W2B AE-2B.3; plus pre-existing insert:/combo:): residual loop skips only equip: and tree., so Standing (Offered/etc. on /sheet) prices those contributions twice"
  ],
  "p2": [
    "actor-engine-todo.md task headings (AE-2.1/2.5/2.6/2.7 still 'ready'; AE-2.4/2.8 still 'blocked') and top 'State as of' paragraph contradict the completed Current-state table",
    "AE-2.1 verification (task Status + Verification log) cites a test name that does not exist: ProjectStandingTests.Deployed_trait_binding_is_attributed_trait_on_sheet_and_standing_never_equip",
    "Verification log has no full Server suite entry for W2/W2B; only untracked .tmp-server-w2b.log (918/919, baseline PassiveTree fail) proves it",
    ".tmp-guard.log is stale (11 fails incl. CommanderPoolTransport/PowerGuard/BattleResponsibility that docs claim pass and source supports); rerun Guard.Tests and record",
    "architecture §3.3 Identity row claims phase/roleLabel/level/xp/xpToNext; ActorIdentitySectionDto lacks them (present only at ActorSheetDto flat + Progression)",
    "ActorRefs.Normalize has no production caller yet (tests only); CommanderEndpoints.cs:115-119 still slices UniqueCommanderSource.UniquePrefix manually (W3 AE-3.4 must wire it, ideally reuse Normalize)",
    "ProjectAttributes duplicates the budget formula already in CharacterAttributeSheetEngine.Create (CharacterAttributes.cs:132) — two copies of 12+3×(L−1)",
    "GET /sheet still read-or-seeds attributes (EnsureUniqueActorAttributes write during a read) — carried CP2A P2, still open",
    "Projection calls EquippedBoundAtoms.DerivedFromStore + TreeBoundAtoms twice per read (Build's BoundAtoms lambda and ProjectStanding)",
    "Stale doc comments left by W2B retirement: WebMatchService.cs:714-736 (dangling ActiveCommanderAura/AuraRuntimeEndpoints.ActiveRuntime block above Synthetic()), AuraCatalogEndpoints.cs:10, Program.cs:1451-1454",
    "ActorEquipmentSectionDto.ModsJson still surfaces the legacy persisted rpg_unique_stat_mods blob alongside Hub-composed Mods (two item-mod representations on the read model)"
  ]
}
```

### Correct (verified in source)

**AE-2.1 attribution**
- `EquippedBoundAtoms.cs:36-45` — `IsEquipSource` accepts only `unique-equip`, `equip-assign`, `title:` prefix; `CollectInputsFromStore` skips `creature-trait` entirely (`:60-62`), routes `creature-magnitude` with `SourceIdOverride = ContributionSourceIds.SpeciesMagnitude(id)` (`:73-82`) and a "species" role. `EquipAtomSource.MintSourceId` honors the override (`EquipAtomSource.cs:225-236`), so species never mint `equip:`.
- `RpgStore.Items.cs:897-903` — `ApplyEquipProjection` restricts `existing` and new rows to `AtomBindingSources.EquipAssign`; it no longer withdraws trait/species/title/unique-equip bindings.
- `ContributionSourceIds.cs:92-99,216-222` — `trait:{id}`, `species-magnitude:{id}`, `aura:{id}` grammar + fiction labels (`Trait · …`, `Species magnitude · …`, `Aura · …`).
- Tests: `ProjectStandingTests.cs:109-210` (species-magnitude attributed `species-magnitude:{species}`, never `equip:`; deployed trait single contribution; squad `BoundAtoms` excludes `trait:`); `TraitSourceLabelTests.cs` (`trait:critical-hunter`, Flat 150).

**AE-2.2 traits read-time**
- `UniqueActorHubCompose.cs:118-126` — `hub.Register(new BattleTraitSubsystem(TraitAtomSource.Shipped(), _ => profile?.TraitIds …))` registered in `Build` independent of deploy.
- `ActorSheetProjection.cs:380-410` — `ProjectTraits` builds rows from `profile.TraitIds` + `CreatureTraitCatalog` + same `TraitAtomSource`; `ActorTraitDto` at `ActorSheetDtos.cs:93-99`; `Identity.Traits` (`:116`) and flat `Traits` (`:263`).
- `EquippedBoundAtoms.cs:60-62` — deploy `creature-trait` bindings no longer read → no double count.
- Test: `ProjectStandingTests.cs:109-171` (mint-only row/contribution/Standing, deployed single contribution).

**AE-2.3 extraction**
- New `ActorSheetProjection.cs` owns `ProjectSheet`, `ProjectStanding`, `ProjectResourcePools`, `ProjectHotLive`, `FindSurface`; `UniqueActorHubCompose.Build` remains the compose entry with an internal shared `ServerPowerIndexProvider`+profile overload (`UniqueActorHubCompose.cs:2736` region), one provider + one `GetCreatureProfile` per projection (`ActorSheetProjection.cs:34-35`).
- No moved-method callers: `ActorSheetProjection.ProjectSheet` is the only external reference (`AuraDerivedEndpoints.cs:70`, `DerivedAuditActor.cs:74`, tests); no `UniqueActorHubCompose.Project*` matches.
- `GrantUniqueActorXp` removed (zero hits); tests drive `AwardUniqueActorXp` (`ProjectStandingTests.cs:303`). `ResolveAptitudeAllocation` removed.

**AE-2.4 full read model**
- `ActorSheetDtos.cs:101-283` — Identity (rarity/rank/rankDisplayName/variant/origin/star/promoted/traits/elements), Progression (level/xp/xpToNext/HP/unspent), Attributes (base/creation/pointsPerLevel/total/unspent/12 scores), Equipment (slots/refs/container/modsJson/mods/loadout), Actions (`ActionLoadout`), Paths (species + tree summary), Roles (roleLabel/commander/context). `ActorSheetProjection.cs:66-208` fills them from aggregate/Hub/absolute store; `ActorActionLoadout.cs:15` shared with `WebMatchService.cs:708`. Test `ProjectStandingTests.cs:283-384`.

**AE-2.5 invalidation**
- `keys.ts:43` `actorSheet`; `invalidate.ts:23-31` one helper; wired in `mutations.ts:268,283,314,358,461` (incl. `invalidateUniqueActors` → XP/equip put/clear), `action.ts:61,74`, `aura.ts:273,290`, `items.ts:508,596`, hub signals `hub-provider.tsx:159,181,213,225,230`. `useActorSheet` uses the same key (`aura.ts:250-255`). Tests `actorSheetInvalidation.test.tsx` (open-sheet refetch), `invalidate.test.ts`. Note: the XP assertion in `actorSheetInvalidation.test.tsx` is satisfied via `invalidateUniqueActors` (`mutations.ts:461`), not a direct call — it is wired.

**AE-2.6 catalog v3**
- `actorSurfaceCatalog.ts:12` imports `derived-stat-catalog.v3.json`; `versionStamp` format matched exactly to `ActorSurfaceCatalogHub.cs:206-212` (aptitude|derived|status|resource|element|sheet). `derived-stat-catalog.v3.json` has no `progression.bonus.atk` (only v2 line 785 has it).
- Tests: `actorSurfaceCatalog.test.ts` (families mirror v3, retired family absent, versionStamp), `ActorSurfaceEndpointsTests.cs:192-216` (server parity). Server boots v3 at `Program.cs:101-102`.

**AE-2.7 id normaliser**
- `ActorRefs.cs:44-108` — `Normalize` resolves `commander:unique:{id}`, `studio:/studio-session:/session:` via `GetStudioSessionActor`, plain id; named refusals `actor_ref.not_normalized/invalid/unknown_scheme/actor_not_found/studio_session_not_bound`. `RequireNormalized` gates `/sheet` & `/derived` (`AuraDerivedEndpoints.cs:22,63`) and `/auras*` (`AuraRuntimeEndpoints.cs:46,73,114`). Bindings in `RpgStore.StudioSessionActors.cs` (`rpg_studio_session_actor`, wired in `RpgStore.cs:1009`). Tests `AuraDerivedEndpointsTests.cs:90-135`, `StudioSessionActorStoreTests.cs`. No FE prefix parsing in gk-web (grep `commander:unique|studio:` empty).

**AE-2.8 aura section (with W2B)**
- `ActorSheetProjection.cs:333-376` — rows from `AuraContentCatalog.All` (authored `data/tuning/aura-content.v1.json`), durable `GetUniqueActorAuraState`, actor `OwnerKind.Entity` loadout, upkeep/scale, state active/equipped-inactive/locked, `OwningGateId` → actor `/auras/enable|disable` (`AuraRuntimeEndpoints.cs:44-145`). No player scope (`OwnerKind.Player` absent from `AuraBindingProducer.cs:51`). `aura-content.v1.json` has `rungByLevel` + authored rows; `Program.cs:367` configures; `AuraMagnitude.cs:14-25` reads absolute score, no share/P(θ). Legacy `/api/aura-runtime` route gone; `ActiveCommanderAura` only in stale doc comment.

**S1–S7 relevant to W2**
- S1 binding table + resolver present; S2 compose gate + GG-49 labels verified; S3 `/sheet` carries all sections; S6 traits read-time; S7 projection extracted and guard `guard-actor-hub.py` R1/R10/R11 reference `ActorSheetProjection`/`AbsoluteAttributesSubsystem`/`aura-actor-owned` (`scripts/guard-actor-hub.py:290-460`).

### Findings

**P1 — Standing double-counts species-magnitude and aura (and pre-existing insert:/combo:)**
- Location: `gk-core/src/FusionRpg.Server/ActorSheetProjection.cs:482-495` (residual loop), with `EquippedBoundAtoms.DerivedFromStore` at `EquippedBoundAtoms.cs:162-172` and the new labels at `EquippedBoundAtoms.cs:73-82` / `ContributionSourceIds.cs:94,98-99,103`.
- Evidence: `ProjectStanding` adds `EquippedBoundAtoms.DerivedFromStore` (now carrying equip + insert + combo + `species-magnitude:` + `aura:` atoms) and `TreeBoundAtoms`, then for every membership-included contribution adds a synthetic atom unless `SourceId` starts with `equip:` or `tree.` (`:491-492`). `AtomDerivedSubsystem.ContributeDerived` emits the same bound atoms with their SourceIds into `DerivedContributionBag` (`AtomDerivedSubsystem.cs:64-66`, `ActorHub.cs:80-86`), and `ActorPowerCache.Compose` sums per channel with no dedupe by source (`ActorPowerCache.cs:70-105`). So for a deployed creature with a species-magnitude binding (channel e.g. `combat.power.omni`) and for any active aura, the contribution is present once as a real bound atom and once as a residual synthetic → Standing (Offense/Survivability/etc. on `/sheet`) prices it twice. Before W2 AE-2.1 the same species-magnitude atom was labelled `equip:` and thus skipped, so this is reachable because of the W2 label change; W2B `aura:{id}` reproduces the same double count. No test catches it: `Equipped_gear_is_priced_exactly_once_in_Standing` only exercises `equip:`; the aura test only asserts `Standing.Offense > before` (`ProjectStandingTests.cs:264-267`), not exact; no species-magnitude Standing assertion exists (grep `Standing.*species`/`Standing.*aura` → none).
- Smallest fix: in `ProjectStanding`, collect the source ids already present in `bound` (equip/insert/combo/species-magnitude/aura/tree) and skip residuals whose `c.SourceId` is already carried (instead of hardcoding two prefixes), or at minimum extend the skip to `insert:`, `combo:`, `species-magnitude:`, `aura:`. Add a regression asserting a species-magnitude (and an active aura) contribution changes Standing by exactly its own price, mirroring `Equipped_gear_is_priced_exactly_once_in_Standing`.

**P2 evidence/record notes (become tasks)**
1. `tasks/actor-engine-todo.md:340,390,409,424,438,453` headings still `ready`/`blocked` while the Current-state table (`:58-74`) says completed; `:8-13` "State as of" paragraph still lists only W1 done and these as "Ready tasks".
2. `tasks/actor-engine-todo.md:356` and Verification log AE-2.1 row (`~:654`) cite `ProjectStandingTests.Deployed_trait_binding_is_attributed_trait_on_sheet_and_standing_never_equip`; no such test exists (covered by `Trait_is_read_time_on_sheet_standing_and_squad_with_no_deploy_double_count`).
3. Full Server run is not in the Verification log; only `gk-core/.tmp-server-w2b.log:5` (918/919) shows the one baseline `PassiveTreeEndpointsTests` failure. Record it.
4. `gk-core/.tmp-guard.log` (11 fails) predates the CP2A fixes: it lists `CommanderPoolTransportGuardTests`, `PowerGuardTests`, `BattleResponsibilityGuardTests` as failing while the docs claim they pass and current source (e.g. `CommanderPoolFor` only in `RpgStore.Aptitudes.cs:400-412`, absent from `WorldTurns.cs`/`UniqueActorHubCompose.cs`/`WebMatchService.cs`) supports the pass. Rerun `dotnet test tests/FusionRpg.Guard.Tests` and record.
5. `docs/architecture/character-universal-architecture.md` §3.3 Identity "built" cell lists phase/roleLabel/level/xp/xpToNext; `ActorIdentitySectionDto` (`ActorSheetDtos.cs:101-117`) lacks them (they exist on `ActorSheetDto` flat + `Progression`).
6. `ActorRefs.Normalize` is used only by tests; `CommanderEndpoints.cs:115-119` still strips `UniqueCommanderSource.UniquePrefix` by hand — wire through `Normalize` in W3 AE-3.4 to avoid a second parser.
7. `ActorSheetProjection.cs:224` duplicates `rules.CreationPoints + rules.PointsPerLevel * Math.Max(0, lvl - 1)` from `CharacterAttributes.cs:132`; consolidate when a rules helper can avoid guard-power G2.
8. Read-or-seed write during GET `/sheet`: `ActorSheetProjection.cs:42` and `UniqueActorHubCompose.cs:42` call `store.EnsureUniqueActorAttributes` (inserts when absent, `RpgStore.UniqueActorAttributes.cs:45`) — carried CP2A concurrency note, still open.
9. `ActorSheetProjection.ProjectSheet` resolves `EquippedBoundAtoms.DerivedFromStore` + `TreeBoundAtoms` twice per projection (`UniqueActorHubCompose.cs:67-72` and `ActorSheetProjection.cs:483-484`).
10. Stale comments after W2B retirement: `WebMatchService.cs:714-736` describes deleted `ActiveCommanderAura`/`AuraRuntimeEndpoints.ActiveRuntime`/`AuraMagnitude.ReferenceChannelValue` above `Synthetic(int i)`; `AuraCatalogEndpoints.cs:10` references `/api/aura-runtime/{playerId}`; `Program.cs:1451-1454` describes the deleted `EquippedBoundAtoms.SourceFromStore` global.
11. `ActorEquipmentSectionDto.ModsJson` (`ActorSheetDtos.cs:161`) still reads `rpg_unique_stat_mods` (`RpgStore.UniqueActors.cs:1552-1580`) alongside composed `Mods` — two equipment-mod representations on the read model; retire with W3/W5.

### Verification status evidence (inspection of logs; no commands run)
- Full Server: `gk-core/.tmp-server-w2b.log:2-5` — Failed 1 / Passed 918 / Total 919; sole failure `FusionRpg.Server.Tests.PassiveTreeEndpointsTests.Post_anOwnedTierOneNodeAfterOpeningTierOne_contributes` (known baseline). Prior `.tmp-server-tests.log` 911/912 same baseline. **No new Server failure attributable to W2/W2B.**
- Fuil Data: `.tmp-data-tests.log` 1956/1958, 2 known `CreatureSpeciesImportCliTests` (baseline).
- Guard: `.tmp-guard.log` 11 failures but appears stale relative to the fixes; must be re-run to confirm (commands for supervisor: `dotnet test tests/FusionRpg.Server.Tests`, `dotnet test tests/FusionRpg.Guard.Tests`, `npx vitest run src/lib/bus src/ui/actor` under `gk-web/web/fusion-rpg-web`).

### Merge verdict
- **BLOCK** — open P1 (Standing double-count of species-magnitude/aura in `ActorSheetProjection.ProjectStanding`). Everything else in W2/W2B verified in source and consistent with S1–S3/S6/S7, with P2 notes above turned into tasks.
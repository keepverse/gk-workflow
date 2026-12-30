# Independent audit — universal character & one ActorSheet

**Date:** 2026-12-30. **Auditor:** independent read-only reviewer subagent, fresh context (no conversation history).
**Target:** `docs/architecture/character-universal-architecture.md`, `docs/architecture/character-universal-plan.md`, the governing decision rows, Studio ADR-0063/0059/0060 and the current code in Keepverse and Studio.
**Scope:** SOLID / design patterns, game design & UX standard, content consistency.
**No files edited.** Source artifact copied verbatim below.

---

## Verdict: **OK with notes**
The recorded target (one `UniqueActor`, one `ActorHub`, one `/sheet`, one `ActorPanel`) is coherent and W1 genuinely ships, but the running code still contains the second character model, three dead placeholder surfaces, one concrete GG-49 misattribution bug, and the plan's deletion list removes the only files that define the PC's creation numbers and that the *kept* world/bag loader requires — fix the P1s and record the numeric-survivor decision before starting W2/W4.

*(All line references below are to the files as they are now. "Recorded" = docs/architecture/character-universal-architecture.md / plan; "Running" = code.)*

---

## Correct
- **One compose gate is real, and shared.** `UniqueActorHubCompose.Build` is the sheet's only Hub (`gk-core/src/FusionRpg.Server/UniqueActorHubCompose.cs:32-117`); `BattleHubCompose` builds through the same `ActorHub` (`FusionRpg.Core/Battle/BattleHubCompose.cs:58-104`); `ProjectSheet` reads `hub.ResolveDerivedWithContributions`, not a private fold (`UniqueActorHubCompose.cs:129-131`). Nothing persists derived values (`ActorSheetDto` has no persistence).
- **W1's claim holds by inspection.** `readStandaloneActorId` reads `?actor=` (`gk-web/.../ui/actor/ActorSheetStandalone.tsx:16-22`), `App.tsx:26-33` mounts the standalone host before `HashRouter`, and `ActorSheetStandalone.test.tsx` has exactly the four cases the plan names (URL read, load+eight tabs, Esc-without-keymap + reopen, empty rung). *Test run needed to confirm 4/4: `npx vitest run src/ui/actor/ActorSheetStandalone.test.tsx` and `npx tsc --noEmit -p tsconfig.json` in `gk-web/web/fusion-rpg-web`.*
- **The tab vocabulary is catalog-driven.** `gk-core/data/tuning/actor-sheet.v1.json` gives eight tabs / order / labels / 15 kit roles; `ActorPanel` iterates `surface.tabs` filtered/sorted (`ActorPanel.tsx:114-126`); `GET /api/catalogs/actor-surface` is a pure read mapped at `ActorSurfaceEndpoints.cs:44`.
- **Draft + confirm + respec honesty is real.** Over-budget Confirm is disabled with the reason (`ActorPanel.tsx:135-174`), leftover is legal, and respec price is quoted before commit (`AptitudesTab.tsx:200-222`).
- **Identity content already from the projection on Condition.** Species name, element badges, phase, pools, shield overlay, standing come from `sheet` (`foldConditionSurfaceVm.ts:56-158, 283-288`), so no client-side maths.
- **Supersession trail is consistent in the docs.** `decisions/presentation.md` marks "Studio named-actor sheet UI" SUPERSEDED and adds "Universal character & one ActorSheet"; `decisions/stats.md` adds "One character read model"; `docs/architecture/studio-sheet-{ui,contract}.md` are marked superseded; Studio ADR-0059 is marked superseded by ADR-0063. `docs/architecture/studio-world-bag-contract.md` carries the actor-identity amendment.
- **The Studio still owns exactly what the plan says it keeps.** `StudioWorldBagEndpoints` / `StudioSheetEndpoints` are distinct route groups; `KeepverseMenuHost.tsx` already embeds Keepverse rather than drawing by default (`shell-pages.tsx:440-443`).

---

## Findings

### A — Architecture / SOLID

**A1 · P1 — Trait and species-magnitude bindings are misattributed as equipment in the one Hub read.**
`EquippedBoundAtoms.InputsFromStore` iterates *every* `OwnerKind.UniqueActor` binding (no `Source` filter) and mints `equip:{slot}:{itemRef}` via `EquipAtomSource` (`EquippedBoundAtoms.cs:29-44, 104-116`; `EquipAtomSource.cs:223-231`; `ContributionSourceIds.cs:29-35`). Trait bindings are written on the same owner with `source: "creature-trait"`, slot = trait id (`RpgStore.UniqueActors.cs:1909-1912`), species magnitude with `"creature-magnitude"` (`:2003-2006`). Once an actor has deployed, its trait atoms appear on `/sheet` (and in `ProjectStanding`, `UniqueActorHubCompose.cs:292-333`) as **"Equip · {traitId} (…)"**, while battle labels the same trait `trait:{id}` (`BattleTraitSubsystem.cs:8-10`). Violates GG-49 FULL attribution and Liskov (same actor, two attribution grammars). *Smallest fix:* filter `binding.Source == "unique-equip"` in `InputsFromStore`, and route trait/magnitude bindings through a dedicated source-id arm (or their own contributor).

**A2 · P1 — The recorded "one read model" is not the running read; four tabs bypass it.**
`ActorSheetDto` carries identity/derived/pools/status/shield/shieldLayers/primary only (`ActorSheetDto.cs:92-117`; `UniqueActorHubCompose.cs:217-253`). Everything else is fetched inside the sheet's own children: `/api/aptitudes/unique/{id}` (`AptitudesTab.tsx:73-76`), `/api/actors/{id}/loadout` + `/api/aura-runtime/{playerId}` (`ActionsTab.tsx:48-55`), `/api/passive-tree/{playerId}` (`PassivesTab.tsx:69-73`), and `DerivedTab` re-queries `/sheet` **and** `/api/actors/{id}/derived` instead of receiving the projection (`DerivedTab.tsx:41-43`). The architecture itself lists "per-tab direct entity fetches bypassing the projection" as forbidden (`character-universal-architecture.md` §5). R3 is recorded as binding while §3.3 says "(W2 adds the missing ones)" (`:87-93`), so the rule is not true of the code. *Smallest fix:* W2's acceptance should be rewritten as "the section is on `ActorSheetDto` and the tab receives it as a prop", and delete the lean `/derived` fallback path in `DerivedTab`.

**A3 · P1 — No write invalidates the `/sheet` cache.**
Only `ActorLiveStateChanged` invalidates `["actorSheet", …]` (`lib/bus/hub-provider.tsx:224-229`). `useSaveUniqueAptitudes` invalidates only `uniqueAptitudes` (`mutations.ts:279-282`); tree save only `passiveTree` (`:309-312`); equip only `uniqueActor`/`uniqueEquipment` (`:452-455`). Confirm an allocation and Derived/Standing still show the cached sheet (default `staleTime: 5000`, `providers.tsx:29-33`). Violates GG-33 / "every number comes from one projection". *Smallest fix (interim):* invalidate `["actorSheet", instanceId]` in those `onSuccess` handlers; durable fix is A2 (one query).

**A4 · P2 — `UniqueActorHubCompose` has become the god class the record says it is not.**
Build (compose), `ProjectSheet` (projection), `ProjectStanding`, `ProjectResourcePools`, `ProjectHotLive` in one static class (`UniqueActorHubCompose.cs:32-417`); it constructs `ServerPowerIndexProvider` twice (`:50, :133`) and re-reads the profile three times in one call (`:118, :129, :141`). The architecture names `ActorSheetProjection` as its own module (§4). *Smallest fix:* extract `ProjectSheet`/`ProjectStanding`/`ProjectResourcePools`/`ProjectHotLive` into `ActorSheetProjection` now, before W2 grows it further.

**A5 · P2 — Per-host actor adapters still exist and fabricate actor state.**
`adaptActor` sets six fields to permanent `pendingWithReason` (`adapt.ts:239-248`); `adaptCommanderSheet` fabricates `typeId: 0`, `phase: "Idle"`, `level: 1`, `xp: 0` (`adapt.ts:364-380`). Callers: `CreaturesLayer.tsx:47`, `LawnPage.tsx:1396`, `CommandersLayer.tsx:88`. This is exactly the anti-pattern the record forbids; it is W2's target, so note it as "not yet".

### B — UX / game design

**B1 · P1 — Elements tab shows permanent pending although the projection already carries the data.**
`ActorPanel` passes only `data` to `ElementsTab` (`ActorPanel.tsx:228`); `CatalogTabs.tsx:44,76` reads `data.elementTyping` — permanently `Pending` from `adaptActor` — and prints "Element typing isn't ready yet" while `ConditionTab` renders the same actor's element badges from `sheet.elementTyping` (`foldConditionSurfaceVm.ts:132-148`). Violates checklist 2/3 (no dead information; first paint is real). *Smallest fix:* accept `sheet?.elementTyping` in `ElementsTab` (fall back to `data` only when `sheet` is absent).

**B2 · P1 — Kit tab prints stale placeholder copy directly above the shipped aura/action grid.**
`CatalogTabs.tsx:85-88`: "Aura row — live aura chrome when present." and "Action slots unlock when the action corpus ships." — both false since A30/T70: `ActionsTab` is the real aura + action loadout surface and is mounted immediately above (`ActorPanel.tsx:236-240`; `ActionsTab.tsx:38-44, 175-198`; `PLACEHOLDER_ACTIONS`/`LockedGridSlot` gone). The old deferral comment at `ActorPanel.tsx:232-235` itself says the condition is met. Violates GG-17 / GG-23 / checklist 2. *Smallest fix:* delete the two `<p>` lines in `KitTab` (keep the catalog-driven role grid).

**B3 · P1 — Status tab is catalog-only and states a permanent placeholder.**
`StatusTab` takes no sheet and renders `Mastery lifetime totals are pending.` (`CatalogTabs.tsx:11-38`) while `/sheet` carries `liveStatuses` and Condition already reads them. The ideal's first paint is live / catalog / mastery segs. *Smallest fix:* pass `sheet.liveStatuses`; keep mastery as an explicit designed "not tracked yet" state or omit the seg, never a sentence in the inspector.

**B4 · P1 — The always-on header is missing species and elements.**
`ActorSummarize` renders portrait/name/level/role only, and its own doc says "Species chips live on Condition" (`ActorSummarize.tsx:20-34`; props `:11-19`), contradicting checklist 1 and the ideal ("Header is always on: portrait, name, species, side, level, element(s)"). `sheet.speciesName` and `sheet.elementTyping` are already in `ActorPanel` and not passed (`ActorPanel.tsx:214-225`). *Smallest fix:* pass species + element typing into `ActorSummarize` and render them in the rail summary.

**B5 · P2 — Dead footer buttons remain.** `actor-panel-release` / `actor-panel-deploy` only call `onOpenChange(false)` (`ActorPanel.tsx:188-193`). Already named in the record's own "no dead buttons" checklist; unchanged.

**B6 · P2 — Dead commander rows.** `commanderMeta.locationStub ?? "not shown yet"` and the Legion twin (`ActorPanel.tsx:264,268`); the server always sends `null` (`CommanderEndpoints.cs:131-132`). Either drop the rows and the two DTO fields or render a designed locked state.

**B7 · P2 — Roster still says names are unresolved.** `CreaturesLayer.tsx:104-108`: "creature names aren't resolved yet…" — `/sheet` resolves the name; this is W2's named "roster uses `useCreatureRoster`" item.

**B8 · P2 — The W1 acceptance test does not prove router-free standalone mounting.** `renderWithProviders` wraps in `MemoryRouter` (`test/render.tsx:26-28`), whereas `App.tsx:28-32` mounts `ActorSheetStandalone` with no Router. It works only because no `ui/actor` tab currently hooks the router. *Smallest fix:* one test rendering `<ActorSheetStandalone>` under `QueryClientProvider`/`AppProviders` with no Router.

### C — Content consistency

**C1 · P1 — Traits reach no sheet at all (record says "Derived").**
`ActorSheetDto` has no trait field (`ActorSheetDtos.cs:92-117`); `ProjectSheet` never reads `profile.TraitIds`; `UniqueActorHubCompose.Build` registers aptitude, seedResourceBaseline, species layers, star/loyalty and equip+tree atoms only (`:54-96`) — there is no trait contributor. Trait atoms are reconciled **only on deploy** (`RpgStore.UniqueActors.cs:436-443`), then flow through A1's mislabelled path. So a newly minted or roster-resident character's traits are dead content: visible nowhere and composing nothing. Architecture §6 row says Traits → sheet surface "Derived". *Smallest fix:* put `traitIds` + trait display rows on `ActorSheetDto`, add the trait atom source to the sheet Hub, and rename the §6 surface honestly.

**C2 · P1 — The same twelve ids mean two incompatible things, and three numeric rules collide.**
Studio: twelve **absolute scores** (base 1; `StudioNamedActorSubsystem.cs:36-49` adds `Flat(combat.power.omni, Score("Might"))` etc.), `StudioSheetIds.cs:1-6` claims "Ids match Keepverse aptitude names". Keepverse: twelve **aptitude shares** resolved by `AptitudeSubsystem`/`AptitudeResolver` through P(Θ), budget via `PointBudget` with `UniqueCreatureSourceFromLevel`. Colliding rules: XP curve (`xp-newbie.v1.json` 100/150/200…0-at-20 vs `RpgXpCurve.XpToNext("specimen")` = 100 + 45(L−1), `progression.v3.json:24-27`), HP (`hp-rule.v1.json` 20 + 2·Vigor vs `BattleRuleset.BaseHp(level)` in `UniqueActorHubCompose.cs:38-44`), points (12 creation + 3/level + `newbieLevelCap` 20 in `studio-sheet.v1.json` vs `PointBudget`). The architecture says "one character" but never records which set survives W4. This is the highest-risk gap for W3/W4.

**C3 · P1 — The W4 deletion list breaks the pack loader the plan says it keeps.**
Plan: delete `packs/keepverse/content/sheet/*` and `StudioKeepversePack* sheet usage`, while "StudioKeepversePack data (world fill, loot table) stays as content". But `StudioKeepversePackLoader.Load` hard-requires `content/sheet/{attributes.v1,pc-preset.v1,xp-newbie.v1,hp-rule.v1}.json` and validates the 12 ids (`StudioKeepversePackLoader.cs:14-38`), `ResolvePackRoot` requires `sheet/pc-preset.v1.json` (`:126-128`), and `Program.cs:404-416` configures tuning + pack together. `gk-data/packs/keepverse/content/sheet/` currently contains only those four files. *Smallest fix:* split a world+loot pack loader (and its `StudioWorld`/`StudioBag` consumers) out of the sheet pack loader **before** the deletion wave.

**C4 · P2 — Surface-catalog drift: server boots v3, web fixture loads v2.**
`Program.cs:102` boots `derived-stat-catalog.v3.json` (version 3; drops `progression.bonus.atk`); `actorSurfaceCatalog.ts:13` compiles `derived-stat-catalog.v2.json`, which still lists `progression.bonus.atk` (`v2:785`, retired in `DerivedStatChannels.cs:33-35`) and carries `"version": 1` into the fixture's `versionStamp`. An offline/live-server mismatch in families and stamp. *Smallest fix:* point the fixture at the booted file (or a generated mirror) and remove the retired family from the offline surface.

**C5 · P1 — The content-binding gate the architecture cites does not exist as described.**
Architecture §6 (line 193) and plan §The rule say `ContentCompleteness` / seedsmith metrics report a kind with no character binding "as a failure". The real `seedsmith.metrics.content_completeness` is a missing-**field** registry (`Content/FieldMissing` / `ContentFieldStale`, `gates=False`, domains items/dungeon/creatures; `gk-forge/tools/seedsmith/seedsmith/metrics/content_completeness.py:1-15, 96-151`). No `ContentBinding` symbol exists anywhere (the only grep hit is the architecture line itself). The plan marks W5 "open", but the record reads as if the metric already covers it. *Smallest fix:* restate W5 as "build the binding gate", or add the character-binding dimension as an explicit new seedsmith spec with its own producer→actor→surface test list.

**C6 · P2 — Preset content has no consumer.** `gk-data/packs/keepverse/content/sheet/pc-preset.v1.json` (`presetId: pc-default`) is only checked against `pack.PresetId` in `StudioSheetEngine.Create` (`StudioSheetEngine.cs:22-25`) and loaded by the sheet pack loader. `CreateUniqueActorRequest` carries only `playerId/side/typeId` (`UniqueActorEndpoints.cs:33-45`); no `CharacterCreation`/preset resolver exists. W3's "Presets" row has data, no path.

**C7 · P2 — Aura runtime on a creature's Kit tab is the player's, not the actor's.**
`ActionsTab` reads `/api/aura-runtime/{playerId}` and enables/disables with `data.playerId` (`ActionsTab.tsx:49-52`; `aura.ts:140-157`) while the action loadout is per `data.instanceId` (`action.ts:42-47`). Architecture §6 says "Actions / auras → actor path: action loadout, aura runtime rows" as one row. On a specimen sheet the aura slots are Dave's runtime. Decide and record the owner (player-scope aura runtime is likely intended; then §6 must say so) or key it by actor.

### D — Architecture-record gaps / contradictions

**D1 · P1 — Binding rule and target are mixed in the same table.**
R3 is stated as a binding rule ("`GET /api/actors/{instanceId}/sheet` carries identity + profile content + progression + aptitudes + ActorHub derived + pools + live statuses + shields + equipment/loadout + actions/auras + passive-tree summary + role/context"), while §3.3 qualifies it "(W2 adds the missing ones)" and the DTO has none of those. *Smallest correction:* add a `built / target` column/annotation to §3.3's section list (and to §6's sheet-surface column), so an audit can separate recorded rule from aspiration.

**D2 · P2 — File-layout table is stale.** It names `derived-stat-catalog.v2.json` / `element-catalog.v1.json`; the Server boots `derived-stat-catalog.v3.json` and `element-catalog.v2.json` (`Program.cs:98-116`).

**D3 · P2 — Liskov says one id grammar; the doc names three with no normalisation owner.**
`instanceId`, `commander:unique:{instanceId}` (`UniqueCommanderSource.cs:42`) and `pc:{session}` (Studio `session.ts:74-76`) coexist. `GET /api/actors/{instanceId}/sheet` (`AuraDerivedEndpoints.cs:49-54`) is keyed on raw `instanceId`; no route/helper strips the commander prefix; `ActorSheetStandalone` accepts only raw `?actor=`. The architecture should name the one place that normalises a context reference into `instanceId` (server-side, one adapter) rather than leaving W2 to discover it per host.

**D4 · P2 — Tool named with a capability it lacks** (same root as C5): architecture line 193 and the plan's "The rule" row.

**D5 · P1 — W3/W4 name a "character registry" for the Studio session binding; no such module/table is recorded or exists.**
Architecture §3.2 says "chat session ↔ character actor binding (session id → instanceId), stored by the character registry"; §4 assigns it to `Studio bridge + CharacterCreation (W3/W4)`. No table, store file or service exists (`grep` for `chatSession`/`studio` session owner in `gk-core/src` yields nothing; `StudioWorldBagEndpoints` keys by `(sessionId, actorId)` strings; Studio uses `pc:{sessionId}`). *Smallest correction:* record the table name, owner (`RpgStore` area), unique key and migration in the architecture before W3 starts — otherwise W3 creates a fourth implicit store.

**D6 · P2 — Plan deletion list vs "Kept and migrated" contradiction** (same root as C3): the plan keeps world/bag but deletes the files their loader requires. Add the loader split to W4's task list.

**D7 · P2 — Studio `rpg-engine` is still a second actor contract.** `sheet-contract.ts:1-60` (12-array + PF2e field guard), `sheet-view.ts:1-27` (`temp: 0`, `inventory: []` hardcoded), `projection.ts:53-70` (`ac:0`, `coins:0`, `quests:[]`, `flags:{}`). Recorded for W4; note that until then the Studio's "game-view projection" fabricates every non-identity number.

---

## Open questions / decisions needed
1. **Which character-number set survives W4?** Studio's 12 absolute scores / 12+3·level points / newbie XP curve / hp 20+2·Vigor, or Keepverse's aptitude shares + `PointBudget` + `RpgXpCurve(specimen)` + `BattleRuleset.BaseHp` (C2). This must be an owner record before W3; the plan currently only says "delete".
2. **Is aura runtime player-owned or actor-owned?** Code reads player-scope on an actor sheet (C7). If intentional, §6 must say "player-scope aura runtime"; if not, `AuraRuntimeEndpoints`/`ActionRuntime` needs an actor key.
3. **Owner + table for the Studio session→actor binding** (D5), and where id normalisation lives (D3).
4. **Do a minted-but-never-deployed character's traits apply numbers and show on the sheet?** Today no (C1); the answer decides whether trait binding moves from deploy-time reconcile to read-time contributor.
5. **Is `progression.bonus.atk` intentionally gone from the surface catalog** and should the committed v2 stay only as history while the web fixture reads the booted version (C4)?

## Top 5 corrections in order
1. **Record the survivor numbers and the loader split before W2/W4.** Add a "character numbers" section to `character-universal-architecture.md` retiring one of each colliding rule (C2), and add the `StudioKeepversePackLoader` split to W4 (C3/D6). Without this W4 deletes the only definition of the PC's creation rules and breaks the kept world/bag path.
2. **Fix `EquippedBoundAtoms` attribution** (A1): filter `Source == "unique-equip"`, give traits/magnitudes their own source-id arm. This is a live GG-49 wrong label on `/sheet` and in Standing.
3. **Make `/sheet` the sections, then pass them down** (A2, C1): add aptitudes budget/spent/links, equipment/loadout, actions/auras, traits, tree summary, roles to `ActorSheetDto`; pass section props to every tab; delete `adaptActor`/`adaptCommanderSheet` call sites (A5), the per-tab fetches, and invalidate the one query on every owning-gate write (A3).
4. **Remove the three placeholder surfaces and the header gap** (B1–B4): Elements from `sheet.elementTyping`, delete the two Kit copy lines, give Status a live seg, put species + elements in `ActorSummarize`.
5. **Correct the content-gate claim and the record's built/target mix** (C5/D4, D1): restate `ContentCompleteness` as missing-field only and name W5 as building a binding gate; add `built / target` to §3.3 and §6.
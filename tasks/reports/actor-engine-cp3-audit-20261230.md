# Independent audit — CP3 wave gate

**Date:** 2026-12-30. **Verdict:** BLOCK (3 P1; fixes landed, re-audit requested).

---

## Review

```json
{
  "checkpoint": "CP3",
  "verdict": "BLOCK",
  "p0": [],
  "p1": [
    "AE-3.1 Paths tab still consumes pending ActorView.elementTyping instead of sheet.elementTyping: the element-match ordering in Passives is permanently dead on the real sheet path (ActorPanel.tsx:317, PathsTab.tsx:8/11/33, PassivesTab.tsx:161-162, adapt.ts:246/380)",
    "AE-3.4/AE-3.6 authored (non-actor) commander sheet path is not honest: adaptCommanderSheet falls back to row.id ('commander:dave'), ActorPanel fetches /api/actors/commander%3Adave/sheet which ActorRefs.RequireNormalized always refuses (400), so the default fresh-save commander shows fabricated Lv 1 / typeId 0 / Idle plus a permanent failing Retry strip; no test asserts ActorInstanceId or this state (adapt.ts:369/372-375, ActorPanel.tsx:77, ActorRefs.cs:93-96, AuraDerivedEndpoints.cs:62-70)",
    "AE-3.6 acceptance not met: adaptActor/adaptCommanderSheet still emit permanently-pendingWithReason fields and fabricated actor state, the sheet path still reads them, no ActorView contractGuard rule was added, and adapt.test.ts:161-181 pins the fabricated level 1 (adapt.ts:233-249, 367-382; contractGuard.ts has no ActorView rule)"
  ],
  "p2": [
    "AE-3.1 'unit tests per tab': no tests exist for ElementsTab/KitTab/StatusTab/PathsTab or for the Aptitudes sheet path (sheet-attributes-panel); ActorPanel.test only covers Kit empty; this is why the Paths pending-read passed CI",
    "AE-3.7 evidence incomplete: e2e/actor-sheet.spec.ts opens /#/actor-ladder-demo?mock=1 (not ?actor=<id> standalone) with a sparse mock /sheet, so screenshots only show Condition with pending fallbacks; no per-tab first-paint screenshots, no architecture §7 checklist, no independent visual review, no a11y/reduced-motion evidence for the sheet beyond the rail",
    "AE-3.7 honest states/a11y: KitTab shows 'No equipment equipped.' and StatusTab 'Not active on this actor' while /sheet is loading or errored (CatalogTabs.tsx:113, 11); collapsed ActorSummarize exposes identity only via title with img alt=\"\" (ActorSummarize.tsx:76-91); secondary element never shown in header (only elementPrimary, ActorSummarize.tsx:45)",
    "AE-3.8 context labels partial: only commander/lawn/studio durable facts exist (ActorSheetProjection.cs:318-335); campaign name/battle/party slot/Studio session name not implemented; no 'opened-from' context input on the standalone host; server test covers only the three labels (ProjectStandingTests.cs:379-396)",
    "AE-3.5 tests: CreaturesLayer.test.tsx still feeds the old flat UniqueActor item shape, so profile name/species/rarity rendering and inspect→ActorSheetStandalone are untested; row label prints raw species/rarity ids (CreaturesLayer.tsx:111-118)",
    "AE-3.2: no test for rarity/context chips; commander header role-badge regresses to 'Plant' once the sheet resolves because sheet.roleLabel is the side label (ActorPanel.tsx:113-114, ActorSheetProjection.cs:57-58) while ActorPanel.test.tsx:121-155 asserts 'Commander' only with the sheet undefined",
    "AE-3.7 modern GUI gaps: ElementsTab renders all concrete elements as circles, not element radials + mastery (CatalogTabs.tsx:65-93); Status has no live/catalog/mastery segs, only a wordless badge (CatalogTabs.tsx:33-41); no reduced-motion handling added for the sheet",
    "PassivesTab is judged owning-gate interactive state (player-scope usePassiveTree/useAptitudes/useSoulBalance, PassivesTab.tsx:67-69), not a sheet-section bypass; note the sheet.paths summary also reads commander player scope for every actor (ActorSheetProjection.cs:288-290), so actor-scoped tree remains W4/W6 work",
    "Dead leftovers: useActorDerived still exported and stubbed by tests (lib/bus/aura.ts:324, DerivedTab.test.tsx:24, DerivedCombatConsole.contract.test.tsx:25); DerivedTab dead dep 'sheetProjectionReady ? undefined : undefined' (DerivedTab.tsx:140) and unused identity.displayName/level",
    "Aptitudes sheet path is read-only (no Confirm/respec price) and labels attributes by raw id; acceptable for W3 but W4/W6 follow-ups (AptitudesTab.tsx:63-90; ActorSheetProjection.cs:220-230)",
    "Commander Location/Legion are constant designed fallbacks because CommanderEndpoints always emits null LocationStub/LegionStub (CommanderEndpoints.cs:136-137; ActorPanel.tsx:268,272); no 'not shown yet' copy remains, but the rows are not real data"
  ]
}
```

### Correct (verified in working-tree source)

- **AE-3.1 sheet plumbing (except Paths typing):** `ActorPanel` fetches the sheet once (`ActorPanel.tsx:77`) and passes `sheet={sheet.data}` to all eight tabs (`ActorPanel.tsx:229,279,295,300,304,309,310,313-314,317`). Verified per-target:
  - `ActionsTab` reads `sheet.auras` / `sheet.actions.heldActionIds|actionLoadout` and imports only write mutations (`ActionsTab.tsx:6-7,42-71,150-160`); tested end-to-end with sheet data (`ActionsTab.test.tsx:116-239`).
  - `ElementsTab` reads `sheet?.elementTyping` first (`CatalogTabs.tsx:61-64`).
  - `KitTab` reads `sheet?.equipment?.slots/mods` (`CatalogTabs.tsx:113-114`).
  - `StatusTab` reads `sheet?.liveStatuses` + explicit `status-mastery-state` badge (`CatalogTabs.tsx:11,33-41`).
  - `DerivedTab` accepts `sheet`, no `useActorSheet`/`useActorDerived`; `leanChannels: undefined` and only catalog `useDerivedSurface` remains (`DerivedTab.tsx:59-60,150-161`; `useActorDerived` unused in production, only test stubs).
  - `AptitudesTab` returns `AttributesSheetPanel` reading `sheet.attributes` 12 scores + budget without legacy hooks on the sheet path (`AptitudesTab.tsx:56-90`); legacy fallback only for sheet absence.
  - `ConditionTab`/`ShieldTab` unchanged from projection and receive `sheetError`/`onRetry` (`ActorPanel.tsx:274-281,302-308`).
  - Per-tab actor-state fetch count in `ui/actor`: **0** for `ActorSheetDto` sections (Actions/Elements/Kit/Status/Elements/Aptitudes-sheet/Derived/Shield/Condition); `PassivesTab` fetches player-scope tree/aptitudes/souls (`PassivesTab.tsx:67-69`) — owning-gate interactive state, judged not a sheet-section bypass.
- **AE-3.2 identity header:** name/level/role/species/rarity/elementPrimary/context labels from sheet in `ActorSummarize.tsx:44-53,122-138`; collapsed rail has `title` tooltip and aria-label on glyph fallback (`ActorSummarize.tsx:76-96`); rail tabs carry `role=tab/aria-selected/aria-label` and toggle has `aria-expanded` (`ActorSheetTabRail.tsx:49,61,71-72,88-100`). Test covers species + element (`ActorSummarize.test.tsx:7-45`).
- **AE-3.3:** Release/Deploy removed, Close present (`ActorPanel.tsx:182-201`; asserted `ActorPanel.test.tsx:231-239`, e2e `actor-sheet.spec.ts` deploy/release count 0); no "not shown yet"/"Action slots unlock"/"Aura row" strings remain in `ui/actor`; Status mastery is an explicit `data-state="unavailable"` badge, not a pending sentence (`CatalogTabs.tsx:33-41`); commander location/legion use designed fallback copy (`ActorPanel.tsx:266-273`).
- **AE-3.4 (role-holder half):** `CommanderListRowDto.ActorInstanceId` exists (`CommanderDtos.cs:22-23`); `CommanderEndpoints.ProjectList` resolves it through `ActorRefs.Normalize` and leaves null for authored rows (`CommanderEndpoints.cs:113-141`); web carries it (`adapt.ts:369,399`, `types.ts:965-975`) and `ActorPanel` fetches `/sheet` with `state.data.instanceId` (`ActorPanel.tsx:76-77`).
- **AE-3.5:** `CreaturesLayer` uses `useCreatureRoster`, resolves nickname/species/rarity from `profile`, and inspect opens `ActorSheetStandalone` (`CreaturesLayer.tsx:47-51,111-118,174-176`); `SanctumStage` also uses `useCreatureRoster` (`SanctumStage.tsx:183`); "names aren't resolved" copy gone.
- **AE-3.8 (implemented subset):** durable facts commander/lawn/studio in `ProjectRoles` (`ActorSheetProjection.cs:318-335`); rendered as chips in `ActorSummarize.tsx:133-137`; server test `ProjectStandingTests.cs:379-396`.
- **AE-3.9:** `ActorLiveStateChanged`/`AptitudesUpdated`/`PassiveTreeUpdated` invalidate `actorSheet` in `hub-provider.tsx:213,225,230,247`; tests `hub-provider.test.tsx:286-305`; owning mutations invalidate via `invalidateActorSheet` (`aura.ts:355,372`, `action.ts:61,74`, `mutations.ts:268,283,314,358,461`, `items.ts:508,596`); open-sheet refetch test at `actorSheetInvalidation.test.tsx:102-131`.
- **AE-3.7 (partial evidence present):** `e2e/actor-sheet.spec.ts` has 3 viewport cases (1280×720/1440×900/1920×1080) asserting sheet bounds, eight rail tabs, rail collapse, no page horizontal overflow, and 3 additional cases; artifacts `e2e/artifacts/actor-sheet-{1280x720,1440x900,1920x1080}.png` exist. I opened 1280×720 and 1920×1080: layout fits, rail intact; content is the demo fixture's pending-only sheet.

### Findings — P1 (block)

**P1-1 — Paths tab reads pending `data.elementTyping`, not `sheet.elementTyping` (AE-3.1).**
- `ActorPanel.tsx:317` passes `elementTyping={data.elementTyping}`; `PathsTab.tsx:8,11,33` forwards it unchanged; `PassivesTab.tsx:161-162` uses it for `elementIds` → `PathBrowse.orderPathBrowse` (order class "element match", `PathBrowse.tsx:169-195`).
- Both production adapters always set it pending: `adapt.ts:246` (`adaptActor`) and `adapt.ts:380` (`adaptCommanderSheet`), so `isKnown(...)` is always false and the element-match bucket is permanently empty — even though `sheet.elementTyping` is on the projection (`ActorSheetProjection.cs:174-177`) and is already read by `ElementsTab` (`CatalogTabs.tsx:62`). This contradicts AE-3.1 acceptance "no `data.elementTyping` pending reads remain" and "Paths from `sheet` … typing".
- Smallest fix: `PathsTab` takes `sheet` only and computes `elementTyping` from `sheet?.elementTyping`, or `ActorPanel` passes `sheet?.elementTyping` derived shape; add one `PassivesTab`/`PathsTab` test with a known element.

**P1-2 — Authored non-actor commander issues a guaranteed-refused `/sheet` and fabricates state (AE-3.4).**
- Server correctly returns `actorInstanceId: null` for authored rows (`CommanderEndpoints.cs:116-140`; `ActorRefs.Normalize` rejects `commander:dave` as `actor_ref.unknown_scheme` since only `commander:unique:` is accepted, `ActorRefs.cs:30,66-84`).
- Web `adaptCommanderSheet` does `instanceId: row.actorInstanceId ?? row.id` (`adapt.ts:369`), `typeId: 0 / phase "Idle" / level 1 / xp 0` (`adapt.ts:372-375`), and `ActorPanel` fetches `GET /api/actors/${instanceId}/sheet` (`ActorPanel.tsx:76-77`). For `commander:dave` this is always refused with 400 `actor_ref.not_normalized` (`AuraDerivedEndpoints.cs:60-70`), so the panel shows fabricated `Lv 1`, a `#0` portrait, `0 XP`, and a permanent "Sheet enrichment failed … Retry" strip that can never succeed.
- In a fresh save the only commander is the authored default (`CommanderListEndpointsTests.cs:95-121`), so this is the default commander path — the opposite of AE-3.4 acceptance "authored (non-actor) commanders show honest state".
- Evidence gap: no test in web or server references `actorInstanceId`/`ActorInstanceId` (grep across `gk-web/.../src` and `gk-core/tests` returns only the source declarations); `adapt.test.ts:161-181` still asserts the legacy `instanceId: "commander:dave"`, `level: 1`.
- Smallest fix: when `row.actorInstanceId` is null, mark the row as authored (e.g., `hasActorSheet` flag or `instanceId: null`), skip the `useActorSheet` fetch in `ActorPanel` (`enabled` false), render a designed "not a bound character yet" state instead of the error retry, and add server (`row.ActorInstanceId == null` for Dave, non-null + normalized for a role-holder) + web (`adaptCommanderSheet` + `ActorPanel` commander fetch) tests.

**P1-3 — AE-3.6 not implemented: adapters still fabricate pending actor state; no ActorView guard.**
- `adaptActor` (`adapt.ts:233-249`) still sets `displayName`, `xpToNext`, `channelSummary`, `elementTyping`, `shieldStack`, `equipSlots` to `pendingWithReason(...)` unconditionally; `adaptCommanderSheet` (`adapt.ts:367-382`) adds fabricated `typeId 0`, `phase "Idle"`, `level 1`, `xp 0` for all rows including role-holders before `/sheet` resolves. The sheet path still reads them as fallback (e.g., `ActorPanel.tsx:111-114,317`; `ConditionTab` data fallback in `foldConditionSurfaceVm.ts:94-96,119`).
- No `ActorView` contractGuard was added (`contractGuard.ts` only has the empty-pending-reason check; no actors guard in `scripts/`). `adapt.test.ts:161-181` still pins the fabricated `level: 1`, and `assertNoEmptyPendingReasons` only checks reasons are non-empty.
- Acceptance of AE-3.6 ("No permanently pendingWithReason fields on the sheet path; no caller fabricates actor state; ActorView contractGuard updated") is unmet; the todo itself records "AE-3.6 pending adapters … noted".
- Smallest fix: reduce `adaptActor`/`adaptCommanderSheet` to wire identity only (`instanceId, playerId, side, typeId, level, xp, phase, revision, displayName` from wire/profile) and make the sheet the sole source for xpToNext/channelSummary/elementTyping/shieldStack/equipSlots; add a guard asserting no `pendingWithReason` remains in those two adapters and no `useActorSheet` with a non-normalized id.

### Notes — P2 (become tasks; see JSON list)

- Add per-tab unit tests (Elements, Kit, Status, Paths, Aptitudes sheet panel) — AE-3.1 explicitly requires "unit tests per tab"; only Actions/Derived/Shield/Condition/ActorSummarize have sheet-path tests today.
- E2E + evidence: cover `?actor=<id>` standalone (not only `actor-ladder-demo?mock=1`), a populated `/sheet` per tab, screenshots per tab at 1280×720 and 1920×1080, write the architecture §7 checklist, and record the independent visual review. The current screenshots show a sparse fixture with `Species —`, pending pools and `#fixtur` name, so they prove layout/no-overflow only.
- Fix honest loading/empty/error distinction in `KitTab`/`StatusTab` (`sheet == null` should read loading/error, not empty/not-active).
- `ActorSummarize`: expose collapsed identity with `aria-label`/role instead of `title` only; show secondary element when present; add rarity + context-label tests; decide whether commander role badge should show "Commander" rather than `sheet.roleLabel` ("Plant").
- Complete AE-3.8 for campaign/battle/party/Studio session name or record the missing durable facts; add the "opened-from" context input path.
- AE-3.5: tests for `{actor, profile}` roster shape, names/species/rarity display, inspect → `ActorSheetStandalone`; use catalog display names for species instead of raw ids.
- AE-3.7 GUI items still open: element radials + mastery, Status live/catalog/mastery segs, leftover Confirm + respec price on the sheet path (currently read-only until W4 creation gate), reduced-motion.
- Carry the player-scoped passive tree finding (`PassivesTab` player scope and `ActorSheetProjection.ProjectPaths` commander player scope for all actors) to W4/W6 actor-scoping.
- Remove dead `useActorDerived` export/test stubs and the dead `sheetProjectionReady ? undefined : undefined` dep in `DerivedTab.tsx:140`.

### Not verified / must run by supervisor

I could not execute commands (read-only review). Working tree had no changes vs launch HEAD `be1b437bf69b` (committed ranges are not inspected by `watchdog_diff`), so the committed CP3 diff itself is not proven by tooling; I verified the working-tree source listed above. Recommended checks:
- `cd gk-web/web/fusion-rpg-web && npx tsc --noEmit -p tsconfig.json`
- `npx vitest run src/ui/actor src/lib/bus src/contract src/layers/creatures src/layers/commanders src/features/lawn`
- `npx playwright test e2e/actor-sheet.spec.ts`
- `cd gk-core && dotnet test tests/FusionRpg.Server.Tests --filter "FullyQualifiedName~CommanderListEndpointsTests|FullyQualifiedName~ProjectStandingTests"`

### Merge verdict
**BLOCK** — three P1 findings (Paths pending typing read; authored-commander refused sheet + fabricated state; AE-3.6 adapters/guard undone). Each has a small, local fix; after those plus the P2 test/evidence tasks the checkpoint can be re-audited.
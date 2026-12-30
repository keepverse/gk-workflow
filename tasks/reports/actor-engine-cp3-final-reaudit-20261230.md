# Independent final re-audit — CP3

**Date:** 2026-12-30. **Verdict:** PASS WITH NOTES (no P0/P1). Prior 3 P1s verified fixed.

---

```json
{
  "checkpoint": "CP3",
  "verdict": "PASS WITH NOTES",
  "p0": [],
  "p1": [],
  "p2": [
    "ActorPanel authored/role-holder gating is untested: no test asserts actorId=null/no fetch/commander-authored-state for authored rows or actorId=actorInstanceId for role-holders; ActorPanel.test's useActorSheet mock ignores its argument (ActorPanel.test.tsx:36-46; grep finds commander-authored-state only in ActorPanel.tsx:251)",
    "Server role-holder ActorInstanceId non-null is unasserted at the endpoint (CommanderEndpointsTests.cs:103-130 asserts row presence only; only authored null is asserted at CommanderListEndpointsTests.cs:116); adaptCommanderList pass-through of actorInstanceId is also untested (adapt.test.ts:205-247)",
    "Guard 3 has no positive-control fixture test and only matches literal 'pendingWithReason' inside the two named function bodies; a direct {state:'pending',reason} literal or aliased helper would pass (contractGuard.ts:167-197, contractGuard.test.ts:151-156)",
    "Per-tab unit tests still missing for ElementsTab/KitTab/StatusTab and the Aptitudes sheet-attributes panel; only PathsTab gained a test (CatalogTabs.tsx:9-130; AptitudesTab.test.tsx has no sheet-attributes case)",
    "Authored commander no-sheet state only on Condition tab: DerivedTab stays 'loading' forever with sheet=null (DerivedTab.tsx:119,127); KitTab says 'No equipment equipped.' and StatusTab 'Not active on this actor' (CatalogTabs.tsx:33-40,118-121); Condition identity still prints 'Species isn't loaded yet.' for a commander that will never have a sheet (foldConditionSurfaceVm.ts:119-126 via ConditionTab.tsx:58-67)",
    "ActorCard now renders an empty 'Standing' header because adaptActor no longer supplies channelSummary; CreaturesLayer/FocusCard pass adaptActor views into ActorCard (ActorCard.tsx:38-41; CreaturesLayer.tsx:80-83,156-159)",
    "Role-holder commander header role badge still falls back to the side label ('Plant') once /sheet resolves, because sheet.roleLabel wins over the forced 'Commander' (ActorSummarize.tsx:43; ActorSheetProjection.cs:54,166-170); authored rows show 'Commander' only because sheet is absent",
    "AE-3.7 evidence still layout-only: e2e opens actor-ladder-demo?mock=1 with a sparse mock /sheet and screenshots the pending Condition tab; no per-tab first-paint captures, architecture §7 checklist or independent visual review (e2e/actor-sheet.spec.ts:28-127; e2e/artifacts/actor-sheet-{1280x720,1440x900,1920x1080}.png)",
    "AE-3.8 remains partial: only commander/lawn/studio durable labels; campaign/battle/party/Studio-session opened-from context still absent (ActorSummarize.tsx:47; prior audit)",
    "AE-3.7 GUI gaps and AE-3.5 test/label items unchanged: Elements still circles (not radials+mastery), Status has no live/catalog/mastery segments, no reduced-motion (CatalogTabs.tsx:33-40,65-93); CreaturesLayer tests still use old flat rows and label string includes raw species/rarity ids (CreaturesLayer.tsx:81-86)",
    "Dead/deferred leftovers: useActorDerived export+test stubs; DerivedTab dead dep 'sheetProjectionReady ? undefined : undefined' (DerivedTab.tsx:140); PathsTab now-dead elementTyping prop plus an unchecked cast of ActorElementTypingDto {primary: string} into ElementId union (PathsTab.tsx:8,11,17-19; lib/bus/aura.ts:104-107)",
    "adaptCommanderSheet still carries placeholder state for role-holders before sheet load (/typeId 0, phase 'Idle', xp 0, revision 0; adapt.ts:368-373) and typeId 0 reaches the Condition identity TypeIcon while pending/authored (foldConditionSurfaceVm.ts:110-127; pieces/condition.tsx:357-363)",
    "Carry to W4/W6: PassivesTab/ProjectPaths player-scope tree for every actor; Aptitudes sheet path read-only with raw attribute-id labels (PassivesTab.tsx:67-69; AptitudesTab.tsx:58-88)"
  ]
}
```

## Review

### Correct / prior P1 fixes verified in source (not reports)

- **P1-1 fixed (Paths typing).** `ActorPanel` passes only `sheet={sheet.data}` to `PathsTab` (`fusion-rpg-web/src/ui/actor/ActorPanel.tsx:323`); `PathsTab` derives `{state:"known", value: sheet.elementTyping}` and never reads `ActorView.elementTyping` (`src/ui/actor/PathsTab.tsx:7-19,37`); `PassivesTab` consumes the known typing for `elementIds` (`src/ui/actor/PassivesTab.tsx:161-164`). Test asserts the known fire/earth typing and species summary (`src/ui/actor/PathsTab.test.tsx:11-25`). Wire source confirmed: `ActorSheetProjection.cs:174-178` sends `{primary, secondary}`.
- **P1-2 fixed (authored commander).** Server DTO field `ActorInstanceId` (`gk-core/src/FusionRpg.Contracts/CommanderDtos.cs:21-23`); projection resolves through `ActorRefs.Normalize` and leaves authored rows null (`gk-core/src/FusionRpg.Server/CommanderEndpoints.cs:112-141`; rejection rules `ActorRefs.cs:44-84`); server test asserts authored `ActorInstanceId == null` (`tests/FusionRpg.Server.Tests/CommanderListEndpointsTests.cs:116`). Web: `CommanderListRow.actorInstanceId` / `CommanderSheetMeta.actorInstanceId` (`src/contract/types.ts:965-976,1013-1020`); both call sites pass `row.actorInstanceId ?? null` (`src/features/lawn/LawnPage.tsx:1419-1425`, `src/layers/commanders/CommandersLayer.tsx:210-216`); `ActorPanel` computes `hasActorSheet` and sets `actorId=null` for authored rows (`src/ui/actor/ActorPanel.tsx:75-79`), `useActorSheet` is disabled for null (`src/lib/bus/aura.ts:332-338`), authored notice rendered (`ActorPanel.tsx:248-254`); `adaptCommanderSheet` uses `row.actorInstanceId ?? row.id`, `level: 0`, no pending fields (`src/contract/adapt.ts:363-375`); `adaptCommanderList` preserves `actorInstanceId` only when present (`adapt.ts:377-393`); `ActorSummarize` hides Lv 0 (`src/ui/actor/ActorSummarize.tsx:41-42`); adapt test covers role-holder vs authored (`src/contract/adapt.test.ts:163-181`).
- **P1-3 fixed (AE-3.6 adapters/guard).** `adaptActor` returns wire identity only (`adapt.ts:233-244`), `ActorView` pending fields optional (`types.ts:635-651`); consumers guard optional fields: `ActorCard/ActorRow/ActorChip` (`ActorCard.tsx:20,27`, `ActorRow.tsx:12,18`, `ActorChip.tsx:12,20`), `ActorPanel` (`ActorPanel.tsx:113`), `ActorSummarize` (`ActorSummarize.tsx:40`), `DerivedTab` (`DerivedTab.tsx:129`), `ElementsTab` (`CatalogTabs.tsx:61-63`), `displayInitial` accepts undefined (`shared.tsx:112-115`), scope/pickers (`ActorListPickerPanel.tsx:18-19,42-43`), `ProgressionTab.tsx:29-33`. Guard `scanForActorViewPendingFabrication` + real-tree test (`contractGuard.ts:162-197`, `contractGuard.test.ts:151-156`); adapt tests assert undefined fields/level 0 (`adapt.test.ts:40-46,178-180,198-201`); ladder test updated (`actorLadder.test.tsx:175-181`).
- **No regression found in unchanged e2e:** the asserted pending notes come from the sheet projection (no `standing`/`xpToNext` in the mock sheet) rather than fabricated ActorView fields (`foldConditionSurfaceVm.ts:93-111,283-307`; e2e routes `/sheet` with sparse body at `e2e/actor-sheet.spec.ts:38-52,68-84`).

### Findings (all P2; none blocking)
See `p2` array above; each carries exact source lines.

### Not executed (read-only review)
I did not run tests/tsc (no shell). Supervisor should confirm: `npx vitest run src/ui/actor/PathsTab.test.tsx src/ui/actor/ActorPanel.test.tsx src/contract/contractGuard.test.ts src/contract/adapt.test.ts src/ui/actor/actorLadder.test.tsx`, `npx tsc --noEmit -p tsconfig.json`, `npx playwright test e2e/actor-sheet.spec.ts`, and `dotnet test tests/FusionRpg.Server.Tests --filter "FullyQualifiedName~CommanderListEndpointsTests|FullyQualifiedName~CommanderEndpointsTests"`.

- **Merge verdict: OK with notes** — all three prior CP3 P1s are fixed in authoritative source with targeted tests; no P0/P1 remains; carry the P2 test/evidence/UI-honesty notes into W4/W6.
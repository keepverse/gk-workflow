```json
{
  "checkpoint": "CP7",
  "verdict": "PASS WITH NOTES",
  "p0": [],
  "p1": [],
  "p2": [
    {
      "id": "CP7-P2-1",
      "title": "Architecture record and task register still carry pre-W3/W4/W5 'target/partial' state rows that contradict delivered W3–W6 (closure matrix D1/D2 'fixed' is only partial at row level)",
      "location": "D:/Works/source/Keepverse/docs/architecture/character-universal-architecture.md:181,273,274,276,277,278,279; D:/Works/source/Keepverse/tasks/actor-engine-todo.md:90-92,607-608",
      "evidence": "architecture.md:181 says 'the web fixture compiles derived-stat-catalog.v2.json today (actorSurfaceCatalog.ts)' although gk-web/src/lib/actorSurfaceCatalog.ts:15 imports derived-stat-catalog.v3.json; §6 rows still read: Elements ':273 partial … Elements tab reads pending ActorView — target W3 AE-3.1'; Items ':274 partial … not on /sheet; Kit has no equipment — target W2/W3'; Passives ':276 target W2/W3'; Character numbers ':278 old Studio tuning reference still on disk until W5' although gk-data content/sheet and gk-core/data/tuning/studio-sheet.v1.json are deleted (find returned none; guard R12 enforces); Presets ':279 target W4 AE-4.1/4.2' although W4 presets are built (character-presets.v1.json exists; W7 E2E pc-veteran/pc-default pass). todo.md:90-92 lists W2 'ready', W2B 'blocked on W2A/W2 deps', W3 'ready — … expand before executing' while later table :607-608 marks them completed. Gate status line architecture.md:281 is now correct ('built 2026-12-30'), so this is remaining doc drift, not a second authority. Smallest fix: a doc-only pass updating §3.3/§6 state cells, the §3.3 'Catalog files booted' paragraph and the todo 'Current state' wave rows to delivered/CP-verified."
    },
    {
      "id": "CP7-P2-2",
      "title": "W7 E2E JSON artifacts omit a few fields the report asserts (evidence-completeness gap, not a contradiction)",
      "location": "D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-api-e2e-20261230.json (no 'replayed' key); D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-studio-e2e-20261230.json; D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-e2e-evidence-20261230.md §1-§2",
      "evidence": "Report §1 claims 'replay same idempotencyKey returns replayed:true same actor id', but api-e2e JSON 'blank' object contains only actorId/scores/unspent/hp/level/xp/revision and no replayed/replay entry. Report §2 claims 'Campaign campaign:w7 + chat session session-w7' and 'Host restart + reopen … world/bag persisted', but studio-e2e JSON has no campaign/chat-session id and 'reopen' only records ok/characterId/sameActor/level/Might/Vigor/partyMembers. Verified claims do match JSON: blank 12×1/unspent 12/HP 22/L1 XP0/rev1, allocate Might 2/unspent 11/rev 2, studio in-place pc-veteran same id L2 Might3 Vigor2 HP24 slots 1 reopenedSameId true, veteranViaCharacters actor 686b6dbd = browser actor, derivedAttributeSources 12, unknown_preset refusal, initial/createPreset/allocate/world nodes 2/bag earth-tablet/projection fabricatedKeysAbsent true/reopen sameActor true. W7 screenshot tasks/reports/actor-engine-w7-standalone.png exists and was inspected: standalone sheet, 8 tabs, 12 absolute attributes, Might 3, Vigor 2, Bulwark 2, '11 unspent · 4 spent · 15 total', Lv2, matching browser JSON before 1/after 2 and actor name 'E2E Veteran …'. Smallest fix: have the E2E script write replay/campaign/chatSession/post-restart world+bag fields to JSON or trim those two sentences from the report."
    },
    {
      "id": "CP7-P2-3",
      "title": "gk-web mocked e2e actor-sheet spec still mocks a pre-projection sheet payload; its 6/6 run does not exercise the delivered /sheet shape, and the only live-server browser proof is a single 1440x900 viewport",
      "location": "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/e2e/actor-sheet.spec.ts:20-58,121-172; D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-e2e-evidence-20261230.md §3; e2e/artifacts/actor-sheet-{1280x720,1440x900,1920x1080}.png",
      "evidence": "actor-sheet.spec.ts mocks '**/api/actors/**/sheet**' with legacy keys {instanceId, playerId, side, typeId, displayName, level, derived, primary} and no attributes/progression/equipment/actions/paths sections, and asserts condition-xp-pending/actor-standing-pending honesty on that incomplete sheet. The three viewport screenshots exist in e2e/artifacts/ (listing) but are mock-shell captures. Real projection shape is covered by W7 browser E2E (real server 5188, screenshot 1440x900 only). Not a functional defect; note for future e2e fixture alignment and multi-viewport live capture."
    },
    {
      "id": "CP7-P2-4",
      "title": "Marinara embedded Character-tab browser flow over the proxy was not driven end-to-end (documented limit in report §5)",
      "location": "D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-e2e-evidence-20261230.md §5; D:/Works/source/dynamic-story-studio/srcs/marinara/packages/server/src/services/game/ext/keepverse-menu-proxy.service.ts:30-37,163-175",
      "evidence": "Report §5 states the actual Marinara UI browser session was not started; coverage is the Studio host E2E over the real Keepverse server (studio-e2e JSON) plus the Fastify boot regression (proxy allowlist unified endpoints + /keepverse-api/characters rewrite + old sheet routes 404). Acceptable as a recorded limitation; a real embedded iframe playthrough remains the strongest U1 proof."
    },
    {
      "id": "CP7-P2-5",
      "title": "Legacy aptitude-share UI branch still exists for authored non-actor commanders",
      "location": "D:/Works/source/Keepverse/gk-web/web/fusion-rpg-web/src/ui/actor/AptitudesTab.tsx:59-66,144-160; ActorPanel.tsx:77-80,311-318",
      "evidence": "AptitudesTab routes to AttributesSheetPanel when props.sheet?.attributes exists (unified actor path; ActorPanel passes sheet={sheet.data}) and uses POST /api/actors/{id}/attributes/allocate with expectedRevision. LegacyAptitudesTab (useAptitudes/useUniqueAptitudes share reads) remains for sheets without attributes (authored commanders: ActorPanel sets actorId=null when !hasActorSheet). Not on the default UniqueActor path and consistent with CP3's honest-authored-state decision; tracked as a residual legacy surface only."
    },
    {
      "id": "CP7-P2-6",
      "title": "Known non-blocking limits carried forward and unverifiable-in-static-audit claims",
      "location": "D:/Works/source/Keepverse/tasks/actor-engine-todo.md:584,650,663,677-679; D:/Works/source/Keepverse/tasks/reports/actor-engine-closure-matrix-20261230.md last line; D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-e2e-evidence-20261230.md §4-§5",
      "evidence": "Carried P2s: canonical gear container's legacy stat.modify atk mod not surfaced in derived mods (visible slot only); embedded iframe hub falls back to polling; creation post-commit atomicity; static REQUIRED_KINDS 10-kind tuple + workspace resolver in content_bindings.py:18-28; passive sheet-level tree-atom assertion weak (CP6-RE-P2-2); baseline unrelated failures (Data 2 CLI missing DLL, Core 15 corpus/anchors, Server PassiveTree fixture). Test counts quoted by the report (PF2e rpg-engine 91/91, web 532 tests/tsc/build, ActorHubGuardTests 8/8, Server Commander/ProjectStanding 18/18, Core battle 8/8, proxies) were not executed in this read-only audit — only the JSON artifacts and screenshot were re-inspected. Repository clean/pushed state is taken from the supervisor's verified statement (root 3f76328, gk-core 5e4424e, gk-web fd477fe, gk-data 348e3a8, gk-content 496be4b, studio 1a686a3a569); this reviewer had no git access to re-verify."
    },
    {
      "id": "CP7-P2-7",
      "title": "S4 visual/architecture §7 checklist sign-off lacks a recorded delivered artifact",
      "location": "D:/Works/source/Keepverse/docs/architecture/actor-engine-master-plan.md §1 S4 row; D:/Works/source/Keepverse/docs/architecture/character-universal-architecture.md:283-310; D:/Works/source/Keepverse/tasks/actor-engine-todo.md:596 (CP3 P2) ; D:/Works/source/Keepverse/tasks/reports/actor-engine-w7-standalone.png",
      "evidence": "S4 proof names an audit checklist in architecture §7 signed off; §7 is still the checklist text without per-item sign-off, and CP3 carried 'enriched ?actor= E2E screenshots + architecture §7 checklist/independent visual review' as P2. W7 supplies one real-server 1440x900 standalone screenshot (inspected: real sheet, tabs, attributes, budget) plus three mocked viewport shots; the first paint of the real sheet is visibly sparse outside the Attributes tab. Cosmetic/evidence note only; no dead controls or placeholder copy observed in the inspected screenshot."
    }
  ]
}
```
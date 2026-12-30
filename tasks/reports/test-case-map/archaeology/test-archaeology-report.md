# Test Archaeology Report — gk-core (Wave A merge)

Classes classified: **94** across 2 wave(s).
This is a proposal register: no test was deleted or modified by the archaeology program.

## Counts

| Dimension | Distribution |
|---|---|
| Action | {'keep': 63, 'speedup': 16, 'move-tier': 10, 'merge': 4, 'known-red': 1} |
| Value | {'contract': 52, 'critical': 29, 'regression': 11, 'feature': 2} |
| Layer | {'L3-integration': 53, 'L2-contract': 37, 'L1-unit': 3, 'L4-e2e': 1} |
| Species | {'store-behavior': 34, 'guard-subprocess': 24, 'generator-mechanism': 12, 'cold-file-process': 11, 'wiring': 6, 'guard-static': 5, 'corpus-verdict': 2} |

## Retirement candidates (evidence-gated; owner approval required)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|

## Merge candidates

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|
| `Data.Tests` | `RpgStoreDalSmokeTests` | 7 | **merge** | regression | medium | Seven broad canary tests overlap the smaller RpgStoreSmokeTests on Init/file existence and almanac/activity round trips; merging the two smoke fixtures would remove a duplicate cla |
| `Data.Tests` | `RpgStoreSmokeTests` | 5 | **merge** | regression | medium | Five file-backed smoke cases substantially overlap RpgStoreDalSmokeTests (Init creates hot/media, player round trip, event/run insert, almanac promotion); the two classes are the n |
| `Data.Tests` | `MemoryStoragePlanTests` | 5 | **merge** | contract | medium | Five fast connection-factory tests (1.3s TRX) cover T2 while RpgStoreStoragePlanTests covers T3; merging the two tiny substrate classes would consolidate the module without losing  |
| `Guard.Tests` | `VerificationBoundaryMappingRepairTests` | 4 | **merge** | regression | medium | Incident-specific repair class whose registry assertions (:66,:83) and PlanOnly planner run (:116) exercise the same registry/planner surface as SplitCoreVerificationMappingTests a |

## Quarantine candidates (unknown/flaky — never silent delete)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|

## Speedup candidates (fixture/substrate/process reuse)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|
| `Guard.Tests` | `VerificationBoundaryWorkflowTests` | 59 | **speedup** | critical | high | Largest and costliest class: 59 cases / 239.6s summed TRX (max case 28.7s). Nearly every case spawns Python via RunPlanner (:34), RunPythonBoundaryGuard (:62), RunLibProbe (:98), R |
| `Data.Tests` | `DelveAttritionSettlementTests` | 44 | **speedup** | critical | high | 44 observable-state tests covering settlement, idempotent replay (:534), atomic cross-hook rollback (:773-802) and save-shape compatibility. The ctor re-loads and parses the real d |
| `Data.Tests` | `UniqueActorStoreTests` | 39 | **speedup** | critical | high | 39 tests cover receipts, rollback, sweep and equipment persistence with observable phase/row assertions; it joins the LawnAttritionTuning collection for static tuning. Largest case |
| `Guard.Tests` | `VocabRenameTests` | 35 | **speedup** | contract | high | All 35 cases go through Call (:185-224), which starts a fresh python process running the 108-line Harness (:32-140); every spawn re-imports vocab-rename.py and re-reads the rules J |
| `Data.Tests` | `LegionCargoStoreTests` | 28 | **speedup** | contract | high | 28 tests assert rows, stock/instance movement, capacity math and rollback. The ctor builds and customizes a full FirstLight world for every test (:42-78); the immutable template co |
| `Data.Tests` | `AchievementRegistryTests` | 20 | **speedup** | contract | high | The grammar/vocab theory cases (:25-93) are pure Core-type checks that do not use the store, yet the ctor pays full DataTestStore.Init for every test (:14-18); moving those cases t |
| `Data.Tests` | `CargoTransferTests` | 20 | **speedup** | contract | high | 20 tests with strong no-write-on-refusal and forced-failure atomicity assertions; shares the StructureCatalogSwap xUnit collection because it mutates a process-global catalog (:29- |
| `Data.Tests` | `DelveScopeTests` | 20 | **speedup** | critical | high | 20 tests cover world-kind isolation, validation profiles, door rules and replay receipts. Ctor loads the dungeon registry from disk per test (:26-30); shareable immutable catalog.  |
| `Data.Tests` | `EmpireFreeRespecTests` | 15 | **speedup** | critical | high | 14 of 15 tests are in-memory money/stock invariants; one compaction-survival test needs the file plan, yet the class-level DiskSemantics tag excludes the whole class from default ( |
| `Guard.Tests` | `DocCitationAuditTests` | 13 | **speedup** | contract | high | Five methods expand to 13 theory cases; each spawns Python with the audit harness template (:30-:69, Process.Start :69) which imports the audit module and serves one virtual docume |
| `Guard.Tests` | `TuningImmutabilityGuardTests` | 11 | **speedup** | contract | high | Every scenario builds a fresh temp git repository (NewGitFixture :196-204) with git init/config/add/commit and often a second commit (Commit :209), then spawns the Python guard (Ru |
| `Guard.Tests` | `RepoBoundaryGuardTests` | 11 | **speedup** | contract | high | NewCleanFixture (:186-215) writes five csproj trees and runs git init/config/add/commit for nearly every case, followed by a guard-repo-boundary.py spawn (RunGuard :276-288). The s |
| `Guard.Tests` | `TestSubstrateGuardTests` | 11 | **speedup** | critical | high | Ten planted-probe cases each spawn the guard over a one-file ProbeTree (:58-83, RunGuard :19-46). The five negative probes (swallowed Directory.Delete :95, File.Delete :123, untagg |
| `Data.Tests` | `ExpeditionRewardApplyTests` | 6 | **speedup** | critical | high | Five of six tests are in-memory; only Soul_trim... drives the file-only archive entry point, yet the class-level DiskSemantics tag removes all six from the default profile (:11-15) |
| `Data.Tests` | `WebGameIsolationTests` | 4 | **speedup** | contract | high | Three of four tests are in-memory isolation assertions; only the archive-exemption case needs a file-backed store, but the class-level DiskSemantics tag excludes all four from defa |
| `Guard.Tests` | `DocBoundaryTests` | 4 | **speedup** | contract | high | 4 cases but 47.4s summed (max 14.6s): the three [InlineData] doc paths each spawn a separate verify-change.py --plan-only process (Plan :28-38, theory :40-51) and the specificity c |

## Move-tier candidates (Heavy / DiskSemantics / regression plane)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|
| `Guard.Tests` | `EnforcementRegistryGuardTests` | 20 | **move-tier** | critical | high | 20 cases in 0.1s with zero subprocesses: pure JSON/file/CI parsing plus in-memory falsifiers for every rule. R1 (:135), R5 (:275) and R8 (:336) are three of the 11 current reds (ta |
| `Guard.Tests` | `TuningVersionAgreementGuardTests` | 10 | **move-tier** | contract | high | Zero Process.Start: ScanVersions (:46-80) is pure C# regex/file IO over src and gk-forge seedsmith, with temp fixture trees. The real-roots case (:266) reads the live tree but spaw |
| `Guard.Tests` | `CoreTestProjectPolicyTests` | 6 | **move-tier** | contract | high | Six manifest/tree/workflow scans with no subprocess; W5 (:161) and W6 (:190) re-parse ci.yml and release.yml with the same dotnet-test line logic CiWiringGuardTests uses, so the pa |
| `Guard.Tests` | `CiWiringGuardTests` | 5 | **move-tier** | contract | high | Sub-second pure ci.yml/tree scans with a planted-comment falsifier (:125). The line-prefix/exit-check parser (:143-160) duplicates logic in CoreTestProjectPolicyTests.IsWiredWithDo |
| `Guard.Tests` | `TuningRevisionLiteralGuardTests` | 5 | **move-tier** | contract | high | Source-text scans only (no subprocess). The TRX failure The_one_constant_is_what_the_server_and_the_validator_name (:104) coincides with the concurrently modified power tuning and  |
| `Guard.Tests` | `WorkflowExitCheckTests` | 4 | **move-tier** | regression | high | Theory over every workflow file (:35) plus a planted missing-check falsifier (:45); effectively zero cost. The command-prefix list (:18-27) is the maintained surface - the class it |
| `Guard.Tests` | `ResolverCopyParityTests` | 3 | **move-tier** | contract | high | W1 byte parity (:61) and W2 accessor surface (:89) are static; W3 (:120) spawns four python -c probes, one per environment accessor, which a single Python process could answer in o |
| `Guard.Tests` | `SubprocessPipeDrainGuardTests` | 1 | **move-tier** | regression | high | Single source scan (:24) over the test tree; the incident and fix are documented at TestSupport/ExternalProcess.cs:7-19. Sub-second isolated and no child process of its own; dev-fa |
| `Guard.Tests` | `TestShardManifestTests` | 15 | **move-tier** | regression | medium | Twelve cases are pure manifest/source/TRX-XML logic with no Process.Start; only HT6 (:354,:367,:381) spawns scripts/test_sharded.py in --replay-results-root mode (RunSharded :335-3 |
| `Data.Tests` | `ActionCorpusRealContentQualityTests` | 3 | **move-tier** | regression | medium | All three tests iterate the real committed action corpus and assert a content-quality verdict that changes when authored content changes, not when store code changes; this is the c |

## Rewrite candidates (implementation-coupled/invalid)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|

## Keep (sample, highest-case critical/contract)

| Project | Class | Cases | Action | Value | Conf. | Why |
|---|---|---:|---|---|---|---|
| `Data.Tests` | `ItemCardStoreTests` | 24 | **keep** | contract | high | 24 tests assert the rendered card, refusal reasons and byte equality against a hand-built model (:362), a strong observable read-model contract; a few cases read real set/action/di |
| `Data.Tests` | `AtomStoreTests` | 23 | **keep** | contract | high | 23 tests assert persisted rows, typed AtomRejectionReason values and revision/hash behavior through the real store. Fresh schema per test (:16-20) makes it a template-clone speedup |
| `Data.Tests` | `AlmanacSeedTests` | 23 | **keep** | contract | high | 19 distinct base-name cases assert projected DTO fields, rollback and stale-row deletion through the store; synthetic dumps keep the class in-memory. The enrichment sibling shares  |
| `Data.Tests` | `ContentHashStoreTests` | 22 | **keep** | critical | high | 22 tests pin the hash contract that downstream replay verdicts depend on, including insert-order independence and empty-catalog hash. Cross-cutting integrity contract; keep in PR p |
| `Data.Tests` | `AtomImportTests` | 22 | **keep** | contract | high | 22 tests cover the file/tree import pipeline, idempotency and provenance of refusals; temp dirs hold seed trees but the store is in-memory. Same import-contract family as Affix/Pow |
| `Data.Tests` | `PowerStoreTests` | 21 | **keep** | contract | high | 21 tests assert coefficients, hash movement and idempotent backfill through the store; the hash cases overlap conceptually with ContentHashStoreTests but protect power-specific rul |
| `Data.Tests` | `FusionStoreTests` | 21 | **keep** | critical | high | 21 money/material/contract-slot tests with rollback and replay assertions; strong observable-state coverage of a duplication-prone merge path. TRX 171.6s/21 is contended. |
| `Data.Tests` | `CharmCarryStoreTests` | 19 | **keep** | critical | high | 19 tests assert exclusivity at both the index and raw-insert layers, replay and corpus round-trip; the double-hold guard prevents item duplication, so PR plane is warranted. Corpus |
| `Data.Tests` | `DomainProgressStoreTests` | 18 | **keep** | contract | high | 18 small tests assert rows, ordering, replay and transaction ownership. This is the audit section 0 example: TRX reported 222.2s in-suite and ~1.0s isolated, direct evidence the 25 |
| `Data.Tests` | `ActionStoreTests` | 18 | **keep** | contract | high | 18 tests assert persisted rows, closed schema and grant resolution; ctor seeds five atom/container pairs (:18-28). The corpus importer class covers file composition; this class own |
| `Data.Tests` | `ContainerStoreTests` | 17 | **keep** | contract | high | 17 tests assert persisted rows, stable order and rejection reasons; the validator itself lives in Core per the class doc, so this is the database-only slice. Fresh store plus SeedA |
| `Data.Tests` | `SpeciesImportStoreTests` | 17 | **keep** | contract | high | 17 tests pin the import transaction, diff/skip and delete semantics at the store boundary; the class doc explicitly assigns the CLI stale-tree preflight to the CLI class, so the la |
| `Data.Tests` | `AtomRowWiringTests` | 16 | **keep** | contract | high | 16 tests assert typed AtomRejectionReason values through UpsertAtom; the class doc explains it deliberately fills seams the first E4 cut missed, so the overlap with AtomStore is in |
| `Guard.Tests` | `ClassSystemGuardTests` | 16 | **keep** | contract | high | Fourteen planted rule cases each spawn the guard with hand-written roster/catalog/tuning/source fixtures (Run :380-393), plus the real-tree green case (:27) and phase reachability  |
| `Data.Tests` | `AllocationRespecTests` | 15 | **keep** | critical | high | 15 tests assert balances, ledger rows, counters and replay receipts, including the "refusal writes nothing" invariant; ctor configures two tuning hubs (:24-42) which are process-gl |
| `Data.Tests` | `DropTableStoreTests` | 15 | **keep** | contract | high | 15 tests mix DAL invariants with full shipped-corpus import/pipeline cases; the corpus cases are content-sensitive and could be split into a nightly corpus-verdict class if isolate |
| `Data.Tests` | `ExpeditionStoreTests` | 13 | **keep** | critical | high | Thirteen tests assert durable rows, receipts and cross-handle concurrency (same manifest returned, single pay), not internals; schema-upgrade and unknown-version cases guard save c |
| `Data.Tests` | `RpgStoreStoragePlanTests` | 13 | **keep** | contract | high | 13 tests pin the storage substrate every in-memory test relies on; the T2 connection-factory class is the natural merge partner but the T2/T3 split is documented. TRX 119.1s/13 is  |
| `Guard.Tests` | `BattleResponsibilityGuardTests` | 13 | **keep** | contract | high | Eleven cases run the real guard against distinct synthetic registries/trees (RunGuard :35-52), including an ACL-denied directory case that also spawns icacls twice (:225,:247); the |
| `Data.Tests` | `ColdArchiveCompactionTests` | 12 | **keep** | critical | high | 12 file-backed tests assert real archive files, hot-table counts and failure atomicity through the leak-proof helper. Already DiskSemantics and excluded from default; the archive/p |
| `Data.Tests` | `WorldCommandStoreTests` | 12 | **keep** | contract | high | 12 tests assert log rows, replay flags, ordering and backward-compatible payload hydration; ctor seeds one world (:17-23). TRX 189.3s/12 is contended. |
| `Data.Tests` | `DomainImportTests` | 12 | **keep** | contract | high | 12 tests cover the import writer and its schema-compat case using hand-built passing fixtures; the doc notes real domains currently refuse preflight (documented content gap), which |
| `Data.Tests` | `ActionCorpusImporterTests` | 11 | **keep** | contract | high | 11 tests mix synthetic mechanism with the real committed action rounds; the real-corpus assertions are content-sensitive but also prove the importer against shipped files, so keep  |
| `Data.Tests` | `AffixImportPathTests` | 11 | **keep** | contract | high | 11 tests assert import rows, hash stability and violation naming; the swept-folder scanner half lives in AtomImporter.Tests per the class doc, so cross-project overlap is deliberat |
| `Guard.Tests` | `GuardRunnerTests` | 11 | **keep** | critical | high | Every case deliberately runs the REAL run_guards.py (:36-52) against a FakeTree whose fake guards are themselves separate Python interpreter processes (:55-56,:272-293); the nested |
| `Data.Tests` | `DataTestStoreTests` | 10 | **keep** | contract | high | This is the substrate every other class depends on; its file-plan rows legitimately need DiskSemantics while memory rows are fast, but splitting the helper proof offers little gain |
| `Guard.Tests` | `VerificationTopologyTests` | 10 | **keep** | critical | medium | Mixed class: static workflow/registry assertions plus Python/git child runs (RunPython :27, RunGit helpers; 9 process markers). The ExternalProcess helper itself records this class |
| `Data.Tests` | `SaveIdentityLegacyZombossTests` | 9 | **keep** | critical | high | Nine classification tests share the migration file and fixture but own the SE4.16 verdict; they are save-identity safety and should stay in PR plane. TRX 100.7s/9 is contended. |
| `Data.Tests` | `GateCounterSeedTests` | 9 | **keep** | feature | high | Nine store-level tests cover the seeding routine; proxy math itself lives in Core ExistingSaveSeedTests per the class doc, so overlap is split by layer. TRX 63.0s/9 is contended. |
| `Guard.Tests` | `PowerGuardTests` | 9 | **keep** | contract | high | Real-tree guard (:27) and InventoryJson parse (:35) plus planted G1-G4 cases. The real-tree guard is one of the 11 current reds (tail line 8): the working tree modifies data/tuning |
| `Data.Tests` | `TreeCatalogMigrationTests` | 8 | **keep** | critical | high | Eight tests protect passive-tree save compatibility across corpus versions; R5 intentionally lives in TreeCatalogImportTests. Keep both; migration rules are player-allocation safet |
| `Data.Tests` | `PowerCoefficientImportTests` | 8 | **keep** | contract | high | Eight tests reuse the generic import/idempotency contract for the coefficient content type; distinct spec module and table, so keep separate. TRX 95.9s/8 is contended. |
| `Data.Tests` | `TreeCatalogImportTests` | 8 | **keep** | contract | high | Eight tests pin import atomicity and forward-compat of retired node ids; distinct from the migration-rule class by task C4/C5. TRX 80.8s/8 is contended. |
| `Data.Tests` | `StoragePurgeTests` | 8 | **keep** | critical | high | Eight file-backed tests assert deletion/refusal counts, real file removal and path-traversal rejection; deletion safety warrants the disk plane. TRX 70.4s/8 is contended. |
| `Data.Tests` | `AlmanacSeedEnrichmentTests` | 8 | **keep** | feature | high | Eight focused tests cover the enrichment sub-feature against the same tables; distinct matching contract from the rebuild class, so merge is optional and not required. TRX 54.7s/8  |
| `Guard.Tests` | `StatTaxonomyGuardTests` | 8 | **keep** | contract | high | Real-tree green (:26), six planted P1-P4 cases and reachability (:19), same fixture/run shape as PowerGuardTests but a distinct guard and spec; the two are sibling contracts, not d |
| `Guard.Tests` | `PvzWriteSurfaceGuardTests` | 8 | **keep** | critical | medium | Seven fixture guard runs plus the real-tree case (:126) and registry-invariant test (:137). TRX reports 7 failed including hermetic planted cases, but the authoritative 2026-12-30  |
| `Data.Tests` | `SeedImportRunnerTests` | 7 | **keep** | critical | high | Seven disk-semantics tests use temp trees plus owned-folder sweeps; the routine is the actual production boot path, so keep on full/nightly/gate. TRX 107.9s/7 is contended. |
| `Guard.Tests` | `DalGuardTests` | 7 | **keep** | contract | high | Two guard runs (real :31, planted :53) plus four static csproj assertions (:98-129) and reachability (:24). The csproj checks overlap RepoBoundary B1/B2 conceptually but assert the |
| `Guard.Tests` | `SecondaryNoUnityGuardTests` | 7 | **keep** | contract | high | Four guard scenarios plus static csproj checks and reachability; the Injector-allowed inverse case prevents over-broadening. 5.4s summed is contention. The host-assembly ban overla |

# Legion Group A — visual review evidence

Screenshots: `groupA-start.png` (session start, Gryphon active), `groupA-step.png`
(after one Basic Attack step: Gryphon advanced, Spearman active). Captured by driving
the real server + standalone `/legion.html?autostart=1` page in headless Edge
(Playwright), 1400×1000.

## What the review found (first pass)

1. **Internal ids leaked everywhere** (`fantasy.spearman`, `wave:0`, units line) —
   fixed: display names only (pack `name` field), test asserts no `fantasy.*` text.
2. **Lingui strings rendered garbled** — root cause was not locale: the new messages
   were never extracted into `en/messages.po`, so runtime fell back to a transformed
   rendering. Fixed by `npm run extract` (+ explicit `setLocale("en")` in the
   standalone entry); verified `h1 == "Legion Battle (fantasy pack)"` in-browser.
3. **Board does not fill its canvas** — Phaser `RESIZE` stretches the canvas to the
   container while the board draws at fixed pixel size top-left; right half is empty
   black. Open defect for the presentation rebuild (center/scale the board).
4. **Still a debug-looking surface overall** — flat hex tokens, no environment
   layer, no unit animation, no decorative HUD frame. This is scaffolding that
   proves wiring; per the revised ADR (presentation architecture + Visual QA gates)
   it does **not** count as a finished battle screen. The presentation rebuild
   (layered scene, animated units, HUD chrome) is the next slice, following the
   `game-presentation` skill.

Functional evidence remains: session step flow works end-to-end in the browser
(click Basic Attack → Gryphon advances, log line appears, turn passes to Spearman).

## Addendum 3 (2026-12-30, streamed animation + background — RESOLVED)

`streamed-anim-start.png` / `streamed-anim-mid.png`: real .DEF sprites at native
scale with bbox-anchored feet; the mid shot catches the Gryphon mid-stride in its
MOVING pose after one Basic Attack step (tween between snapshots, lunge/hit/death
groups wired through ClipStage).

Background streaming initially measured as blocked (`/images` exported a 32×32
placeholder; `/raw` returned LOD-archive bytes). Root cause found in the export
path itself: `exportImage` in the VCMI client resolved images through prefix checks
that never try the bare filename the game loads battlefield BMPs by, falling back
to the DEFAULT placeholder. Fixed by routing export through
`BitmapHandler::loadBitmap` (the game's own loader: bare → DATA/ → SPRITES/) —
`/images/CMBKGRMT.BMP.png` now exports the real 800×556 battlefield (verified
byte dimensions + screenshot `streamed-background.png`: HoMM3 grass-hills ground
under the fight). The procedural ground remains only as the no-stream fallback.

## Addendum 2 (2026-12-30, placeholder units + HUD completion)

`placeholder-units-start.png`: generated archetype sprites are on the board
(wings encode flying, palette encodes tier, count badge per stack, gold selection
ring on the active Gryphon), inspector shows band stats/abilities/retaliation, and
the action bar still renders from pack data. Known defects, recorded not hidden:
squad deployment at the left edge sits partly under the top-left/roster panels
(camera framing vs panel overlap — resolve when the deployment screen lands);
placeholder figures are crude silhouettes by design until streamed VCMI assets
arrive (animation playback deferred with them per owner direction); environment
is still flat procedural ground (M4 terrain depth not done).

## Addendum (2026-12-30, layout correction after owner review)

Verdict on the layout above: **not acceptable** — DOM blocks stacked in page flow
with the canvas squeezed between them violates game-view composition. Corrected to
the standard structure and re-screenshotted (`layout-fullviewport-*.png`): the
Phaser battlefield fills the whole viewport (free camera: drag pan, wheel
zoom-to-pointer, native 1:1 framing for oversized fields), and every HUD element is
an absolutely-positioned overlay panel above it — title/round top-left, turn-order
strip top-center, army rosters left/right, data-driven action bar bottom-left,
grid modes + collapsible log bottom-right. Panels show/hide independently (log
toggle; session-gated groups) without reflowing the battlefield.

**Overall verdict remains not-yet-pass**: layout architecture now correct, but
presentation is unfinished — no unit rendering/animation yet (milestones M4/M5 of
the battlefield plan), environment is a flat procedural ground. Do not declare the
screen done until units are animated actors on a layered field and a fresh
screenshot review passes the ADR's Visual QA checklist.

## Addendum 4 — W0 baseline audit (2026-12-30, measured, single scale)

Full audit: `spec-legion-visual-language.md` §1. Annotated evidence: `w0-audit-annotated.png`,
`w0-audit-start.png`, `w0-audit-tactical.png`; simulation: `w0-deuteranopia-sim.png`.
All sizes measured on the 1400×1000 PNGs (effective CSS root ≈13.9px; nominal 16px-root
Tailwind numbers are not used).

- Own army is **not visible** in `layout-fullviewport-start.png` (no squad sprite discernible).
- `streamed-polish.png`: title panel 333×110px (36,630px², 2.6%) with a 3-line Tier-3 dump;
  Bowman largely behind it (≈35% visible below the panel edge); roster 180×110px wraps `HP`;
  inspector 334×75px mono wall; hex readout clipped at right edge; concentric gold/cyan rings
  on the active Gryphon (F1); HP-bar colour encodes side, not danger (F12).
- `groupB-legal-tactical.png`: legal overlay ~40–45% of field at alpha 0.32; path preview is
  2 sparse segments with no per-hex steps (F9); placeholder Gryphon head clipped by top band.
- Contrast sampled from PNG pixels: amber-100 text on panel ≈18.2:1 (14.6:1 composited over
  bright grass) — passes; ally teal on grass 1.69:1 and enemy crimson on grass 1.11:1 — fail as
  thin strokes, hence dark-backing-plate rule in the token spec.
- Independent W0 gate audit returned FAIL on the first spec draft (wrong baseline numbers,
  missing range-band/teleport glyphs, absent deuteranopia evidence, broken traceability);
  repairs landed in the same spec revision before re-audit.

## Addendum 5 — W7 acceptance (2026-12-31, final build, measured)

**Verdict: PASS with recorded defects/debt** (list below — nothing silently dropped).
Evidence on this build: `w7-mouse-deploy.png`, `w7-mouse-victory.png`, `w7-stances.png`,
`w7-crop-strip-stances.png`, `w7-crop-medallion-armed.png`, `w7-crop-forecast.png`,
`w7-kb-deploy-focus.png`, `w7-kb-victory.png`, `w7-fusion-control.png`, `w7-streamdown.png`,
`w7-measure-battle.png`; settings/keyboard evidence from W6 (`w6-*.png`, `w6r-*.png`).

### Playthroughs (SC1, RO6/RO7)

- **Mouse, clean boot:** deployment tray (no autostart) → custom army fielded by clicks
  (Seraph ×2 in, Bowman out) → full battle to victory using mouse-only inputs (click to arm,
  hover forecast, click to lock, click again to confirm; first Seraph defends and first
  Spearman waits by mouse for the stance capture). Script-asserted victory visible.
- **Keyboard, clean boot:** Tab traversal focuses the Start button (10 Tabs, script-asserted
  `data-testid === legion-deploy-start`; W6 MINOR-4 closed — no queue hijack pre-battle),
  Enter starts the battle, then arrows-snap + Enter + hotkeys fight to victory (Round 3)
  with zero mouse calls in that page. In-place ≤2 inputs, move+strike ≤3 with preview.
- **Lifecycle:** deployment → battle → victory casualty bars → Back to deployment keeps tray
  choices and a clean field (W5 gates). Scope record C-T5.2 stands: quantity selection with
  server-validated placements, not direct field click-place (debt below).

### Baseline re-measurement (spec §4 method, 1400×1000 DOM bounding boxes)

| Surface | W0 baseline | W7 final |
|---|---|---|
| Own army in initial framing | not visible (D9) | Spearman fully visible; Bowman visible behind/above; Gryphon fully visible |
| Title panel | 333×110 = 36,630px² (2.6%) w/ Tier-3 dump | 198×67 = 13,266px² (0.95%), title+round only |
| Permanent panels total | ≈11% | 9.90% measured (title 0.95 + strip 0.93 + rosters 2.56 + medallion 5.37 + controls ≈0.1) |
| Deployment panels | — | 303×211 = 4.57% (tray nested inside title panel) |
| Path preview | 2 sparse segments (F9) | per-hex legal overlay + server-path playback (W3/W4 gates) |
| Rings | concentric gold/cyan (F1) | shape-coded: dashed active ring, corner-bracket inspect, intent hex, approach dashes |

### Blind icon test (T7.5, honest n)

Three fresh rater sessions (LLM sessions in this environment — **not human players**;
a human playtest remains post-delivery debt). Each saw unlabelled crops only and answered
9 items: active stack, waited stack, defended stack, armed action, forecast damage range,
forecast kills, forecast retaliation, hit chance, ally/enemy side glyphs+units.
**Result: 27/27 correct (100%)** — every item ≥80% (3/3 raters each), including the pure
shape items (hourglass ⌛ = waited, shield ⛨ = defended, ▲/▽ = side). Limitations, stated:
forecast items (Q3) test rendered text layout rather than iconography, and Q2 had the
"Attack armed" hint text available; the glyph-shape items (Q1b/Q1c/Q4) carried no text
answer. Untested glyph forms (boot/move cursor, threat claw-ticks, paired wings, range
rings, intent ring) are **not** covered by this test — recorded as debt below, not passed.

### RO1–RO10 / SC1–SC4 checklist

| ID | Verdict | Evidence pointer |
|---|---|---|
| RO1 player-chosen play | PASS | W1–W3 gates; mouse+keyboard confirm chains in W7 captures |
| RO2 tier-1 at a glance | PASS | medallion meters/pips + turn strip in every W7 frame |
| RO3 tier-2 hover context | PASS | forecast/threat/path evidence W3 + `w7-crop-forecast.png` |
| RO4 playback proportional | PASS | W4 gate (path legs, projectile, hit-stop/shake, corpses, motion gate) |
| RO5 icon language | PARTIAL | blind test 27/27 above for tested items; 5 glyph forms untested (boot cursor, threat claw-ticks, paired wings, range rings, intent ring) — debt #2, RO5 not closed until tested ≥80% or redesigned (final-auditor condition on this verdict) |
| RO6 lifecycle | PASS* | W5+W7 playthroughs; *click-place deferred per C-T5.2 |
| RO7 keyboard loop | PASS | W6 gate + W7 clean-boot keyboard victory (Tab→Start→battle) |
| RO8 settings persisted | PASS | W6 gate + SC4 reload assertions (motion/grid/text/queue) |
| RO9 no debug text | PASS | display names only; sanitised log; `fantasy.*` asserted absent in tests |
| RO10 visual QA | this addendum | measured re-take above vs W0 baseline |
| SC1 clean-boot full battle | PASS | both W7 playthroughs to victory |
| SC2 screenshot set clean | PASS | W7 set: no debug strings, no Tier-1 text walls at 1400×1000 |
| SC3 fusion control | PARTIAL | T7.3 boot task met (control renders, zero page errors reported by script — not in evidence folder; the "Rise of Summoner" title does not appear in the frame). SC3's "battles unchanged" is NOT proven: pack-genericity fixture (March!/Strike!/Hold/Guard) + boot only — full fusion battle replay owed, debt #4 (final-auditor condition on this verdict) |
| SC4 settings immediate+persist | PASS | W6 reload assertions incl. JSON equality (reduced-motion from W4) |

### Open defects / debt (explicit owners)

1. **Direct field click-to-place + red-ghost preview** — deferred by C-T5.2 (quantity tray
   ships). Owner: deployment-depth pass after W7.
2. **Untested glyphs:** boot cursor, threat claw-ticks, paired wings, range rings, intent
   ring were not in the blind test. Owner: glyph QA pass (redesign any <80% then).
3. **Human blind/play playtest:** raters were LLM sessions (n=3). Owner: post-delivery
   human session; re-run items if a human misses any. **CLOSED by owner decision
   2026-12-31: the owner plays directly and reports feedback via improvement
   tickets outside this plan; this item is no longer plan debt.**
4. **SC3 scope:** fusion control *boot* verified; a full fusion-pack battle replay was not
   re-run under W7. Owner: fusion control suite (pack-generic GUI itself is fixture-proven).
5. **One-shot VFX not reset-tracked** (projectile/floater self-end ≤900ms; may flash <1s on
   deployment if Back pressed instantly). Owner: presentation polish.
6. **Engine test debt:** double-wide custom placement not pinned by a real-pack test
   (fixture is single-wide). Owner: core tests.
7. **CSS micro-durations ungated** (roster fade, meter drain, nope shake) and **hit-stop
   share keyed to attacker HP** (display only). Owner: presentation polish.
8. **TD-G1 gamepad** — owner decision 2026-12-30, deferred by charter, not a W7 defect.

## Addendum 6 — W8 closure: RO5 glyphs + SC3 fusion battle (2026-12-31)

**Verdict: PASS for closure of the two PARTIAL items, with rings retired.**

- **RO5 (T8.1):** five previously untested forms blind-tested (n=3 fresh LLM
  rater sessions per round, transcripts in `w8-blind-transcripts.md`).
  Threat claw-ticks 3/3, intent hex 3/3, boot cursor 3/3, paired wings 3/3 —
  all ≥80% (unanimous). Range rings FAILED three rounds in a row (bare ring,
  ring+» chevron, amber penalty territory: 0/3 strict each round, ≤67% even
  lenient) and are **retired in code** (`rangeG`/method/exffect removed;
  BattlefieldScene carries the retirement note). Penalty semantics now ride
  the forecast card (FAR SHOT chip + penalised hit chance) and red
  legal-target outlines — recorded as a glyph retirement, not a glyph pass.
  Boot-cursor capture method disclosed: isolated native-size SVG render
  because headless screenshots cannot composite the OS cursor (capture scripts
  preserved under `w8-scripts/`). Post-retirement ranged forecast verified
  in play: `w8e-farshot.png` (FAR SHOT chip + Hit 90% on the final build).
- **SC3 (T8.2):** fusion legion corpus authored in gk-data
  (Pea Guard/Spiker/Batwing; `9532caf`) and GUI threaded by `?pack=`
  (fantasy default behaviour-identical — URL now carries explicit
  `pack=fantasy`, server-side default unchanged; `gk-web a4ccdd1`). Clean-boot replay on the
  fusion pack: tray lists fusion units, Pea Guard ×10 + Spiker ×5 fielded,
  keyboard battle to victory Round 3 (`w8-fusion-deploy.png`,
  `w8-fusion-victory.png`; placeholder silhouettes where no streamed art
  exists). "Battles unchanged" is now proven by a real second-pack battle
  through the same GUI, not boot+fixture.
- Still open (unchanged owners): RO6 direct click-place (C-T5.2), human
  playtest replacing LLM raters, minor presentation debts, TD-G1.

## Addendum 7 — W9 debt closure + CV human-simulation playtest (2026-12-31)

**Verdict: PASS pending auditor; TD-G1 remains owner-deferred.**

- **T9.2** One-shot projectile/floater effects are tracked in-scene and
  destroyed by `resetBattleState` (`gk-web b3f6650`); the CV run's
  back-to-deployment frame is clean.
- **T9.3** CSS micro-durations (roster fade, meter drain, nope shake) route
  through the motion gate (0ms / no shake under reduced motion); hit-stop
  share now divides by the defender's max HP.
- **T9.4** Real-pack double-wide placement pinned (Gryphon head 14/tail 13
  legal, head 13/tail 12 refused by zone); 39/39 legion tests with
  `FANTASY_PACK_DIR` set (`gk-core 8b40c44`).
- **T9.5 RO6 click-place:** select a tray stack → hover ghost (amber valid /
  red-slash invalid, same footprint-in-zone rules the server enforces) →
  click or arrows+Enter sets its head; untouched stacks keep row defaults
  (`gk-web 23cd757`). C-T5.2 narrowing is superseded by this delivery for the
  placement gesture; server contract remains final validator.
- **T9.6 CV bot playthrough** (`w9-scripts/legion-w9-cvbot2.mjs`, final run):
  a pixel-only player — gold active ring, teal/red enemy clusters, legal
  overlay flood clusters, forecast-card darkness delta, victory-modal
  pixel density — fielded Spearman ×10 + Seraph ×2 (Seraph click-placed to a
  custom hex, gold ring at y≈396 vs default ≈250), attacked 3× (field-diff
  logged per strike; script now asserts diff>0.002 — W9 auditor MINOR-2),
  defended 3×, and won in Round 4
  (`w9cv-victory.png`, `w9cv-backdeploy.png`, run log `w9-cvbot-run.log`).
  Disclosed non-CV inputs (W9 auditor MINOR-3, enumerated): tray steppers,
  pick-chip click and Start/Back via DOM; placement acceptance read from the
  DOM placing hint; medallion buttons via measured layout coordinates;
  `waitIdle` polls button-disabled purely for click timing and `domState`
  is log-only except the Defend fallback's before/after active-name read;
  one DOM fallback click for Defend when a layout click missed. Battlefield
  target/action *decisions* (which hex, which enemy, attack vs move vs
  defend) are pixel-derived.
  Two earlier bot iterations failed honestly (HP-bar sampling missed the
  3px bar; a varying-clip comparison produced false forecasts) and were
  fixed by detector changes, not by weakening assertions.
- Still open: TD-G1 gamepad (owner-deferred 2026-12-30). Human playtest is
  **closed by owner decision 2026-12-31**: not plan debt — the owner plays
  directly and reports feedback via improvement tickets outside this plan.
  (Historical limitation statements above remain accurate descriptions of the
  evidence as captured; this note governs their disposition.)

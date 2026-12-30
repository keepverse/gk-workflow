# ADR: Legion combat HUD — one Phaser surface in Keepverse, six groups

**Status:** Accepted 2026-12-30 (owner direction same day; follows
[adr-fantasy-legion-slice.md](adr-fantasy-legion-slice.md) and the frontend-unification
note in [consumer-map.md](consumer-map.md)). **Scope of this ADR:** the inventory and
grouping only. Per-group design happens in vertical slices, each played for real and
screenshot-reviewed before it counts as done.

## Context

The legion slice ships a complete headless loop (catalog → hex board → stack combat →
endpoint) with one minimal Phaser view. A tactical battlefield is a decision surface:
the player must see whose turn it is, where every stack can go and threaten, what a hit
will do *before* committing, and must be able to act identically by mouse, keyboard and
gamepad. References studied: VCMI (army slots, movement/target highlighting, creature
info), Baldur's Gate 3 (party frames, action hotbar, damage forecast, reaction prompts),
console tactical conventions (shoulder-button unit cycling, cursor snap, hold-for-radial
action wheel, confirm/cancel instead of click-to-execute), and the standing tactical
standard (threat overlay, path preview).

## Decision

1. **One HUD inventory, 19 surfaces**, grouped into six design groups (below). This ADR
   is the general record; detailed ADRs are written **per group**, and **per item only**
   where a single surface carries its own interaction risk (forecast, deployment).
2. **Everything lives in Keepverse `gk-web`** (`stages/legion/` Phaser stage + shared
   shell). No Studio/Marinara/VCMI surface participates. The shell pieces — `StageHost`,
   `PanelShell`, keymap/global-keys, toasts, log patterns — are reused as-is; the legion
   stage must not grow a second shell.
3. **One selection model for all inputs.** Mouse, keyboard and gamepad drive the same
   cursor/pick model: shoulder keys cycle living stacks in turn order, the cursor snaps
   to the nearest stack/cell in the pressed direction, and attacks are confirmed from a
   forecast — never click-to-execute blind. The existing shell keymap is the single
   binding registry.
4. **Server decides, HUD renders.** Every legality question (reachable, in-range,
   retaliation left, shots left) is answered by the server/engine state the stage
   already consumes; the HUD renders highlights and forecasts from that state and adds
   no rule of its own. (Slice limitation, recorded: the current endpoint returns a
   finished battle; per-activation state for live highlight/forecast is the first
   server-surface task of Group B.)
5. **Verification is playing, with pictures.** Each group slice is accepted only by:
   a real browser playthrough over the server endpoint, screenshots per surface, and a
   written visual review (what was unreadable/cluttered/ambiguous, what changed).
   Unit tests pin pure logic (layout math, view models); they never substitute for the
   screenshot pass.

## Presentation architecture (added 2026-12-30 after the first screenshot review)

The first Group A screenshot was judged — correctly — a debug combat simulator, not a
game screen: flat hex boxes, no environment, no animation, and internal ids
(`fantasy.spearman`, `wave:0`) leaked into player-facing text. Root cause recorded so it
is not repeated: the work treated "build the HUD inventory + wiring" as the deliverable,
when the deliverable is a **game presentation system**. The corrected architecture,
studied from the VCMI battlefield in the Studio tree (`srcs/vcmi/client/battle/`):

- **Explicit render layers, owned and ordered** (mirroring VCMI's
  `EBattleFieldLayer`): corpses/wrecks → terrain & ground obstacles → walls/props →
  stacks → foreground obstacles → stack amounts/badges → effects. Plus, above the
  field: HUD frame, contextual interaction layer (highlights, path, forecast), and
  modal/tooltip layer. One flat canvas of boxes is the failure mode this forbids.
- **Viewport-first composition.** The battlefield viewport fills the stage; HUD
  elements are overlay layers anchored to edges (top strip, side rosters, bottom
  action bar) that show/hide independently — never blocks in page flow around a
  shrunken canvas. Framed chrome is legitimate for information-dense tactical play
  (HoMM3's own screen is framed) only while the viewport stays dominant; a
  header/sidebar/content document layout is a web dashboard, not a game screen,
  regardless of how many panels it contains.
- **Units are animated actors, not tokens.** VCMI's `CreatureAnimation` plays grouped
  sprite states (idle/move/attack/shoot/death, facing flip, selection border, speeds
  per group) and battle events are *played* through an animation queue (movement along
  the path, projectile and effect controllers) — never teleported between snapshots.
  The Phaser scene must do the same with whatever art the pack owns: snapshot
  interpolation (move along the path, attack lunge, hit reaction, floating amounts)
  at minimum; sprite-frame animation where art exists. Static redraw-per-step is a
  debug view, not the product.
- **Assets:** HoMM3 `.def` creature art is original-game data and is **not** in this
  repo (only GPL VCMI mod assets are: action/queue icons, range highlights). Creature
  presentation therefore uses cohesive art-directed placeholder sprites generated for
  the pack (consistent silhouette, palette, anchor, shadow), upgraded to real art
  later without touching layout or logic. Raw geometric primitives labelled with
  counts are acceptable only as scaffolding, never as the reviewed result.
- **No internal identifiers in player-facing text, ever.** Display names from pack
  data everywhere (rosters, turn strip, active label, inspector); ids, keys and
  debug slugs stay in code, logs and tests.
- **Two QA tracks, separately gated.** Gameplay QA (damage, order, legality,
  determinism) and Visual QA (hierarchy, composition, depth, sprite/animation
  quality, typography/spacing, no leaked debug text) run independently; 100% gameplay
  QA with a debug-looking screen is a failed slice. Visual QA evidence = screenshots
  from real play plus a written deficiency list that was then corrected
  (research → spec → assets → implementation → screenshot review → correction loop).
- **Definition of done for any HUD group:** the screenshot is recognizable as a real
  RPG battle screen at target resolution, every control on it works, and no internal
  identifier is visible. A working hex grid with buttons does not meet it.

## The inventory (19 surfaces, six groups)

**Group A — Battle frame** *(one group ADR)*: turn-order strip; round/phase indicator;
army rosters for both sides (click-to-select + camera jump).

**Group B — On-map interaction** *(group ADR; per-item ADR for forecast input model if
needed)*: unified cursor/selection; movement-range highlight; path preview; target
highlight; threat-range overlay toggle; on-map stack badges (count, HP, flying/shooter,
waited/defended); camera affordance.

**Group C — Decision support** *(per-item ADR for the forecast popup; group ADR for the
rest)*: damage-forecast popup; stack inspector (band stats, abilities, retaliation
count, shots left); action bar (attack/move/wait/defend + reserved slots, hotkeys).

**Group D — Record** *(group ADR)*: battle log; casualty/victory report.

**Group E — Before the battle** *(per-item ADR)*: army setup/deployment screen
(unit + count choice, two-column placement).

**Group F — Help & settings** *(group ADR)*: controls/help overlay (mouse/keyboard/
gamepad legend, unit-cycle keys); minimal settings (animation speed, reduced motion).
The BG3-style reaction prompt is inventoried but **deferred** until reactions become a
player choice — retaliation in the slice is automatic.

## Consequences

- New-build surface is bounded: turn strip, hex overlay rendering choices, forecast
  popup, deployment screen. Everything else reuses shell/panel/keymap machinery that
  already serves the world and lawn stages.
- The live per-activation server surface (legal actions + forecast per activation)
  becomes required work — the finished-battle endpoint is not enough for Group B/C.
- Each group lands as its own playable slice with screenshots; a group is not "done"
  on tests alone.
- Deferred surfaces (reaction prompt) stay listed so reserving their space is a
  decision, not an accident.

## Phaser foundation — corrected working method (2026-12-30)

The first Group A scene was built as one `create()` that redraws Graphics boxes per
snapshot, destroying and recreating the whole Phaser.Game per step. That bypasses the
framework the codebase already has. The lawn stage (`gk-web/src/game/scenes/`) is the
reference architecture and the legion scene must follow it:

- **Lifecycle:** `BootScene` pattern — `init` resets run state, `preload` queues/
  generates textures, `create` builds objects, `update` steps systems. One Game per
  stage mount via the shared `createGame` factory; teardown through `destroyGame`
  (settled-mutex), never destroy+recreate per refresh.
- **Fixed board layers:** `createBoardLayers` — terrain → structures → units →
  overlays containers at depth ×1000. Everything renderable registers into a named
  layer; nothing draws freehand onto the scene.
- **Model→scene sync as systems:** the lawn's `SyncFromModelSystem` + EventBus +
  `PtrEntityRegistry` pattern (server ptr → sprite) is the template: the legion scene
  consumes session snapshots through a sync system, not by rebuilding the world.
- **FX from pools:** `FxPool` (rings with tween-kill on release) is the pattern for
  selection rings, hit flashes and floating amounts — pooled GameObjects, no
  per-frame allocation.
- **Camera + input as shared systems:** `bindCamera`, keyboard navigation and pick
  systems exist for the lawn board; the legion board reuses their seams instead of
  inventing pointer handling in the scene.

**First layer to build (before any HUD surface): the battlefield foundation** —
Boot/preload texture generation per unit archetype (cohesive placeholder sprites,
shadow blob, per-archetype palette), the four board layers with painted hex terrain,
entity registry (actor key → sprite/container), snapshot sync that
**tweens sprites between snapshots** (move along hex path, attack lunge, hit flash,
death fade — snapshot interpolation, the same playback the Studio PixiJS POC proved
with `poll`-free ticker tweens, particles and floating text), and the FxPool-backed
selection ring. HUD groups A–F then land on this foundation; forecast/overlays are
renderers into the overlays layer, not new scenes.

**Camera/model corrections (2026-12-30, expert review + owner):** field size is
configuration per environment (`BattlefieldConfig` cols/rows/reserved edges — the
17×11 VCMI field is one config, never a hardcoded constant in geometry code), and
the camera is a **free viewport** (drag pan, wheel zoom-to-pointer, bounds with
margin): fields larger than the viewport are explored by moving the camera, never
shrunk to fit. One `HexGeometry` instance per environment is the only coordinate
authority. Milestones stop at M3 (geometry + base rendering + interaction) for
acceptance before terrain/units/tactical layers (M4–M6).

Techniques adopted from the Studio PixiJS POC (`rpg-engine/poc-pixi-tactical`, a
verified build with screencast evidence): procedural canvas spritesheets with
per-frame anchors, ticker-tween movement along a path, lunge attacks, particle bursts,
floating damage text, camera pan/zoom, hover path preview. Its stack conclusion
(Pixi over Phaser for a standalone graphics layer) does not bind Keepverse, whose
stages already run on Phaser; the *techniques* port, the framework stays.

## References

- Slice ADR + plan: [adr-fantasy-legion-slice.md](adr-fantasy-legion-slice.md),
  `tasks/fantasy-legion-slice-plan.md` (Progress log, Waves 0–7)
- Consumer map (frontend-home decision): [consumer-map.md](consumer-map.md)
- Existing stage: `gk-web/web/fusion-rpg-web/src/stages/legion/`
- References studied: VCMI `lib/battle/` + client battle UI; BG3 HUD/forecast conventions;
  console tactical conventions (unit cycling, radial action wheel, confirm/cancel)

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

## References

- Slice ADR + plan: [adr-fantasy-legion-slice.md](adr-fantasy-legion-slice.md),
  `tasks/fantasy-legion-slice-plan.md` (Progress log, Waves 0–7)
- Consumer map (frontend-home decision): [consumer-map.md](consumer-map.md)
- Existing stage: `gk-web/web/fusion-rpg-web/src/stages/legion/`
- References studied: VCMI `lib/battle/` + client battle UI; BG3 HUD/forecast conventions;
  console tactical conventions (unit cycling, radial action wheel, confirm/cancel)

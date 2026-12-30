---
name: game-presentation
description: >-
  Build game screens as presentation systems, not debug prototypes: layered rendering,
  animated units, player-facing HUD, and screenshot-verified visual QA. Use whenever
  asked to make/redo a game screen, battlefield, HUD or any player-facing surface, or
  when a screenshot looks like a dashboard. References: HoMM3/VCMI battlefield
  (srcs/vcmi/client/battle), BG3 HUD/forecast conventions. Not for gameplay logic,
  numbers, or backend work (another skill owns those).
---

# Game Presentation — looks like a game, not a debug tool

## The failure this prevents

A screen whose buttons work and whose tests pass can still be worthless as a game
surface: flat hex boxes with counts, internal ids (`fantasy.spearman`, `wave:0`)
printed as labels, everything on one plane, nothing moving. That is an engine
visualization. Players read a *scene*: environment, actors with presence, layered
interface, feedback. Compile-green + logic-correct proves nothing about presentation.

## Mission framing (use verbatim intent)

"You are a senior game UI/UX designer + art director + graphics engineer. Transform
this surface into a production-quality, recognizable RPG game screen. A functional
debug interface is not the deliverable."

Study references for **principles**, then unify into one visual identity — never blend
two games' styles blindly: HoMM3/VCMI for strategic-layer language (battlefield
composition, decorative frames, information panels, unit presentation); BG3 for
contextual HUD, portraits, action bars, forecast and feedback. Extract hierarchy,
composition, rendering layers, HUD architecture and interaction patterns; write them
down as a spec before drawing anything.

## Non-negotiable architecture

1. **Layered rendering, explicit order** (model: VCMI `EBattleFieldLayer`):
   corpses → terrain/ground props → walls/blockers → units → foreground obstacles →
   amounts/badges → effects, then HUD frame → contextual interaction (highlights,
   path, forecast) → modal/tooltip. Each layer has an owner and a job.
2. **Units are animated actors.** Grouped animation states (idle/move/attack/
   shoot/hit/death, facing), selection borders, shadows, authored scale/anchor.
   Battle events are *played* (move along path, lunge, projectile, floating amounts,
   hit reaction) through an animation queue — never teleported between snapshots.
   No art yet → cohesive art-directed placeholder sprites (consistent silhouette,
   palette, transparency, shadow), explicitly marked as placeholders to upgrade,
   never raw labelled primitives presented as final.
3. **Player-facing text only.** Display names from data; internal ids, keys, slugs
   and debug labels never reach the surface. (Test for it: render and grep the DOM.)
4. **Contextual visibility.** Hover/select/phase reveal detail (forecast, inspector,
   tooltips); the idle screen shows only what the decision needs. Progressive
   disclosure over permanent dashboards.
5. **Presentation ≠ simulation.** HUD consumes a defined state interface; it owns no
   rule. If a visual requirement is impossible, state the limitation and implement
   the closest viable form — don't silently flatten it away.
6. **Viewport-first.** The game viewport fills the stage; HUD is overlay layers
   anchored to edges that show/hide independently. Never lay the screen out as a web
   page (header/sidebar/content flow around a shrunken canvas) — that habit comes
   from dashboards, not games. Framed chrome around a *dominant* viewport is fine
   for information-dense tactical play; a subordinate canvas is not.

## Workflow (do not skip steps)

1. **Reference study** — name the hierarchy/composition/layering principles borrowed,
   per reference, in the spec.
2. **Screen specification** — surfaces, panels, components, layers, placement,
   interaction states (idle/hover/selected/disabled/active), design tokens.
3. **Asset production** — sprites/icons/frames/backgrounds to the spec's dimensions,
   anchors, transparency and palette. Reuse project assets first (inventory them).
4. **Implementation** — layered scene + HUD components from the spec.
5. **Screenshot review** — real pixels from real play (never a mock render).
6. **Visual QA + correction loop** — deficiency list (hierarchy, depth, spacing,
   typography, sprite quality, leakage), fix, re-screenshot, until the checklist
   below passes. Tests passing is not evidence of visual quality.

## Two QA tracks, separately gated

| Gameplay QA (existing tests) | Visual QA (this skill) |
|---|---|
| damage/order/legality/determinism | hierarchy & composition |
| state consistency | HUD placement & proportions |
| ability execution | sprite & animation quality |
| | rendering layers & depth |
| | typography, spacing, readability at target res |
| | no internal ids/debug text visible |

## Definition of done

- Recognizable as a commercial RPG screen at target resolution, not a dashboard.
- Clear hierarchy: battlefield, actors, HUD chrome and contextual layer separable.
- Units visually distinct and animated; feedback on every interaction.
- All controls on screen work; nothing decorative-but-dead.
- Screenshot evidence attached/recorded with the deficiency list closed out.

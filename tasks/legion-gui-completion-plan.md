# Legion battlefield GUI completion — RTDGP plan

**Status:** Planned 2026-12-30. **Method:** recursive-task-decomposition-goal-preservation
(Goal Contract → outcome map → dependency-aware waves → just-in-time decomposition; waves are
reconciled against the goal before advancing). **Predecessors:**
[fantasy-legion-slice-plan.md](fantasy-legion-slice-plan.md) (Waves 0–7 engine/data, closed),
[adr-legion-hud.md](../docs/architecture/legion-build/adr-legion-hud.md) (19-surface inventory,
Groups A–F), [spec-legion-hud-states.md](../docs/architecture/legion-build/spec-legion-hud-states.md)
(runtime state matrix S0–S9, from independent audit F1–F13 — Wave 0.5 gate),
[REVIEW.md](evidence-legion-groupA/REVIEW.md) (screenshot evidence, verdict still
"not-yet-pass").

**Player-perspective rule (owner direction):** every task is judged by what a *player* sees and
decides, never by what an agent can prove in code. Information is carried by graphics, VFX and
symbol language first; text is the fallback and the tooltip, not the wall.

## 1. Goal Contract

```yaml
goal_id: G-LEGION-GUI
title: "Legion battlefield GUI is usable by a player as a modern game screen"

objective: >
  A player who has never seen the code can open the legion battlefield, set up an army,
  and play a full battle to victory by reading the screen — turn order, reachable cells,
  threats, and the consequence of an attack are all visible as graphics/VFX/symbols
  before the player commits, on mouse and keyboard, with no debug text anywhere.

required_outcomes:
  - id: RO1
    description: "Player-chosen play: move is an independent pack action; the player picks
      destination and target, sees approach landing hex and forecast, then confirms — never
      click-to-execute blind, never an engine-chosen approach (DEC-3)."
  - id: RO2
    description: "Tier-1 state at a glance (peripheral, permanent): active stack, turn order,
      living count + HP, movement budget, shots/retaliation state — as meters, pips and
      glyphs, not sentences."
  - id: RO3
    description: "Tier-2 context on hover/focus: path preview, hovered enemy threat shade,
      damage forecast with retaliation warning, cursor that changes with affordance
      (sword/bow/hand), all affected hexes highlighted."
  - id: RO4
    description: "Every committed action plays back with proportional multi-signal feedback:
      move along path, lunge/shoot, hit reaction, floating amounts, death — intensity scaled
      to impact, reducible in settings."
  - id: RO5
    description: "Icon language: each action/stat/state has a glyph recognisable without a
      label (blind test ≥80% or the glyph is redesigned); colour is never the only channel
      (shape/icon redundancy for colour-vision deficiency)."
  - id: RO6
    description: "Full battle lifecycle on screen: deployment (choose units/counts, place in
      two columns) → battle → victory/casualty report → rematch, with no hardcoded preset
      presented as the only battle."
  - id: RO7
    description: "Keyboard completes the whole loop (cycle stacks, snap cursor, confirm/cancel,
      wait/defend) with a visible focus ring; in-place actions reachable in ≤2 inputs,
      move+strike in ≤3 (amended 2026-12-30 per audit D1: preview-then-confirm costs one
      extra input; double-click commit does not exist — see spec-legion-hud-states.md T5)."
  - id: RO8
    description: "Settings are first-class and persisted: animation speed, reduced
      motion/shake/flash, default grid mode, UI text size; reachable before the battle starts."
  - id: RO9
    description: "No player-facing debug text: no internal ids, coordinates, or raw server log
      lines with actor keys anywhere on screen."
  - id: RO10
    description: "Visual QA pass: fresh screenshots at target resolution are recognisable as a
      real RPG battle screen per the ADR checklist, recorded in REVIEW.md."

success_criteria:
  - id: SC1
    description: "A human (or scripted real-input playthrough) finishes a full fantasy battle
      choosing every move and target, from clean boot to victory report, without touching
      keyboard-only fallbacks or dev panels."
  - id: SC2
    description: "Screenshot set (deploy / activate / plan-hover / forecast / execution /
      victory) at 1400×1000 shows zero debug strings and zero text walls in Tier-1 areas."
  - id: SC3
    description: "Fusion-pack control still boots and battles unchanged (pack-generic GUI)."
  - id: SC4
    description: "Reduced-motion + text-size settings take effect immediately and survive reload."

constraints:
  hard:
    - "Keepverse gk-web Phaser stage only; server decides all legality (no client rules)."
    - "Actions remain pack-data-driven; glyphs bind to pack command kinds, never hardcoded buttons."
    - "No new combat mechanics or damage formulas in this plan (forecast reads the engine, never forks it)."
    - "Streamed VCMI art stays player-cache only; placeholders must still pass the silhouette check."
  soft:
    - "Desktop mouse+keyboard only (BG3-PC interaction model, DEC-2). Gamepad is deferred to
      technical debt TD-G1 by owner decision 2026-12-30 — not a blocked branch of this plan."
    - "1400×1000 is the visual-QA baseline resolution."

non_goals:
  - "Spells, morale/luck, siege/war machines, upgraded variants, obstacles/LOS rules."
  - "Studio/Marinara/VCMI-UI surfaces; audio design (no audio assets exist yet — see U3)."

assumptions:
  - id: A1
    statement: "Server can estimate an attack without consuming RNG/state (read-only forecast)."
    confidence: medium
    validation: "W1 spike: run calculator estimation twice on a live session, compare snapshot hash."
  - id: A2
    statement: "Streamed .DEF art at native scale + bbox anchoring stays the primary unit look."
    confidence: high
    validation: "W0 screenshot audit of streamed-polish.png against silhouette checklist."
  - id: A3
    statement: "Placeholder archetypes can reach icon-grade silhouettes (tier palette + shape code)."
    confidence: medium
    validation: "W0 glyph/silhouette blind test on placeholders before W4 polish."

unknowns:
  - id: U1
    question: "Gamepad in scope for 'usable'?"
    impact: medium
    decision: "RESOLVED 2026-12-30 (DEC-2): deferred to technical debt TD-G1 with entry criteria;
      this plan is mouse+keyboard only."
  - id: U2
    question: "Forecast exactness: expected value, min–max range, or band-only estimate?"
    impact: high
    decision: "W1 spike (A1) decides; default is engine min–max range + retaliation badge."
  - id: U3
    question: "Audio feedback in scope?"
    impact: low
    decision: "Visual feedback (RO4) is mandatory; audio is a separate later plan."
```

## 2. Player journey — the questions the screen must answer without reading

| Stage | Player question (must be answered *graphically*) | Tier | Failure today |
|---|---|---|---|
| Briefing/deployment | "What do I have, what faces me, where may I stand?" | 2→3 on demand | No screen; hardcoded `PRESET` (`LegionStage.tsx:19-27`) |
| Activation | "Whose turn is it, and where are they?" | 1 | Amber button text chips; no portrait/glyph (`LegionStage.tsx:369-399`) |
| Planning | "Where can the active stack go? What does that enemy threaten if I move there?" | 1–2 | Legal cells drawn, but hover-threat shade and forecast absent |
| Targeting | " whom will I hit, for how much, and will they hit back?" | 2 at cursor | Buttons execute immediately, server auto-picks nearest target (`LegionStage.tsx:492-503`; `LegionBattle.cs:286-301`) |
| Execution | "Did it work? How much? Who died?" | 1 feedback | Tween/lunge exist; no hit-stop/shake/particles/audio vocabulary yet |
| End condition | "How many rounds? Who won? What survived?" | 2 | Victory panel exists but text-only list (`LegionStage.tsx:461-487`) |
| Recovery | "I misclicked / I can't see / buttons too small — help?" | 3 | Esc/undo concept absent; `Hex: (x, y)` debug readout shown instead (`LegionStage.tsx:545-547`) |

### 2.1 Interaction model — Baldur's Gate 3 PC, adapted (DEC-2, owner 2026-12-30)

One activation is a four-step gesture chain, identical for mouse and keyboard. It is more
operations than today's one blind button — accepted deliberately, because each step is
previewed and hotkeys collapse the repetition once learned.

| Step | BG3-PC pattern | Legion adaptation |
|---|---|---|
| 1. Pick unit | Portrait (bottom-left) click selects who you control; double-click centres camera; in combat the active portrait is enlarged/gold | Activation auto-focuses the active stack (medallion + gold ring + camera). Clicking a turn chip / roster row / stack on the field *inspects* any stack; double-click chip or `Tab`/`Q` cycle moves focus+camera. Only the active stack can be armed (others show greyed hotbar with "not their turn" glyph) |
| 2. Pick action | Hotbar icon click (or hotkey) arms the action; unavailable actions grey out; hovering shows turn cost | Medallion hotbar slots bind to the stack's pack-declared actions in order; click slot or press its number hotkey (`1–4`) to arm. Arming Attack enters targeting; Wait/Defend cost the activation and commit on confirm. Action pips show cost before arming |
| 3. Pick target | Hover destination/enemy: path + cost preview, cursor becomes sword/bow, tooltip shows hit chance and damage breakdown | Hover cell: path preview + movement-cost meter drain. Hover enemy: forecast card at cursor (damage range, retaliation badge, shots cost), all affected hexes lit, cursor sword (melee) / bow (ranged). Melee hover also shows the approach hex the stack will land on |
| 4. Confirm / cancel | Left-click executes; right-click/Esc backs out of targeting | **Adaptation:** first click locks an intent ring on the previewed destination/target; second click or `Enter` commits, `Esc`/right-click cancels to step 2. Deviation from BG3 is deliberate: a legion activation bundles move+strike irreversibly, and the HUD ADR forbids blind execute |

State machine: `INSPECT → ACTIVE_FOCUS → ACTION_ARMED → TARGET_HOVER → INTENT_LOCKED →
COMMIT (animation) → next ACTIVE_FOCUS`; `Esc` walks one step back at any point, never
skips to execution. Hotkeys: `Tab`/`Q` cycle stacks in queue order, `1–4` arm hotbar slots,
arrows snap cursor to nearest stack/cell, `Enter` confirm, `Esc` cancel, `C` centre camera on
active stack. Every hotkey is shown as a glyph on its control (learnable without the help panel).

## 3. Reference lessons (web evidence, not prior belief)

**Baldur's Gate 3** ([Polygon HUD guide](https://polygon.com/baldurs-gate-3-guide-walkthrough/21504872/hud-screen-interface-buttons-layout-menus-turn-order-map-actions-bonus-attack-spells-items-reaction)):
five fixed screen regions; turn-order portraits — active one *larger with gold outline*,
simultaneous actors interlinked, conditions shown as *icons on portraits*; active-character
medallion centre-bottom with HP meter, movement meter that *depletes as you move*, and
action/bonus pips (green square / orange triangle) that grey out when spent; cursor changes
to sword/bow over enemies; hovering hotbar shows the turn-cost of each action; party portraits
click-to-switch, double-click to centre camera; log hideable.

**VCMI / Heroes III** ([vcmi.eu Game Mechanics — Battles](https://vcmi.eu/players/Game_Mechanics/)):
hovering a battle stack highlights *its movement range in a darker shade* ("helps you avoid
attacks of melee units") — threat preview on hover, no toggle needed; attack cursor over a
destination highlights *all affected stacks*; Stack Queue (toggle `Q`) shows stack order
left-to-right; click destination and the engine pathfinds; creature info window carries
abilities/stats behind a deliberate open, not permanent clutter.

**Modern game-UI research** ([UI/UX & Information Design guide](https://raw.githubusercontent.com/rondorkerin/gamestack/main/plugins/gamestack/skills/ui-ux-and-feedback/GUIDE.md),
citing Hodent, Sweller, Fagerholt–Lorentzon): *show only what the player needs to decide right
now*; Tier-1 state permanent at the periphery, Tier-2 on context, Tier-3 in menus — never
Tier-3 on the permanent HUD; progressive disclosure instead of tutorial text walls; an icon
passes only if ≥80% of playtesters describe its function without a label (redesign, don't
label); visual-weight hierarchy (primary dominates, secondary recedes); feedback must be
immediate and proportional (hit-stop/shake/flash scaled to impact, multi-channel);
primary actions ≤2 inputs from any state; every colour signal needs a redundant shape/icon
channel; settings are infrastructure shipped mid-production, not end polish.

## 4. Current-state audit (player-visible, verified in code 2026-12-30)

| # | Defect from the player's seat | Evidence |
|---|---|---|
| D1 | Action buttons are text names that execute blind; server auto-targets nearest enemy | `LegionStage.tsx:492-503`; `LegionBattle.cs:286-301` |
| D2 | Text walls in permanent HUD: pack unit dump line, inspector mono-stat line, abilities joined with commas | `LegionStage.tsx:334-336, 444-455` |
| D3 | Debug readout `Hex: (x, y)` permanently bottom-right | `LegionStage.tsx:545-547` |
| D4 | Raw server log with actor keys (`squad:0 -> wave:0 hp=…`) is the player's battle record | `LegionBattle.cs:271,312,328`; `LegionStage.tsx:560-564` |
| D5 | No forecast, no threat overlay, no keyboard loop, no settings (0 occurrences each; gamepad deferred TD-G1) | grep over `stages/legion/` |
| D6 | Turn strip/roster are text chips; state carried by amber fill + strikethrough only (colour-only channel) | `LegionStage.tsx:369-431` |
| D7 | Help is 5 lines of text; doesn't teach by showing | `LegionStage.tsx:509-520` |
| D8 | No deployment: one hardcoded preset battle for everyone | `LegionStage.tsx:19-27` |
| D9 | Deployment sprites slide under side panels at first framing | `REVIEW.md:52-53` |

## 5. Outcome map

- **G-LEGION-GUI**
  - **D1 Decision loop (RO1)** — server intent step (destination/target) → client targeting mode → confirm/cancel.
  - **D2 On-map signifiers (RO3, RO5)** — hover threat shade, path preview, forecast card at cursor,
    affordance cursor, affected-hex highlight, state glyphs on stacks.
  - **D3 HUD information architecture (RO2, RO9)** — active medallion (HP/movement/shots/retaliation
    pips), glyph turn strip, icon roster, icon-chip inspector, sanitised collapsed log, debug text removed.
  - **D4 Actors & field presentation (RO4)** — layered field depth, full animation states incl. shoot/death,
    pooled FX (hit flash, particles, floating amounts), proportional juice, camera framing on activation.
  - **D5 Lifecycle screens (RO6)** — deployment, briefing, victory report, rematch.
  - **D6 Input & settings (RO7, RO8)** — keyboard loop with visible focus, settings panel persisted.
  - **D7 Verification (RO10)** — per-wave screenshot evidence, icon blind test, full playthrough.

## 6. Waves

Waves W0–W1 are decomposed to executable tasks now. W2+ are work packages with exit criteria;
they are decomposed just-in-time at their entry gate (RTDGP §4) — deliberately not pre-sliced
into fake atomic tasks.

### W0 — Player-experience audit & visual-language spec

- **Objective:** freeze what "readable without reading" means for this screen, from screenshots.
- **Entry:** current evidence set exists under `tasks/evidence-legion-groupA/`.
- **Tasks:**
  - **T0.1 Screenshot audit.** Annotate start/plan/execute shots with D1–D9 markers; record baseline
    pixels-per-stack at 1400×1000 and panel-occlusion area at deployment (D9). *Verify:* annotated set + numbers in REVIEW addendum.
  - **T0.2 Glyph set spec.** One glyph per pack command kind (attack/wait/defend) and per state
    (flying, ranged/shooter, retaliation-left, shots-left, waited, defended, double-wide, HP-low),
    each with silhouette sketch rule, colour token **and** shape token. *Verify:* glyph sheet; every glyph has a non-colour redundant channel.
  - **T0.3 Token table.** Colours for ally/enemy/active/selected/legal/threat/forecast-danger with
    shape partners (ring styles, pattern, icon) per RO5; text-size steps for settings. *Verify:* table reviewed against deuteranopia simulation screenshot.
- **Exit:** audit + glyph/token spec committed; W1 design questions (confirm gesture, forecast form) answered in spec.
- **Risk:** glyphs that only the designer understands → mitigated by T0.2 blind test in W7 and tooltip fallback.

### W0.5 — Runtime state spec (BLOCKING, from independent audit)

- **Objective:** replace implicit HUD behaviour with the conditional layer system in
  [spec-legion-hud-states.md](../docs/architecture/legion-build/spec-legion-hud-states.md):
  surface × state visibility matrix (S0–S9), transition chains T1–T7, layering prohibitions.
- **Entry:** W0 exit.
- **Tasks:**
  - **T0.5.1 Decision gates G1–G3** answered in the spec: who drives the enemy side (S8),
    move-only semantics, forecast batch payload + path authority. *Verify:* gate answers written, owner-approved.
  - **T0.5.2 Model split:** `focus` (activation/arm rights) vs `inspect` (information) become
    separate variables with shape-coded rings. *Verify:* type model + existing tests green.
- **Exit:** matrix frozen; no W1 task may invent a visibility rule not in the spec.

### W1 — Intent execution spine (player chooses, server validates)

- **Objective:** replace blind execute with choose-destination/target → preview → confirm/cancel (RO1).
- **Entry:** W0.5 exit (gates G1–G3 answered); A1 spike result recorded.
- **Tasks:**
  - **T1.0 Medallion frame (pulled forward from W2).** Bottom-centre medallion shell: active glyph,
    HP/movement pips, hotbar slots bound to pack actions, shape-coded rings (active/inspect/intent).
    S4–S6 are unreadable without it (audit reorder). *Verify:* screenshot at S2/S4/S6.
  - **T1.1 Server intent step + independent Move (DEC-3).** Add `move` to the closed command set
    (`KnownCommands`, `LegionActionKind`) and author pack row `fantasy.move`; every unit declares it.
    `Step` accepts destination head + optional target key with per-kind semantics: **move** =
    destination only, ends activation; **melee attack** = player-chosen approach head + target,
    server validates approach reachable within budget and strike-adjacent from landing; **ranged
    attack** = target only from the current hex (no bundled movement — repositioning is Move).
    Attack reach becomes an authored per-action banded `range {normal, max, penaltyPerIncrement}`
    (DEC-7: melee 1/1; bowman 12/24, cleric 8/16 provisional), checked against landing/current hex;
    beyond-max is illegal, beyond-normal carries the authored penalty. The interactive path must not call `MoveIntoReach`'s auto-targeting
    (it remains only inside the headless auto-policy). Per G3(b), the client-drawn path is the intent;
    the server validates legality only. Per DEC-4, `LegionActionDef` gains the parsed parameter block
    (`delivery`, budget mode, `trailEffect`/`landingEffect` refs; unknown values refused by name) and
    movement returns a `MovementResult` (path heads, distance travelled, landing footprint, delivery)
    as the single effect-hook seam. *Verify:* unit tests — move-only executes; melee strike from a
    player-chosen approach executes; ranged strike from current hex executes; unreachable approach,
    out-of-range target, enemy-occupied landing refused by name; auto-battle byte-identical regression green.
  - **T1.2 Forecast substrate (A1/U2 spike → decision).** Read-only estimate on the engine path:
    expected/min–max damage, retaliation yes/no, shots cost — shipped as **one batch payload for all
    legal targets with `/legal`** (Gate G3a; per-hover fetch is forbidden, stale numbers must be
    impossible). No RNG consumption. *Verify:* snapshot hash equal before/after forecast calls in test.
  - **T1.3 Client targeting mode (BG3-PC chain, §2.1).** Pick unit is activation focus + chip/roster
    inspect; pick action arms from the medallion hotbar by click or number hotkey (`1–4`, shipped here,
    not deferred — hotkeys are what make the extra steps cheap); pick target shows hover path preview +
    hovered-enemy threat shade (VCMI lesson) + forecast card, click locks intent ring, second click/`Enter`
    commits, `Esc`/right-click cancels one step. Pointer cursor becomes sword (melee in reach) / bow
    (ranged) / boot over legal cells — glyphs and per-hex path dots per spec-legion-visual-language.md
    §2–§3 (traceability §5); ranged arming shows DEC-7 range rings (solid normal / dashed max) and the
    penalty bow cursor beyond normal. Empty-cell hover arms Move (DEC-3): preview path + landing footprint, confirm ends
    activation there; enemy hover shows approach landing hex for melee / current-hex validity for ranged.
    *Verify:* Playwright real-input run — mouse path and keyboard path both choose a non-nearest
    target and a move-only destination, cancel mid-chain, re-choose, confirm; screenshot per state.
  - **T1.4 Wait/defend stay one-click** (no target exists) but show state glyph on the stack + turn chip.
  - **T1.5 Dumb wave AI (interim, DEC-5).** Server drives `wave` activations through the same
    legal-intent step as the player (never bypassing validation): weighted-random choice over
    legal intents with pack-tuned weights (tuning doc, not code constants), target scoring biased
    to lethal picks (can-kill > lowest HP > nearest). After a player commit, the server runs AI
    activations until the next player activation and returns the snapshot queue for playback (S8).
    Deterministic per `(pack, setup, seed)` — AI RNG is session-seeded. *Verify:* session test —
    player commits, wave auto-plays to next player activation, replay byte-identical; client never
    sends a step for the wave side.
- **Exit:** SC1 closable for mouse: a full battle played choosing every move/target; illegal clicks produce a "nope" shake/grey flash, never a silent execute; log lines display player names only (sanitisation pulled forward from W2, audit F11).
- **Recovery:** if intent step destabilises determinism goldens, ship behind the existing auto-policy path and keep blind buttons only in a dev-only panel.

### W2 — Tier HUD rebuild (iconised, debug-free)

- **Objective:** RO2 + RO9. BG3 medallion pattern (frame itself pulled forward to T1.0; this wave
  completes its content): active stack centre-bottom with unit glyph, HP bar, movement meter
  (depletes along hovered path), action pip, shots pips, retaliation pip. Visibility follows the
  S0–S9 matrix in spec-legion-hud-states.md — "permanent" means reachable in ≤1 gesture, never
  always-opaque (roster fade rules, audit F7/D2).
- **Work packages:** turn strip → glyph chips (active larger + gold ring + state icons, acted dimmed
  with slash shape, not colour alone); rosters → icon + count badge + HP bar; inspector → icon-number
  chips with hover tooltip (Tier-2), abilities as glyphs; remove D2/D3 text walls and hex readout;
  log sanitised to display names + collapsed by default; title panel keeps only round/active.
- **Exit:** SC2 — no Tier-1 text wall >2 lines; deuteranopia-sim screenshot still separates ally/enemy/active.
- **Inherited from W1 gate (auditor-required):** movement meter depletes along the hovered path
  (cost read from the legal surface); create-path log auto-open + no final-frame flash before
  outcomes replay (F4); inspector icon chips replace the mono wall.
- **Tasks (decomposed JIT at wave entry):**
  - **T2.1 Movement drain.** Medallion movement meter shows remaining budget after the hovered
    legal destination (cost from `legal.moves`), full again off-path; approach cost for melee
    hover shown the same way. *Verify:* screenshot pair (hover far hex → meter partly drained).
  - **T2.2 Roster fade.** Rosters DIM while an action is armed (hover restores full opacity),
    replacing permanent opaque panels. The time-based FADE-AFTER cells of the matrix remain a
    recorded deviation (gate F1) — wording here matches the shipped behaviour, not the matrix. *Verify:* screenshots S2 vs S3.
  - **T2.3 Inspector icon chips.** Stat glyphs with numbers + tooltip; abilities as glyphs;
    no mono text wall. *Verify:* screenshot + deuteranopia re-check.
  - **T2.4 Turn-strip state glyphs.** Waited/defended/acted shapes on chips (extends T1.4 stance
    glyphs to the strip's acted state). *Verify:* screenshot after a wait.

### W3 — Forecast & threat completion

- **Objective:** RO3 finished: forecast card floats at the hovered target (spatial UI), threat shade
  follows hovered enemy (VCMI), all affected hexes highlighted for double-wide, forecast turns
  danger-red **with** retaliation icon when the defender hits back.
- **Exit:** playtest question "what happens if I attack X from here?" answerable without committing;
  screenshot pair before/after hover.
- **Entry (inherited minors F1–F4 from W2 gate):** F1 wording corrected above (time-based fade
  remains a recorded deviation); F2 token literal sweep; F3 dedup intent/hint; F4 melee-approach
  drain evidence captured during this wave's playthrough.
- **Tasks (decomposed JIT at wave entry):**
  - **T3.1 W2 minor sweep.** Scene literals → `VISUAL_TOKENS` (legal fill aligned to token),
    hint hidden while intent locked. *Verify:* tsc + screenshot (no duplicated guidance lines).
  - **T3.2 Server threat surface.** `/legal` gains per-enemy threat heads (hexes from which that
    enemy could strike the active stack next activation — server-computed reachability, client
    only renders). *Verify:* unit test pins a known threat set; endpoint returns it batched.
  - **T3.3 Threat rendering + forecast polish.** Hovering an enemy shades its threat reach on
    our stacks (claw-tick border ticks), forecast card violation-free placement, danger styling
    with retaliation glyph; melee approach drain screenshot (F4). *Verify:* before/after hover pair.

### W4 — Battlefield presentation depth

- **Objective:** RO4 + M4. Layered field (backdrop → ground props → stacks → foreground);
  persistent corpses; shoot projectile; death anim; pooled hit particles + floating amount glyphs;
  proportional hit-stop/shake routed through one settings gate (once, not per-effect);
  activation camera: gentle centre-on-active when active stack is off-screen (toggle in settings).
- **Exit:** execution screenshot sequence reads as playback, not teleporting tokens; reduced-motion
  setting collapses all of the above to instant state change.
- **Settings gate note (from W1 audit):** the motion gate (speed/reduced-motion) is built *with*
  this wave's juice, not deferred to W6 — one gate all effects route through.
- **Tasks (decomposed JIT at wave entry):**
  - **T4.1 Motion settings gate.** `animationSpeed` (0.5/1/2×, persisted) + `reducedMotion`
    (persisted) in one module every tween/delay reads; default animated. *Verify:* toggle takes
    effect immediately on the next playback; survives reload.
  - **T4.2 Playback choreography.** Consume the outcomes queue step-by-step: move along
    `MovementResult.path` heads (per-hex, not straight-line), melee lunge, ranged projectile
    arc, hit flash + floating amount glyph, death fade + persistent corpse marker on the units
    layer. Proportional hit-stop/shake scaled by damage share, capped, all through T4.1 gate.
    *Verify:* execution screenshot sequence (start/move/hit/death) reads as playback.
  - **T4.3 Activation camera.** When the newly active stack is off-screen, gentle pan to centre
    it (toggle in settings, default on); never yank mid-hover (states T3). *Verify:* playthrough
    with a stack off-screen at handoff.
  - **Change record C-T4.2 (2026-12-31, gate-driven):** the first T4.2 delivery claimed path
    playback but `syncActors` killed the leg tweens in the same call stack (auditor B1) and the
    step path lacked `deferSceneSync`. Repair makes the server path own movement
    (`pathOwned` guard, teleport snap, per-leg chaining), applies defer to `step()` too, routes
    pan/floater/intent-pulse through the motion gate (intent pulse holds steady under reduced
    motion instead of strobing), and implements the originally-scoped projectile arc,
    proportional hit-stop/shake, and persistent corpse markers. CSS micro-durations
    (roster fade, meter drain, nope shake) remain ungated — recorded minor, not hidden.

### W5 — Lifecycle screens

- **Objective:** RO6. Deployment: unit tray (glyph + count stepper), two-column placement zones with
  red-ghost invalid feedback, enemy preview from pack scenario; briefing strip; victory report with
  casualty bars (survivors vs destroyed per stack) + rematch; `PRESET` demoted to a "default army" button.
- **Exit:** a player fields a different army than the preset and fights with it end-to-end (SC1 full form);
  D9 occlusion gone because deployment owns first framing.
- **Tasks (decomposed JIT at wave entry):**
  - **T5.1 Server deployment contract.** `POST /api/legion/sessions` accepts per-stack placement
    (head hex per stack, both sides); server validates footprint-in-zone, occupancy, double-wide
    fit and refuses by name; absent placement keeps today's default two-column deployment
    (byte-identical control). Enemy preview comes from the same request (read-back). *Verify:*
    unit tests — legal custom placement lands exactly there; occupied/off-zone refused by name.
  - **T5.2 Deployment screen.** Battlefield in deployment mode: own tray (unit glyph + count
    stepper, max 7 stacks), click-to-place in the two left columns with red-ghost invalid
    feedback, enemy preview right, Start button; `?autostart=1` still opens the default battle.
    *Verify:* real-input playthrough fields a non-preset army and fights (SC1 full form).
  - **T5.3 Victory casualty bars.** Victory report shows per-stack survivor/destroyed bars
    instead of a text list; rematch returns to deployment with the same packs. *Verify:*
    screenshot of a finished battle with mixed casualties.
  - **T5.4 Inherited W4 minors.** Scene lifecycle reset clears corpses/`pathOwned`/`prev*`
    between battles in one mount; hit-stop `share` keyed to defender HP loss where available
    without forking combat math (display only). *Verify:* new battle after a kill shows no
    stale corpses.
  - **Change record C-T5.2 (2026-12-31, W5 gate):** deployment UX is quantity selection with
    server-validated row placement, not direct click-to-place with red-ghost field preview.
    The server contract (T5.1 placements, footprint-in-zone, named refusals) is unchanged and
    fully enforced; the tray sends explicit placements per stack. Direct field placement with
    ghost preview is deferred to a later deployment-depth pass (recorded debt, not silently
    dropped). Victory rematch returns to deployment keeping tray choices (B2 fix).

### W6 — Keyboard loop & settings

- **Objective:** RO7 + RO8. Keys (bind via shell keymap, glyph-labelled): cycle queue (Tab / Q),
  toggle queue strip visibility `Z` (VCMI source-verified, persisted; queue never auto-hides in
  battle), cursor arrows snap to nearest stack/cell, Enter confirm, Esc cancel, wait/defend hotkeys
  by command kind. Settings panel: animation speed (0.5/1/2×), reduced motion (gate built with W4
  juice, panel completed here), default grid mode, stack-range shade, text size — persisted,
  available pre-battle.
- **Out of scope:** gamepad navigation — recorded as technical debt TD-G1 (§10), not a blocker.
- **Exit:** full battle completable keyboard-only in scripted real-input run; settings survive reload (SC4).
- **Tasks (decomposed JIT at wave entry):**
  - **T6.1 Shell keymap + queue toggle.** Bind Tab/Q cycle, `Z` queue-strip visibility (persisted,
    default shown, never auto-hidden by battle state), guarded so typing in inputs is unaffected.
    *Verify:* scripted run toggles `Z` twice across a reload, value persists; Tab still cycles.
  - **T6.2 Cursor snap + confirm/cancel polish.** Arrows snap to nearest stack/cell in the pressed
    direction (not raw grid steps when a stack is nearer); Enter/Esc semantics already shipped in
    W1 are re-verified end-to-end (lock, commit, cancel-one-step). *Verify:* keyboard-only battle
    segment to victory in the acceptance run.
  - **T6.3 Settings completion.** Default grid mode and UI text size join the persisted panel
    (animation speed/reduced-motion/centre already shipped in W4); forecast card flip thresholds
    derive from the real container size instead of 1120/800 literals. *Verify:* SC4 reload
    persistence for every setting; card flip screenshot at a narrow viewport.

### W7 — Acceptance & visual QA gate

- **Objective:** RO10/SC1–SC4 proven on the delivered build.
- **Work:** fresh-boot playthrough (mouse, then keyboard), fusion control boot, asset-cache check
  (stream down → placeholders still pass silhouette), icon blind test (report n honestly; ≥80% rule
  or glyph redesign loop), REVIEW.md verdict rewritten from evidence.
- **Exit:** REVIEW verdict pass, or an explicit defect list with owners — never a silent pass.
  Visual comparison is measured against the W0 baseline in spec-legion-visual-language.md §1/§4
  retaken with the same method (panel footprints, occlusion, per-hex path, shape-coded rings).

### W8 — Post-acceptance closure: RO5 glyphs + SC3 fusion battle (change record, 2026-12-31)

- **Why:** W7 closed on the defect-list branch with RO5 and SC3 explicitly PARTIAL.
  W8 exists solely to close those two items with evidence; nothing else reopens.
- **T8.1 Glyph blind test (5 untested forms):** intent hex, range rings, threat claw-ticks,
  boot move cursor, paired-wings flying marker — captured unlabelled on the final build,
  rated by 3 fresh blind sessions (n reported honestly, LLM raters as in T7.5 unless a
  human session becomes available). Any form <80% → redesign per spec §2 fallbacks, then
  re-test that form before RO5 can close.
- **T8.2 SC3 fusion battle:** fusion legion seed corpus in gk-data + `?pack=` GUI threading
  (fantasy default byte-identical) → clean-boot tray battle to victory on the fusion pack.
- **T8.3 Boot cursor capture note:** headless screenshots do not composite the OS cursor;
  the boot item is tested as the exact CURSOR_BOOT SVG at native 28px (method disclosed in
  REVIEW Addendum 6, not hidden).
- **Tasks (decomposed JIT at wave entry):**
  - **T7.1 Fresh-boot mouse playthrough.** Clean boot (no autostart, no presets touched):
    deployment tray → custom army by mouse → full battle by mouse-only inputs (click arm,
    click lock, click again to confirm) to victory. *Verify:* screenshots per phase + victory.
  - **T7.2 Fresh-boot keyboard playthrough.** Clean boot reached by keyboard alone: Tab
    traversal to Start (W6 MINOR-4 closed: no queue hijack pre-battle) → battle to victory
    with arrows/Enter/hotkeys only. *Verify:* script asserts focus lands on the Start button
    via Tab alone; victory screenshot; zero mouse calls in the segment.
  - **T7.3 Fusion control boot.** The host app entry (non-legion surface) boots and renders
    with no console errors on the same build/server — legion work broke nothing outside.
  - **T7.4 Stream-down placeholders.** With the asset stream unreachable and cache empty,
    stacks render as placeholder silhouettes with badges and the battle stays playable.
    *Verify:* route-blocked capture + playable medallion/actions in frame.
  - **T7.5 Icon blind test.** Fresh rater sessions see unlabelled crops and must identify:
    active stack, armed action, wait/defend stances, ally/enemy side glyphs, intent lock.
    Report n honestly (LLM rater sessions in this environment, not human players); ≥80% per
    item or glyph redesign loop before REVIEW pass.
  - **T7.6 REVIEW + baseline re-measurement.** Re-measure §1/§4 footprints/occlusion on the
    final build with the W0 method; rewrite REVIEW.md verdict from accumulated evidence
    (RO1–RO10 / SC1–SC4 checklist with defect list + owners for anything open)."

### W9 — Debt closure + computer-vision human-simulation playtest (change record, 2026-12-31)

- **Why:** W8 closed RO5/SC3; the remaining recorded debt breaks down as below.
  Owner-requested: after the fixes, a simulated player that acts from screenshots
  (pixel/CV decisions, like a human looking at the screen) plays a full battle and
  verifies outcomes from pixels, not from DOM/server state.
- **T9.1 Breakdown (this section).** Every open debt item gets an ID, owner, and a
  verification that can fail. TD-G1 (gamepad) stays owner-deferred — listed, not worked.
- **T9.2 One-shot VFX reset tracking.** Projectile/floater effects are registered in a
  scene set and destroyed by `resetBattleState`. *Verify:* kill shot → immediate
  Back-to-deployment → screenshot shows no lingering floater/projectile frame.
- **T9.3 Motion-gate leftovers.** CSS micro-durations (roster fade, meter drain, nope
  shake) route through the motion gate (0ms / no animation under reduced motion);
  hit-stop `share` divides by the DEFENDER's max HP. *Verify:* grep shows no raw
  `duration-300/150` or 160ms keyframe outside the gate; shots unchanged at speed 1.
- **T9.4 Double-wide real-pack placement test.** Real fantasy Gryphon custom placement:
  head col 14 legal (tail 13), head col 13 refused (tail 12 outside zone) — pinned under
  the real-pack test pattern. *Verify:* C# legion tests green with FANTASY_PACK_DIR set.
- **T9.5 RO6 direct click-place deployment.** Select a tray stack → hover shows ghost
  (valid amber / invalid red+slash) in the squad columns → click (or arrows+Enter) sets
  its head; server contract (T5.1) stays the final validator; untouched stacks keep row
  defaults. *Verify:* real-input run fields a non-default placement and the battle starts
  with the stack on the chosen hex (screenshot +/server refusal path on occupied hex).
- **T9.6 CV human-simulation playthrough.** A bot player acts from screenshots only for
  battlefield decisions: finds the active gold ring, legal-move overlay clusters, enemy
  sprite cluster and forecast card (dark box) by pixel analysis in-page; clicks move /
  attack targets by centroid; verifies steps by pixel diff and enemy HP-bar shrink;
  detects victory modal by pixel density. HUD buttons (steppers/start/medallion actions)
  may use measured layout coordinates — disclosed in the run log.
  *Verify:* full battle (deployment via T9.5 click-place → victory) completed by the bot
  with per-step CV decision logs + before/after pixel-diff asserts; independent auditor
  replays the evidence.

## 7. Immediate executable tasks (W0–W1 only)

| Task | Depends | Deliverable | Verification | Readiness |
|---|---|---|---|---|
| T0.1 Screenshot audit | — | Annotated baseline + occlusion numbers | REVIEW addendum exists | READY |
| T0.2 Glyph set spec | T0.1 | Glyph sheet w/ shape+colour tokens | Every state has non-colour channel | READY |
| T0.3 Token table | T0.2 | Colour/shape/text tokens | Deuteranopia sim screenshot | READY |
| T1.1 Server intent step | W0 exit | `Step(dest,target)` validated vs legal set | C# tests + goldens green | READY WITH A1 (spike inside T1.2 runs first) |
| T1.2 Forecast spike | T1.1 contract | Estimate w/o RNG consumption, U2 decided | Snapshot-hash equality test | READY |
| T1.3 Client targeting mode | T1.1, T1.2, T0.2 | Arm/preview/confirm/cancel + cursors | Playwright real-input + screenshots | BLOCKED until T1.1/T1.2 land (scheduled, not invented) |
| T1.4 Wait/defend glyphs | T0.2 | State glyphs on stack+chip | Screenshot | READY |

## 8. Risks, unknowns, decisions needed

- **Forecast honesty (U2/A1) — spike result 2026-12-30:** calling `RunBasicAttackStep` for a
  forecast is forbidden (Declare fires OnActivate, pays costs, commits stock — all before the hit).
  Feasible path = the established estimator-mirror pattern (`SiegeExpectedDamage.ExpectedDamage`
  over derived snapshots, deterministic, no RNG): legion forecast evaluates that mirror at band
  DamageMin/Max, applies the stack living-count scale and DEC-7 range penalty, derives kills from
  `UnitHp` boundaries; crit excluded (separate multiplier, per Siege discipline). A1 = FEASIBLE.
- **Icon soup (RO5 failure):** mitigated by T0.2 shape-first sketches + W7 blind test; tooltips are
  fallback, never the design.
- **Scope creep into mechanics:** spells/morale/siege stay non-goals; forecast must not invent rules.
- **Decisions for owner at gates:** U3 audio (separate plan), deployment gesture
  click-place vs drag (recommend click-place: keyboard parity, ≤2 inputs). Gamepad (U1) and the
  BG3-PC interaction model (§2.1) were decided 2026-12-30 — see §10.

### Open owner decisions (2026-12-30 inventory)

Blocking W1 (Wave 0.5 exit requires answers):
- **Q1 / Gate G1 — RESOLVED (DEC-5):** player controls `squad`; `wave` is server-AI driven.
  Interim = dumb weighted-random policy biased to kills (§10 TD-AI1/TD-AI2 defer the deep design).
- **Q2 / U2 — RESOLVED (DEC-6):** forecast follows VCMI's estimate card (damage/kills min–max +
  retaliation line, plus range-band glyph). Feasibility (read-only estimate) still spiked in T1.2.
- **Q3 — RESOLVED (DEC-7):** reach is authored per action in PF2e/5e banded style
  (`normal`/`max`/`penaltyPerIncrement`), not HoMM-unbounded. Provisional pack values:
  bowman 12/24, cleric 8/16 hexes.

Confirm-or-overturn (defaults adopted in spec/plan; silent approval acceptable):
- **Q4:** attack ends the activation; BG3 split-movement (move after attacking) not adopted (DEC-3).
- **Q5:** movement budget = band `Speed` (HoMM semantics), vs a separate per-unit movement stat.
- **Q6:** deployment gesture = click-place (keyboard parity), not drag.
- **Q7:** commit gesture = intent ring + second-click/`Enter`, `Esc` steps back (DEC-2 chain).

Later / separate (do not block W1):
- **Q8 / U3:** audio feedback — separate plan, or explicitly never? (TD-G2 until answered.)
- **Q9 (with DEC-4 variants):** trail-effect targeting semantics when implemented — passed hexes
  at pass time, enemies only or any stack? Decided with the effect-seam task, not now.

### Wave-transfer acknowledgements (W1 gate, auditor-required, 2026-12-30)

- **Movement-cost drain → W2 entry criterion.** W1 ships hover path preview; the medallion
  movement meter depleting along the hovered path lands in W2 (plan §6 already lists it there).
  Not silently dropped: W2 exit requires it.
- **AI weights → TD-AI1.** The named in-code weight table is accepted interim debt for the dumb
  policy; TD-AI1 moves scoring to pack data with the decision-tree design.
- **Full threat-range overlay (VCMI hovered-enemy reach) → W3.** W1 ships footprint threat
  tint + claw ticks; the full reachable-threat computation is W3 scope.

## 9. State protocol

This file is the durable state. After each wave: update wave status, append a reconciliation note
(§7 of RTDGP: progress vs Goal Contract, classification ALIGNED/AT RISK/MISALIGNED, discovered
work), and link evidence. Do not rewrite history; scope changes go through a change record here.

## 10. Decision log & technical debt

- **DEC-1 (2026-12-30):** Interaction model is Baldur's Gate 3 PC — pick unit → pick action →
  pick target → confirm/cancel — adapted per §2.1 (intent-ring confirm instead of BG3's
  click-to-execute, because a legion activation bundles move+strike irreversibly). Extra
  gestures are accepted; number hotkeys (`1–4` arm, `Tab`/`Q` cycle, `Enter`/`Esc`) ship with
  the targeting mode in W1 so repetition stays cheap. Affects: T1.3, W2 (medallion hotbar), W6.
- **DEC-2 (2026-12-30):** U1 resolved — gamepad is out of this plan's scope (mouse+keyboard only).
- **DEC-3 (2026-12-30):** the fused auto-move inside attack is a design error. Move becomes an
  independent, pack-declared action; melee approach is player-chosen and previewed (VCMI
  `meleeAttack.lua` semantics incl. travelled distance for jousting); ranged attacks never bundle
  movement (VCMI `rangedAttack.lua`); attack reach is authored per action. BG3's split-movement
  pool is explicitly *not* adopted — a legion activation stays HoMM-shaped (attack ends it).
  Resolves spec Gate G2. Affects: T1.1, T1.3, W3 forecast (approach-dependent), pack `actions.v1.json`.
- **DEC-4 (2026-12-30):** Move is a data-driven family, consistent with the active-action /
  passive-ability split. Variants (e.g. whole-board teleport for an Infernal archdevil, fire-trail
  movement) are pack action rows sharing `command: "move"` plus a parameter block
  (`delivery`, budget mode, `trailEffect`/`landingEffect` refs) that the engine parses/validates —
  today `ParseActions` reads only id/command/name, so W1 must extend `LegionActionDef`.
  Movement returns a `MovementResult` (path, distance, landing, delivery) as the effect hook seam:
  jousting reads distance, trail/landing effects read path/landing. Which variants a unit holds is
  granted by pack unit rows + passive-shaped `legion.*` grants; no per-unit-id branches in engine.
  Scope: W1 implements base `path` move + parameter schema + `MovementResult`; `teleport` delivery
  is a small follow-on task; trail/landing *damage* effects wait for a hex-targeted effect-dispatch
  seam (new task, entry criteria in W3). Affects: T1.1 (schema), pack `actions.v1.json`,
  ability-vocab (append-only), spec §6 G2.
- **DEC-5 (2026-12-30):** Gate G1 resolved — server-side battle AI drives `wave`. Interim policy is
  dumb-but-honest (T1.5): weighted-random over legal intents, pack-tuned weights, kill-biased target
  scoring, session-seeded determinism. The real AI is deferred deep design: **TD-AI1** data-driven
  decision-tree/utility policy (scoring rules as pack data, evaluated per activation);
  **TD-AI2** LLM enhancement (LLM proposes structured intent — action/destination/target — engine
  validates legality and executes; never free text into the sim). Both consume the same legal-intent
  surface, so T1.5's plumbing survives the upgrade.
- **DEC-6 (2026-12-30):** forecast presentation = VCMI estimate card: damage min–max, kills
  min–max, retaliation line (+ range-band glyph beyond normal range, DEC-7). Resolves Q2's form;
  T1.2 still spikes read-only feasibility (A1).
- **DEC-7 (2026-12-30):** attack reach is authored per action in PF2e/5e banded style —
  `range: { normal, max, penaltyPerIncrement }` in hexes; melee normal=max=1. HoMM's
  board-unbounded shooting is rejected. Provisional fantasy values: bowman 12/24, cleric 8/16
  (pack tuning data, retunable without code). Beyond-normal shots carry the authored penalty and
  are forecast-flagged; beyond-max is illegal. Affects: T1.1 (schema + validation), T1.2 (band in
  estimate), pack `actions.v1.json`.
- **TD-G1 — gamepad deferred (technical debt).** Entry criteria when picked up: explicit focus
  system for every panel (visible focus ring), shoulder-button queue cycling bound through the
  shell keymap, glyph prompts per button, and a D-pad-only full-battle test. Until then, no
  gamepad-only affordance may be designed into the HUD (every control stays mouse/keyboard reachable).
- **TD-G2 — audio feedback absent (noted, not scheduled).** U3; visual feedback (RO4) carries
  the execution read alone until an audio plan exists.
- **TD-AI1 — decision-tree battle AI (deferred deep design).** Utility scoring rules as pack data
  (target value, threat avoidance, positioning), evaluated per activation over the legal-intent
  surface. Entry: T1.5 dumb AI shipping and stable; design spec before code.
- **TD-AI2 — LLM-enhanced battle AI (deferred).** LLM proposes structured intent only
  (action/destination/target); engine validates legality and executes; invalid proposals fall back
  to TD-AI1/dumb policy. Requires a real-LLM verification run — fixtures never substitute. Entry:
  TD-AI1 spec exists.

## 11. Execution charter — delivering this master plan (owner principles, 2026-12-30)

**Program goal G-EXEC:** execute Waves W0 → W0.5 → W1 → W2 → W3 → W4 → W5 → W6 → W7 in order
(existing dependency order in §6), until the Goal Contract RO1–RO10 is satisfied on the delivered
build. The master plan is **not** one task: each wave is decomposed just-in-time into READY tasks
(readiness gate, §7 table format) immediately before execution; distant waves stay at work-package
level until their entry gate. If a task proves too large to execute and verify inside one reasoning
unit mid-flight, it is split further on the spot (stable IDs, parent link preserved) — a task that
cannot be verified as a single unit was never READY.

**Outcome-based completion (a task without outcome is not complete):** a task counts complete only
when ALL hold, evidenced — not on the author's word:
1. Its acceptance criteria pass with recorded evidence (tests, real-input playthrough, screenshots).
2. **Wired:** it is reachable on the player's default path from the real entry point (no dev-only
   flags, no exported-but-unused code, no unreachable UI branch).
3. **Consumed:** a downstream consumer exists and produces a user-visible outcome from it — or the
   task itself is the final delivery surface. Code that nothing consumes, UI rendered from no real
   data, and stubs behind TODOs are classified in-progress/debt, never done.
4. **Independently audited** (below). Review is by value delivered to the player, not by lines or
   boxes ticked.

**Independent auditor throughout:** at every wave gate, a fresh auditor session (no author context)
receives the wave's tasks, diff, and evidence, and attacks them: wiring trace entry→task→outcome,
screenshot inspection at 1400×1000, stale/debug-text checks, determinism/control cases. Verdict is
evidence-based PASS / FAIL with findings; a wave does not close on a FAIL, and author self-report is
never evidence. Auditor findings that reveal missing work enter the task graph as discovered work
(RTDGP §5) instead of being argued away.

**Per-wave loop:** decompose JIT → execute READY tasks → verify with evidence → auditor gate →
reconcile vs Goal Contract (RO traceability, assumptions checked, scope drift recorded) → update
this file's wave status → next wave. Any wave may loop back for repair; replanning touches the
smallest affected portion first.

**Residual unknowns are engineered, not blocking:** A1 forecast feasibility = T1.2 spike with a
defined fallback; Q4–Q7 defaults adopted (overturnable by owner at any gate); Q8 audio = TD-G2;
Q9 trail semantics decide with the effect-seam task; provisional range/weight numbers are pack
tuning data. No further owner questions are required to start W0.

**Wave status:**

| Wave | Objective slug | Status |
|---|---|---|
| W0 | Player-experience audit & visual-language spec | **completed** — auditor gate PASS on re-audit 2026-12-30 (blockers B1–B6 verified fixed from pixels/contrast/transform; minors N1–N5 fixed at close: token module named, citation corrected, spiral/swirl disambiguated, per-glyph fallbacks, boot cursor in states matrix) |
| W0.5 | Runtime state spec gates (spec-legion-hud-states.md) | **completed** — gates G1/G2/G3 resolved DEC-3/5/6/7; Q4–Q7 defaults adopted under G-EXEC (overturnable at any gate); focus/inspect split lands with T1.0 implementation |
| W1 | Intent spine: independent Move, intent step, forecast batch, dumb wave AI | **completed** — auditor gate PASS after 3 rounds (final narrow re-audit 2026-12-31: refusal restore incl. catalog exception + `_waited`, live `AiStepsThisCall` stamp, sequential outcomes playback; B1–B3/M3/M4/M6/M7 PASS earlier). Delivered: T1.1 intent (`c4becb6`), T1.2 forecast (`86cb121`), T1.0/T1.3 GUI (`802925c`+`decb6b5`+`3c4dfaf`+`eede87c`), T1.5 dumb AI (`6c193e9`+`c2796ed`). Minors F1–F5 carried as discovered work (endpoint AI test before TD-AI1; `_waited` restore test; fail-loud boundary note; create-path log auto-open + final-frame flash at W2; destructive-Snapshot doc note). Transfers honored: movement drain → W2, weights → TD-AI1, full threat → W3 |
| W2 | Tier HUD rebuild (completes medallion content) | **completed** — auditor gate PASS on narrow re-audit 2026-12-31 (B1 side-shape glyphs + real deuteranopia transform verified per-pixel, B2 F6 resolved to matrix row, B3 stance/drain evidence single-build; M2/M4 residual accepted). Delivered: T2.1 drain (`f5ca50c`), T2.2–T2.4 (`327f703`), gate repairs (`37f7101` Wait semantics, `cd0db9e` glyphs/key-match/tokens). Minors carried to W3 entry: F1 fade-timing wording (corrected), F2 token literal sweep, F3 intent/hint dedup, F4 melee-drain evidence |
| W3 | Forecast & threat completion | **completed** — auditor gate PASS at gate 3 (2026-12-31; keyboard pin reachable via explicit source + hexToScreen, melee/threat/S6 evidence single-build verified per-pixel). Delivered: T3.1 (`2146797`+`207a1a1`), T3.2 (`a54bdca`+`5ebc7aa`, 33/33 legion), T3.3 + gate repairs (`079f6ab`, `4e8f243`). INFO debt: silent {0,0} anchor fallback when hexToScreen returns null; hardcoded card flip thresholds 1120/800 — carry to W6 settings pass |
| W4 | Battlefield presentation depth | **completed** — auditor gate PASS on narrow re-audit 2026-12-31 (pathOwned guard makes server path own movement, step defer, pan/floater/pulse gated, projectile + proportional hit-stop/shake + persistent corpses; single-build evidence incl. kill playback + reduced-motion persistence). Delivered: T4.1 (`897871a`), T4.2/T4.3 (`33b55bc`+`4c6de11`). Minors carried: CSS micro-durations ungated, hit-stop share keyed to attacker HP, corpse/scene state not reset between battles (→ T5.4), straight-tween pre-drift before legs, teleport comment drift |
| W5 | Lifecycle screens (deployment → victory → rematch) | **completed** — auditor gate PASS at final narrow re-audit 2026-12-31 (full resetBattleState destroys containers + clears legal/marker graphics, start counts from request armies exact, quantity-tray scope recorded C-T5.2; single-build evidence incl. victory + clean back-to-deploy). Delivered: T5.1 (`b22830f`+`62c6d51`, 38/38), T5.2/T5.3 (`506a5c9`), T5.4 (`d6f3290`+`816a9c8`+`5fe2bd3`). INFO debt: one-shot projectile/floater effects not tracked for reset (<1s self-ending), double-wide custom-placement not pinned by a real-pack test |
| W6 | Keyboard loop & settings | **completed** — auditor gate PASS on narrow re-audit 2026-12-31 (restore reads persisted default at disarm, flip math in pre-zoom CSS px, hexToScreen guard, consumed-Enter preventDefault; browser sequence evidence). Delivered: T6.1–T6.3 (`9e653b1`+`3dd9c08`, 8/8 legion GUI tests). Debt: MINOR-4 Tab hijack pre-battle → closed at W7 entry (Tab free when no session); MAJOR-1 test pin strengthened (seeded hidden before mount) |
| W7 | Acceptance & visual QA gate | **completed (defect-list branch)** — final auditor PASS 2026-12-31 conditional on SC3/RO5 read as PARTIAL (labels corrected in REVIEW Addendum 5). Delivered: T7.1 mouse clean-boot victory, T7.2 keyboard clean-boot victory (Tab→Start), T7.3 control boot, T7.4 stream-down placeholders, T7.5 blind test 27/27 (n=3 LLM raters), T7.6 REVIEW + baseline re-measure (9.90% ≤11%). **Still open post-W7 (owned debt, not closed):** RO5 untested glyph forms, SC3 full fusion battle replay, RO6 direct click-place (C-T5.2), one-shot VFX reset tracking, double-wide placement test, CSS micro-durations/hit-stop share, TD-G1 gamepad |
| W8 | RO5 glyphs + SC3 fusion closure | **completed** — auditor PASS 2026-12-31 (retirement accepted as terminal redesign; RO5 PASS for shipped glyph set, SC3 PASS). Delivered: T8.1 blind rounds (threat/intent/boot/wings 3/3; rings 0/3 ×3 rounds → retired in code, penalty on forecast FAR SHOT chip — `w8e-farshot.png` proves it in play), T8.2 fusion corpus `9532caf` + `?pack=` GUI `a4ccdd1` + tray battle won. Auditor MINORs fixed same day: capture scripts archived (`w8-scripts/`), dead range tokens removed, spec stale rows corrected, pack-threading test added, wording byte-identical→behaviour-identical. Still open (owned debt): RO6 click-place (C-T5.2), one-shot VFX reset, double-wide pack test, CSS micro-durations/hit-stop share, TD-G1. Human playtest removed from debt by owner decision 2026-12-31 (owner plays directly; feedback via improvement tickets outside this plan) |
| W9 | Debt closure + CV human-simulation playtest | **completed** — auditor PASS 2026-12-31 (no BLOCKER/MAJOR). Delivered: T9.2 VFX reset tracking + T9.3 CSS gating/defender hit-share (`b3f6650`), T9.4 double-wide real-pack test (`8b40c44`), T9.5 RO6 click-place (`23cd757`), T9.6 CV bot full-battle win pixel-decided (run log archived). Auditor MINORs fixed same day: kbCursor cleared after place + placing cleared on Start, fieldDiff assert in bot script, deployment DOM disclosure enumerated in REVIEW Addendum 7. Still open (owned): TD-G1 gamepad (owner-deferred). Human playtest CLOSED by owner decision 2026-12-31 — not plan debt; owner plays directly and reports via improvement tickets outside this plan |
| W7 | Acceptance & visual QA gate | planned |

**Reconciliation log:**
- 2026-12-30 · W0: first auditor gate FAIL (wrong baseline scale, missing range-band/teleport
  glyphs, absent deuteranopia evidence, broken wiring traces) → repairs (single-scale PNG
  measurements, glyph/token completion, contrast computed from sampled pixels, simulation
  evidence, REVIEW Addendum 4, T1.3/W7 traces) → re-audit PASS (all blockers verified from
  pixels/contrast/transform). Classification: ALIGNED. Discovered work N1–N5 fixed at close.
  Measurable progress: RO5/RO9 design substrate frozen; no player-facing outcome yet (spec wave —
  consumed by T1.0/T1.3/W2/W7 per visual-language §5 traceability).
- 2026-12-31 · Post-W9 owner decision: human playtest removed from plan debt at the owner's
  direction — the owner plays the game directly and reports feedback via improvement
  tickets outside this plan. Plan rows W7–W9 and REVIEW Addenda 5/7 amended accordingly;
  historical evidence-limitation statements stand. TD-G1 gamepad remains owner-deferred.

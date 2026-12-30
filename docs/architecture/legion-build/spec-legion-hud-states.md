# Spec: Legion HUD runtime states — layered visibility under conditions

**Status:** Proposed 2026-12-30, synthesised from an independent audit (findings F1–F13,
debates D1–D4) of [adr-legion-hud.md](adr-legion-hud.md) and
[legion-gui-completion-plan.md](../../../tasks/legion-gui-completion-plan.md).
**Why this spec exists:** the ADR inventories 19 surfaces; the plan defines a 5-state
interaction chain (§2.1). Neither maps states to surfaces. A combat HUD is not one flat
screen — it is layered surfaces shown, hidden, dimmed or pinned by runtime conditions.
This spec is that condition system. **No implementing wave may start until the three
decision gates in §6 are answered in writing** (Wave 0.5, see plan).

Legend: `SHOW` full · `HIDE` gone · `DIM` ~35% + pointer-events off · `PIN` never displaced
by another surface · `FADE-AFTER t` fade after t seconds idle · `CONTENT→` visible but
content changes per state. No cell is "depends".

## 1. Runtime states

| ID | State | Meaning |
|---|---|---|
| S0 | Boot / no session | App loaded, no battle created |
| S1 | Deployment | Choosing units/counts and placement |
| S2 | Active-focus idle | Player's stack active, nothing armed, nothing hovered for action |
| S3 | Inspect-other | Player is examining a non-active stack (information only) |
| S4 | Action-armed | Attack (or other targeted action) chosen, awaiting target hover |
| S5 | Target-hover | Pointer/keyboard cursor over a legal destination or enemy |
| S6 | Intent-locked | Destination/target locked, waiting for confirm |
| S7 | Committing / animation | Order sent, playback running, input locked (except emergency keys) |
| S8 | Enemy activation | Opponent side is acting (see Gate G1 for who drives it) |
| S9 | Battle finished | Victory/casualty report |

`INSPECT` and `ACTIVE_FOCUS` are different variables and must never share one selection
variable (audit F1): focus = whose activation and who may be armed; inspect = whose data is
being read. The active ring and inspect ring must differ by **shape**, not only colour
(active = rotating dashed ring; inspect = parchment corner brackets, token `state.inspect`;
intent = closed hexagon pulse — shapes per spec-legion-visual-language.md §2).

## 2. Visibility matrix (surface × state)

| Surface | S0 | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | S9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Turn strip | HIDE | HIDE | SHOW (active chip enlarged, gold, PIN) | SHOW (inspected chip gets bracket shape) | SHOW compact (VCMI queue never auto-hides, §8) | SHOW compact | SHOW compact | SHOW (acting chip slashes at commit start, per VCMI startAction update) | SHOW (enemy chip enlarged, label "opponent") | DIM frozen |
| Rosters L/R | HIDE | Enemy roster = fixed preview SHOW; own = HIDE (tray instead) | FADE-AFTER 4s → DIM (hover restores) | SHOW PIN (inspected row lit) | FADE-AFTER 2s → DIM | DIM | DIM | DIM | SHOW (active enemy row PIN) | DIM |
| Medallion + hotbar | HIDE | HIDE (tray instead) | SHOW PIN (HP, movement, shots, retaliation pips) | CONTENT→ hotbar greyed + "not their turn" glyph unless inspected is active | SHOW PIN (armed slot lit, hotkey glyphs `1–4` shown) | SHOW PIN (movement pip drains along hovered path) | SHOW PIN, CONTENT→ one-line intent summary | SHOW PIN, pips spent grey | CONTENT→ enemy medallion, hotbar locked | HIDE |
| Inspector (basic side panel) | HIDE | SHOW PIN (hovered tray unit / placed enemy) | CONTENT→ side panel of hovered stack if any, else HIDE (VCMI basic panel pattern, §8) | SHOW PIN (inspected stack's data) | CONTENT→ hovered stack's basic stats on its side panel | SHOW PIN side panel = target's basic stats; forecast card carries consequence numbers only (no duplication) | CONTENT→ PIN intent summary only | FADE-AFTER 1.5s → HIDE | SHOW only while inspecting | HIDE (victory report replaces) |
| Forecast card | HIDE | HIDE | HIDE | HIDE | HIDE | SHOW at cursor, offset 16px, edge-flipping (§4) | PIN snapshot where locked | CONTENT→ actual result, FADE-AFTER 800ms → HIDE | HIDE | HIDE |
| Threat shade (hovered enemy's reach) | HIDE | HIDE | HIDE unless player pinned the toggle in settings | SHOW on inspected enemy | SHOW on hovered enemy | SHOW PIN | PIN on locked target even if pointer leaves | HIDE | HIDE | HIDE |
| Path preview | HIDE | HIDE | HIDE | HIDE | SHOW on legal-cell hover | SHOW approach path + landing hex (melee) / HIDE with ✕ cursor on illegal | PIN locked path | HIDE (sprite walks it) | HIDE | HIDE |
| Legal overlay (cells + target outlines) | HIDE | CONTENT→ deployment zones lit | SHOW (active stack's reachable shade default ON per VCMI `stackRange`, §8; hex *borders* are a separate grid setting) | DIM (belongs to active, inspect does not steal it) | SHOW full — **armed forces grid ≥ interactive** (F3 fix) | SHOW full | SHOW full, locked cell gets intent ring | HIDE | HIDE | HIDE |
| Log | HIDE | HIDE | SHOW latest line only, FADE-AFTER 6s → collapsed bar | same (unchanged) | DIM collapsed | DIM collapsed | DIM collapsed | SHOW, auto-open on result, FADE-AFTER 6s | SHOW latest line | DIM behind modal |
| Help / contextual hint | SHOW 1-line hint at Start | SHOW deployment hint | `?` button only | HIDE | CONTENT→ 1-line targeting hint, FADE-AFTER 4s | HIDE | HIDE | HIDE | HIDE | HIDE |
| Grid mode control | SHOW (settings panel only) | HIDE | per saved setting | per saved setting | **forced ≥ interactive by armed state** | forced | forced | per setting | per setting | per setting |
| Stack badges (count/HP/state glyphs) | HIDE | SHOW on tray/placed | SHOW | SHOW, inspected enlarged | SHOW | SHOW, hovered enemy enlarged | SHOW | CONTENT→ acting stack's count box hidden during its swing; target box locked until hit lands, then updates + floater (VCMI, §8) | SHOW | SHOW (dead dimmed, survivors) |
| Enemy-turn veil + banner | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | SHOW dim over field+HUD except rosters/turn strip; banner top-centre; arm/confirm locked, inspect/camera allowed | replaced by victory veil |
| Affordance cursor | default | hand on tray, ✕ on forbidden zone | default; sword/bow over in-range enemy, boot over own legal cells | default over all stacks | sword/bow/boot/✕ per hover | sword (melee) / bow (ranged) / boot (move cell) / ✕ out of range | keeps locked target's affordance | swirl (busy) over canvas — never hourglass, which means Wait (visual-language §2) | default (never sword) | default |

## 3. Transition chains (event → required reaction → failure if unspecified)

- **T1 Hover path cell → enemy → DOM panel → off-board.** Cell: path preview + movement-pip
  drain. Enemy: forecast card at cursor, threat shade, landing-hex pulse, sword/bow cursor.
  Pointer enters a DOM panel: canvas hover freezes at last value (forecast/path stay, do not
  blank); panel hover lights its row. Pointer leaves viewport: forecast HIDE — unless S6,
  where forecast+intent stay PINNED at the locked spot.
- **T2 Arm → hover invalid → Esc.** Invalid hover: no path, ✕ cursor, pip refills, click =
  grey shake only, no server call, no state change. `Esc`/right-click steps back exactly one
  state (S6→S4 keeps hover context; S4→S2; S2 `Esc` only closes help/settings).
- **T3 Activation handoff mid-hover.** New snapshot cancels hover, forecast, path and any
  intent lock in the same frame the medallion switches stack. Camera recentres only when
  entering S2 *and* the new active stack is off-screen — never yank during S5 reading.
- **T4 Pan/zoom while targeting.** Starting a camera drag from S5: forecast HIDE, state
  returns to S4 (unlocked), path fades during drag and recomputes from the new world point
  on release. After wheel-zoom, hover is recomputed from the pointer's current position in
  the same frame (the hovered hex under the cursor changed).
- **T5 Double-click collision.** Double-click-to-centre-camera applies to chips/rosters
  **only when not armed**. While armed, every field click is targeting; there is no
  double-click commit (Enter or second deliberate click on the intent ring commits).
- **T6 Resize during S5.** World centre under screen centre is preserved; world-space path
  unchanged; screen-space forecast re-anchors to the enemy's new screen position; if the
  hovered enemy leaves the viewport, forecast+path HIDE, state falls back to S4.
- **T7 Keyboard independence.** `Enter` commits a mouse-locked intent even if the pointer sits
  on a panel. `Tab`/`Q` while S6 cancels intent and moves focus. `Tab` is `preventDefault`-ed
  (it cycles stacks, never DOM focus).
- **T8 Chip ≡ field (VCMI).** Hovering a turn-strip chip is hovering that stack on the field:
  same threat shade, same side basic panel, same forecast when armed and legal (chip border
  mirrors the hovered/affected set). Clicking a chip follows field-click semantics for the
  current state (inspect when unarmed; no-op on dead/gone stacks, which stay inspectable via
  roster corpse row).
- **T9 Right-click priority.** Armed (S4–S6): right-click/hold = cancel one step (BG3-PC).
  Unarmed (S2/S3): right-hold opens the transient full-stats popup over the stack, release
  closes it (VCMI `RCLICK_POPUP`); left-click pins the persistent inspector. `Esc` closes popup
  first, then steps state back.
- **T10 Battle-entry intro.** On battle start the field is input-blocked under a brief
  "battle begins" veil; the first key/click dismisses it and is **consumed** (never leaks into
  targeting). Any open modal (help/settings/victory) pauses running animations; closing resumes.

## 4. Layering and conflict rules

Z-order (low→high): terrain → corpses → legal cells (faint) → threat shade → path → sprites →
badges → active ring / inspect brackets / intent hexagon → forecast card → HUD panels
(medallion & turn strip PIN) → log/help (yield to medallion) → enemy veil → victory modal →
toasts/errors under victory only.

Non-negotiable prohibitions (each needs a 1400×1000 screenshot test):
1. No panel ever covers the active stack's footprint or a locked intent target.
2. Forecast card never covers the cursor and never covers the hovered enemy's centre
   (offset 16px; flip horizontally at right edge, vertically at bottom edge).
3. Inspector and forecast may coexist only with disjoint content: side panel = target's basic
   stats (VCMI pattern), forecast card = consequence numbers only. Never duplicate the same numbers in both.
4. Log never opens over a hovered enemy in the bottom-right.
5. Active, inspect and intent markers always differ by shape, never colour alone.
6. Help/settings open = targeting **suspends** (state kept, field input locked); closing
   returns to the exact prior state — never resets to S2.

## 5. Audit findings disposition (independent audit F1–F13)

| ID | Finding | Disposition in this spec / plan |
|---|---|---|
| F1 | Inspect and active share one selection variable/rings | §1 separates focus vs inspect; shape-coded rings (§4.5). W2 must split the variables |
| F2 | Enemy activation undefined; client currently steps both sides | Gate G1 (§6) — must be answered before W1 locks any S8 cell |
| F3 | Grid defaults to hidden, hiding Tier-1 legal info | Matrix: armed forces ≥ interactive; default grid mode becomes a settings choice, evaluated in W0 audit screenshot |
| F4 | No COMMITTING input lock; legal fetch can race previous activation | S7 locks targeting input (inspect/camera allowed); legal/forecast payloads carry activation token, stale payloads dropped |
| F5 | Hover never reaches HUD; no forecast/threat/cursor path | T1 defines the hover data path; forecast shipped as batch payload with `/legal` (Gate G3) |
| F6 | Inspector (bottom-centre) collides with proposed medallion | Matrix moves inspector: hidden in S2, bottom-right side panel from S3 on; medallion owns bottom-centre. **Decision (W2 gate B2, 2026-12-31): the matrix row governs — in S4/S5 the side panel shows the hovered target's basic stats while the forecast card carries consequence numbers only (disjoint content, §4.3); this line previously said "hidden in S4/S5", which contradicted the row and is corrected here.** |
| F7 | Permanent side panels occlude field | Matrix: rosters FADE→DIM when not relevant; "permanent" redefined as reachable in ≤1 gesture, never as always-opaque (debate D2 accepted) |
| F8 | Acted chips uninspectable; dead roster rows clickable | Turn strip: acted/dead chips remain inspectable, dead shows corpse glyph; roster dead rows disabled-for-arm but inspectable |
| F9 | Client BFS path may lie vs server execution | Gate G3 option (a) recommended: client path is the intent, server validates legality only |
| F10 | Victory panel floats over still-live HUD | S9: veil + modal lock all lower layers |
| F11 | Log open by default with raw keys; hex debug readout | Matrix: log latest-line + fade; sanitised display names (plan RO9); hex readout removed in W2, log sanitisation pulled into W1 exit |
| F12 | HP bar colour = side, not danger; colour-only channel | Badge rule: danger pip/broken-bar shape under 25% HP plus colour (W2, from glyph spec T0.2) |
| F13 | Resize after manual pan leaves field off-centre, no way home | T6 + `C` centre-on-active key (W6); resize preserves world centre |

## 6. Decision gates — must be answered before implementation waves

- **G1 Enemy activation (DECIDED 2026-12-30, DEC-5).** Player controls `squad` only; `wave` is
  server-AI driven with client playback, input locked to inspect/camera during S8. The full battle
  AI (data-driven decision tree, later an LLM intent proposer whose structured picks the engine
  validates) is deferred deep-design work (TD-AI1/TD-AI2 in the plan). Interim policy, built now:
  a dumb weighted-random actor — pack-tuned weights over action kinds, target scoring biased to
  securing kills — consuming the same legal-intent surface as the player, never bypassing it.
- **G2 Move as an independent action (DECIDED 2026-12-30, owner; supersedes the move-only
  framing).** Fusing move into attack *as an engine-chosen behaviour* is rejected: the current
  `MoveIntoReach` auto-picks target and landing hex, and auto-advances when attack is impossible —
  that removes the player's movement decision entirely. Corrected activation model (HoMM-shaped,
  BG3 preview principles):
  - `move` is a first-class pack command (new row `fantasy.move`, added to the closed command set):
    choose a legal landing footprint within the movement budget → activation ends. Bấm ô trống =
    Move; không có “attack fallback advance”.
  - Melee attack: player picks the target; preview shows the approach landing hex + path + cost
    (VCMI `meleeAttack.lua`: approach chosen from the target, `isReachable` + `canStrikeFrom`
    validated, movement distance passed into the strike for jousting). Confirm = move to approach
    + strike; the activation ends — **no movement after attacking**. Unreachable approach =
    illegal intent, refused; the player must choose Move instead.
  - Ranged attack: player picks the target; the shot resolves **from the current hex only**
    (VCMI `rangedAttack.lua` never moves the shooter). Repositioning a shooter costs the Move
    action and ends the activation.
  - Attack reach is explicit and data-driven per action row in PF2e/5e banded style (**DEC-7**,
    not HoMM's board-unbounded shots): `range: { normal, max, penaltyPerIncrement }` in hexes —
    melee is `normal = max = 1` (adjacency from the landing hex); projectile rows declare normal and
    long ranges, shots beyond `normal` take the authored penalty (forecast shows the band), shots
    beyond `max` are illegal. Provisional fantasy-pack values (tuning data, retunable without code):
    bowman normal 12 / max 24, cleric normal 8 / max 16. Movement budget remains the band `Speed`
    value (HoMM semantics: speed = hexes moved).
  - The headless auto-policy may keep choosing approaches internally (that is an AI deciding,
    acceptable for `Play` regressions); an interactive session must never auto-choose.
  - **Move variants are data, not exceptions (DEC-4).** `move` is a family: each variant is its own
    pack action row (own id/name/glyph/hotkey slot) sharing the closed `command: "move"`, distinguished
    by a parameter block the engine reads — `delivery` (`path` | `teleport` | …), budget mode
    (movement points | whole-board), `trailEffect` and `landingEffect` (effect-id references or none).
    Example targets this schema must absorb without engine edits: an Infernal archdevil whose move
    teleports across the whole board; a trail move that deals fire damage to stacks on passed hexes.
    Which variants a unit holds follows the existing split — active rows declared per unit in pack
    data, granted/upgraded through the passive-shaped ability vocabulary (`legion.*`); the engine
    contains no per-unit-id branches. Movement resolution returns a `MovementResult`
    (path heads, distance travelled, landing footprint, delivery) that effects hook: jousting reads
    distance, trail effects read path hexes, landing effects read the landing footprint. Teleport
    reports distance 0 (no charge bonus unless an effect declares otherwise). A genuinely new
    *semantics* (e.g. swap-with-target) still requires a new closed command + driver support;
    variants of existing semantics never do. Note: today `ParseActions` reads only
    id/command/name — the parameter block must be parsed and validated by name from W1 on.
- **G3 Forecast + path authority (DECIDED 2026-12-30, DEC-6).** Forecast presentation follows
  VCMI's estimate card: damage min–max, kills min–max, retaliation line (plus range-band glyph
  when beyond normal range). Plumbing: (a) forecast for **all** legal targets ships in one batch
  payload with `/legal` (no per-hover fetch, no stale numbers); (b) the client-drawn path is the
  intent and the server validates it (preview can never lie).
  Commit-gesture corollary (debate D1): RO7 is amended — ≤2 inputs for in-place actions
  (wait/defend/shoot-from-here), ≤3 for move+strike; double-click commit does not exist (T5).

## 7. Wave consequences (applied to the plan)

- **Wave 0.5 (new, blocking):** answer G1–G3 in this spec; approve §2 matrix; split
  focus/inspect variables in the type model. Exit: gates signed, matrix frozen.
- **Reorder:** medallion frame + shape-coded rings (split out of W2) land **before** W1
  targeting — S4–S6 are unreadable without the medallion that shows pips and intent summary.
- **Pull forward:** log sanitisation into W1 exit; settings gate (speed/reduced-motion) built
  with W4 juice, not deferred to W6.
- **Evidence incorporated:** §8 (VCMI source conditions) already applied — turn strip never
  auto-hides; inspector is a hover side panel; legal shade defaults ON; S7 lock is emergent
  (active cleared on commit, activation gated on empty animation queue).

## 8. VCMI evidence (source-verified 2026-12-30, `srcs/vcmi/client/battle/`)

| Surface | ON condition | OFF / change | Source |
|---|---|---|---|
| Stack queue | Default ON (`showQueue=true`, persisted); small iff height <700 or size=small, else large bar. **No auto-hide** on turn/animation | `Z` toggles (persisted); refreshed at activate/startAction/endAction/stackRemoved — can show post-action order while animation still plays | `BattleWindow.cpp:144-170,1020-1037`; `StackQueue.cpp:80-103` |
| Queue hover/click | Hover chip ≡ hover stack on field (cyan border = hovered/affected set); left/right-click ≡ field clicks, no-op when stack dead/gone | Hover leaves → border off | `StackQueue.cpp:110-121,218-268`; `BattleFieldController.cpp:508-517` |
| Basic side info panel | Hovered front stack changes, active stack exists, no animations running; setting default ON, `F5` toggles | Cursor to empty/dead → panel cleared on that side; setting off → built but disabled | `BattleStacksController.cpp:893-964`; `StackInfoBasicPanel.cpp:44-121` |
| Full creature window | Right-hold popup (release closes; in spellcast right-click cancels instead); left-click persistent when its legal entry wins; `I` active / `V` hovered | Exit button / right-release (popup only) | `BattleActionsController.cpp:420-456`; `ClientCommandEntries.cpp:46-69`; `CCreatureWindow.cpp:660-675` |
| Active movement shade | Active stack non-null AND `stackRange` setting (default ON, `F8`); reachable/attackable/shootable hexes baked into background | Active cleared (command sent / spellcast / enemy turn) → plain background | `BattleFieldController.cpp:588-595,664-695` |
| Hovered-stack movement | Active non-null AND (setting default ON or Shift held) AND stack hovered | Hover leaves / setting off without Shift | `BattleFieldController.cpp:721-741` |
| Shooter range rings | Hovered shooter AND (setting default **false** or Shift): green = full-damage range, red = max range | Setting off && no Shift; hover non-shooter | `BattleFieldController.cpp:745-761` |
| Action preview cursors | Legal preview entry: move/melee-by-approach-direction (`combatHitNorth…South`)/shoot vs shoot-penalty cursors; multi-hex attackers highlight all affected stacks (blue border) | Illegal hex → blocked cursor + status cleared; no active stack → no preview | `BattleActionsController.cpp:230-314`; `scripts/battleAction/meleeAttack.lua`, `rangedAttack.lua` |
| Bottom command bar | Always built; greying = `blockUI` OR condition (Wait: blocked/tactics/waited; Defend: blocked/tactics; Spell: blocked/tactics/not-castable — magic-blocked stays clickable to explain) | Tactics phase swaps the whole bar | `BattleWindow.cpp:581-615,924-957` |
| Unit action panel | Rebuilt per activation from possible actions; visible iff setting on AND screen ≥900px; **unavailable actions are absent, not greyed** | Narrow screen / toggle → whole panel hidden | `UnitActionPanel.cpp:51-124`; `BattleActionsController.cpp:189-209` |
| Input lock (emergent) | Sending a command clears active stack; next activation returns early while animations non-empty; hover suppressed during animations; count box hidden for acting stack, target box locked until hit lands; animations pause under covering windows | Animation queue empties → next activation | `BattleInterface.cpp:281-298,643-656,839-910`; `BattleStacksController.cpp:252-350` |
| Intro lock | Battle start: UI blocked, any key/click consumed to skip intro | First input | `BattleInterface.cpp:99-107,114-195` |
| Grid borders | `cellBorders` setting (`F6`, default **false**) — independent from movement shade | Toggle redraws | `BattleFieldController.cpp:606-617` |
| Move action (empty hex) | Separate legal entry chosen by hovered empty hex: `canMove() && movementRange>0`; cursor `combatMove`/`combatFly`, shaded = destination hexes | Hovering a unit selects attack/info entries instead | `scripts/battleAction/move.lua:6-53` |
| Melee attack (approach bundled, player-chosen) | Player picks target; approaches = hexes reaching strike range; preview shades landing hex, directional hit cursor, estimate incl. retaliation | `isReachable(approach)` or `canStrikeFrom` false → problem refused; apply moves to approach then strikes with travelled distance | `scripts/battleAction/meleeAttack.lua:26-33,76-109,145-177` |
| Ranged attack (no movement) | `canShoot(unit)` from current hex; penalty cursor when shooting penalty applies; estimate + shots-left in preview text | Cannot shoot → refused; repositioning requires the Move entry | `scripts/battleAction/rangedAttack.lua:27-98` |

**Explicit absences in VCMI:** no max-vs-current movement two-tone (image loaded, never drawn);
no war-machine panel; no turn banner/camera (fixed 800×600 field, no pan/zoom — our free camera
is a deliberate Keepverse divergence, so T4/T6 chains remain necessary); no greyed unit-action
buttons (absent instead — our medallion greys with a reason glyph instead, a deliberate
learnability deviation to record at W2).

## References

- [adr-legion-hud.md](adr-legion-hud.md) — surface inventory (Groups A–F), presentation layers
- [legion-gui-completion-plan.md](../../../tasks/legion-gui-completion-plan.md) — Goal Contract, §2.1 BG3-PC chain, waves
- Nielsen Norman Group, 10 Usability Heuristics (visibility of system status; error prevention)
- Hodent, *The Gamer's Brain* (2017) — information tiering by access frequency
- Canisius UI field notes — production-ready states ("rebuild without guessing")
- HUD design guidance (Donchitos/Claude-Code-Game-Studios) — information architecture
  Always/Contextual/On-Demand/Hidden; HUD states by gameplay context; priority tiers

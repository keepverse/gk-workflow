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
(active = rotating dashed ring; inspect = white corner brackets; intent = closed hexagon pulse).

## 2. Visibility matrix (surface × state)

| Surface | S0 | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | S9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Turn strip | HIDE | HIDE | SHOW (active chip enlarged, gold, PIN) | SHOW (inspected chip gets bracket shape) | DIM | DIM | DIM | DIM | SHOW (enemy chip enlarged, label "opponent") | DIM frozen |
| Rosters L/R | HIDE | Enemy roster = fixed preview SHOW; own = HIDE (tray instead) | FADE-AFTER 4s → DIM (hover restores) | SHOW PIN (inspected row lit) | FADE-AFTER 2s → DIM | DIM | DIM | DIM | SHOW (active enemy row PIN) | DIM |
| Medallion + hotbar | HIDE | HIDE (tray instead) | SHOW PIN (HP, movement, shots, retaliation pips) | CONTENT→ hotbar greyed + "not their turn" glyph unless inspected is active | SHOW PIN (armed slot lit, hotkey glyphs `1–4` shown) | SHOW PIN (movement pip drains along hovered path) | SHOW PIN, CONTENT→ one-line intent summary | SHOW PIN, pips spent grey | CONTENT→ enemy medallion, hotbar locked | HIDE |
| Inspector | HIDE | SHOW PIN (hovered tray unit / placed enemy) | HIDE (medallion carries active's numbers) | SHOW PIN (inspected stack's data) | HIDE (forecast takes over) | HIDE | CONTENT→ PIN intent summary only | FADE-AFTER 1.5s → HIDE | SHOW only while inspecting | HIDE (victory report replaces) |
| Forecast card | HIDE | HIDE | HIDE | HIDE | HIDE | SHOW at cursor, offset 16px, edge-flipping (§4) | PIN snapshot where locked | CONTENT→ actual result, FADE-AFTER 800ms → HIDE | HIDE | HIDE |
| Threat shade (hovered enemy's reach) | HIDE | HIDE | HIDE unless player pinned the toggle in settings | SHOW on inspected enemy | SHOW on hovered enemy | SHOW PIN | PIN on locked target even if pointer leaves | HIDE | HIDE | HIDE |
| Path preview | HIDE | HIDE | HIDE | HIDE | SHOW on legal-cell hover | SHOW approach path + landing hex (melee) / HIDE with ✕ cursor on illegal | PIN locked path | HIDE (sprite walks it) | HIDE | HIDE |
| Legal overlay (cells + target outlines) | HIDE | CONTENT→ deployment zones lit | SHOW faint if grid ≠ hidden | DIM (belongs to active, inspect does not steal it) | SHOW full — **armed forces grid ≥ interactive** (F3 fix) | SHOW full | SHOW full, locked cell gets intent ring | HIDE | HIDE | HIDE |
| Log | HIDE | HIDE | SHOW latest line only, FADE-AFTER 6s → collapsed bar | same (unchanged) | DIM collapsed | DIM collapsed | DIM collapsed | SHOW, auto-open on result, FADE-AFTER 6s | SHOW latest line | DIM behind modal |
| Help / contextual hint | SHOW 1-line hint at Start | SHOW deployment hint | `?` button only | HIDE | CONTENT→ 1-line targeting hint, FADE-AFTER 4s | HIDE | HIDE | HIDE | HIDE | HIDE |
| Grid mode control | SHOW (settings panel only) | HIDE | per saved setting | per saved setting | **forced ≥ interactive by armed state** | forced | forced | per setting | per setting | per setting |
| Stack badges (count/HP/state glyphs) | HIDE | SHOW on tray/placed | SHOW | SHOW, inspected enlarged | SHOW | SHOW, hovered enemy enlarged | SHOW | CONTENT→ floating result numbers during playback, then static | SHOW | SHOW (dead dimmed, survivors) |
| Enemy-turn veil + banner | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | HIDE | SHOW dim over field+HUD except rosters/turn strip; banner top-centre; arm/confirm locked, inspect/camera allowed | replaced by victory veil |
| Affordance cursor | default | hand on tray, ✕ on forbidden zone | default; sword/bow over in-range enemy | default over all stacks | sword/bow/✕ per hover | sword (melee) / bow (ranged) / ✕ out of range | keeps locked target's affordance | hourglass over canvas | default (never sword) | default |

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

## 4. Layering and conflict rules

Z-order (low→high): terrain → corpses → legal cells (faint) → threat shade → path → sprites →
badges → active ring / inspect brackets / intent hexagon → forecast card → HUD panels
(medallion & turn strip PIN) → log/help (yield to medallion) → enemy veil → victory modal →
toasts/errors under victory only.

Non-negotiable prohibitions (each needs a 1400×1000 screenshot test):
1. No panel ever covers the active stack's footprint or a locked intent target.
2. Forecast card never covers the cursor and never covers the hovered enemy's centre
   (offset 16px; flip horizontally at right edge, vertically at bottom edge).
3. Inspector and forecast card never shown together (forecast wins; inspector shows in S3/S8-inspect only).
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
| F6 | Inspector (bottom-centre) collides with proposed medallion | Matrix moves inspector: hidden in S2/S4/S5, bottom-right in S3; medallion owns bottom-centre |
| F7 | Permanent side panels occlude field | Matrix: rosters FADE→DIM when not relevant; "permanent" redefined as reachable in ≤1 gesture, never as always-opaque (debate D2 accepted) |
| F8 | Acted chips uninspectable; dead roster rows clickable | Turn strip: acted/dead chips remain inspectable, dead shows corpse glyph; roster dead rows disabled-for-arm but inspectable |
| F9 | Client BFS path may lie vs server execution | Gate G3 option (a) recommended: client path is the intent, server validates legality only |
| F10 | Victory panel floats over still-live HUD | S9: veil + modal lock all lower layers |
| F11 | Log open by default with raw keys; hex debug readout | Matrix: log latest-line + fade; sanitised display names (plan RO9); hex readout removed in W2, log sanitisation pulled into W1 exit |
| F12 | HP bar colour = side, not danger; colour-only channel | Badge rule: danger pip/broken-bar shape under 25% HP plus colour (W2, from glyph spec T0.2) |
| F13 | Resize after manual pan leaves field off-centre, no way home | T6 + `C` centre-on-active key (W6); resize preserves world centre |

## 6. Decision gates — must be answered before implementation waves

- **G1 Enemy activation (F2).** Recommended default: player controls `squad`; `wave` is driven
  by the server auto-policy with playback, client input locked to inspect/camera during S8.
  Alternative: hotseat both sides (then S8 becomes a handoff banner). *Owner decision required.*
- **G2 Move-only semantics (debate D3).** Recommended default: confirming a legal empty cell
  with no target = move there and end that stack's activation (HoMM rule). This extends the
  server intent step (T1.1) — destination without target is a first-class legal intent.
- **G3 Forecast + path authority.** Recommended defaults: (a) forecast for **all** legal targets
  ships in one batch payload with `/legal` (no per-hover fetch, no stale numbers); (b) the
  client-drawn path is the intent and the server validates it (preview can never lie).
  Commit-gesture corollary (debate D1): RO7 is amended — ≤2 inputs for in-place actions
  (wait/defend/shoot-from-here), ≤3 for move+strike; double-click commit does not exist (T5).

## 7. Wave consequences (applied to the plan)

- **Wave 0.5 (new, blocking):** answer G1–G3 in this spec; approve §2 matrix; split
  focus/inspect variables in the type model. Exit: gates signed, matrix frozen.
- **Reorder:** medallion frame + shape-coded rings (split out of W2) land **before** W1
  targeting — S4–S6 are unreadable without the medallion that shows pips and intent summary.
- **Pull forward:** log sanitisation into W1 exit; settings gate (speed/reduced-motion) built
  with W4 juice, not deferred to W6.
- **Evidence still pending:** VCMI source-level show/hide conditions (stack queue, creature
  window, highlight rules) — to be appended as §8 when the evidence hunt returns; known
  VCMI behaviours already encoded above: hovered-stack movement shade, `Q` stack queue,
  click-destination pathfinding.

## References

- [adr-legion-hud.md](adr-legion-hud.md) — surface inventory (Groups A–F), presentation layers
- [legion-gui-completion-plan.md](../../../tasks/legion-gui-completion-plan.md) — Goal Contract, §2.1 BG3-PC chain, waves
- Nielsen Norman Group, 10 Usability Heuristics (visibility of system status; error prevention)
- Hodent, *The Gamer's Brain* (2017) — information tiering by access frequency
- Canisius UI field notes — production-ready states ("rebuild without guessing")
- HUD design guidance (Donchitos/Claude-Code-Game-Studios) — information architecture
  Always/Contextual/On-Demand/Hidden; HUD states by gameplay context; priority tiers

# Spec: Legion visual language — screenshot audit, glyphs, tokens (Wave W0)

**Status:** Drafted 2026-12-30 as Wave W0 deliverable (T0.1–T0.3) of
[legion-gui-completion-plan.md](../../../tasks/legion-gui-completion-plan.md).
Companion: [spec-legion-hud-states.md](spec-legion-hud-states.md) (runtime visibility).
**Rule:** information is carried by graphics/VFX/symbols first; text is tooltip fallback.
Every glyph needs a non-colour partner channel (shape/pattern/position). Icons that fail the
≥80% blind-recognition test (W7) are redesigned, not labelled.

## 1. T0.1 — Baseline screenshot audit (1400×1000, evidence set `tasks/evidence-legion-groupA/`)

Annotated baseline: `w0-audit-annotated.png` (markers on `streamed-polish.png`).
Measured from the actual PNGs (1400×1000) and the CSS that renders them:

| Shot | Player-visible failure (measured) | IDs |
|---|---|---|
| `layout-fullviewport-start.png` | **Own army invisible at battle start.** No squad sprite is discernible: deployment stacks sit at the left/top edges under the title panel and outside the initial camera framing. The player cannot answer "where is my army?" | D9/F7, F13 |
| `streamed-polish.png` | Spearman partly under title panel; Bowman almost fully hidden behind it (only legs/shadow peek below the panel edge at y≈180–265). Gryphon sprite clipped at top-right edge. Title panel ≈344×112px shows a 3-line unit dump (`name t* role spd*` ×7) — Tier-3 data permanently on screen. Roster panel 180px wide wraps `HP` onto its own line. Inspector ≈475×70px mono wall bottom-centre. Hex readout clipped at the right viewport edge | D2, D3, D7, D9 |
| `groupB-legal-tactical.png` | Legal overlay fills ~45% of the field at high opacity (reads as water, not information). Path preview draws only sparse head-to-head segments (one straight run + one diagonal), not per-hex steps — a player cannot tell which hexes the stack will occupy. Placeholder Gryphon is a purple triangle+wing glyph whose head is clipped by the viewport top | F9 (preview trust), D9 |
| All shots | Active+selected rings are concentric gold/cyan circles on the same centre (attacker's Gryphon) — two meanings, one shape language. HP bars colour by side (red=enemy) regardless of remaining fraction. Count badges ("10", "5") sit detached at sprite feet, easy to miss | F1, F12 |

Baseline numbers for W2/W7 comparison: viewport 1400×1000; title panel ≈344px wide (max-w-sm);
roster 208px (w-52) at 12px inset; inspector 384–475px wide bottom-centre; hex ≈110px wide in
tactical zoom; Streamed sprite ≈150px tall at native scale. Occlusion budget violation: panels
cover the two leftmost deployment columns — the exact cells the player must read first.

## 2. T0.2 — Glyph set (silhouette-first, one metaphor per glyph, one stroke system)

Design rules: every glyph must read as a solid black shape at 24px; same stroke weight set-wide;
glyph + optional 1–2 char micro-label only where the blind test fails. Colour is token-driven (§3)
and never the sole channel.

| Glyph | Meaning | Shape (silhouette) | Partner channel |
|---|---|---|---|
| Boot + chevron path | Move (DEC-3/4) | Boot sole with 3 chevrons trailing | Cursor becomes boot over legal cells; path preview draws |
| Crossed swords | Melee attack | Two diagonal blades | Directional cursor variants by approach side (VCMI) |
| Bow + arrow | Ranged attack | Bow arc + horizontal arrow | Bow cursor over shootable targets; penalty cursor beyond normal range (DEC-7) |
| Hourglass | Wait | Classic hourglass | Chip gets hourglass corner-pip when waited |
| Shield | Defend | Heater shield | Shield corner-pip on stack while stance active |
| Return arrow (×n) | Retaliation available | Curved arrow + count pips | Forecast shows it red-edged + glyph (never colour alone) |
| Wing | Flying | Single spread wing | Ground shadow separates (no contact shadow) |
| Bow over stack | Shooter | Mini bow glyph on badge row | Shots-left shown as arrow pips, spent arrows hollow |
| Double chevron base | Double-wide | Wide twin-base plate under sprite | Footprint hexes both outlined |
| Rotating dashed ring | ACTIVE (your activation) | Broken circle, slow rotation | Medallion lights simultaneously |
| Corner brackets | INSPECTED (read-only) | Four white corner brackets | Side panel shows its data |
| Closed hexagon pulse | INTENT LOCKED | Solid hexagon outline, pulse | Forecast card pins; intent summary line on medallion |
| ⊘ over hex | Illegal (out of budget/range) | Hex + diagonal slash | Click → grey shake only |
| Claw ticks on hex border | Threat shade edge | 3 short ticks per border hex | Fill tint + ticks (not tint alone) |
| Broken HP bar + `!` pip | HP < 25% | Bar with crack notch + pip | Shape survives deuteranopia simulation |
| Fallen ghost | Destroyed | Desaturated sprite, tilted, ghost echo | Roster row disabled-for-arm, still inspectable |
| Clock-corner / shield-corner | Waited / Defended this round | Small corner glyphs on badge | Chip + roster mirror |

Placeholder-archetype parity rule (for no-stream fallback): tier is encoded by palette band +
silhouette accessory (wing=flyer, bow=shooter, lance=charger, wide base=double) — never by text.
Streams replace sprites under the same badge/glyph layer; layout and logic untouched.

## 3. T0.3 — Tokens (named, not typed literals)

| Token | Value (baseline) | Shape/pattern partner (never colour alone) |
|---|---|---|
| `side.ally` | teal `#2FA8C9` | Upward triangle pip on badges/chips |
| `side.enemy` | crimson `#D84A3A` | Downward triangle pip |
| `state.active` | gold `#F2B63D` | Rotating dashed ring (§2) |
| `state.inspect` | parchment `#F5F0E1` | Corner brackets |
| `state.intent` | amber `#FFB347` | Closed hexagon pulse |
| `overlay.legal` | cyan fill 16% + dotted border | Dotted edge pattern |
| `overlay.threat` | violet-red fill 20% | Claw-tick border ticks |
| `overlay.path` | parchment line 3px | Arrowhead at destination hex; per-hex dots at every step (fixes sparse-head preview) |
| `state.danger` (retaliation/lethal forecast) | red border | Return-arrow glyph / skull pip for lethal |
| `state.disabled` | grey, 55% desaturated | Diagonal slash on hotbar slot |
| `surface.panel` | near-black 72% + 1px amber-30 border | — (chrome, not information) |

Type scale (settings steps 100% / 125% / 150%): body 13px min, chips 12px, inspector numerals
20px tabular, forecast damage numerals 28px, medallion name 16px. Contrast floor: 4.5:1 body
text against the *brightest* battlefield backdrop (streamed art), verified on the grass and lava
terrains by screenshot in W2.

## 4. Exit evidence for W7 comparison

Same shots retaken at W2/W7 must show: own army fully visible inside the initial framing
(no panel occlusion); zero mono text walls in Tier-1 zones; legal/path preview per-hex;
shape-coded rings; glyphs on every hotbar slot and stack badge. The W0 numbers above are the
baseline those screenshots are measured against.

# Spec: Legion visual language — screenshot audit, glyphs, tokens (Wave W0)

**Status:** Revised 2026-12-30 after independent audit FAIL (blockers B1–B6, majors and minors
in the auditor's W0 gate report); re-audit PASS same day. **Wave W0 deliverable** (T0.1–T0.3) of
[legion-gui-completion-plan.md](../../../tasks/legion-gui-completion-plan.md).
Companion: [spec-legion-hud-states.md](spec-legion-hud-states.md) (runtime visibility).
**Rule:** information is carried by graphics/VFX/symbols first; text is tooltip fallback.
Every glyph needs a non-colour partner channel. Icons failing the ≥80% blind test (W7) are
redesigned, not labelled.

## 1. T0.1 — Baseline screenshot audit (1400×1000, `tasks/evidence-legion-groupA/`)

**Measurement method (single scale):** all sizes below are **measured on the PNGs** at
1400×1000. The captures' effective CSS root is ≈13.9px (derived: roster `w-52` measures 180px,
inspector `w-96` measures 334px) — nominal Tailwind values at a 16px root (208/384px) are
*not* used anywhere in this spec. Annotated evidence: `w0-audit-annotated.png` (streamed-polish),
`w0-audit-start.png`, `w0-audit-tactical.png`; deuteranopia simulation: `w0-deuteranopia-sim.png`
(approximation matrix §3). Sprite visible-fractions are bbox estimates; panel boxes are pixel-measured.

| Shot | Player-visible failure (measured) | IDs |
|---|---|---|
| `layout-fullviewport-start.png` | **Own army not visible at battle start** — no squad sprite discernible anywhere; deployment stacks fall outside initial framing / under panels. Player cannot answer "where is my army?" | D9/F7, F13 |
| `streamed-polish.png` | Title panel 333×110px (36,630px², 2.6% of viewport) carries a 3-line Tier-3 unit dump. Bowman sprite is largely behind it (only lower body visible below the panel's bottom edge, ≈35% visible); Spearman's head sits just below the panel edge (not meaningfully occluded). Roster 180×110px (19,800px², 1.4%) wraps `HP` to its own line. Inspector 334×75px (25,050px², 1.8%) is a mono stat wall. Hex readout is clipped at the right viewport edge. Gryphon sprite is **not** viewport-clipped in this shot (wings inside frame) | D2, D3, D9 |
| `groupB-legal-tactical.png` | Legal overlay covers ~40–45% of the field at alpha 0.32 (reads as water). Path preview is 2 sparse segments (target-centre to target-centre), no per-hex steps — player cannot tell which hexes will be occupied. Placeholder Gryphon's head is clipped by the top HUD band | F9, D9 |
| `streamed-polish.png` only | Active (cyan r=34) + selected (gold r=40) rings are concentric on the same centre when selected=active (`BattlefieldScene.ts:706-707,725-726`) — two meanings, one shape family. HP-bar fill colour encodes side (squad green / wave red, `:701`), not danger fraction. Count badges detach from sprite feet | F1, F12 |

Permanent-panel footprint (measured boxes): title 2.6% + two rosters 1.4%×2 + inspector 1.8% +
turn strip/log/action clusters ≈ **11% of the viewport**, concentrated exactly on the deployment
edges. Exact deployment-column coverage is *not* measurable from hidden-grid shots and is not claimed.

## 2. T0.2 — Glyph set

Two classes, honestly separated (audit F-A10): **display glyphs** (solid silhouettes, minimum
24px) and **stroke markers** (rings, brackets, ticks, pulses — tested at placement size,
minimum 16px stroke span). One metaphor per glyph; a glyph reused across meanings must say so
as a deliberate exception with its disambiguation rule.

| Glyph | Class | Meaning | Shape | Partner / disambiguation |
|---|---|---|---|---|
| Boot + chevron trail | display ⚠ | Move (path delivery) | Boot sole, 3 chevrons | Boot cursor over legal cells (T1.3). ⚠ blind-test risk (may read "speed") → micro-label candidate "Move" |
| Spiral vortex | display | Move (teleport delivery, DEC-4) | Spiral swirl | Landing hex gets burst glyph; distance reports 0. Disambiguation vs the S7 busy swirl: spiral is static, inside a hotbar slot/badge; swirl is an animated pointer cursor — same family, different context, deliberate (audit N3) |
| Flame-boot | display | Move (trail effect, DEC-4) | Boot + flame chevrons | Path hexes tinted by fired trail effect |
| Landing burst | display | Landing effect site (DEC-4) | 8-point star at landing footprint | Preview only when action declares `landingEffect` |
| Crossed swords | display | Melee attack | Two diagonal blades | Directional cursor variants by approach side (VCMI) |
| Bow + arrow (large, at pointer) | display | Ranged attack armed/available | Bow arc + horizontal arrow | **Cursor context only.** (As shipped there is a single bow cursor; penalty-band semantics ride the forecast FAR SHOT chip — corrected W8 audit minor) |
| Mini bow in badge row | display | Shooter trait (stack property) | Small bow beside arrow pips | **Badge context only** — scale+position disambiguate from cursor bow (audit F-A7) |
| Hourglass | display | Wait command **and** waited state (one metaphor, deliberate exception) | Hourglass | Corner pip when waited |
| Swirl | display | Committing / busy (S7) | Rotating swirl | Replaces hourglass here — hourglass is never the busy cursor (audit F-A8) |
| Shield | display | Defend command / defended state | Heater shield | Position (hotbar vs badge corner) disambiguates; stated exception |
| Return arrow (×n) | display | Retaliation available | Curved arrow + count pips | Forecast danger-retaliation token (§3) |
| Skull | display | Forecast = lethal | Skull silhouette | `state.danger.lethal` token (separate from retaliation) |
| Paired wings | display ⚠ | Flying | Two spread wings | No ground-contact shadow. ⚠ single-wing reads as feather — paired form mandatory; micro-label candidate |
| Arrow pips | display | Shots left | Row of arrowheads, spent hollow | Count = shots remaining |
| Double chevron base | display | Double-wide | Wide twin-base plate | Both footprint hexes outlined |
| Padlock over slot | display | Not their turn (medallion, S3) | Padlock over greyed slot | Hotbar grey + lock ≠ disabled-for-other-reason (slash) |
| Rotating dashed ring | stroke | ACTIVE (your activation) | Broken circle, slow rotation | Medallion lights simultaneously |
| Corner brackets | stroke | INSPECTED (read-only) | Four parchment corner brackets | Side panel shows its data |
| Closed hexagon pulse | stroke | INTENT LOCKED | Solid hexagon outline, pulse | Forecast card PINs |
| Dashed hexagon | stroke | Approach-landing hex (melee preview) | Dashed hexagon at landing footprint | vs destination dot for Move (solid small dot) |
| ⊘ over hex | display | Illegal (budget/range) | Hex + diagonal slash | Click → grey shake only |
| Border claw-ticks | stroke ⚠ | Threat shade edge | 3 ticks per border hex | ⚠ highest blind-test risk; fallback = VCMI plain darker shade if <80% in W7 |
| Range rings | stroke | Ranged bands (DEC-7) | Solid ring at normal range + dashed ring at max, around firing hex | Beyond-normal target gets penalty cursor + band glyph on forecast. **RETIRED 2026-12-31 (W8/G3):** failed blind test 3 rounds (0/3 strict each; arc reads as impassable boundary, chevron as movement, territory sides invert). Penalty semantics now carried by forecast FAR SHOT chip + hit chance. See REVIEW Addendum 6 |
| Broken HP bar + `!` pip | display | HP < 25% | Bar with crack notch + pip | Shape survives simulation (§3) |
| Fallen ghost | display | Destroyed | Desaturated tilted sprite + ghost echo | Roster inspectable, not armable |
| Clock-corner | — | *removed* | Was "waited"; unified under hourglass above | — |

Placeholder parity: tier by palette band + accessory silhouette (wings/bow/lance/wide base),
never text. Risk-flagged fallbacks are per-glyph (audit N4): boot → micro-label "Move";
wings → paired form plus micro-label "Flying" if blind test fails; claw-ticks → replaced
wholesale by plain darker shade (VCMI) if <80%.
W7 blind test decides keep/redesign per Hodent ≥80% rule.

## 3. T0.3 — Tokens (named; single module `src/game/battlefield/visualTokens.ts`, consumed by W1/W2)

The module exports one `VISUAL_TOKENS` object (hex numbers for Phaser) plus the matching CSS
custom-property names (`--side-ally`, `--state-active`, …) generated from the same object —
React HUD and Phaser scene never fork a value (audit N1, assigned at W0 close).

Contrast measured with WCAG relative luminance on sampled PNG pixels (grass bright sample
RGB 98,124,67; panel interior 4,6,9; amber-100 text #FEF3C7):

| Token | Value | Shape partner | Measured contrast / rule |
|---|---|---|---|
| `side.ally` | teal `#2FA8C9` | Up-triangle pip | On grass only **1.69:1 — forbidden as thin stroke on terrain**; use on dark backing plates only |
| `side.enemy` | crimson `#D84A3A` | Down-triangle pip | On grass **1.11:1 — same restriction** |
| `state.active` | gold `#F2B63D` | Rotating dashed ring | On grass 2.57:1 — ring requires dark backing halo (plate/shadow) |
| `state.inspect` | parchment `#F5F0E1` | Corner brackets | On panel 17.8:1 |
| `state.intent` | amber `#FFB347` | Closed hexagon pulse | On dark plate only (as above) |
| `overlay.legal` | cyan fill 16% + dotted border | Dotted edge pattern | Fill stays ≤20% alpha (tactical-shot flood is the anti-example) |
| `overlay.threat` | violet-red fill 20% | Border ticks (⚠ §2) | — |
| `overlay.path` | parchment 3px line | **Dot at every path hex** + arrowhead at destination (fixes F9) | — |
| `overlay.legalTarget` | red outline | Target corner brackets on footprint | Distinct from threat fill |
| `range.normal` / `range.penalty` | — | **RETIRED W8/G3** (tokens removed from visualTokens.ts; rings failed blind test 3 rounds) | Penalty semantics: forecast FAR SHOT chip + hit chance |
| `state.danger.retaliation` | red border | Return-arrow glyph | Separate from lethal |
| `state.danger.lethal` | red border + skull | Skull glyph | Separate from retaliation |
| `state.armed` | slot lit amber | Hotkey numeral glyph on slot | — |
| `state.disabled` | grey desaturated | Diagonal slash | Lock (padlock) is a different state |
| `focus.keyboard` | parchment double outline | Outline + corner ticks | Never colour alone (RO7) |
| `surface.panel` | black 72% + amber-30 border | — | Amber-100 text on panel **18.2:1**; on panel composited over bright grass **14.6:1** — passes 4.5:1 |
| `surface.forecastCard` | panel surface, elevated | Skull/return-arrow glyphs inside | — |
| `veil.enemyTurn` + `banner.enemyTurn` | scrim 45% + top-centre banner | Banner text + pair of crossed-swords glyphs | S8 only (states spec) |

Type scale (settings 100/125/150%): body ≥13px; chips 12px allowed **only** for secondary
labels at ≥4.5:1 (the measured panel contrast passes); inspector numerals 20px tabular;
forecast damage 28px; medallion name 16px.

**Deuteranopia evidence:** `w0-deuteranopia-sim.png` — approximation matrix
(R′=.625R+.375G, G′=.7R+.3G, B′=.3G+.7B) applied per-pixel to `streamed-polish.png`;
verified grass sample shifts (98,124,67)→(107,105,84). Reading check: ally/enemy separation
in the simulation relies on triangle pips + panel labels, **not** hue (teal vs crimson
collapse toward olive) — which is precisely why the plate/pip rules above are mandatory.
This is an approximation for design review; W2 re-verifies with the shipped tokens.

## 4. Exit evidence for W7 comparison (baseline numbers, single scale)

Retakes at W2/W7 must show, measured the same way: own army fully visible in initial framing;
combined permanent-panel footprint ≤11% and zero coverage of deployment-edge stacks;
per-hex path dots; shape-coded rings; glyph on every hotbar slot/badge; deck of §2 glyphs at
their placement sizes. Numbers to beat: title 36,630px² dump, roster wrap, inspector wall,
concentric rings, sparse path.

## 5. Traceability (wiring — spec must be consumed by name, charter §11)

| Spec item | Consumer (named downstream) | Surface of consumption |
|---|---|---|
| Boot cursor + per-hex path dots (§2/§3) | Plan T1.3 targeting mode; states-spec T1 | Hover preview in S4/S5 |
| Range rings + penalty cursor (§2) | DEC-7 validation (T1.1), forecast band glyph (T1.2/DEC-6) | Armed ranged preview + forecast card |
| Teleport/trail/landing glyphs (§2) | DEC-4 variant rows; W3 effect seam | Move-variant hotbar slots when a pack declares them |
| Shape-coded rings (§2) | Plan T1.0 medallion frame; states-spec §1/§4.5 | BattlefieldScene ring rendering |
| Tokens + measured contrast rules (§3) | W2 HUD rebuild (single TS token module) | CSS vars + Phaser constants from one source |
| Baseline numbers + shot set (§1/§4) | Plan W7 exit criteria (cites this section) | Same-shot retake comparison |
| Skull vs return-arrow (§2/§3) | T1.2 forecast batch payload fields | Forecast card rendering |

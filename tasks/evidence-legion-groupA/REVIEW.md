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

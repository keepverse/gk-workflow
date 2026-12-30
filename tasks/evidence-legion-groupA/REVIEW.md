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

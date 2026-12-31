# W8 blind glyph transcripts (raw rater answers, n=3 LLM sessions per round)

Raters are fresh LLM sessions (same limitation class as T7.5): they saw only the
unlabelled crops listed and answered in Vietnamese from the images alone.
Scoring is strict against ground truth; partial credit is marked explicitly.

## Round 1 — five untested forms (crops w8b-crop-threat/intent/rings/boot, w8-crop-wings)

Ground truth: G1 threat heads = enemy danger hexes; G2 intent hex = locked
approach/destination awaiting confirm; G3 rings = outside normal range but
shootable at penalty (max band); G4 boot = move-to-hex cursor; G5 wings = flying.

| Item | Rater A | Rater B | Rater C | Strict score |
|---|---|---|---|---|
| G1 threat | enemy threat/attack zone ✓ | enemy threat zone, danger to enter ✓ | within enemy threat range ✓ | 3/3 PASS |
| G2 intent | chosen destination hex ✓ | chosen/targeted destination to move to ✓ | intended destination hex ✓ | 3/3 PASS |
| G3 rings | "just outside the boundary = outside ranged reach" ✗(partial: boundary seen, penalty band missed) | "outside the line — currently cannot be attacked from afar" ✗ | "just outside the ranged-reach boundary, i.e. out of range" ✗ | 0/3 FAIL |
| G4 boot | yellow boot; click orders move to that hex ✓ | road boot; click moves there ✓ | boot; click orders move there ✓ | 3/3 PASS |
| G5 wings | big white paired wings → flying ✓ | large spread wings → flying ✓ | large white wings → flying/airborne ✓ | 3/3 PASS |

Boot capture method (disclosed): headless screenshots do not composite the OS
cursor, so G4 shows the exact CURSOR_BOOT SVG from LegionStage.tsx rendered at
its native 28px size on battlefield green (same shape/placement size the browser
draws as the cursor). All other crops are unmodified clip screenshots.

## Round 2 — G3 redesign v1 (thick rings + » chevrons on target hexes, w8c-crop-rings)

| Rater | Answer (condensed) | Strict |
|---|---|---|
| A2 | green line = blocking range boundary, shot cannot reach; » = upcoming danger/movement path | ✗ |
| B2 | creature outside maximum range; » hexes = double/fast-move hexes | ✗ |
| C2 | cannot determine from the image alone | ✗ |

Score 0/3 FAIL. Chevron retired (misread as movement/danger).

## Round 3 — G3 redesign v2 (amber penalty territory beyond normal arc, w8d-crop-rings)

Ground truth: green arc = normal-range boundary; creature beyond it inside the
amber extended zone = still shootable at penalty.

| Rater | Answer (condensed) | Strict |
|---|---|---|
| A3 | green = range boundary, creature just inside → in range; amber hexes = in-range zone | ✗ (sides inverted) |
| B3 | green = outermost boundary, creature just inside → attackable; amber = also in range | ✗ (boundary semantics inverted; "attackable" conclusion only) |
| C3 | green line unconnected; cannot determine attackability; amber zone ambiguous | ✗ |

Score 0/3 strict (2/3 lenient on attackable-conclusion only = 67% < 80% either way). FAIL.

## Terminal decision (per spec redesign loop)

The two-band penalty distinction is not expressible by arcs/markers blind.
Glyph RETIRED in code (BattlefieldScene note + spec §2 row marked retired);
semantics carried by forecast card FAR SHOT chip + penalised hit chance and
red legal-target outlines. RO5 closes for the tested glyph set with rings
recorded as a failed-and-retired form, not a silent pass.

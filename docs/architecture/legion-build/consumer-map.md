# Consumer map — which contract each corpus feeds, and whether the simulator eats it

**Status:** Wave 7 of the fantasy legion slice (2026-12-30). "Simulator-consumable"
means a runtime consumer in `gk-core` actually reads the corpus at server/battle time —
proven by a loader, a csproj content include, or a catalog type — not merely by
seedsmith validating it. Anything else is seedsmith-only planning data.

## Fantasy pack (`gk-data/packs/fantasy`, manifest `pack.json`)

| Corpus | Kind / contract | Consumer | Simulator-consumable |
|---|---|---|---|
| `data/seed/legion/units.v1.json` (7) | `legion-unit` — seedsmith `fantasy` adapter `KindSpec`; C# predicate `LegionUnitCatalog` | `BattleEngine.LegionBattle` via `POST /api/legion/battle` | **Yes** — pool HP + tier band; played end-to-end (boot e2e) |
| `data/seed/legion/actions.v1.json` (1) | `legion-action` — same adapter | `LegionUnitCatalog` (basicAttack reference must resolve) | **Yes** — delivery semantics only; damage stays the engine calculator |
| `data/seed/legion/_registry/ability-vocab.v1.json` | registry doc (append-only) | `LegionUnitCatalog` (ability ids must exist) | Partial — flying/shooter/extra-retaliation act in the legion driver; jousting/charge-immunity are data-only until a situational seam exists |
| `data/seed/narrative/_registry`, `data/seed/saves`, `data/seed/commanders` | the registries every save needs | server boot (`ContentPackSelection.RequiredCorpora`) | **Yes** — a pack without them is refused; the lead names in it are placeholders |
| `data/seed/legion/_tuning/tier-bands.v1.json` | tuning doc | `LegionUnitCatalog` band resolution | **Yes** — HP pool/defense baseline from band; atk magnitudes flow through derived channels as in every battle |

## Fusion pack (`gk-data/packs/fusion`, manifest `pack.json` — control)

Runtime-consumed (Server csproj `Content Include` or a boot loader): `seed/items`,
`seed/dungeon`, `seed/actions`, `seed/creatures/species-effects`, `generated/creatures`
(via store import), `generated/passive-tree`, `seed/narrative/_registry`, `seed/atoms`,
`seed/containers`, `seed/curves`, `seed/rarity`, `seed/elements`, `seed/channel-policy`,
`seed/channel-pools`, `seed/effects`, `seed/structures`, `seed/loot`, `seed/commanders`,
`seed/power`, `seed/saves`. Atom import additionally walks only its owned folders
(`SeedScanner.AtomRoots`) — presence in the pack does not imply import.

Seedsmith-only (planning sources, not runtime): `seed/passive-tree/plan` (tree plan
emission), raw `seed/creatures/species` (feeds C# catalog generation, runtime reads
`generated/creatures`), `_dump`, `_runs`, `_generated` projections. A corpus can be
green under `seedsmith check` and still have no runtime consumer — that gap is exactly
what this map exists to make visible, per corpus, before data is authored against it.

## Kinds registered in seedsmith (counted 2026-12-30)

37 real kinds across four registered adapters — items 16, actions 10, dungeon 7,
creatures 4 — plus `fantasy` 2 (`legion-unit`, `legion-action`) from this slice, and
the test-only `_stub` 2. Unregistered domains with live corpora: trees, structures,
narrative, effects/affix (no `KindSpec` registry entry yet; consumed per the rows
above). Contract spec docs: 20 `*contract*.md` under `docs/architecture/`.

## Frontend home (decided 2026-12-30)

The battlefield GUI lives in **Keepverse only**: `gk-web` Phaser stage
`src/stages/legion/` (`LegionBattleScene` over the shared `createGame` factory),
served by `FusionRpg.Server` from the same origin. Dynamic Story Studio has no
legion battlefield GUI to move — its `combat-engine` is the frozen PF2e party
engine (ADR-0057), and the VCMI fork's battle UI is vendor code behind thin hooks.
No Studio/Marinara/VCMI surface is on this path; the earlier SVG dev page was
retired in favour of the Phaser stage so the view reuses Keepverse's own stage
shell, mount guard and game factory.

## Deferred, on purpose (not half-built)

Hex obstacles/LOS beyond occupancy, siege and war machines, upgraded unit variants,
morale/luck/spells, jousting situational bonus, world-side `Count` round-trip
(`member-stack` member field), interactive move-by-move sessions (live battle roadmap
in `battle-engine-ssot.md`).

## Which packs the server runs on (2027-01-01)

`KEEPVERSE_PACKS=<id>,<id>` lists the packs, in order; unset means `fantasy`.
`dotnet publish -p:KeepversePacks=<id>+<id>` ships those packs and makes them that build's default.
Every pack is read through its manifest. A feature whose corpus no loaded pack declares is off: the
boot log says so and its routes answer 404 `feature-not-in-pack` (`PackFeatureGate`). A declared corpus
that is missing stops the boot. The legion routes serve the units of every loaded pack.

How packs combine, and who owns the save: `gk-data/README.md`. Proof: `PackOnlyBootTests`,
`ContentPackSelectionTests`.

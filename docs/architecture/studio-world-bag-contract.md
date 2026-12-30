# Studio world and bag contract

Status: Frozen for vertical slice 2, 30-12-2026. **Actor identity + loader split note (2026-12-30, W5):** the world/bag shapes stay, keyed by the unified `UniqueActor.instanceId` (see [character-universal-plan.md](character-universal-plan.md) W4/W5); the Studio named-actor sheet and `content/sheet/*` are deleted. `StudioKeepversePackLoader` now reads ONLY `content/world/fill.v1.json` + `content/loot/items.v1.json` (world/bag load succeeds with no sheet files); canonical character rules live in `gk-core/data/tuning/character-*.v1.json` + `FusionRpg.Core.Characters`. Empty bag is ensured by the session actor ensure/creation path, no longer by sheet create.
Studio decisions: Studio ADR-0050, ADR-0052, ADR-0055, ADR-0056, ADR-0060.

## Why this contract exists

Live Game Mode copies Marinara `spatialContext` into Game-Flow and writes marked pickups into the PF2e bag. Studio default play needs Keepverse to write filled world state and the PC bag. Bridging Studio onto Keepverse sector world-map play or UniqueActor inventory would import the Garden Keeper machine.

Garden Keeper keeps its world-map program and `rpg_item` scopes. Studio default play does not read them.

## World

One filled world per Studio session.

| Field | Rule |
|---|---|
| `profileId` | `keepverse` |
| `sessionId` | Session that owns the world |
| `worldMapId` | `world:{sessionId}` unless the author supplies another id |
| `name` | World title. Missing name fills from the pack default |
| `startingNodeId` | Authored start. Must name a node |
| `source` | `marinara` |
| `sourceRevision` | Marinara spatial revision |
| `seedRef` | Fill seed. Missing seed fills from `sessionId` + `sourceRevision` |
| `revision` | Increments on every accepted write |
| `nodes` | Authored regions after fill |

Each node:

| Field | Rule |
|---|---|
| `id` | Required |
| `name` | Optional authored name |
| `kind` | Optional authored kind |
| `parentId` | Optional parent node |
| `links` | Optional neighbour ids |
| `biome` | Authored or filled from the pack |
| `dangerTier` | Authored or filled from the pack |
| `mapRef` | Existing VCMI map ref, authored or filled |
| `autoFilled` | Paths Keepverse filled, with strategy |

Marinara authors ids, names, kinds, parents, links, and start. Keepverse fills missing `name`, `seedRef`, `biome`, `dangerTier`, and `mapRef`. Unknown authored biome or mapRef refuses. Same seed and same authored map replay the same fill.

## Bag

One bag per named actor in a session. Creating a PC sheet creates an empty bag for that actor.

| Field | Rule |
|---|---|
| `profileId` | `keepverse` |
| `sessionId` | Session that owns the bag |
| `actorId` | Named actor id |
| `revision` | Increments on every accepted write |
| `items` | `{ itemId, quantity, nameKey }` rows. Quantity is a positive integer |

`itemId` must exist in the `keepverse` pack. Readers do not fall back to `packs/fusion` or PF2e.

## Operations

A reader can register a world, read it, read a bag, add, remove, and refuse from this contract alone.

| Operation | Accept | Refuse |
|---|---|---|
| Register world | Fill missing fields, write revision 1 or next revision | Missing pack, empty nodes, unknown start, unknown biome, unknown mapRef |
| Read world | Same world for `sessionId` | Unknown session |
| Read bag | Same bag for `(sessionId, actorId)` | Unknown actor, or actor that belongs to another session |
| Add | Quantity rises; revision rises | Unknown item, non-positive quantity, stale revision, missing bag |
| Remove | Quantity falls or the row leaves; revision rises | Unknown item, non-positive quantity, more than held, stale revision |
| Refuse | Receipt `accepted: false` with `refusal.code` and `refusal.message`; state unchanged | — |

A bad add or remove leaves the bag unchanged. Re-registering the same authored map and seed is idempotent and keeps the current revision.

## Persistence

Keepverse data stores world inputs and filled fields, bag rows, and revisions. Computed Game-Flow bind refs stay in Studio.

SQL lives only in `FusionRpg.Data`.

## HTTP

Studio routes stay independent of PvZ `/api/players` and specimen loadout routes:

- `POST /api/studio/sessions/{sessionId}/world`
- `GET /api/studio/sessions/{sessionId}/world`
- `GET /api/studio/sessions/{sessionId}/bags/{actorId}`
- `POST /api/studio/sessions/{sessionId}/bags/{actorId}/add`
- `POST /api/studio/sessions/{sessionId}/bags/{actorId}/remove`
- `GET /api/studio/loot/marked/{artId}` — pack mapping from a marked VCMI artifact to a keepverse item

A missing `keepverse` pack refuses. The loader does not fall back to PF2e or `packs/fusion`.

The unified session actor ensure/creation path creates the empty bag for the bound `actorId`; bag operations require a normalised unified actor id. See [actor-engine-master-plan.md](actor-engine-master-plan.md).

## Player surface

Game Mode Inventory projects this bag. Character sheet UI stays the Keepverse ActorSheet embed. Bag chrome is not this contract.

## Out of this contract

Party combat, cultivation, manuals learn, Keepverse sector world-map play, and default-host cutover stay later slices.

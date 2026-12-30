# Studio PC/NPC sheet contract

Status: **Superseded 2026-12-30 as a Studio-only store/HTTP contract** — see [character-universal-architecture.md](character-universal-architecture.md) §2.1 and [actor-engine-master-plan.md](actor-engine-master-plan.md). Its absolute-attribute number model is the owner-chosen model and is **promoted into Keepverse backend/content** (W2A/W4); **W5 (2026-12-30) deleted the Studio-only store/engine/HTTP/DTO files, `rpg_studio_sheets` schema creation and `content/sheet/*`; the legacy table is read only by the one-off `MigrateLegacyStudioSheets` migration.** This page is reasoning trail only, not a second authority.
Studio decisions: Studio ADR-0048, ADR-0050, ADR-0055, ADR-0056.

## Why this contract exists

Live Keepverse sheets still read aptitude share, `P(Θ)`, slope 26, and specimen/species actors. Studio default play needs one PC/NPC sheet with twelve absolute attributes. Bridging Studio onto the live UniqueActor sheet would import the old machine.

Garden Keeper keeps the share/`P(Θ)` path. Studio default play does not read it.

## Sheet

One sheet per named actor.

| Field | Rule |
|---|---|
| `profileId` | `keepverse` |
| `sessionId` | Session that owns the sheet |
| `actorId` | Named actor id |
| `displayName` | Player-facing name |
| `kind` | `pc` or `npc` |
| `level` | Starts at 1 |
| `xp` | Current XP toward the next level |
| `xpToNext` | Pack newbie curve for levels 1–20 |
| `unspentPoints` | Creation grants 12. Each level grants 3 |
| `hp.current` / `hp.max` | Pack HP rule bound to the sheet |
| `attributes` | Twelve absolute scores |
| `revision` | Increments on every accepted write |

Attributes, in order: Might, Fortitude, Vigor, Onslaught, Agility, Composure, Pierce, Focus, Bulwark, Retribution, Precision, Ferocity.

Every attribute starts at 1. Force / Finesse / Bastion stay as Keepverse posture names; they are not sheet fields.

Commander, CreatureType, Aspect, and UniqueCreature scopes are Keepverse-product scopes. They are not on this contract.

PF2e field names (`ac`, `perception`, `reflex`, `will`, ancestry, class) are not on this contract.

## Operations

A reader can create, read, allocate, grant XP, and refuse from this contract alone.

| Operation | Accept | Refuse |
|---|---|---|
| Create | New sheet: all scores 1, 12 unspent points, pack HP, revision 1 | Missing pack, unknown preset, empty name, unknown kind, duplicate actor in the same session |
| Read | Same sheet for `(sessionId, actorId)` | Unknown actor, or actor that belongs to another session |
| Allocate | Spend unspent points onto one attribute; score rises by the spent amount | Unknown attribute, non-positive points, more points than unspent, stale revision |
| Grant XP | Add XP; level-up grants 3 points and applies the pack HP rule | Non-positive XP, stale revision, missing pack curve |
| Refuse | Receipt `accepted: false` with `refusal.code` and `refusal.message`; sheet unchanged | — |

A bad allocate leaves the sheet unchanged.

## Persistence

Keepverse data stores inputs: scores, unspent points, level, XP, HP current, revision, session id. Computed contest and magnitude totals are not the save SSOT.

ActorHub remains the compose gate. The Studio sheet source is a registered `IActorStatSubsystem`. Contest and magnitude read the absolute scores. Keepverse `P(Θ)` is not multiplied on top.

## HTTP

Studio routes are independent of PvZ `/api/players` and specimen loadout routes:

- `POST /api/studio/sessions/{sessionId}/sheets`
- `GET /api/studio/sessions/{sessionId}/sheets/{actorId}`
- `POST /api/studio/sessions/{sessionId}/sheets/{actorId}/allocate`
- `POST /api/studio/sessions/{sessionId}/sheets/{actorId}/xp`

A missing `keepverse` pack refuses. The loader does not fall back to PF2e or `packs/fusion`.

## Player surface

Character management UI is owned by Keepverse. See [studio-sheet-ui.md](studio-sheet-ui.md). Studio Game Mode hosts that menu.

## Out of this contract

Party combat, cultivation, and default-host cutover stay later slices. World fill and the PC bag are [studio-world-bag-contract.md](studio-world-bag-contract.md).

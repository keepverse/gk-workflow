# Studio named-actor sheet UI

Status: **Superseded 2026-12-30** — see [character-universal-plan.md](character-universal-plan.md). Kept as reasoning trail only; do not implement.

## Decision

Character management for the Studio Keepverse PC/NPC sheet uses Keepverse ActorSheet chrome: `PanelShell` size `actorSheet`, `ActorSheetTabRail`, leftover Confirm. Garden Keeper UniqueActor `ActorPanel` stays on the specimen path and is not the Studio sheet.

Studio `rpg-ui` embeds the Keepverse static build:

`/?embed=1&studioSession={sessionId}&studioActor={actorId}&locale={locale}`

Game Mode cannot iframe Keepverse `:5088` because Marinara CSP `frame-src` is `'self'`. Marinara proxies the static build at root `/keepverse-menu/` and the sheet HTTP at root `/api/studio/*`. Direct `:5088` remains valid for the Keepverse control room.

The embed query is not a HashRouter route. GG-1 still holds: Game Mode is the stage; the Keepverse sheet is the layer.

## Reads and writes

The web reads `GET /api/studio/sessions/{sessionId}/sheets/{actorId}` and locale labels from `GET /api/studio/locales/{locale}`. Create and allocate post to the existing Studio sheet HTTP contract. The browser does not decide scores.

Labels live in `gk-content/packs/keepverse/locales/`. Attribute ids stay code tokens.

## Out of this surface

World map, party combat, cultivation, inventory, UniqueActor aptitudes, and `packs/fusion`.

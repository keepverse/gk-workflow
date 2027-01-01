# Keepverse: the basic loop on one Actor platform

Delete this file when the goal is met.

## Goal
A player makes a character with no class, fights, levels, finds gear, equips it, opens tree nodes, and goes
back to a harder fight with a build they thought of. After one round they want another. The Actor system
underneath is complete and reusable in another game.

## Vision
**"Take the next contract."** You lead a tiny warband: one hero you built, one stack of troops. The board at
camp offers three contracts drawn from the seed. Each shows who you will face, the ground, and the reward.
You fight a short battle on a small hex field full of things that burn, freeze, break and trip. You win,
pick one of three drops, and something in your build clicks.

Chosen over two others: a real-time arena (no room for foresight, hard to keep deterministic) and a card
battler (the build would become a deck, not a character).

**Look:** a living woodcut. Ink silhouettes cut from paper on a parchment field, one flat colour per
element, gold for the player's choices. Effects are ink, ember and torn paper. Everything is drawn by code
or authored here as SVG, so it is ours.

## Architecture
```
Keepverse.Actor   generic hub: contributors -> ResolvedActor. No game words, no dependency.
Keepverse.Rpg     the rules: content, build, battle, loot, contracts. Depends on Actor only.
gk-core server    saves and /api/rpg. Thin.
gk-web src/rpg    screens. Each mounts alone from one contract (props + client). Shows, never decides.
```
- The old engine is 200,000 lines shaped by another game (every species needs a plant or zombie side).
  Fitting a small pack through it costs more than writing the small thing. So the loop is new code.
- One compose path: the old sheet and battles move onto the Keepverse.Actor hub too, and their own composers
  are deleted. The old hex battle (`Battle/Legion`, `/legion.html`) is deleted once the new one plays.
- Branch `actor-on-board` proved a hero and stacks can share a board and measured the old attributes: six of
  twelve did nothing. We keep that lesson, not the code.

Rules and content: [keepverse-rules.md](keepverse-rules.md). Delete it too; by then the data and code say it.

## Decisions
- One `Build` describes every actor: body, level, scores, nodes, gear, captain. Hero, troops and enemies go
  through the same contributors; a body without nodes says so.
- A hit has no dice. Setups (pincer, charged, staggered) replace criticals, and the preview runs the real rules.
- The client is a new package, `gk-web/web/keepverse-game`: a pop-up book. It plays alone on a fixture, and the
  server is one adapter of its `GameClient` port.
- A host declares its contributors; the hub refuses to start when one is missing or registered twice.
- A contribution is a number, an action, a trigger or a tag, with an explicit scope and need.
- Effects name tags, never skills. Attributes are the gate; every point must be felt.
- Battle and loot come from the seed and the player's commands. A save stores the run, not the result.

## Slices
| Slice | Done when | State |
|---|---|---|
| S1 thin loop | create, camp, contract, fight, drop, equip, next contract, reload, in the browser | next |
| S2 build | species, levels, tree and gear all flow through the hub and show on the sheet | |
| S3 combat | skills, statuses, ground and enemy minds make builds matter | |
| S4 loot | affixes, rarity, comparison, rising difficulty | |
| S5 show | art, motion, sound, hit feel | |
| S6 platform | old composers gone, sample host, each screen mounts alone, new contributor touches no reader | |

# Debts: the one list

Everything that is owed and not being built now. What has a file of its own is only named here; the rest stands here in full. **Delete a row
when it is paid**, and its file with it. A debt that somebody takes up moves into the plan of that work.

## With a file of its own

| Owed | Where | Waits for |
|---|---|---|
| Depth of combat, one engine that resolves a fight, talents that cut both ways, experience from everything one does | [combat-depth-debt](combat-depth-debt.md) | Being paid: [depth](depth.md) |
| Screens for that depth | [depth-screens](depth-screens.md) | Each wave of depth |
| How species of one legion feel about each other, how a commander becomes a hero, what follows when the player dies, smaller mechanisms; and what is frozen until there is land to own | [legion-debt](legion-debt.md) | [legion](legion.md), the story engine, the age of land |
| Voices that remember | [story-debt](story-debt.md) | The story engine |

## Plans of their own, to be written

Each is too large to be a wave of something else (owner, 2027-01-02). Nobody builds on them until there is a plan, and whoever writes it reads the old decisions first: nearly everything is decided.

| Plan | What it holds | What is decided already |
|---|---|---|
| **The smith** | Enhancing, the three ways to change a roll, promotion, potential and wear, repair, salvage, sockets, gems and words, making by recipe, professions | [old-decisions/items](old-decisions/items.md) 6, 8, 9, 11; `architecture/gear-climb-ideal.md`, `architecture/item/ssot-enhancement.md`, `ssot-reroll.md`, `ssot-sockets.md`, `ssot-materials-crafting.md`, `architecture/species-craft-ideal.md`. **May it fail? Yes, and how is laid down:** sure while an item has potential; after that each try wears it; at nothing it is broken and still yours; only a failed repair destroys. Helpers from bosses raise the chance or take the harm, so the player chooses to gamble or to be sure |
| **Persons** | Feelings, grudges, renown, relations, factions of persons, who knows what | It reaches into the story engine and its intelligence. [old-decisions/tree-and-rest](old-decisions/tree-and-rest.md) 8; `architecture/npc-story-events-ideal.md`; code without an owner's word in `FusionRpg.Core` `Emotion/`, `WorldSim/SocietyCore.cs`, `Knowledge/`. The split the owner set for rebirth may serve: the engine judges, the GM machine offers ranges, the game carries out ([legion-debt](legion-debt.md)) |

## The land ([keepverse-world](keepverse-world.md))

Recorded 2027-01-02, with W1 to W6 on `main`.

| Owed | Paid when | Waits for |
|---|---|---|
| **The Mire Lurker and concealment.** Hiding is a tag of the actor. It lies in water and cannot be seen on the land unless one stands beside it, or its pool is frozen or drained. In a fight it is in no view, target, mark, order or forecast of the other side until it strikes, is touched, or its ground is frozen or burnt | The same pool is another fight when it is frozen, and nothing ever betrayed who was hidden | V2 of depth, which gives each side a view of its own and makes "ends when" data on a status |
| **Each way of fighting opens other ways.** Deeds read the tags and shapes of skills. Who fights with fire can burn, freeze and smash from the first day, because Shoulder Charge asks for 3 Might only; who strikes can only smash, who commands does none of the three | No starting hero can do all three | The skill wave of depth, which sets the needs anew |
| **Nobody but its maker has played the Quarry Wyrm**, and no fight with it was fought to the end by hand. Its strength was measured only in simulated fights of a hero with one stack | A fresh player, from a save at the fifth level or above, meets it in text, and its dullest point is fixed | Best together with the Lurker |
| **Ground that wins without fire.** Testers said that clearing, freezing and pits never won them a fight | A tester without fire names a fight the ground won without a wall | - |
| **The land pays less than the board.** A mouse round of 2027-01-02: five days out gave 48 experience, 3 hides and 7 tusks; one contract gives 100 to 160 experience, souls, gear and recruits | A day on the land and a day of a contract bring about as much, by different things, measured with `tools/Balance` | Experience from everything one does ([combat-depth-debt](combat-depth-debt.md), 4), and food for both kinds of days ([nomad-band](nomad-band.md)) |
| **A newcomer's first Even or Bold contract is lost.** Three clumsy heroes with four bodies and nothing learned lost 6 of 6 and nearly everybody with them, and "Even" is the word a newcomer picks. By the greedy player it is won about two times in three on the clock of V2 | The first contract or two are written for somebody who cannot play yet, or Even opens after the first win; the clumsy player wins at least half of them | The last tuning of [depth.md](depth.md) |
| **At level 1 the rounds may run out against archers.** A clumsy text player on Safe won 36 of 43 on V2 and 29 of 30 before it, too few to tell them apart (p = 0.13). Most of the lost fights looked at reached round 9 or 10 with Bowmen still standing; the script may simply never catch them | Measured with enough fights, and a slow fighter at level 1 has a way to reach archers in time | The last tuning of [depth.md](depth.md) |
| **Herds run from who was told how to meet them.** Herds told as "Friendly, let them see you first" ran away three times in the last audit by mouse, and nothing says how to make them stay | A fresh player who does what the page says gets near a friendly herd, or reads why not | Whoever takes the land next |
| **Creation and the board are hard to read.** At creation the list of the twelve runs under the name field and the last pips off the sheet. The board is the weakest page: "handsome, but crowded with small numbers and unexplained icons" | All twelve are seen and set without scrolling at 1280 by 720, and a fresh player says what each contract asks and pays without help | The screens of [depth-screens.md](depth-screens.md) |
| **The first days on the land are dull.** Days 1 to 3 held nothing to decide, and five hexes to a bed of herbs took a whole day | A fresh player names something they chose on each of the first three days | - |
| **Small things the mouse round saw.** Two first steps are offered at camp at once ("Begin here" at the gate, "Three contracts are on the board" in the bubble); "End the day, she walks on to Camp" did not walk her; at the edge of the page the label "Go" lies under the hero's card, and the press hits Creep | Each is seen mended on the screen | - |
| **Sound for the land.** It has none of its own | The land is heard: walking, weather, fire, creatures at night | - |
| **The rest of W7.** That a system plugs in without touching the others was shown with quests and sets. The page of the land through `gk-vcmi` with a fake server was not begun | Evidence 10 of the plan | - |

## The repositories

| Owed | Paid when |
|---|---|
| **The job `test` of `gk-core` has been red since before the game.** It stops at "resource-ownership table is current", which looks for `data/seed/resources/roster.json` where it no longer is. No step after it has run since, so what else is broken there is unknown. The job `game` is the one that counts today | The step and all after it are green, or are removed with what they guarded |

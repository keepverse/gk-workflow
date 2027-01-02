# Debt: screens for the depth

Owner, 2027-01-02. [depth.md](depth.md) is built **headless**; its screens come later, as a goal of their own. Today's pages sum things up well, and that is all
they can do: one actor has over two hundred derived numbers, and with species, points, pools, statuses, gear, skills and trees more than a thousand things to know.
Each feature needs a screen made for it. Pressing them into today's menu would be slow now and thrown away later. Delete a row when its screen is played.

**What the headless side leaves for them**, so that a screen never needs a change of rules:
- Every number says its id, name, unit, group, what it is made of and from whom, what answers it, and what one more point would do.
- One question serves all: numbers of an actor by group, by word, only what changed, or two actors side by side. Nobody gets a thousand rows unasked.
- Groups, names and order are records of the pack. A new mechanism shows up in its group without code in the client.
- Every command can be tried first, and every refusal says why.

| Wave | The player has to decide | What they must see for it | Designs to start from |
|---|---|---|---|
| all | Who is this, and what are they good at? | A glance first, then any number with its sources; compare two people or before and after | `architecture/actor-sheet-ideal.md` (eight tabs), `design/spec-derived-stat-sheet.md`, `design/modern-stat-hud.md`, `design/spec-comparison.md`, `design/spec-magnitude-and-units.md` |
| V1 | Where do my points go? | Twelve aptitudes in three postures, what each feeds, a draft to take back, saved builds | `architecture/aptitude-sheet-ideal.md`, `architecture/build-preset-console-ideal.md` |
| V2 | Is this blow worth it? | Chances or meters of both sides, each step of the blow, what opposes what | `design/spec-action-layer.md` |
| V3 | Hold, or strike? | Six pools, guard and its price, layers of shield, who is drawn to whom | `design/spec-shield-and-elements.md`, `architecture/condition-glance-ideal.md` |
| V4 | Whom do I face with whom? | Elements of both, resistances, up to 24 statuses with strength and time left | `architecture/condition-glance-ideal.md`, `design/spec-shield-and-elements.md` |
| V5 | Which five skills, and which one to raise? | Ten rungs and what each one changes, price, conditions; twelve auras as plus and minus | `architecture/action-skill-tiers-ideal.md`, `architecture/commander-surface-ideal.md` |
| V6 | Is this one better, and for whom? | The item with its rolls, compared on the wearer, sets by pieces, what it asks | `architecture/item/ssot-presentation.md`, `design/spec-item-card.md`, `design/spec-equip-and-paperdoll.md` |
| The smith (a plan of its own) | How much do I risk? | Before and after, the odds, what makes it sure, sockets and words | `design/spec-inventory-and-workshop.md`, `design/spec-sockets-and-sets.md` |
| V8 | Which way do I grow? | Trees of forty nodes each, search, what opens next, what it would change | `architecture/passive-tree/` (surface), `architecture/actor-sheet-ideal.md` (Paths) |
| V9 | How do I stand, and what are they up to? | Placing, lines of fire, what the enemy has learnt of me | `architecture/combat-ai-ideal.md` |
| V10 | Who am I to them? | Titles, deeds, persons and how they stand to me | `architecture/achievement-title-ui-ideal.md` |

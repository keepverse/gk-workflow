# Design gate — content-gen

**Species generation and the seedsmith pipelines.**

Index: [../DESIGN-GATE.md](../DESIGN-GATE.md) §1.

| Topic | Documents | Known pitfalls |
|---|---|---|
| **Creature species generation / seedsmith's creature pipelines** | [architecture/creature-seed-map.md](../architecture/creature-seed-map.md) · [architecture/creature-seed/](../architecture/creature-seed/) module specs | **Seed → concrete → per-player is binding for every generator, creatures included** (`tasks/seed-to-concrete-plan.md`). Species *stats* are deterministic and shared; only *effects* roll, per player, at runtime — never assume a species table is finished content once generated |

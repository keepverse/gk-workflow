# Design gate — persistence

**Data, SQL and schema.**

Index: [../DESIGN-GATE.md](../DESIGN-GATE.md) §1.

| Topic | Documents | Known pitfalls |
|---|---|---|
| **Data / SQL / schema** | [architecture/data-architecture.md](../architecture/data-architecture.md) · [contributing/architecture-map.md](../contributing/architecture-map.md) | SQL lives **only** in `FusionRpg.Data`. `guard-dal.py` enforces it — and scans only `src/`, so `tools/` is a blind spot |

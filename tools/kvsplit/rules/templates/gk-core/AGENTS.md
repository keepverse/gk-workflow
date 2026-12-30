# gk-core

The engine: Contracts, Core, Data, CheatCore, Server, `data/tuning`. **Public.**

The binding rules for every Keepverse repository are in the workspace root: `../AGENTS.md` (loaded
automatically for any agent working inside this folder). Docs live in `../docs/`. This file was emitted
by kvsplit; change its template in `tools/kvsplit/rules/templates/`, not here.

## Rules specific to this repo

- Never compile against gk-forge, gk-web or gk-fusion. Content comes from gk-data and gk-content at
  runtime only, through a content root and a pack name; no test in this repo may need them, because
  both are private and public CI cannot read them.
- No game-host (Unity, Il2Cpp, Harmony, BepInEx, MelonLoader) reference anywhere in this repo.
- The browser control room is **gk-web**, not here. This repo serves its static output from `wwwroot`,
  so the two ship as one release and bind to the same `Contracts` DTOs.

## Build and test

```powershell
dotnet build FusionRpg.slnx
dotnet test tests/FusionRpg.Core.Tests
```

### Fast verification (agents — read before running tests)

Do **not** hand-loop every `*.Tests.csproj` after a small edit, and do not run the unfiltered
suite as the per-edit loop. The path-owned selector is the default:

```powershell
# Collect this working tree's diff and run only the boundary checks it selects:
python scripts/test_changed.py --session <active-session-id>

# Plan only, or when the shared worktree carries other sessions' dirty files:
python scripts/test_changed.py --plan --paths src/FusionRpg.Core/Battle/BattleEngine.cs
```

`test_changed.py` forwards to `scripts/verify-change.py`: focused `VerificationId` filters, the
Data process shards, and the `Category!=DiskSemantics&Category!=Heavy` default filter. A no-arg
run **refuses** a diff over 40 paths in a shared checkout unless `--session`, explicit
`--paths`, `--base`, or `--allow-broad` scopes it — pass your own paths instead of verifying
another session's WIP. The unfiltered suite is CI/nightly/release evidence. Rules:
[`../docs/contributing/testing-standard.md`](../docs/contributing/testing-standard.md) and the
`testing-governance` skill.

Web is `gk-web`. Content is `gk-content` (authored) and `gk-data` (derived corpus).

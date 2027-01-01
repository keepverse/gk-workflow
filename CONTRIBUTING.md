# Contributing to Garden Keeper and his Multiverse

Thanks for helping. English is the docs language for architecture and runbooks. **FusionRpg** remains the internal module prefix and binary name; **Garden Keeper and his Multiverse** is the player-facing product name.

Workspace: https://github.com/keepverse/gk-workflow (code lives in the `gk-*` repositories inside it)

## Writing and commits

Write like a teammate, not a template engine.

- Use direct, natural language in docs, issues, PRs, and commit messages.
- Do **not** name tooling vendors or “assisted authorship” anywhere in the repo.
- Do **not** use extra commit trailers, bot attribution lines, or watermark phrasing (`agent assert`, `agent turn`, and similar) in docs or history.
- Commit subjects: imperative, concise, focused on *why*. Example: `Add XP watermark repair path for trimmed ledgers`.

Agents follow [AGENTS.md](AGENTS.md).

## Quick start (developers)

1. Clone this repo, then the `gk-*` repositories into it ([commands](docs/contributing/dev-setup.md#clone-and-build)).
2. Install [.NET 8 SDK](https://dotnet.microsoft.com/download), Python 3.11+ and [Node 22](https://nodejs.org/) for the web UI.
3. Read [docs/contributing/dev-setup.md](docs/contributing/dev-setup.md) and [docs/contributing/architecture-map.md](docs/contributing/architecture-map.md).
4. Build / test:

```powershell
dotnet test gk-fusion/tests/FusionRpg.Launcher.Tests
dotnet test gk-core/tests/FusionRpg.Core.Tests
dotnet test gk-core/tests/FusionRpg.Data.Tests
dotnet test gk-core/tests/FusionRpg.Guard.Tests
```

Player zip (needs a legal game install for Injector interop refs):

```text
set FUSIONRPG_GAME_DIR=<your game folder with BepInEx\core and BepInEx\interop>
python gk-core/scripts/publish_player.py
```

Never hardcode machine-local paths like `H:\Games\...` in code or player docs.

## Pull requests

- Match existing code style; keep diffs focused.
- A lasting architecture decision is one row in `docs/architecture/decisions/<category>.md`.
- Include a short test plan in the PR template.
- Do not paste proprietary / third-party cheat plugin source (see [docs/research/sources.md](docs/research/sources.md)).

## Boundaries

- Do **not** commit game binaries, BepInEx/MelonLoader runtimes, or large interop dumps.
- Do **not** add code that downloads or patches the PVZ Fusion game binary. “Update” means FusionRpg only.
- Dual-loading BepInEx + MelonLoader remains forbidden.
- Player zip stays self-contained; contributors need SDKs only to **build**.

## Code of conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).

## Suggested GitHub topics

`plants-vs-zombies`, `bepinex`, `agpl`, `mod`, `rpg`

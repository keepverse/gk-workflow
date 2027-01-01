# Developer setup

## Prerequisites

| Tool | Why |
|---|---|
| .NET 8 SDK | Server, Launcher, most tests. `net6.0` targets restore their targeting pack from NuGet |
| Node.js 22 / npm (matches CI; 24 works too) | Build `gk-web/web/fusion-rpg-web` into server `wwwroot` |
| Python 3.11+, callable as `python` | Scripts, and the guard tests that start them |
| Windows | Launcher and Injector only |
| Legal PVZ Fusion install with BepInEx | Injector compile refs (`BepInEx\core` + `BepInEx\interop`) |

Players do **not** need any of these — they use the release zip.

## Clone and build

This root has no solution file: each repository inside it builds on its own. Clone the root first, then
the repositories into it.

```powershell
git clone https://github.com/keepverse/gk-workflow.git
cd gk-workflow
foreach ($r in 'core','web','forge','fusion','data','content','assets','tests','vcmi') { git clone "https://github.com/keepverse/gk-$r.git" }

dotnet build gk-core/FusionRpg.slnx
```

In bash: `for r in core web forge fusion data content assets tests vcmi; do git clone https://github.com/keepverse/gk-$r.git; done`

Run the server and the web client: [local-dev.md](../runbook/local-dev.md).

## Content packs

The server and the web build read the packs named in `KEEPVERSE_PACKS`, in order, from `gk-data/packs`.
Unset means `fantasy`. How packs combine: [gk-data README](../../gk-data/README.md).

Generators, guards and engine tests are different: they work on one corpus, `sunpetal`, and
`KEEPVERSE_PACK` (singular) points them at another.

## Line endings

`.gitattributes` checks out text as LF (`* text=auto eol=lf`). Golden
fixtures/tuning/seed are LF in the blob and several tests compare bytes exactly,
so a CRLF working tree fails them for no reason. After changing line-ending
settings on an existing checkout, re-normalize once:

```powershell
git add --renormalize .
```

## Tests (same commands CI runs)

```powershell
dotnet test gk-core/tests/FusionRpg.Core.Tests -c Release
dotnet test gk-core/tests/FusionRpg.Data.Tests -c Release
dotnet test gk-core/tests/FusionRpg.CheatCore.Tests -c Release
dotnet test gk-core/tests/FusionRpg.Guard.Tests -c Release
dotnet test gk-fusion/tests/FusionRpg.Launcher.Tests -c Release
```

**Before concluding a test is slow, read [test-burden-audit.md](test-burden-audit.md).** Two facts it
records will otherwise cost you the same investigation: per-test durations in a full-suite TRX are
**contention wall-clock, not cost** (53×–230× inflation), and **Data.Tests is 4.2× faster at ~2 threads
than at the default 32** on a 32-core box. It also lists the hypotheses already ruled out with numbers,
so they are not re-tested.

For the routine loop use `python gk-core/scripts/test_fast.py --project <project>` (the `default`
profile — see [testing-standard.md](testing-standard.md) §6), which excludes the disk-writing and
long tests.

## Injector refs (no hardcoded game path)

Set an environment variable to your game folder (must contain `BepInEx\core` and `BepInEx\interop`):

```powershell
$env:FUSIONRPG_GAME_DIR = "<your game folder>"
```

Or run:

```powershell
python gk-core/scripts/prepare_injector_refs.py
```

That downloads official BepInEx core into `artifacts\bepinex-refs` and copies interop from `FUSIONRPG_GAME_DIR` (or from `FUSIONRPG_INTEROP_ZIP_URL` in CI). Do **not** commit interop DLLs.

## Player zip

```powershell
$env:FUSIONRPG_GAME_DIR = "<your game folder>"
$env:FUSIONRPG_VERSION = "1.0.0"   # optional
python gk-core/scripts/publish_player.py
```

Output: `dist/FusionRpg/` (zip this folder as `FusionRpg-win-x64.zip` for releases).

Smoke before tagging:

```powershell
python gk-core/scripts/smoke_player_pack.py
```

See [player-pack-smoke.md](../testing/player-pack-smoke.md) and [release-prove.md](../runbook/release-prove.md).

## Release tagging

Push a tag `v*` (e.g. `v1.0.0`). GitHub Actions [`.github/workflows/release.yml`](../../gk-fusion/.github/workflows/release.yml) runs unit tests, then publishes the zip.

**Cloud runners** prefer repository secret `FUSIONRPG_INTEROP_ZIP_URL` (private zip of `BepInEx\interop` including `Assembly-CSharp.dll`) so the Injector rebuilds from source. If that secret is unset, Release falls back to committed `artifacts/ci-drop-into-game` (AGPL plugin DLLs only — refresh with `gk-core/scripts/sync_ci_drop_into_game.py`). Do not commit interop DLLs to git.

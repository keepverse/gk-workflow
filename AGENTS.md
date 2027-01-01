# Keepverse — agent guide

Keepverse is a standalone RPG system that any game can integrate through a bridge. It must build,
run and pass its tests with no host game installed. `gk-fusion` (PvZ Fusion) and `gk-vcmi` are
optional bridges; nothing else may depend on them.

This root holds docs and shared tooling. Each folder below is its own git repository, ignored here.

| Repo | Holds |
|---|---|
| `gk-core` | Engine, data layer, server, balance numbers (public) |
| `gk-web` | Browser client (public) |
| `gk-forge` | Content generators, seedsmith (public) |
| `gk-data` · `gk-content` | Content packs · original names and text (public) |
| `gk-assets` · `gk-tests` | Art pipeline · suites that span repositories |
| `gk-fusion` · `gk-vcmi` | Optional bridges |

## Tests and dev loop (binding — read first)

**The edit loop is one focused test run, never the selector.** After a small edit, compile the
touched project and run only the test project/class that covers it. One run takes 0.1 to 60 seconds;
if it would take longer, narrow the filter:

```
dotnet test gk-core/tests/<Touched>.Tests/<Touched>.Tests.csproj --filter FullyQualifiedName~<TestClass>
```

- **Never in the edit loop:** `dotnet test FusionRpg.slnx`, loops over `*.Tests.csproj`, the `core`
  project group (67 projects, ~10k cases, minutes), the full sharded `Data.Tests`, any Guard
  project/script, or `gk-core/scripts/test_changed.py` / `verify-change.py` execution. Those are
  gates, not the dev loop. On a `gk-core/src/FusionRpg.Core/**` or Core test path the selector
  resolves to the whole `core` group plus guard seams; on a Data path it resolves to the full
  sharded suite. If a plan resolves to a module/group fallback, stop and report the boundary gap —
  do not run it for a small edit.
- **Preview and task gate only:** `python gk-core/scripts/verify-change.py --plan-only --paths
  <changed files>` shows the owning boundary. At task close, run only the focused test checks it
  names; leave guard entries to the release/CI gate unless the owner asks. Run a module/group check
  only for a large feature, a change crossing modules or shared contracts, or when the owner asks.
  Full unfiltered evidence belongs to CI, nightly, release and live probes.
- **Guards are gate-plane only.** Never run guard scripts, guard seams or the Guard suites in the
  dev loop or local task close; they run at the release/CI gate or when the owner asks. They are not
  a per-edit tax.
- **Tests in the dev loop use fixtures.** Real-corpus checks run at product release.

## Design laws (owner)

1. **Everything reads from the ActorHub.** Items, passive tree, buffs, attributes and species are
   contributors into it. Battle, sheet, AI and world read only its result. Never wire one system to
   another, and never compose an actor anywhere else.
2. **Everything on a board is an actor.** A hero and a troop differ only in the stack count.
3. **Campaigns are generated from a seed, never written by hand.** Story belongs to Marinara.

Hold a law with a type that makes the wrong code fail, not with a document or a text-matching guard.
A change to an existing system removes more lines than it adds.

## How we work

1. **Just do the task:** read the code it touches, change it, verify, commit. No spec, plan, session
   record, evidence file or report.
2. **Large or unclear task:** agree on the approach in chat first. If it outlives one session, keep one
   short `docs/wip/<name>.md` (goal, open steps, decisions) and delete it when the work is done.
3. **Results go in the chat and the commit message.** Create a document only when the owner asks for it.
4. **Lasting architecture decision:** one row in `docs/architecture/decisions/<category>.md`.
5. **Read on demand.** No document is mandatory. Code beats docs, docs beat comments. `docs/README.md` says
   where things are. Delete a document once what it describes is built or wrong.
6. **Check a claim before reporting it.** Say what you ran, and what you did not.
7. **Hand work to other agent runtimes or models** only after the owner named the runtime, model and budget.

## Rules

- **Generated data is never hand-edited** (`_meta.model` / `promptVersion` / `batch`). Fix the
  generator, regenerate, commit the diff.
- **Content stays in `gk-data` / `gk-content`.** Never copy it into another repository.
- **Everything except the game side works on Linux and Windows.** Build paths with the path library.
- **New scripts are Python.** They fail with a clear message and a non-zero exit, never silently.
- **Never commit** secrets, game binaries or machine-local paths.

## Verify

The binding dev-loop rule is **Tests and dev loop** at the top of this file. Preview with
`python gk-core/scripts/verify-change.py --plan-only --paths <changed files>`; do not execute a
module/group or guard selection in the edit loop.

## Git

- `git add <explicit paths>`, never `git add -A`. One logical change per commit, never amend.
- A feature gets one branch from `main` and one pull request, where CI runs. Delete the branch after the
  merge, local and remote. A small fix goes straight to `main`, without CI.
- Push or open a pull request only when the owner asks.
- Leave other people's uncommitted files alone: no `stash`, `checkout` or `reset` around them. Agents
  working at the same time use separate worktrees.
- No assistant or vendor names, `Co-authored-by:` trailers or "AI-generated" text anywhere.

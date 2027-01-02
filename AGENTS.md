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

After an edit, run only the local tests that cover it. One run takes 0.1 to 60 seconds; if it would take
longer, narrow the filter. A change to text or comments needs no test.

```
dotnet test gk-core/tests/<Touched>.Tests --filter FullyQualifiedName~<TestClass>
```

Never run or wait for CI, guards, `FusionRpg.slnx` or a whole suite for an edit. CI runs once per feature,
on its pull request. Tests in the dev loop use fixtures, not the real corpus.

## Design laws (owner)

1. **Everything reads from the ActorHub.** Items, passive tree, buffs, attributes and species are
   contributors into it. Battle, sheet, AI and world read only its result. Never wire one system to
   another, and never compose an actor anywhere else.
2. **Everything on a board is an actor.** A hero and a troop differ only in the stack count.
3. **Campaigns are generated from a seed, never written by hand.** Story belongs to Marinara.
4. **Balanced by design, free in play.** What costs the same is worth about the same when it is designed. In play
   luck, rarity and the story may make anyone far too strong, a person of the world included: this is a simulated
   world that tells a story. Strong finds are held back by how rare they are, never by making them weak.
5. **Nobody grows stronger out of thin air.** Every gain, of aptitudes, tree, actions, gear or anything to come,
   is paid for with effort, things or time, and the stronger the dearer. The one exception is how somebody
   starts: the species they are born as and where their story sets them, for people do not begin alike. **There
   is no common resource:** each growth asks for its own things, from their own creatures and places, or nobody
   would have a reason to hunt any one of them. Experience buys aptitudes and nothing else: every point costs the
   same and there is no highest, so long effort makes somebody far stronger than a beginner can ever be. A level
   sums up the experience put in and gives nothing. One hidden number says what each is worth, to price things
   by; the player never sees it or pays with it. **That number is effort:** to find where it is, to get there, to
   win it whole, and to bring it home. How rare a thing is on the map is part of its price already, so what is
   hard to come by is asked for in small numbers.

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

## Git

- `git add <explicit paths>`, never `git add -A`. One logical change per commit, never amend.
- A feature gets one branch from `main` and one pull request, where CI runs. Delete the branch after the
  merge, local and remote. A small fix goes straight to `main`, without CI.
- Push or open a pull request only when the owner asks.
- Leave other people's uncommitted files alone: no `stash`, `checkout` or `reset` around them. Agents
  working at the same time use separate worktrees.
- No assistant or vendor names, `Co-authored-by:` trailers or "AI-generated" text anywhere.

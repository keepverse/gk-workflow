# Keepverse workspace

Keepverse is a standalone RPG system that any game can integrate through a bridge. This repository is
the workspace root: documentation and shared tooling. The code lives in sibling repositories, cloned
into this folder and ignored here.

| Repo | Holds | Licence |
|---|---|---|
| [`gk-core`](https://github.com/keepverse/gk-core) | Engine, data layer, server, balance numbers | AGPL-3.0 |
| [`gk-web`](https://github.com/keepverse/gk-web) | Browser client | AGPL-3.0 |
| [`gk-forge`](https://github.com/keepverse/gk-forge) | seedsmith and the content generators | AGPL-3.0 |
| [`gk-tests`](https://github.com/keepverse/gk-tests) | Suites that span repositories | AGPL-3.0 |
| [`gk-assets`](https://github.com/keepverse/gk-assets) | Art pipeline | MIT |
| [`gk-content`](https://github.com/keepverse/gk-content) | Original names and text | AGPL-3.0, private |
| [`gk-data`](https://github.com/keepverse/gk-data) | Content packs | MIT, private |
| [`gk-fusion`](https://github.com/keepverse/gk-fusion) | Optional bridge: PvZ Fusion | AGPL-3.0 |
| [`gk-vcmi`](https://github.com/keepverse/gk-vcmi) | Optional bridge: VCMI | see repository |

- Working rules, for people and agents: [AGENTS.md](AGENTS.md)
- Documentation map: [docs/README.md](docs/README.md)
- Setup: [docs/contributing/dev-setup.md](docs/contributing/dev-setup.md)
- `tools/kvsplit/` is the tool that split the original monorepo. The split is done.

[Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md)

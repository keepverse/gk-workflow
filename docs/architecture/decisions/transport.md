# Decisions — transport

**SignalR / HTTP / CI / auth / live-web plumbing.**

Index: [../decisions.md](../decisions.md).

| Topic | Decision |
|---|---|
| Live channel | SignalR for **both** injector and web |
| HTTP fallback | If injector SignalR fails to load/connect, POST `/api/events` and GET `/api/stats` still work |
| Server URL | Default `http://127.0.0.1:5088`. Launcher sets `FUSIONRPG_URLS` on server and `FUSIONRPG_SERVER_URL` on game (wins over BepInEx `ServerUrl` cfg) |
| FusionRpg update | Download `FusionRpg-win-x64.zip` from our GitHub Releases only; preserve `Server\data\`; bootstrap replace. Never download/patch the PVZ game binary |
| Auth | None |
| Third-party clients | Study only if needed; never copy foreign plugin source into this AGPL tree |
| CI | xUnit Core + WebApplicationFactory. Web SPA: Vitest coverage + Playwright e2e (`gk-web/web/fusion-rpg-web`). No real game / Harmony in CI |
| Event ingest | In-process Channel (not Memcached/Redis). Hub/`POST /api/events` ack immediately. One writer commits SQLite batches (500–1000) in a single transaction |
| Live web | After commit, SignalR `EventBatch` of non-noisy kinds. Damage, `bullet.init`/`bullet.place`, `item.drop`, `pet.xp` stay in SQLite only |

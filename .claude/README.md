# .claude

- Project rules: `AGENTS.md` at the workspace root. Claude Code reads it only when no `CLAUDE.md` exists
  in or above the working directory, so do not add one (nor a `CLAUDE.local.md`).
- `skills/` holds only skills this project uses. Every description here is loaded into every session,
  so add one only when it earns that cost.
- `agents/`: `locator` (cheap search), `investigator` (hard debugging), `qa-tester` (live game).
- `cmdc-agents/`, `opencode-agents/`: runners for other agent CLIs. Not loaded by default.

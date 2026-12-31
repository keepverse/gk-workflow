# Session records

Optional. A record is needed only to hold the live-game lock (`gk-core/scripts/game_lock.py`,
`live_slot.py`), because two agents must not drive one game. Copy `_template.json` to `<session>.json`
with `status: active`, and delete it when you are done.

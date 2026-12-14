> **Superseded (2026-12-14):** the playable rebuild is in [`seasons/`](../../seasons/README.md). This v1 prototype had known bugs (time stalls after one-hit fights, a successor softlock, runaway food) and a 96% win rate; it is kept for reference only.

# Season Zero prototype

A throwaway-quality, playable test of the loop proposed in
`docs/STATE-OF-UNION-2026-12-14.md`: a 20-day, ~30-minute LitRPG run on one
phone screen. It is not loaded by the game and is not deployed.

- `index.html`: the whole prototype (open it in a browser; no build step).
- `data.js`: generated from `src/data/*.json`. Regenerate it with
  `node prototype/season-zero/extract-data.js` (run from the repo root).
- `balance-bot.js`: a headless bot that plays whole runs through the page's own
  click handler. Run `node prototype/season-zero/balance-bot.js 200 smart` or
  `... 80 dumb` from the repo root. It prints seat outcomes, levels, classes,
  ascensions and taps per run.

Known shortcut: ability effects come from each ability's slot role (burst, mark,
stun, mend, slip, gamble), not from its authored mechanics.

Meta-progression (Codex, achievements) is stored in the browser under
`oversight-season-zero-meta-v1`.

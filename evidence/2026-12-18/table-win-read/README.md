# A Table win was read as not won by two probes (2026-12-18)

The lead asked for this after w5 found that every table-won run read `won: false`.

## Cause

The game itself is right. `table.js tableSettle` ends the run and sets `this.won = !lost`, and that is `Game.won`. A run is won only when the chosen door was walked to its end: TABLE.md law 4, and Steve: "Winning shouldn't be easy". A downgraded ending, or rock bottom ("sad-winners"), is a complete ending but not a win. When the run is won, `state.runEnd.reason` is `table-won`. Nothing in the game writes `state.won`.

Two instruments read `G.state.won`, so every run they recorded reads `won: false`, Table wins included:

- **scripts/goals-probe.js**, the goals eval. Its saved runs and the "won" column of goals-eval's by-season and by-region tally were always 0. No goal's verdict used `won`. The only exception was dark-side-tempts (new, unknown so far), and it already read `runEnd`.
- **scripts/buildseek-probe.js**, the broken-build search. A win weighs 40 in its power score, so plans were ranked as if none ever won. Its runs are 45-60 days, where a Table win is rare.
- The old `scripts/sim-titanghost-a-probe.js` also reads it. It is a historical script and was left alone.

These readers use `Game.won` (directly or through status) and were right all along: sim-harness status, sweep-compare, sim-value-probe (and fun-probe through it), balance-panel (and the balance-scorecard 'won' through its rows), and campaign-prefix.

## Fix

The game is unchanged. goals-probe.js has a new `runOutcome(G)` (`won: Game.won`), and buildseek-probe.js now uses it. goals-eval counts a saved run as won when it says so or its runEnd is `table-won`, so older saved runs read right.

Test: `scripts/godpath/test-table-win-read.js` (quick) runs on the real tableSettle.
- A door walked to its end reads won. A downgraded ending does not.
- Failing control: `state.won` stays unwritten, so the old read calls the win a loss.
- No win reader reads `state.won`, and the game writes none.

Mutants: `instruments-goals-probe-won-unwritten` and `instruments-buildseek-probe-won-unwritten`, both killed.

## Wins, read again

All panels use varied landing. A win is the `table-won` count; the recorded `won` was 0 in every panel. The full table is in `win-counts.txt`.

| panel | policy, arm, days, seeds | Table won | downgraded |
|---|---|---|---|
| 0a3cb6524, run length | capable, none, 200, 64 confirm | 8 | 16 |
| agent/w5-r2 15aba843c | capable, none, 90, 64 confirm | 2 | 0 |
| | playloop, none, 90, 64 confirm | 5 | 5 |
| | capable, none, 200, 8 screen (long panel) | 2 | 1 |
| | playloop, none, 90, 16 screen | 2 | 1 |
| | capable, fed, 90, 64 confirm | 3 | 0 |
| agent/w5 2d49921d1 | capable, none, 200, 64 confirm | 5 | 12 |
| | playloop, none, 90, 64 confirm | 5 | 9 |
| reference 3766f83883 | every arm | 0 named | 0 named |

The reference tree predates the named Table endings (2026-12-17). Its 200-day panel has 7 endings with no runEnd, and from the saved runs it cannot be told whether any were wins. Unknown, not zero.

Against Steve's 35-60% win band for the strong bot: capable wins 8 of 64 (12.5%) in 200 days on 0a3cb6524. Counting downgraded endings, 24 of 64 reached a complete Table ending.

# The Table, early and hard (2026-11-16)

Steve 2026-11-16: "I think if they are strong enough to win they should be
allowed to go early, but the final challenges etc shouldn't become easier.
It should take an incredible build. But we shouldn't stop them from trying
and losing. But no cop out respected village. What is that? This is a game
show with planetary stakes. The lowest level win is "survived game, but
subjugated as a species after a lesser table seat"."

All panels: `scripts/scorecard.js`, `SIM_LANDING=varied`, 150 days; raw
JSON beside this file (gzipped). Seeds 190423-190486 (64) unless marked 16.

| step | commit | reference won | capable won | competent won | note |
|---|---|---|---|---|---|
| floor lifted, cash-out cut | dfab8dba6 | 55/64 (median day 38) | 56/64 | 31/64 | beats carried every door: open +1..+3, beats +13..+15, bar 11 |
| price reads build, bars +5, bots wait for a strong price | 10aa057ae | 53/64 (median 40) | 43/64 | 14/64 | abilities and synergies terms paid every strong bot |
| war's reach weighs most | 6f5c38631 (16 seeds: 8/16, 7/16, 2/16) | | | | wave 4 prices 0, veterans +3/-3 |
| mixed read (edits landed mid-run, not a record) | | 37/64 | 25/64 | 6/64 | |
| bearer's burn counts as work | d9d99072b | **44/64 (69%)** | **28/64 (44%)** | **6/64 (9%)** | clean record |

Final read (d9d99072b): reference villages reach the end 51/64, lost 3;
capable 36/64, lost 23; competent 6/64, lost 50. Wins before day 60:
reference 23 of 44, capable 13 of 28. Mean ended-run length 69 / 69 / 71
days (target 80-120). Doors: reference beloved 24, witness 13, feared 6,
relay 1, one dark win and one full-seat win. Every lesser-seat win now ends
"SURVIVED — SUBJUGATED".

Lone deaths: the freeloader exile is gone (0 runs; was 3 of 6 traced
lone deaths). The remaining lone deaths are the phoenix clause: a bearer
holding phoenix_clause is burned back to life by villagers, and the second
unwilling burn at standing under 25 exiles them (game.js
phoenixExileCheck), after which a villageless death is permadeath.
Reference 10/64, capable 3/64, competent 8/64. That is a designed rule;
whether it should end this many runs is Steve's call.

Close records (`tableState().closes`, scorecard `tableCloses`) show why a
door was lost: e.g. `open 3, have 15, bar 16`. Doors that opened at +5 or
better mostly won; +3 to +4 is a coin flip.

Unknowns: the reference bot is above the 35-60% band; whether a day-40 to
day-60 win from these bots is an "incredible build" is a judgment call.
Bots sit when the best door opens at +5 or more, or from day 125
(`scripts/policies/table-judgment.js`); a human may sit earlier or later.

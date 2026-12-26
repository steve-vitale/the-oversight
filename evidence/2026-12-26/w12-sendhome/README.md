# Send-home rebuild: the verdict 16 (w12, 2026-12-26)

The terms are in TERMS-VERDICT.txt, written before the first run. The
observer is sh2-panel.js. The 16 in TERMS.txt was stopped after 11 of 64
runs because it changed the bots as well as the game, and it is not read.

## Setup

- A = 3cc81c931e, with B's capable.js and playloop.js (byte copies).
- B = ded1492c74.
- Seeds 76401-76416; 90 days; SIM_LANDING=varied; ARM=none.
- Neutrality: on 76401, obs0 and obs1 are byte-identical for both arms and both bots, with warn 0.

## Result: identity

All 64 scored goals-probe outputs (2 bots x 16 seeds x 2 arms) are
byte-identical between A and B:
- resident-days B-A is 0 on every seed, for both bots;
- stand->fall 0, fall->stand 0;
- wins are capable 1 / 1 and playloop 13 / 13.

The "Send them home to help" row never shows, for either bot (0 row-dusks):
- capable has 7,001 companion person-dusks, playloop 8,128;
- 0 sends, 0 runs owed or made, 0 refusals.

The reason is that both bots bring their party home every night. A missed
dawn is recorded only when a companion is away from Haven with the player
at dawn (objMaybeDepart -> partyNoteMissedDawn), so no companion ever
misses a dawn, and the row (2+ missed dawns of food work, or the only
medic away while someone is sick) never appears.

So the rule passes trivially, and the 16 says only that the rebuild changes
nothing for a player who comes home daily. What the row does for a player
away for days is not measured here. That needs prepared exposures (a party
kept out 3+ days), as the earlier plan had it.

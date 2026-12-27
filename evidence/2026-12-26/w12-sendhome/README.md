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

## Round 2: the verdict 16 after the out-with-you dawn fix (terms TERMS-VERDICT2.txt)

Arms (frozen roots, each with ROOT-COMMIT):
- A = 3cc81c931e + B's bot files (capable.js, playloop.js; byte copies), roots/lnbots;
- B = 4114d57b49 (the rebuild + the out-with-you dawn fix), the same bot files, roots/sh3.
Only the send-home files differ (merge-base checked: 3cc81c931e).
Seeds 76601-76616; 90 days; SIM_LANDING=varied; ARM=none; observer sh2-panel.js.

Neutrality: on 76601, obs0 and obs1 are byte-identical for both arms and both bots, with warn 0.

### The row now shows, and is used

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| companion person-dusks | 6,480 | 6,336 | 8,868 | 7,237 |
| dusks the row shows | 0 | 694 (food 693, sickroom 1) | 0 | 955 (food 954, sickroom 1) |
| sends | 0 | 65 (all food) | 0 | 25 (all food) |
| runs owed / made | 0 / 0 | 138 / 934 | 0 / 0 | 52 / 330 |
| refusals | 0 | 23 | 0 | 2 |

"Runs made" counts every food trip by someone sent home, through the end of
the run, not only the runs owed.

### Harm rule

- capable: resident-days B-A -33.7 a run, 95% [-104.5, +37.1], 7 up and 9
  down. Guard 1 passes (the interval is not wholly below zero). Guard 2:
  stand->fall 1, fall->stand 0, so 1 (under 2): passes.
- playloop: +64.6 a run, 95% [-13.4, +142.7], 12 up and 4 down. Guard 1 passes.
  Guard 2: 0 / 0.
- Watched, not verdicts: wins capable 1 / 1, playloop 9 / 13. Falls capable
  1 / 2, playloop 1 / 1.

### The Haven lost in B and not in A: capable 76604

B's Haven scattered on day 75 (village-lost:scattered), after the bearer
died in a contest (humanDeaths 1, cause contest). In A it stands to day 90.
In B the 9 sends came on days 10-29, all for food. Both arms then held 9
residents from day 61 to day 74, and the loss came 46 days after the last
send. No send-home event is near the loss. The streams part at day 10, at
the first send. I read this as a diverged stream, the same kind as the
rolls' 76506, but I cannot show the cause from this panel. A stream-kept
rerun of that one seed would separate the two, if the lead wants it.

### Reading

The rebuild passes the harm rule. A party out for days now hears the row
and sends people home for food. capable sends 65 times and playloop 25
times. Those sent make their owed runs and keep going. The sickroom row
showed once for each bot and was not used.

## Round three (2026-12-27): with the owed-pick rule, on lead/next cc7fee9de2

Terms: TERMS-VERDICT3.txt (ef5b1cfcff), written before any run. A =
cc7fee9de2 + B's bot files; B = 2694cb269c. Seeds 77201-77216, 125 days,
varied landing, observer sh2-panel.js. Neutrality on 77201: obs0 and obs1
byte-identical for both arms and bots, warn 0. Summary: summary3.json.gz.

| bot | B-A resident-days, paired mean [95%] | guard 1 | stand->fall / fall->stand | guard 2 | Havens lost (communityLost) A / B |
|---|---|---|---|---|---|
| capable | -9.2 [-104.9, +86.5] (8 up, 8 down) | pass | 3 / 5 | pass | 2 (77202 day 125, 77211 day 112) / 0 |
| playloop | +61.2 [-19.3, +141.7] (10 up, 5 down) | pass | 0 / 0 | pass | 0 / 0 |

"Fell" here is any end that is not a win. capable's three stand->fall seeds
(77209, 77212, 77213) all end table-downgraded at day 125 with 11-14 people
alive, not as a lost Haven; B lost no Haven in either bot.

Watched (16 runs a bot, B only; A has no row): capable: row shown 997
person-dusks (996 food, 1 sickroom), 79 sends (78 food, 1 sickroom) owing
182 runs, 1313 food trips counted while owed, 18 refusals. playloop: row
1721 person-dusks, 12 sends owing 24 runs, 261 trips, 1 refusal. Wins:
capable 11 / 11, playloop 15 / 13 (watched, not a verdict).

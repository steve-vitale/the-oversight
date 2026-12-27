# Water re-measure on the corrected game (w12, 2026-12-27)

Terms: TERMS.txt in this folder, committed before any run (1a24ddf6c2).
Arms:
- A = 1afec8f6cb (lead/next before the fixes)
- B = 969bde51fa (lead/next with the water fixes)

Seeds 77301-77316, 90 sampled days, varied landing, observer thirst-probe.js.
The bot files are byte-identical in A and B. The readout is obs/w16sum.py, the same tool as the water 16. Its output is summary.json.gz, which holds totals and a per-seed record. The raw runs stay outside the repo.

## How to read a 90-day run

A 90-day run reads harm, not wins. Harm here means resident-days, Havens lost (communityLost, the lead's villageLost) and dusks with the cistern dry. The terms judge only harm. Wins are watched, not a verdict.

The lead's reason for this was that wins come at day 125 or later. That holds for capable but not for playloop in these runs:
- playloop won 12 of 16 in A and 13 of 16 in B, at game days 91-139 (the run starts on game day 0-19).
- capable won 1 in A (77306, game day 97) and 0 in B.

So the win counts are given below, but they carry no verdict.

## Neutrality

On seed 77301, obs0 and obs1 are byte-identical for both arms and both bots.

## Harm rule (both bots pass)

| bot | B-A resident-days, mean [95% CI] | stand->fall / fall->stand | Havens lost: A / B |
|---|---|---|---|
| capable | -26.6 [-92.0, +38.9] | 0 / 0 | 2 (77303, 77305) / the same 2 |
| playloop | -12.1 [-156.0, +131.8] | 1 / 1 | 77309 / 77312 |

Capable 77303 and 77305 fell in both arms.

Playloop has one Haven lost in B and not in A, so the terms call for a closer look:
- **The loss:** seed 77312 B was lost to famine on game day 118 (village-lost:scattered). The pantry was at 0, 3 people had died and 17 were alive before the scatter.
- **A on the same seed:** it ended with 19 alive and a pantry of 75689 kcal.
- **Water trips were not the cause:** both arms start with the same first trip to the same known creek, and B made fewer water trips than A (97 vs 104).
- **A beast death came earlier:** in A, a resident (gen_hypmheh) was killed by the Eurasian Badger on day 8. In B the same resident was killed by it on day 17. The runs diverge from there.

The opposite case is seed 77309, lost in A and won in B. That makes guard 2 one each way. Nothing in this read points at the water fixes for the 77312 famine. It is left open for whoever looks at food pressure.

## Watched, not verdicts

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| dusks with the cistern dry | 83 | 55 | 147 | 160 |
| dusk-days | 1417 | 1389 | 1773 | 1860 |
| own water runs (known / search) | 827 (789 / 38) | 713 (667 / 46) | 1554 (1456 / 98) | 1841 (1738 / 103) |
| returns wet / dry | 704 / 110 | 605 / 99 | 1264 / 275 | 1518 / 311 |
| litres hauled | 12531 | 10711 | 31708 | 39504 |
| half-ration lines | 44 | 48 | 62 | 80 |
| parts the player sat at Water 0 | 72 | 206 | 256 | 216 |
| dehydration or thirst deaths | 0 | 1 | 1 | 0 |
| human deaths | 17 | 13 | 45 | 44 |
| wins | 1 | 0 | 12 | 13 |

Playloop runs end early on a win, so its playloop counts cover different lengths of play.

What capable B shows:
- fewer dry dusks;
- fewer water runs and litres;
- more parts with the player at Water 0, and one dehydration death.

The capable bot's own drinking was not changed in either arm. More time at Water 0 for the player is a watch item, not a harm-rule failure.

# Told, and chose to stay away

w16, 2026-12-26. The lead's design. Branch agent/w16-told. A villager named in a case hears it from somebody at Haven, chooses from who they are whether to be there, and "they knew, and went out anyway" weighs with the room.

## The count (24 runs of 90 days, seeds 726421-726432, no goal seeds)

`count.js` on 70fc57074f, `readout.js` over its output; every run is in `runs.ndjson.gz`. "Before" is 6debf56cae on the same seeds. The runs drift apart, so the two columns are not matched one to one. The two bots are added together.

| | before | told |
|---|---|---|
| Accused, at the moment a moot is called | 78 | 67 |
| ...out just then | 38 | 36 |
| ...out, and had been told | | 22 |
| ...out, told, and had chosen to carry on with their work | | 21 |
| ...out, told, and had meant to be there | | 1 |

**Told in time: 22 of 36.** The other 14 were never told, and it did not count against them: 6 in a case called the day it was opened, 3 in a moot that sat again after too few came, 5 in a case let lie at once, which nobody was taking to the fire.

**What they choose.** Of the 42 told, 10 meant to be there and 32 carried on. Every villager accused in these runs really was in the plot, which weighs toward staying away. The choice does not look at what others believe, and no line gives it away (test-case-told).

**Food.** Holding for a moot kept somebody from a trip 4 times in 24 runs.

It does not bring more of them home: 36 of 67 were out, against 38 of 78. Fetching and running are later steps.

## The size: 12

12 against the 40 that belief can pull and the 12 of a shared group, times 1.5, 1 or 0.5 for the voter's temper, less the closer they are to the one who went out, down to nothing for a friend (affinity 25 or more).

It applied in 9 moots. The mean pull on a vote was 9.7. It turned 7 votes of 46. Counting villagers' votes alone, it turned the majority in 1 of the 9: 2 of 6 became 4 of 6. So it can decide a close moot and does not decide the rest. An agent decision (docs/OPEN-QUESTIONS.md).

## Terms for the 16 (accepted by the lead, committed before the first run)

- **Before:** the lead/next this branch is joined to. **After:** the join. Same lean copy for both: `git archive <hash> src scripts index.html sw.js`, without scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines.
- **Runs:** 16 seeds given by the lead, bots capable and playloop, 90 days: 64 runs. They start when the full phone scenes on the join are clean and the lead opens sims again.
- **Clear harm:** a paired 95% interval wholly on the bad side in shared-window resident-days or lost Havens, for either bot. That stops the merge.
- Everything else is reported and is neither pass nor fail: moots, verdicts and sentences, exiles, food in store, how full people are, trust, deaths, wins. A clear move there, wins included, is looked into before the merge.
- **Shared window:** the earlier end of the two runs cuts both; a fallen Haven counts nobody after its fall.
- An empty or failed run is rerun and named, never dropped.

## The 16: no clear harm, one measure on the line

Seeds 727501-727516, read once. Before is 5566e632aa, after is 9e68cdde66. 64 of 64 runs, none empty. `collect-16.js` made them, `readout-16.js` read them (`S0=727501 node readout-16.js <folder> wa wb`), and every run is in `runs-16.ndjson.gz`.

| harm measure | bot | before | told | paired difference (95%) |
|---|---|---|---|---|
| resident-days, shared window | capable | 934.81 | 916.75 | -18.06 [-42.19, 0.00] |
| resident-days, shared window | playloop | 1734.88 | 1743.19 | +8.31 [0.00, 24.94] |
| lost Havens | both | 0 | 0 | 0 |

**By the terms this is not clear harm**: neither interval is wholly on the bad side. But capable's ends exactly at zero, so it was looked into. No other measure moved clearly. Wins: capable 1 to 2 of 16, playloop 12 and 12.

**Few runs can show anything.** 14 of the 32 told runs had a case, and only 4 of the 32 pairs differ at all (capable 727507, 727511, 727513; playloop 727511). So the 16 says the change is small, not that it is harmless in every moot.

**Those 4 pairs, replayed with every moot vote logged.** The pull turned 1 vote (727507, 2 of 6 for guilty in place of 1, still an acquittal) and no verdict or sentence.

- 727513: the same two verdicts in both arms, weregild then exile. Before, one of the three accused had broken under your offer of leniency and was spared; after, the same offer failed, so three went and not two. That offer is a roll the game already had (approachWeakest), and the runs draw different numbers once they part. The after run also lost one more resident on day 35, when two people died in fights.
- 727507: the after run lost a resident to a monster on day 33 and another by day 43, near three deaths in fights on days 41 and 42; the before run lost nobody and later took in more newcomers. The ambush moots acquitted in both. The before run also had two plot cases, on days 17 and 21, that the after run never had; both found against the accused and nobody was exiled.
- 727511, both bots: the same verdicts with the same votes for and against.

So the lost people come from the runs drifting apart, not from how the room judged those who went out.

**The lead's reading, 2026-12-27:** no interval is wholly on the bad side, so told merges once its checks on the join are clean. The leniency roll is a follow-up in docs/OPEN-QUESTIONS.md and is not built here.

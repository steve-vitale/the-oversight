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

## Terms for the 16 (sent to the lead, not accepted yet, nothing run)

- **Before:** the lead/next this branch is joined to. **After:** the join. Same lean copy for both: `git archive <hash> src scripts index.html sw.js`, without scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines.
- **Runs:** 16 seeds given by the lead, bots capable and playloop, 90 days: 64 runs. They start when the full phone scenes on the join are clean and the lead opens sims again.
- **Clear harm:** a paired 95% interval wholly on the bad side in shared-window resident-days or lost Havens, for either bot. That stops the merge.
- Everything else is reported and is neither pass nor fail: moots, verdicts and sentences, exiles, food in store, how full people are, trust, deaths, wins. A clear move there, wins included, is looked into before the merge.
- **Shared window:** the earlier end of the two runs cuts both; a fallen Haven counts nobody after its fall.
- An empty or failed run is rerun and named, never dropped.

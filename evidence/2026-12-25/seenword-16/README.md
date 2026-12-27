# Word of beasts (seen-word): the 16, read out

w13, 2026-12-25. The terms are in `register.md`, committed before any run (26bbd4e0db). This was read once, after all 160 runs were in. The rule and the wording are agent decisions, not Steve's.

## Setup

- **Arms.**
  - A: ae55464812 (rp-SA).
  - B: 60a9277627, which is ae55464812 with agent/w13-seen-word at 5e9317bc9a merged in (rp-SB).
  - Both roots were built by the same lean recipe.
- **Runs.** Seeds 96401-96416 × capable, maker, merchant, caregiver and playloop × 2 arms, 120 days: 160 runs.
- **Read-out.** `readout.js` (in this folder) over the raw output, which is kept outside the repo. `summary.json.gz` holds every run's measures and the whole read-out.
- **Collector.** Collector: `ledger7.js`, md5 52de14887a40073c0dd8640e5c568bdd. The file run is the same as the one registered.

## Verdict

**It passes at 16:** the mechanism check is above zero for every bot, no harm guard is on the bad side, and no run errored or stalled. This is a pass at 16, not a small-effect claim. It rides in the next package 64.

## 1. Harm guards

| Bot | Shared-window resident-days, A → B | Lost Havens, A → B | Wholly bad |
|---|---|---|---|
| capable | 21511 → 21511, +0 [0, 0] | 1 → 1 | no |
| maker | 22153 → 22153, +0 [0, 0] | 2 → 2 | no |
| merchant | 22694 → 22694, +0 [0, 0] | 1 → 1 | no |
| caregiver | 23170 → 23170, +0 [0, 0] | 0 → 0 | no |
| playloop | 19731 → 19731, +0 [0, 0] | 2 → 2 | no |

- Errors: none. Stalls: none. All 160 runs exited 0 and wrote their result.

## The arms played the same game

**All 80 pairs are identical in every field outside the sign counters:** days, ending, wins, Table day, deaths, resident-days, kills and their order, kinds faced, and the seat's last read.

- Seen-word draws no random number and changes nothing that the game or any bot reads. It only adds what people know and say.
- So the zeros above are exact, not small. They show it does no harm to these bots' games. They say nothing about whether a player uses the news.

## 2. Mechanism check

The measure is waiting days with a wanted kind told in the last 3 days, B minus A, per run.

| Bot | Waiting days (each arm) | Told, A → B | B minus A per run |
|---|---|---|---|
| capable | 952 | 0 → 72 | +4.50 [2.63, 6.94] |
| maker | 1167 | 0 → 370 | +23.13 [17.50, 29.38] |
| merchant | 1115 | 0 → 247 | +15.44 [12.13, 18.81] |
| caregiver | 1284 | 0 → 332 | +20.75 [16.44, 25.44] |
| playloop | 809 | 0 → 271 | +16.94 [10.00, 26.81] |

- The interval is above zero for all five bots.
- **This proves the wiring, not that it helps.**
- Capable gets the least: about 8% of its waiting days. The others get 22% to 34%.

## 3. Outcome: unmeasured

No bot acts on told sign (register.md, item 2), and the arms were identical. So these numbers are only labels on the same events:

- **Kills of a short wave's kind:** the same in both arms (107, 113, 122, 105, 119). In B, some of those kinds had been told in the 3 days before: 3, 18, 21, 22 and 38.
- **Short-wave kinds brought down:** the same in both arms.
- **Days from a wave first short to met:** the same in both arms (42.7, 46.3, 49.8, 48.9, 57.5).

## 4. Everything else (no verdict)

**Same in both arms, for every bot:**
- wins (the bots see a Table price no player sees: KNOWN FAULT);
- bearer deaths;
- people's deaths;
- the Table set count and day;
- kinds faced per wave;
- endings.

**Sign counters in B** (A has none):

| Bot | Found | Reached Haven | Told | As a day line | Missed list (first) | Missed list (dangerous) | Aged out |
|---|---|---|---|---|---|---|---|
| capable | 1825 | 1610 | 789 | 726 | 117 | 45 | 521 |
| maker | 1570 | 1394 | 824 | 739 | 101 | 33 | 459 |
| merchant | 1535 | 1294 | 713 | 665 | 121 | 28 | 468 |
| caregiver | 1905 | 1683 | 883 | 804 | 106 | 28 | 465 |
| playloop | 1820 | 1591 | 921 | 910 | 70 | 45 | 364 |

- **Missed-list lines:** 115 to 162 per bot over 16 runs of about 120 days, which is 0.30 to 0.42 per 5 days. That is under the lead's mark of about 1 per 5 days.
- **Told:** about half of what is found.
- **Aged out:** a quarter to a third of finds age out before anyone tells them.

## What this does not show

- Nothing about players. The bots don't read the news, so whether a player goes after a told kind sooner is untested.
- Nothing at small effects: 16 seeds per bot.

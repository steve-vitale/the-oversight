# The difficulty curve, Q11 and the village scorecard (2026-11-15)

Steve, 2026-11-15: "Tuning should make it so it's progressively more difficult
to survive. Winning should be tough"; "Early survival should be easier"; "we
are tuning for village deaths not bearer deaths"; "Village loss is true loss";
"The game should last 80-120 days on average. Tune using that"; "Raiders
shouldn't have knowledge of successor location, but a raid can wipe out a
whole village if all the villagers are home and unprepared for a fight".

## What changed

- Scorecard (`scripts/scorecard.js`): villages reaching the end (target
  35-60%, the lead's working proposal, not a Steve ruling), village-loss rate
  and mean loss day, run length (mean/median/p10/p90 over runs that ended in a
  win or a loss; cap runs count as survived), first bearer at day 60 demoted
  to a context line. End-state context reads: loss kind (scattered / extinct /
  no successor), villagers alive, Haven tier, raid tally.
- One curve, `src/data/difficulty-curve.json` read by `src/js/difficultyCurve.js`:
  raid chance, cooldown, extra raiders, raid cap, village-strength teeth,
  fresh top-wave raiders, siege gorge, carry-on through the houses, roaming
  monster cap, stranger roll, villager production. Keyframes day 1/21/45/70/90,
  linear between, flat after 90. Neutral (pre-curve) when the file is missing
  or `enabled:false` (proved by `scripts/godpath/test-difficulty-curve.js`).
- Q11: lingering raiders carry `lingerBearer`. After that bearer dies they
  hold the treeline, gorge and can be drafted by the next raid, but
  `monsterTurn` no longer hunts the successor on the Haven grid
  (`scripts/godpath/test-raider-successor.js`; failing control: the same
  raider told it knows the successor engages within 12 turns).
- Through the house: a raider still standing at the door goes on into the
  houses, up to the curve's carry-on (0 for the first ~4 weeks), and the
  people inside cannot flee (`noFlee`). A palisade takes one step off the
  carry-on; sheltered and away villagers are out of reach; shielded villagers
  are found last. The wipe path is real: 8 wave-4 raiders at day 95 against an
  unprepared 11-person village at home leave nobody, and the bearer's death
  then ends the village (same test; controls: carry-on 0 leaves survivors, a
  sheltered village loses nobody).
- `ladderCashOut` ends the run as won, so it now waits for day 90 like the
  Table (`winDayFloorOk`). Source of the floor: PROGRESSION.md settled law
  (Steve 2026-10-10) "A strong run should win around day 90-115" and the
  table.js engine floor; the cash-out had no floor (a Regional village could
  end its run "won" around day 40).

## Shipped curve (candidate c6)

| day | raid chance | cooldown | extra | max | carry-on | strength | top-wave share | gorge | cap | strangers | production |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.06 | 10 | 0 | 5 | 0 | 0 | 0 | 1 | -1 | x0.5 | x1.1 |
| 21 | 0.18 | 7 | 0 | 5 | 0 | 0 | 0 | 1 | 0 | x1.0 | x1.0 |
| 45 | 0.30 | 6 | 1 | 6 | 1 | 0.5 | 0.2 | 1.5 | +1 | x1.2 | x0.92 |
| 70 | 0.40 | 5 | 1 | 7 | 2 | 1 | 0.4 | 2.5 | +2 | x1.4 | x0.85 |
| 90 | 0.45 | 4 | 2 | 8 | 3 | 1 | 0.6 | 3 | +2 | x1.5 | x0.8 |

Neutral = 0.18 / 7 / 0 / 5 / 0 / 0 / 0 / 1 / 0 / x1 / x1.

## Screening (16 matched seeds 190391-190406, 150 days)

Baseline root a2915589d + the scorecard commit (game unchanged); candidates
were the same tree with the curve at each setting. Raw: curve-screen16-*.json.gz.

| reached the end / lost | base | c1 | c2 (prod 0.6) | c3 (+top wave) | c4 (+noFlee) | c5 (raids x2) | c6 (shipped) | c7 (prod 0.4) |
|---|---|---|---|---|---|---|---|---|
| reference | 16 / 0 | 15 / 0 | 16 / 0 | 15 / 0 | 15 / 0 | 16 / 0 | 16 / 0 | 13 / 3 |
| capable | 16 / 0 | 16 / 0 | 6 / 10 | 16 / 0 | 16 / 0 | 15 / 0 | 14 / 2 | 0 / 16 |
| competent | 11 / 5 | 6 / 10 | 3 / 13 | 7 / 9 | 7 / 9 | 4 / 12 | 6 / 10 | not run |

## Holdout (64 seeds 190423-190486, 150 days, both roots under one collector)

Raw: curve-holdout64-base.json.gz, curve-holdout64-cand.json.gz.

| | reference base | reference cand | capable base | capable cand | competent base | competent cand |
|---|---|---|---|---|---|---|
| villages reaching the end (35-60%) | 62 (97%) | 61 (95%) | 60 (94%) | 56 (88%) | 39 (61%) | 28 (44%) |
| villages lost | 0 | 2 | 2 | 8 | 24 | 36 |
| mean loss day | - | 73 | 42 | 75 | 71 | 70 |
| runs won (35-60%) | 62 | 56 | 54 | 44 | 24 | 9 |
| sat and lost the door | 0 | 5 | 6 | 12 | 15 | 19 |
| run length mean / median (80-120) | 97.9 / 90 | 95.4 / 92 | 92.9 / 91 | 97.9 / 95 | 84.0 / 90 | 79.7 / 87 |
| survived to the cap | 2 | 1 | 2 | 0 | 1 | 0 |
| bearer deaths per run | 1.95 | 2.63 | 1.39 | 1.58 | 3.98 | 3.75 |
| wave 5 reached | 36 | 56 | 16 | 33 | 12 | 14 |
| villagers alive at the end (mean) | 41.4 | 22.2 | 7.8 | 6.4 | 4.2 | 4.2 |
| villager deaths to monsters | 755 | 1990 | 38 | 109 | 43 | 123 |

First bearer's end, by day (context, not a target):

| | <=21 | 22-45 | 46-60 | after 60 / never |
|---|---|---|---|---|
| reference base / cand | 11 / 7 | 18 / 31 | 6 / 15 | 29 / 11 |
| capable base / cand | 10 / 6 | 22 / 21 | 6 / 10 | 26 / 27 |
| competent base / cand | 6 / 3 | 16 / 26 | 12 / 25 | 30 / 10 |

## Reading

- The ramp is real in both directions: fewer first bearers lost in the first
  three weeks for every bot, more lost on days 22-60; villages are lost later
  and more often for capable and competent; wave 5 is reached far more often.
- The reference bot's village is nearly untouchable by these levers. It ends
  with 20-40 villagers and absorbs ~30 villager deaths a run. Raids barely
  kill there: of 962 raiders over 8 screening runs, 695 were never met at the
  door (no villager was free to meet them: away, sheltered or below 40 health; which of the three was not measured); door fights went vKill 102, mFlee
  40, vFlee 199, vDie 172. Doubling raid size, cap and carry-on (c5) did not
  lose one reference village. Only a deep food cut moves it, and that cut
  (c7, production x0.45 from day 70) loses every capable village by day ~58
  while losing 3 of 16 reference villages: the bots' food play differs so much
  that one production number cannot place both in a band.
- So reference stays above the proposed 35-60% band (95%). Reaching it needs a
  lever that bites big, rich, well-fed villages without killing small ones
  first (for example upkeep that scales with population, a winter that tests
  storage, or raids that come for the people who are away working). That is a
  design call, not a tuning step (see the report).
- Community warning: reference villagers alive at the end fell 41 -> 22 and
  villager deaths to monsters rose 2.6x (monster cap +2, top-wave raiders).
  That is the intended pressure, but it is a big move on a community metric.
- Unknown: maker/merchant/caregiver panels, the observer-neutral proof
  refresh, phone receipts (the Haven cash-out button now hides before day 90;
  not browser-proved).

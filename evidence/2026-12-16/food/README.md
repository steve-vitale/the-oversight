# Food kept back, Feed it and the winter put-by: goals eval (2026-12-16)

These are agent decisions on the parked questions Q25, Q26, Q27(b), Q29 and Q34
(docs/OPEN-QUESTIONS.md). They are not Steve's words. Ledger C14.
Commits on agent/w9: e475c1036b (engine), 7cd86545c8 (play loop Feed it card),
79f42a6271 (bots put food by and feed; taste probe), 34ae90057a (the card
fits one phone screen), b6d00f9436 (phone and taste evidence).

## Follow-up after review: hungry-Haven sharing, the plenty line, the winter put-by

All tuning and diagnosis used non-goal seeds: 31001-31384 for tuning and
32001-32096 as the holdout, capable, 200 days (`feed-lines/run1.js`). The
goal seeds 5001-5016 were run once at the end, as a check. Raw per-seed files
stay on D:/owtmp/w9/diag/out. Each folder's `runs.jsonl.gz` holds one line per
run. Paired differences are mean +/- standard error.

### Decisions (agent decisions, recorded in docs/OPEN-QUESTIONS.md)

- **Hungry Haven** (commit 6b2b5edc17). When the pantry falls under 2 days,
  keepers share by temperament and bonds:
  - the generous give at once;
  - the middling give once the pot is nearly bare;
  - the most selfish give late and only half, and feed bonded friends first;
  - an unbonded hoarder may slip away with their store;
  - a dead keeper's store goes to the pot.
  Kept food feeds no growth while Haven is hungry (f36df631b0).
- **Plenty line** (58ecc1027d). Haven's pantry feeds growth only above 8
  fresh days. Prices are unchanged.
- **Winter put-by** (132398953, **reverted** in the next commit: it did not replicate on the holdout, and it broke the green-list test godpath/test-explorer-assignment.js, which expects the plenty throttle to redirect forage to wood). While a hard season is near and less than
  leanReserveDays is preserved, nobody eases off food work, and the cook's
  racks-full guard stands down.

### Feed it (feed-lines/, pre-merge game)

| comparison | seeds | difference in mean ending day |
|---|---|---|
| plenty 8 vs Feed it off | 384 tuning | +1.5 +/- 1.8 |
| plenty 8 vs Feed it off | 96 holdout | -0.2 +/- 3.3 |
| plenty 4 vs Feed it off | 96 holdout | -5.1 +/- 3.8 |
| plenty 8 vs base | 96 holdout | +11.3 +/- 3.3 |

- Pooled over 480 seeds, plenty 8 is +1.2 +/- 1.6 days against Feed it off.
- At every checkpoint (days 60, 90, 120, 150) at least as many Havens are
  alive as with Feed it off.
- Losses in days 60-89 fall from 247 to 230.
- Doubling the prices did not help.

### Famine diagnosis (famine/, merged game)

- **Season food.** It is 1.35 for days 1-40, then about 0.86 for 110 days.
  Production falls from about 36k to 21-24k kcal a day, while 12 residents
  eat about 25k a day.
- **Why Havens meet winter with little food.** Above 4 fresh days the plenty
  throttle turned food workers to wood, water and stone, and the racks
  stopped at 125 x roster x 13 kcal preserved. Havens met day 40 with a
  median of 94k kcal (about 4 days). The pantry was empty by day 60. Most
  Havens were lost between days 60 and 90.
- **Where food brought in goes.** On 16 seeds at 90 days, keepers' own
  stores take 63% of it (capable) and 81% (play loop). This is the trust
  split in villagerMealDay; before this branch that share vanished.

Arms on the merged game (diff = difference in mean ending day against the
branch before the put-by):

| arm | tuning 31001-31096: end | diff | alive at day 120 | holdout 32001-32096: end | diff |
|---|---|---|---|---|---|
| merged base | 82.3 | -11.1 +/- 3.5 | 8% | 85.9 | -7.1 +/- 3.2 |
| branch before the put-by | 93.4 | (reference) | 18% | 93.0 | (reference) |
| throttle off only | 93.3 | -0.1 +/- 3.5 | | | |
| racks guard off (FOODLEVER_R5) | 98.7 | +5.3 +/- 3.8 | | | |
| winter put-by (throttle and racks) | 102.4 | +8.9 +/- 3.6 | 31% | 93.5 | +0.5 +/- 3.2 |

- **Forage foresight** (w8's finding: FORAGE is chosen only under 4,000 kcal
  or when hungry). Tried: people also forage while fewer than 2 days a head
  remain (6 with a hard season), scaled by their keep share. Diff and test in
  famine/forage-foresight.diff and forage-foresight-test.js.txt.
  - Tuning: -0.5 +/- 3.6.
  - 64-seed holdout: -0.5 +/- 3.7.
  - Not kept. A forage day yields about 810 kcal against about 2,100 eaten,
    so more foraging cannot cover the winter deficit.
- The put-by did not replicate on the holdout. Pooled over 192 seeds it is
  +4.7 +/- 2.4.
- Holding more food at day 40 (141k against 94k) buys a few days. The deficit
  after day 40 is structural, so storage alone cannot fix it.

### Third round: merged with garden-revamp-goals e972d70af (round3/)

Base = garden-revamp-goals e972d70af; tip = agent/w9 after that merge (same bots and observer).

**food-solution-power on 64 non-goal seeds 33001-33064** (goals-eval, goal food-solution-power). Numbers are Spearman rho:

| | capable | play loop |
|---|---|---|
| base | 0.48 | 0.03 |
| tip | 0.35 | 0.41 |

Met on the tip for both policies; the base fails for the play loop.

**Goal seeds 5001-5016, screen once.**

| measure | base | tip |
|---|---|---|
| run-length | 77.5 (not met) | 88.9 (met) |
| capable none 90, Havens lost | 12/16 | 9/16 |
| capable fed 90, Havens lost | 8/16 | 4/16 |
| playloop none 90, Havens lost | 13/16 | 13/16 |
| playloop fed 90, Havens lost | 9/16 | 7/16 |

Raw misses on the tip:
- food-solution-power, play loop: 0.18 on 16 seeds (0.41 on the 64 seeds above).
- villagers-own-paths, play loop: grew share 0.748 against the 0.75 bar (base 0.808).
- skills-make-or-break, abilities-make-or-break, abilities-used and selfishness-by-personality: missed on the base too.

**Gardens: beds kept into the lean season (gardens/).** Census on 16 non-goal seeds (31001-31016), capable, 150 days (garden kcal brought in during days 1-40 / days 41-150):

| arm | lean harvests | lean kcal | garden duty turns, days 1-40 / 41-150 | mean end day |
|---|---|---|---|---|
| tip before | 0 | 0 | 478 / 22 | 88.8 |
| dead keeper replaced | 2 | 5,644 | 482 / 41 | 96.6 |
| plus day stand-in | 7 | 19,756 | 487 / 105 | 99.3 |

Run length on 96 tuning seeds (31001-31096, 200 days, paired against the tip before the change): keeper replaced +1.0 +/- 1.9; plus stand-in +2.1 +/- 2.8. Havens lost by day 90 fell from 64% to 58%. Holdout, 96 seeds (32001-32096), same pairing: keeper replaced +2.7 +/- 1.6; plus stand-in +2.3 +/- 2.1; stand-in against replacement alone -0.4 +/- 2.0 (tuning +1.0 +/- 2.3). Havens lost by day 90: 63% -> 60%. The stand-in did not win on the holdout, so it ships off (gardening.json volunteer.standIn: false); keeper replacement stays. Raw panels: gardens/sweep-*.jsonl.gz.

Pre-existing failures, not from this branch's changes:
- `scripts/godpath/test-garden-cultivation.js`: "the controller reserves its caretaker rather than promising an absent person" fails with and without the garden change (same failure with the change stashed). Correction 2026-12-17: it passes at e972d70af and at agent/w9 before the round-3 merge (94c8135d0), and fails from the merge 5089f3161 on, so it is not pre-existing against the base: it is this seed's scene moving once the food changes meet the re-rolled roster. Switching off any single food lever does not restore it. After the competent controller's bed work, the standing keeper stands on node (4,3), off the Haven tile, so gardenKeeperReady is false. The stand-in does not touch that path: it reads gardenKeeperReady and never changes setGardenKeeper or where people stand.
- `scripts/test-playloop-own-actions.js` (green list) fails on base e972d70af as well; left alone (being bisected upstream).


### Second round: the food-power regression and winter production

**food-solution-power** (non-goal seeds 31001-31016; rho for capable / play loop; famine/food-solution-power.txt):

| arm | rho |
|---|---|
| merged base | 0.73 / 0.54 |
| e475c1036b-79f42a6271, own stores with Feed it | 0.08 / -0.19 |
| plus hungry-Haven sharing | 0.34 / -0.19 |
| tip before this round | 0.06 / 0.16 |
| keepers never grow from their own stores | 0.34 / 0.30 |
| keepers grow from their own stores only in a Haven of plenty (the fix) | 0.54 / 0.15 |
| the fix, seeds 31017-31032 | 0.15 / 0.66 |

- **Cause.** Keepers feed their growth from private stores (the Q25 decision), so power follows hoards and not the Haven's food.
- **Fix.** A keeper grows from their own store only while Haven's pantry is above the plenty line.
- **Result.** The rho for capable came back on the first sample (0.54) and the play loop's on the second (0.66). Neither sample has both above 0.3. With 16 seeds the rho has a standard error of about 0.25, so this is partly restored and not confirmed.

**Winter production** (famine/arms.txt; mean ending day, paired against the tip before this round):

- Food workers do not ease off while a hard season is near and less than 20 days is preserved.
- The racks are data (characterGen.json racks) and were set on 96 tuning seeds:
  - 125 (old): -0.1;
  - 500: +3.2 +/- 3.5;
  - 2000: +5.3 +/- 3.5.
- **Final candidate** (throttle, racks 2000, keeper plenty gate):
  - tuning: +4.8 +/- 3.8;
  - holdout 32001-32096: +2.2 +/- 3.2;
  - against the merged base: +16.0 on tuning and +9.3 +/- 3.9 on the holdout.
  - Havens alive at day 120: 23% (tuning) and 18% (holdout), against 8% and 11% for the merged base.


### Goal seeds, once (merged-goals/)

| arm | run-length | capable none 90: lost |
|---|---|---|
| merged base | 88.1 | 10/16 |
| branch before the put-by | 76.5 | 14/16 |
| branch tip | **79.1, slipped** | 12/16 |

The goal-seed panel disagrees with the 192 non-goal seeds, where the branch
is +7 to +14 days over the merged base.

Also slipped on the goal seeds at the tip:
- food-solution-power (merged base rho 0.40 / 0.48);
- skills-make-or-break (capable);
- abilities-make-or-break.

On non-goal seeds food-solution-power was 0.73 / 0.54 on the base and
0.06 / 0.16 on this branch. Counting kept food as intake does not restore it
(0.04 / 0.26). It is open.

### Balance screen (merged-balance/: merged base vs branch tip, same observer)

- **Community loss** falls for every policy:
  - capable 0.81 to 0.63;
  - maker 1.00 to 0.63 (interval excludes 0);
  - merchant 0.75 to 0.69;
  - caregiver 0.81 to 0.69.
- **First bearer alive at day 60** rises for capable, maker and caregiver,
  and falls for merchant (0.69 to 0.56).
- **Table wins** go from 0 to 1 of 16 for capable, maker and caregiver.
- **Regression watches:**
  - merchant hungry NPCs (+0.03);
  - caregiver hydration (+0.07);
  - caregiver table entry (3 to 1 of 16);
  - merchant player deaths (+0.25).

## Arms

All four arms use `scripts/goals-eval.js` with 16 goal seeds (5001-5016) at
90 days, plus the long panel (8 seeds at 200 days). Every arm uses the same
probe, the same eval and the same bot files.

| folder | game | bots | notes |
|---|---|---|---|
| `before/` | frozen root (source 3113a189ba81cca1) | old capable.js and playloop.js | one long-panel run failed on a write (disk full); superseded |
| `before-samebots/` | frozen root | the new bot files | the baseline. Its 90-day arms match `before/` exactly, because the new bot rules call engine hooks the old game lacks |
| `after/` | agent/w9 at 79f42a6271 | the new bot files | the candidate |
| `ablation-nofeed/` | candidate with `feedGate` returning "not ok" | the new bot files | Feed it is off for the bearer and the villagers (the patched file is kept on D:/owtmp/w9) |

## Survival (lost = the Haven scattered or died out; rd = mean resident-days; d = mean ending day)

| policy/arm | before (same bots) | after | after, no Feed it |
|---|---|---|---|
| capable none 90 | lost 7/16, rd 837, d 83.1 | **lost 12/16**, rd 819, d 76.9 | lost 13/16, rd 832, d 77.1 |
| capable fed 90 | 6/16, 848, 88.1 | 7/16, 791, 81.3 | 7/16, 921, 83.9 |
| playloop none 90 | 16/16, 450, 67.3 | 16/16, **511**, 70.1 | 16/16, 480, 70.2 |
| playloop fed 90 | 14/16, 627, 82.3 | 14/16, 614, 79.3 | 15/16, 560, 77.8 |
| capable none 200 (run-length) | 7/8, d **91.5** | 8/8, d **78.4** | 7/8, d 83.5 |

## Goals

| goal | before (same bots) | after | after, no Feed it |
|---|---|---|---|
| food-limits | not met (capable) | met / met | met / met |
| food-solution-power | met (rho 0.65 / 0.79) | met (0.43 / 0.69) | met (0.42 / 0.44) |
| skills-make-or-break | met | met | met |
| abilities-make-or-break | capable met, play loop not | capable met, play loop not | neither |
| abilities-used | not met | not met | not met |
| villagers-own-paths | play loop not (grew 0.58) | **met** (0.82) | play loop not (0.66) |
| selfishness-by-personality | not met (ratio 0.80 / 0.81) | **met** (1.17 / 1.32) | not met (0.95 / 1.01) |
| gardens-worth-it | met | met | met |
| info-both-ways | met | met | met |
| run-length (Steve: 80-120 days) | met (91.5) | **SLIPPED (78.4)** | met (83.5) |

## Reading

- **run-length slipped.** This blocks "done": the change is not ready to merge
  as it stands. Of the 13.1 days lost on the long panel, about 8 come from
  the change without Feed it (91.5 to 83.5) and about 5 from Feed it (83.5 to
  78.4). Eight seeds is a small panel, but the 90-day panel agrees: capable
  Havens are lost on 12 of 16 seeds, against 7 before, and Feed it off does
  not bring that back (13 of 16).
- **food-limits "met" for capable** comes partly from the unfed arm getting
  worse (lostSaved 1 to 5), not from fed Havens doing better (resident-days
  848 to 791). This is more food pressure, as the goal asks, but it is not a
  gain.
- **selfishness-by-personality** is met only with Feed it on. A feeding books
  no work (`gainTrackXP` records none). The effect is indirect: the pantry
  feeds sharers, so generous villagers grow and then do more deeds for Haven.
  The ledger and brain changes alone moved the ratio from 0.80 to 0.95-1.01.
- **Seed 5010, capable, traced** (`diag-feed.js` in D:/owtmp/w9/scratchpad-copy).
  On the candidate the pantry peaked at 120,000 kcal on day 27. Feed it had
  taken 52,000 kcal from it by then, and none after (a hard season was ahead).
  The pantry was empty on day 61, while keepers still held about 31,000 kcal
  in their own stores, and the Haven was lost. On the frozen root the pantry
  was also empty on day 62. The roster had fallen from 12 to 10 and the
  pantry recovered (55,700 kcal on day 67), so that run reached day 93. The
  seasonal cliff (Q34) decides both runs; the margin is thin.

## Not established

- The balance screen (capable, maker, merchant and caregiver, 16 seeds at
  150 days), the 64-seed holdout and the observer-neutral balance proof refresh
  were not run. Every survival claim here comes from the goal panel only.
- No numbers were tuned, and none may be tuned on the goal seeds.

## Other evidence

- `taste/`: villager meals loved / complained / cook credited, at 40 days on
  4 seeds: 6 / 5 / 3 before, 180 / 223 / 42 after. Food now carries its kind.
- `phone/`: the Feed it card by trusted touch at 390x844 and 390x736, plus the
  retained overflow pilot.
- 17 mutants (food-store-*, food-kinds-*, food-feed-*, gardens-trample-*) are
  all killed by `scripts/test-food-store.js` and `scripts/test-feed-ability.js`.

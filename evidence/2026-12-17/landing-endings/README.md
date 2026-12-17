# Landing, endings, run length and the win band (w5, 2026-12-17)

The whole-game review (evidence/2026-12-17/sense-review) gave w5 four measurement defects. This is the measurement. No balance was tuned: the only game change is that a Table ending now writes `state.runEnd` (commit 2eadc613a). Goal baselines, thresholds and the screen/confirm gate are unchanged. Varied landing is an added report, not a gate.

## Panel

- Seeds 71001-71064 (non-goal; they include the reviewer's 71001-71024), 150 days, `node scripts/sim-value.js`, code at c9d1487aa. Game source is the same as the handback tip; later commits touch tests, docs and evidence only.
- **arc64**: reference, reference-chaos, reference-dark, reference-league, capable, playloop; `LANDING=both` (fixed, then varied, on each seed). 768 runs, 0 failed.
- **sitsoff**: reference, capable, playloop; `LANDING=both SV_ARM=sits-off TABLE_LATE_SIT=0 PL_TABLE_STRICT=1`. That turns off the bot's day-125 late sit and the play loop's last-chance sit. 384 runs, 0 failed.
- Read with `node scripts/sim-value.js --analyze D:/owtmp/w5/r2/arc64,D:/owtmp/w5/r2/sitsoff --to <dir> --report arcs`. The same panels are registered as the evaluation suites `win-band` and `run-length-without-bot-sits`.
- Raw runs stay on D:/owtmp/w5/r2. Committed here: `summary.json.gz` (joint analysis), `report-arcs.txt.gz` (the full section 6 report, with every group's start season and region split), `config.json.gz`, and `reviewer-seeds.txt.gz` (the reviewer's seed subsets).

## Reviewer's numbers, re-measured on the reviewer's seeds

| | reviewer (DAYS 100) | this panel (same seeds, 150 days) |
|---|---|---|
| playloop fixed, 71001-71024 | 6/24 won; downgraded 11/24; 7/24 villages lost | 6/24 won; table-downgraded 11/24; 7/24 lost; 9 ended on days 124-128 |
| capable fixed, 71001-71012 | 0/12 won | 0/12 won; 11/12 lost (scattered), 1 alive at the cap |
| playloop varied, 71001-71012 | 2/12 villages lost | 2/12 lost (8 table-downgraded, 2 won) |

These reproduce exactly. The figures below use all 64 seeds.

## 4. Win rate against the 35-60% band (64 holdouts; Wilson 95% interval)

| policy | fixed | varied |
|---|---|---|
| reference | 47/64 = 73% [62-83], **above** | 40/64 = 63% [50-73] |
| reference-chaos | 39/64 = 61% [49-72] | 49/64 = 77% [65-85], **above** |
| reference-dark | 42/64 = 66% [53-76] | 39/64 = 61% [49-72] |
| reference-league | 34/64 = 53% [41-65] | 45/64 = 70% [58-80] |
| capable | 3/64 = 5% [2-13], below | 1/64 = 2% [0-8], below |
| playloop | 15/64 = 23% [15-35], below or at the edge | 20/64 = 31% [21-43] |

Steve's band applies to the strong reference bot (STEVE-ANSWERS 2026-11-16). That bot is at or above the band, not below it: 73% fixed, 63% varied. The "below the band" reading came from capable and playloop. Capable almost never wins (2-5%; 54 of 64 fixed Havens scatter). The play-loop bot wins 23-31%.

## 1. Varied landing: start season and region

- **Fixed landing never sees a lean day:** 0 of 576 fixed runs. Eastern woodland is at food 1.35 in fall, and its winter is 0.85-0.87 while `pressure.leanBelow` is 0.85 with a strict `<`. Winter in eastern woodland, east Asia and temperate Europe sits on the lean line, so it is never lean in any region. The lean seasons that do fire are temperate-Europe spring (0.65), the Sahel's dry seasons and south Asia's hot season (Amazon and east Asia starts never went lean).
- **Varied landing:** 22-27 of 64 runs per policy see a lean season, with a mean of 14.5-23 lean days. temperate Europe: lean in 11/11 runs. Sahel: 4-7/7. south Asia: 6-9/13.
- **Villages lost, fixed → varied:** capable 55 → 48, playloop 22 → 13, reference 4 → 4. On this bot set, varied landing is no harder overall.
- **Wins, fixed → varied:**
  - reference 47 → 40
  - chaos 39 → 49
  - league 34 → 45
  - dark 42 → 39
  
  These move both ways (see "Movement" below).
- **By start season and region,** the spread is real but the cells are small (4-14 runs each):
  - Capable does worst in the Sahel (7/7 lost, median end day 68) and in dry_cool starts (4/4 lost, median 66.5).
  - The play loop wins 7 of 12 wet starts but 0 of 9 hot and dry_cool starts.
  - The reference bot loses at most 2 per region.
  
  The full tables are in `report-arcs.txt.gz`.

## 2. The commonest ending, now named

- `tableSettle` now writes `state.runEnd = {reason: 'table-downgraded' | 'table-won', day, path, seat, failed | winTier}` (test: test-loss-model H2). Sims, the ledger and the reviewer's arcdrive read it.
- On 64 holdouts, table-downgraded is still the commonest play-loop ending: 27/64 fixed and 31/64 varied. For the reference bot it is 13/64 fixed and 14/64 varied.
- **Rock bottom ("sad winners") is reachable and wired correctly; nothing is mis-wired.** A real walk reaches it (test-loss-model H3): every earned door already failed, then the bearer takes the Assimilated fallback and plays the build short of its stake. It fired 0 times in these 1,152 runs.
  - A smaller door taken after a loss has no bar (opening null), so it fails only through a fail choice or a build-stake miss.
  - So a downgraded run almost never loses a second door.
  - Whether a downgraded ending should be harder to escape is a design question, not a wiring bug.

## 3. Run length and endings with the bot's Table sits off

| policy / landing | sits on: ends 124-128 / ended median / downgraded / lost / won / alive at 150 | sits off: same |
|---|---|---|
| reference fixed | 18 / 90 / 13 / 4 / 47 / 0 | 0 / 82 / 0 / 4 / 44 / 16 |
| reference varied | 16 / 106 / 14 / 4 / 40 / 6 | 0 / 93 / 0 / 4 / 41 / 19 |
| playloop fixed | 21 / 109.5 / 27 / 22 / 15 / 0 | 3 / 101 / 0 / 31 / 16 / 17 |
| playloop varied | 28 / 108 / 31 / 13 / 20 / 0 | 1 / 94 / 1 / 19 / 19 / 25 |
| capable fixed | 1 / 82 / 0 / 55 / 3 / 6 | 0 / 82 / 0 / 55 / 2 / 7 |
| capable varied | 6 / 94 / 6 / 48 / 1 / 9 | 2 / 90 / 0 / 48 / 1 / 15 |

- **The day 124-128 bunch is the bot's late sit:** 18-28 runs per policy go to near 0 with it off.
- **Downgraded endings are almost all bot sits:** 13 → 0 for reference fixed, 27 → 0 for playloop fixed.
  - Without the sits, those runs are mostly alive at day 150, not winning: reference wins 47 → 44.
  - Some of them lose the village instead: playloop losses 22 → 31 fixed and 13 → 19 varied.
- **The play loop's last-chance sit** fired in 10/64 fixed runs and 5/64 varied runs. It turns a coming village loss into a Table ending.
- Capable barely reaches the Table, so its sits change little.
- Ended-run medians move down with the sits off, because the runs that would have sat late now run to the 150-day cap and drop out of the ended set.

## Movement and what it is not

- Wins move both ways under varied landing (chaos and league up 10-11, reference down 7). Per the measurement plan that calls for investigation, not a verdict.
- No policy, threshold or number was changed in response. The landing mix differs per seed, so fixed and varied are not matched pairs within a seed.
- Questions for Steve go through the coordinator:
  - Should varied landing become a gate?
  - Should a temperate winter at exactly 0.85 count as lean?
  - Should a downgraded Table be the run's end, or a place the run can continue from?

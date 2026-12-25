# B (signjudge) on 77001-77064: registered before any run

Written 2026-12-24, before a single run on these seeds.

## Arms

- L: lead/next 492ed13d6d (frozen root rp-L5).
- B: agent/w13-signjudge 775709b1d2, which is 492ed13d6d plus B (frozen root rp-B5).
- Their src differs only in fieldFights.js, game.js, villager-agency.js and win-plan.js.

## Runs

- Seeds 77001-77064. Bots: capable and playloop. 120 days, landing varied.
- 256 runs in all.
- Collector: screen4.js, in this folder (sha256 3f2cff8451a654cc...), the same file for both arms.
  It is screen3 plus the seat set recorded when it happens, and the daily seat row.
  Neutral against screen3 on L5 playloop 75906: identical output apart from the two new fields.

## The merge rule

Lost Havens and resident-days, paired by seed, per bot.

Wins are reported beside them with a paired 95% interval: a bootstrap over seeds, 1000 samples.
If wins are clearly down (the interval sits below zero), the lead sees it before anything merges.

## Also counted

- Deaths: in all, away from Haven, and of people who came home hurt before they reached 70 HP.
- Each trip turned home below 70 HP: the days until the person is back at 70, and whether they go out again. Days to the next trip out, and deaths before either.
- Sign walks: aimed, passed (judged off), and deaths on them.
- For each run L won and B did not: whether the Table was ever set in B.
  Taken from the seat set recorded when it happens (tableSetAt), not from the daily read.
- Producer (wave 5) kills.

Raw per-seed output stays outside the repo; only a summary and a gz panel come here.

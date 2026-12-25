# B (signjudge) on 77001-77064: the registered read-out

w13, 2026-12-24. Agent decision, not Steve's call. Read out exactly as registered in register.md, which was committed (d2366e8c1a) before any run.

## How it was run

- Arms:
  - L: rp-L5, lead/next 492ed13d6d.
  - B: rp-B5, agent/w13-signjudge 775709b1d2.
- Seeds 77001-77064, bots capable and playloop, 120 days, landing varied.
- 256 of 256 runs finished, so every seed is paired for both bots.
- Collector: screen4.js in this folder. Its sha256 starts 3f2cff8451a654cc, the same as registered.
- The stderr of every run holds only "fatal: not a git repository", because the frozen roots are git archives. Two runs also log one standoff note. There were no errors.
- readout64.js (in this folder) computes everything below from the raw panels. The bootstrap is over seeds, with 1000 samples and a fixed generator seed.
- summary.json.gz holds the read-out and one row per run: arm, bot, seed, end, won, resident-days, deaths, deaths away, Table set day, sit day and trips turned hurt. The raw panels stay outside the repo, in D:/owtmp/w13/trick/s64.

## The merge rule: lost Havens and resident-days, paired by seed

| Bot | Lost Havens L → B | Resident-days L → B (paired 95% CI of B−L) | Wins L → B (paired 95% CI of B−L) |
|---|---|---|---|
| capable | 5 → 4 (L only: 77041, 77058; B only: 77044) | 80,320 → 81,326, +1,006 [−1,102, +3,650] | 9 → 12, +3 [−3, +8] |
| playloop | 6 → 5 (L only: 77024; B only: none) | 79,208 → 81,400, +2,192 [−3,512, +7,405] | 47 → 45, −2 [−8, +4] |

- Lost Havens and resident-days are no worse in B for either bot.
- Wins are not clearly down: neither interval sits below zero.
- Playloop wins move by −2 and capable wins by +3. Both are inside the noise.

## Also counted (registered)

| | capable L → B | playloop L → B |
|---|---|---|
| Deaths, all | 113 → 97 | 142 → 124 |
| Deaths away from Haven | 27 → 11 | 30 → 12 |
| Trips turned home below 70 HP | 232 → 317 | 153 → 223 |
| ... died before getting back to 70 | 4 → 0 | 1 → 0 |
| ... never back to 70 by run end | 10 → 2 | 2 → 0 |
| ... median days to 70 | 1 → 1 | 1 → 1 |
| ... went out again | 136 → 223 | 92 → 168 |
| ... median days to the next trip out | 1 → 1 | 3 → 2 |
| Sign walks aimed | 122 → 112 | 103 → 106 |
| Sign walks passed (judged off) | 0 → 18 | 0 → 6 |
| Deaths on sign trips | 12 → 2 | 21 → 5 |
| Producer (wave 5) kills | 47 → 43 | 14 → 30 |

### Runs L won and B did not: was the Table set in B?

This is read from tableSetAt, recorded when the Table is set.

- capable, 3 runs (77002, 77046, 77051): B set the Table in all 3, on days 88-94, and the run survived to day 120 without sitting.
- playloop, 7 runs:
  - B set the Table in 3 of them (77001, 77018, 77034), on days 91-96.
  - B never set it in 4 of them (77026, 77037, 77040, 77041).
  - L's own win in those 4 came on days 93-152, or was not recorded as a sit day (77026).
- The other way round, B won 6 capable and 5 playloop runs that L did not.

## Reading

- By the registered rule, B merges. Lost Havens fall from 11 in L to 9 in B across both bots. Resident-days are higher for both bots.
- Wins are not clearly down.
- The clear effect is fewer deaths away from Haven: 57 → 23 across both bots. Sign-trip deaths drop with them, 33 → 7.
- Hurt people come home and go out again more often.
- The 4 playloop runs where B never set the Table are the item to watch. The late-sit proposal will look at the seat row for them.

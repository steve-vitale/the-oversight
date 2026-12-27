# Bodies lie where people fell: the 16 (w9, 2026-12-25)

Step 1 of the bodies work, agent/w9-first-grave. We ran a seeded 16: two policies, two arms, 120 days, 64 runs.

- **Arms.**
  - base: cbf3ce904a, the first grave only.
  - cand: 43971e493d. It adds c7e1ad0578 (a body lies where the person fell, and those beside you tell you) and 43971e493d (nobody feeds on the dead at a distance).
- **Seeds and policies.** Seeds 77301-77316 (not goal or confirm seeds). Policies playloop and capable. SIM_LANDING=varied, through scripts/goals-probe.js.
- **Observer.** One observer hook was used for both arms (hook sha256 390a0443e52e2023, analysis 738c2754065ad14c). It is kept outside the repo, in the scratch folder, and only reads state.
- **Hook-v1 reruns.** The first two outputs (playloop-base-77301 and capable-base-77301) were written by an older hook that lacked the feeding and grief counters. Both were rerun with the current hook. The game's own result was byte-identical on every key: playloop won on day 103 with 8 alive; capable won on day 125 with 12 alive.
- **Data.** Raw per-seed output is kept off the repo. `runs.json.gz` holds the summary and each run's body rows.

## Results

| | playloop base | playloop cand | capable base | capable cand |
|---|---|---|---|---|
| wins / 16 | 9 | 9 | 6 | 8 |
| median alive at end | 14.5 | 14.5 | 11 | 11 |
| person bodies | 62 | 62 | 29 | 25 |
| at Haven / bearer's tile / elsewhere | 12 / 50 / 0 | 10 / 47 / 5 | 9 / 20 / 0 | 7 / 14 / 4 |
| fallback warnings | (n/a) | 3 (contest) | (n/a) | 0 |
| fates: found / recovered / eaten / gone | 47/8/4/3 | 50/8/1/3 | 17/7/0/5 | 18/3/0/4 |
| median unburied days (max) | 57 (133) | 57 (133) | 65 (107) | 68 (107) |
| rot sickness: checks / sick | 0/0 | 0/0 | 183/4 | 169/3 |
| grief events | 35 | 35 | 21 | 17 |
| starving dawns / with a body and a corrupted feeder / feeder near a body / fed | 210/26/20/4 | 212/45/3/1 | 42/0/0/0 | 42/0/0/0 |

In base, every body was laid at Haven or at the bearer's tile, whatever happened. In cand:
- an errand or expedition death lies on that node (9 bodies were "elsewhere");
- feeding now needs the feeder to be near the body. On 42 of the 45 starving dawns that had a body and a corrupted feeder, no feeder was near enough, so nobody fed (base fed 4 times).

The death situations were the same in both arms for playloop:
- not-ours 42
- bearer 9
- errand 4
- expedition 4
- haven-you-home 2
- with-you-at-haven 1

For capable cand the situations were:
- not-ours 8
- errand 5
- with-you-away 4
- bearer 3
- with-you-at-haven 3
- haven-you-home 1
- haven-you-out 1

**Fallback.** Three contest deaths in playloop cand hit the fallback. `_cxKillContestant` takes the person off the roster before registerDeath, so nothing placed them. Fixed in da7f214918: the site names the arena tile under the bearer, which is the same place the fallback used, so play is unchanged. The fix has a test case and a killed mutant (death-place-contest-unplaced). The rest of this table was measured before that fix.

**Wins moved for capable (6 to 8).** Two seeds changed result:
- 77311: base lost on day 124; cand won at the Table on day 100.
- 77312: base lost on day 123; cand won at the Table on day 104.

Both have the same first death in each arm (day 20 errand death in 77311; day 9 ambush and day 17 with-you-away death in 77312). They part ways after that. The bodies now lie somewhere else, so what the bearer and the village meet on the map changes. 77311's errand body no longer lies at the bearer's feet.

We have not traced a mechanism for these two seeds. This is an investigation lead, not a verdict. Playloop is unchanged on wins and alive; one seed (77313) ended on day 170 instead of 168.

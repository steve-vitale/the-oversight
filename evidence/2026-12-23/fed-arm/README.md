# The goals probe's fed arm: nobody hungry, so no famine clock (w9, 2026-12-23)

## The fault

food-limits pairs each seed with the same seed in the `fed` arm, "where
nobody can go hungry". That arm kept the pantry at a flat 2,000 kcal. The
comment said this was "about two days of its measured draw", and that was
wrong. A Haven of 11-12 eats 10,000-21,000 kcal a night, so the pantry ended
bare, the famine clock ticked, and fed Havens scattered. On the final
goals-eval of e24a0e5ce6, 4/64 capable and 9/64 playloop fed Havens ended
`village-lost:scattered` with hungry 0.

## The change (scripts/goals-probe.js)

- **New floor.** `FED.floor(G, residents())` is the sum of each living
  resident's own `kcalPerDay`, or 2,000 for a resident without one. That is
  one night of what everyone at Haven needs, and it is read from the people,
  not set as a constant.
- **Same top-up rule.** The arm still only tops the pantry up to the floor
  and never fills it toward the cap.
- **New fields recorded, read-only:**
  - `pantryShare` {mean, max}: the pantry's share of its cap;
  - `plentyDays`: days with pantryFreshDays > 4, the full-pantry throttle;
  - `maxHungryDays`: the famine clock's peak;
  - `raids`: Haven's raidStats.
- **Observer neutrality.** On the tip's 16 screen seeds the `none` arm
  reproduces the lead's goals-final runs exactly: residentDays, hungry,
  runEnd and alive match on 16/16.

## Test and mutant

- **Test.** `scripts/test-goals-fed-arm.js` is on the quick list.
  - Failing control: the old 2,000 floor scatters playloop seed 77022 (a
    development seed) on day 32.
  - With the new floor, the same seed holds, the clock never ticks, and
    hungry is 0.
  - It also checks that FED.floor is the sum of each person's need.
- **Mutant.** `instruments-goals-fed-arm-flat-floor` puts the flat floor back.
  It is killed.

## Development seeds 77001-77032 (tip, 90 days, varied landing)

| policy | arm | fed scattered | runs with hungryDays>0 | pantry share mean | plenty share of days | raids per 10 days |
|---|---|---|---|---|---|---|
| capable | old floor | 0 | 2 | 0.553 | 0.269 | 0.222 |
| capable | new floor | 0 | 0 | 0.556 | 0.271 | 0.214 |
| capable | none | 1 | 4 | 0.470 | 0.184 | 0.190 |
| playloop | old floor | 5 | 8 | 0.524 | 0.362 | 0.041 |
| playloop | new floor | 0 | 0 | 0.531 | 0.352 | 0.043 |
| playloop | none | 3 | 10 | 0.503 | 0.330 | 0.071 |

At the tip the new floor leaves the pantry's share of its cap, the plenty
days and the raids unchanged. Raids at the tip come from den resolve, not
from how full the pantry is.

## food-limits measured with the new probe in both games

Setup:
- Varied landing, 90 days, both policies.
- Seeds: screen 5001-5016 and confirm 50101-50164.
- Reference game: 3766f83883 with the a5ba54c3b eval scripts (sim-harness,
  competent, playloop, goals-probe/eval/json), plus the same fed-floor patch.
  The worktree is D:/owtmp/w9/ref.
- Tip none-arm confirm runs are the lead's goals-final runs; the none arm is
  unchanged, as shown above.

Thresholds: hungryShare >= 0.05, and residentDaysGain >= 0.1 or
lostSaved >= 2.

| game | policy | seeds | probe | hungryShare | residentDaysGain | lostSaved | met | fed scattered | none scattered |
|---|---|---|---|---|---|---|---|---|---|
| ref | capable | screen | old | 0.076 | 0.088 | 2 | yes | 5 | 7 |
| ref | capable | screen | new | 0.076 | 0.197 | 4 | yes | 3 | 7 |
| ref | capable | confirm | old | 0.089 | 0.026 | 9 | yes | 29 | 38 |
| ref | capable | confirm | new | 0.089 | 0.135 | 24 | yes | 14 | 38 |
| ref | playloop | screen | old | 0.081 | 0.263 | 5 | yes | 9 | 14 |
| ref | playloop | screen | new | 0.081 | 0.382 | 4 | yes | 10 | 14 |
| ref | playloop | confirm | old | 0.099 | 0.174 | -1 | yes | 49 | 48 |
| ref | playloop | confirm | new | 0.099 | 0.304 | 9 | yes | 39 | 48 |
| tip | capable | screen | old | 0.119 | 0.045 | 0 | no | 0 | 0 |
| tip | capable | screen | new | 0.119 | 0.044 | 0 | no | 0 | 0 |
| tip | capable | confirm | old | 0.135 | -0.018 | -1 | no | 4 | 3 |
| tip | capable | confirm | new | 0.135 | 0.014 | 3 | yes | 0 | 3 |
| tip | playloop | screen | old | 0.192 | 0.040 | -1 | no | 3 | 2 |
| tip | playloop | screen | new | 0.192 | 0.136 | 2 | yes | 0 | 2 |
| tip | playloop | confirm | old | 0.224 | 0.119 | 10 | yes | 9 | 19 |
| tip | playloop | confirm | new | 0.224 | 0.168 | 19 | yes | 0 | 19 |

- **The reference reproduces.** The reference "old" rows match the stored
  baselines exactly:
  - scripts/goals-baseline-varied.json: 0.076/0.088/2 and 0.081/0.263/5;
  - scripts/goals-confirm-baseline-varied.json: 0.089/0.026/9 and
    0.099/0.174/-1.
- **The capable slip does not stand with the new probe.** Capable misses on
  the screen, then is met on the 64 confirmation seeds, with lostSaved 3
  against a minimum of 2. The margin is thin: residentDaysGain is 0.014, so
  the verdict rests on whole runs saved.
- **One bare night at the tip.** In the tip's playloop confirm, one fed run
  (50151) had a single bare-pantry night (maxHungryDays 1) and did not
  scatter. That seed is a confirmation seed, so it was not traced or tuned.

### The comment's concern, in the reference game

In 3766f83883, raids are drawn by the pantry: 3k+ kcal to raid, plus one
raider above 12k and above 24k. Routs there take the pantry.

| reference fed arm | raids per 10 days | plenty share of days | rout kcal per day |
|---|---|---|---|
| capable, screen | 0.903 to 1.057 | 0.746 to 0.914 | 472 to 706 |
| capable, confirm | 0.960 to 1.084 | 0.736 to 0.930 | 634 to 798 |
| playloop, screen | 1.127 to 1.229 | 0.726 to 0.860 | 321 to 457 |
| playloop, confirm | 1.087 to 1.235 | 0.725 to 0.831 | 319 to 433 |

In the reference game, the new floor:
- draws about 10-15% more raids per day;
- puts more days over the plenty line.

Fed Havens there still scatter: 14/64 capable and 39/64 playloop on confirm.
Raid routs empty the pantry after the arm stocks it. In the reference game
the arm cannot be famine-free without also undoing raids. At the tip, neither
effect shows.

## Famine losses in the `none` arm, reference against tip

All `none` scatterings had hungry resident-days.

| policy | seeds | ref (3766f83883) | tip (e24a0e5ce6) |
|---|---|---|---|
| capable | screen | 7/16 | 0/16 |
| capable | confirm | 38/64 | 3/64 |
| playloop | screen | 14/16 | 2/16 |
| playloop | confirm | 48/64 | 19/64 |

- **Fewer Havens scatter at the tip, but more people go hungry.** hungryShare
  rose: capable 0.089 to 0.135, playloop 0.099 to 0.224.
- **Raids and routs fell.** In the `none` arm, reference capable confirm
  averaged 6.8 raids, 4.4 routs and 32k kcal routed per run. At the tip,
  capable runs average about 1.7-1.8 raids, and raids now come from dens.
- **Likely merges (not bisected, nothing tuned):**
  - 77a1f8b934, raids through dens that breed and starving bands. It removed
    the pantry-drawn raids whose routs took the pantry.
  - The food merges since: c77592ffce (over-cap belly drains), 9053810c55
    (bigger bins compound), 1b35977a28 and 2f7f5a8287 (preserving), and the
    hunger-share tick.

## Other goals reading the fed arm

Only food-limits lists `fed` (scripts/goals.json arms). food-solution-power
filters `fed-arm` stock out of the none arm's intake and reads no fed runs.

## Files

- runs-summary.jsonl.gz holds every run above, slimmed to the fields used.
  Each row has `game` (tip-dev, tip, ref, tip-lead-goals-final) and
  `armName` (old/oldfed, new/fed, none).

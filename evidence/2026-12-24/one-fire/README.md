# One fire: before and after on 75801-75816 (w13, 2026-12-24)

Branch agent/w13-fire-disease (1b90785c0b) against its base lead/next
01b9d266fe, frozen copies of each (git archive), seeds 75801-75816, capable
and playloop, 120 days, `landing: 'varied'`. 64 runs, no failures. The same
observer for both roots: `firepanel.js <root> <seed> <policy> <days>`. Not
goal or confirm seeds; nothing tuned.

The observer counts, at every village-fire draw (pantryDraw with cook), the
pieces eaten that needed cooking and carried raw-food disease (no rawKcal),
their kcal, how many such draws still exposed the diner to the needs-cooking
risk, meal sicknesses with that note, the days such a piece sat in the
pantry, and what your own fire's cooking math would have added in kcal (read
only, never applied). Also person deaths, resident-days and wins.

## Result

| bot | root | must-cook pieces eaten | exposed draws | needs-cooking sickness | kcal your fire would add | meal sicknesses (any) | person deaths | resident-days | wins |
|---|---|---|---|---|---|---|---|---|---|
| capable | before | 0 | 0 | 0 | 0 | 7 | 19 | 21,865 | 1 |
| capable | after | 0 | 0 | 0 | 0 | 7 | 19 | 21,865 | 1 |
| playloop | before | 0 | 0 | 0 | 0 | 29 | 60 | 19,749 | 13 |
| playloop | after | 0 | 0 | 0 | 0 | 29 | 60 | 19,749 | 13 |

No must-cook piece with raw-food disease reached the pantry on any day of
any run, and every before record equals its after record. The calories gap
between the two fires is 0 kcal per run here.

## The observer is not blind

`firepanel-ctl.js` is the same observer plus a control on the first day:
one 6-piece must-cook plant with the needs-cooking risk is put in the pantry
and drawn once at the village fire (400 kcal). Seed 75801, playloop:

- before: 2 pieces counted, the diner exposed (`raw (it needed cooking)`),
  +24 kcal had it been your own fire;
- after: 2 pieces counted, no exposure, the same +24 kcal.

Left in the pantry without the forced draw, the control piece was given
away as aid to another village on day 6 (aidVillage), not eaten.

Files: `summary.txt`, `panel-75801-75816.json.gz` (one record per run),
the two observers. Raw output stays outside the repo.

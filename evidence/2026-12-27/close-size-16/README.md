# Hunt close danger from body size: paired 16 (w9 2026-12-27), terms

Terms committed before any run.

- Base: 19a9687028 (agent/w9-hunt-causes, queued as merge 227: the caused
  hunt wound, with threat = close-defense weight x catch difficulty).
- Candidate: 8998b57772 (agent/w9-close-size: threat = close-defense weight
  x the cube root of calories over one person's carry load, workFood.carry
  kg x kcalPerKg; the workFood.huntWound.difficulty table removed). The only
  differences between the arms are game.js huntDutyWoundWhy and
  characterGen.json workFood.huntWound (plus tests, mutants, census).
- Policies: playloop and capable, the same bot files in both arms
  (scripts/policies does not differ between the commits; each arm loads its
  own copy).
- Seeds: 92101-92116 (the lead's fresh seeds; not goal seeds 5001-5016 or
  confirm seeds 50101-50164), 130 days, landing 'varied', one harness per
  process, at most 3 processes, run from git archive copies of each commit.
- No factor is tuned on these seeds; the change adds no tuning number.

## Measures, per policy and arm

- resident-days (sum of living residents other than the bearer, per day);
- Havens lost: Game.villageLost only ("over-other", which includes Table
  endings, is counted separately and is not a loss);
- won;
- hunting wounds, health lost and hunting deaths, split by apex (regions.json
  fauna.predators of the active region) and other game, and by animal
  (the macaque, the case that prompted the change, called out);
- apex kills and other kills, hunt trips, and the hunters' kcal home;
- the causes on each wound (cornered, charged, rut, alone, tired, hurt).

## Reading

No pass mark: wins, losses or resident-days moving either way prompt
investigation, never a verdict. Expected direction (stated before running):
fewer wounds from small biters such as the macaque and honey badger, similar
or more from the largest game (buffalo, bison, warthog, moose); hunting
deaths should stay rare.

## Results (64 runs, no failures; summary.json.gz holds every run, runner.tgz the scripts)

Run 2026-12-27 06:14-07:12 from git archive copies (src, scripts,
index.html), 3 processes.

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| resident-days | 14,757 | 14,842 | 13,453 | 13,525 |
| Havens lost (villageLost) | 2 (92106, 92111) | 2 (92106, 92111) | 1 (92111) | 1 (92111) |
| won | 11 | 11 | 13 | 14 |
| hunt trips | 327 | 344 | 804 | 801 |
| hunters' kcal home | 368,194 | 354,051 | 1,314,972 | 1,484,774 |
| hunting wounds (apex / other) | 12 (4 / 8) | 13 (3 / 10) | 21 (0 / 21) | 52 (0 / 52) |
| health lost to hunting | 169 | 201 | 254 | 758 |
| hunting deaths | 0 | 0 | 0 | 0 |

Wounds by animal:
- capable A: amur tiger 3, honey badger 2, porcupine 2, rhesus macaque 2,
  warthog 1, vervet 1, bengal tiger 1. capable B: sika deer 8, amur tiger 3,
  warthog 1, vervet 1.
- playloop A: sika deer 13, african buffalo 4, porcupine 3, warthog 1.
  playloop B: sika deer 47, warthog 3, african buffalo 2.

## Reading

- As expected, small biters stop wounding: macaque 2 to 0, honey badger
  2 to 0, porcupine 5 to 0.
- Not expected in the terms: sika deer wound far more. Sika deer is 26,000
  kcal (more than one carry load), antlers 0.8, 'medium' to catch; its
  cornered threat goes from 0.70 to 1.09, above a lone competence-1 hunter's
  guard (0.75). Nearly all of it is one seed, 92109 (a sika deer region):
  playloop wounds 13 to 46, capable 0 to 8. Health lost to hunting in
  playloop rises 254 to 758, with no hunting deaths and no change in Havens
  lost.
- One ending moved: playloop 92106 (A not won, ended day 104; B won, day
  153). The other 15 playloop and all 16 capable seeds end the same way.
- In the runner's deathsByCause, 'hunted' counts animals killed by hunters
  (killCarry registerDeath), not people. Hunting deaths of people are
  counted from hurtVillager and are 0 in every arm.
- Data gaps carried forward: gila monster and cottonmouth (0 kcal) now read
  0 (venom is not modelled); bobcat and dhole have no closeDefense and get
  only the 'dangerous' floor 1.
- Open for the lead or Steve: should a cornered deer bigger than a carry
  load wound a lone hunter this often? Size now drives it; the existing
  lever is the deer's defense weight (antlers 0.8). Nothing was tuned on
  these seeds.

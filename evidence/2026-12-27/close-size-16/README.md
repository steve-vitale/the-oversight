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

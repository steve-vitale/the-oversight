# Caused hunt wound: paired 16 (w9 2026-12-27), terms

Terms committed before any run.

- Base: 416450f2e3 (w13 close-defense, with w9's closeDefense data fix and
  w13's venom fix).
- Candidate: ed6b34f7f5 (agent/w9-hunt-causes: the caused hunt wound,
  84577ea6f4, merged with 416450f2e3). The only difference between the arms
  is the wound rule and what it reads (game.js huntDutyWoundWhy, foodStore.js
  out.trailed/out.mate, characterGen.json workFood.huntWound, animals.json
  rutSeason on moose and red_deer).
- Policies: playloop and capable, the same bot files (scripts/policies from
  the candidate tree used for both arms' runner; each arm loads its own
  scripts/policies, which do not differ between the arms).
- Seeds: 90901-90916 (the lead's; not goal seeds 5001-5016 or confirm seeds
  50101-50164), 125 days, landing 'varied', one harness per process, run from
  git archive copies of each commit.
- Factors were chosen before any run (agent decisions) and are not tuned on
  these seeds.

## Measures, per policy and arm

- resident-days (sum of living residents other than the bearer, per day);
- Havens lost: Game.villageLost only ("over-other", which includes Table
  endings, is counted separately and is not a loss);
- hunting wounds, health lost and hunting deaths, split by apex kill
  (regions.json fauna.predators of the active region) and other game;
- apex kills and other kills, hunt trips, and the hunters' kcal home;
- the causes on each wound (cornered, charged, trailed, rut, alone, tired,
  hurt);
- hunts avoided by foresight, counted separately from wounds: this build has
  no foresight in the hunter's choice (w15's huntCost is not in either arm,
  it joins after this 16), so it is reported as not available, not as zero.

## Reading

No pass mark: wins or resident-days moving either way prompt investigation,
never a verdict. The design aim (evidence/2026-12-27/hunt-wound-causes) is
that hunts can now go wrong through readable causes, most at the apex and
alone, without emptying Haven.

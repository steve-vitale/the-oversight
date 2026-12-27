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

## Results (64 runs, no failures; summary.json.gz holds every run, runner.tgz the scripts)

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| resident-days | 18,424 | 18,791 | 15,321 | 15,920 |
| Havens lost (villageLost) | 0 | 1 (90916) | 0 | 0 |
| ended over-other (Table etc.) / survived | 16 / 0 | 14 / 1 | 15 / 1 | 15 / 1 |
| won | 10 | 10 | 15 | 15 |
| hunt trips | 780 | 715 | 759 | 812 |
| hunters' kcal home | 3,173,425 | 1,980,809 | 1,698,891 | 2,361,762 |
| apex kills / other kills | 60 / 399 | 22 / 379 | 31 / 350 | 56 / 353 |
| hunting wounds (apex / other) | 0 | 109 (23 / 86) | 0 | 146 (56 / 90) |
| health lost to hunting | 0 | 1,727 | 0 | 2,254 |
| hunting deaths | 0 | 0 | 0 | 0 |
| hunts avoided by foresight | n/a | n/a | n/a | n/a |

Causes on the wounds (a wound carries several):
- capable B: alone 108, cornered 99, trailed 96, tired 90, hurt 1;
- playloop B: alone 146, cornered 128, trailed 109, tired 62, hurt 1.
No charger-on-a-miss or rut wound came up.

Wounds by animal:
- capable B: rhesus macaque 43, nilgai 16, amur tiger 14, wild boar 11,
  bengal tiger 9, chital 4, dhole 4, and 2 each for goose, rat snake,
  mongoose and sika;
- playloop B: bengal tiger 56, rhesus macaque 34, nilgai 24, wild boar 13,
  and 1-5 for the rest.

Paired, resident-days B minus A per seed:
- capable: mean +22.9, 4 worse, 3 better, 9 identical;
- playloop: mean +37.4, 3 worse, 5 better, 8 identical.
Seeds with no hunting wound play out identically. Where a wound lands, the
run diverges, and the totals are carried by a few seeds:
- kcal home, capable: 90906 1.21M vs 0.66M (53 vs 8 apex kills) and 90907
  1.46M vs 0.32M;
- kcal home, playloop: 90901 0.77M vs 1.87M, a run 42 days longer.
The kcal movements are read as divergence, not as an effect of the rule.

## Reading (no verdict)

- The rule now wounds: 255 wounds in 1,527 trips, none fatal. Before, there
  were none in either the base or the earlier 16. Apex animals wound most
  per kill: playloop B had 56 apex wounds over 56 apex kills.
- **Investigate first: the one Haven lost**, capable 90916. B had 5 wounds
  (wild boar: cornered, alone, trailed, tired) and hunt trips fell from 103
  to 26. The Haven was lost on day 124; base ended at the Table on day 126.
  A chain of wounds, then fewer hunts, then hunger is plausible but not shown.
- **Finding: 'trailed' is nearly always on** (96 of 109 and 109 of 146
  wounds). Most hunts carry on an earlier day's progress (huntStalk), so in
  practice the factor is a constant x1.2, not a cause. The progress record
  means "they have been after this kind", not "this animal was struck". An
  agent proposal for the lead: drop it, or make it read only a real earlier
  strike.
- **Finding: the rhesus macaque is the most common wound** in capable (43).
  It has bite and medium difficulty: 0.7 x 1.25 cornered x 1.2 trailed is
  about 1.05, against guard x0.75 alone. That is because trailed is nearly
  always on and medium-grade hunters go out alone. If trailed goes, the
  macaque wounds only weak lone hunters.
- Foresight is not in either arm (w15's huntCost joins after this), so no
  avoidance can be counted.

## Follow-up (lead 2026-12-27): stalking is not a strike; 90916 traced; the macaque

### 1. 'trailed' removed (d453f442b0)

No villager hunt strikes an animal and leaves it alive, so there is no
wounded quarry for the cause to read. huntStalk is ordinary stalking
progress, so the cause is removed. Gap: when a struck-and-escaped quarry
exists, it may raise the threat.

Replay: only the seeds where B had wounds, candidate C = d453f442b0, same
runner (replay-and-trace.json.gz).

| | B (with trailed) | C (without) |
|---|---|---|
| capable, 7 seeds: wounds | 109 | 137 |
| playloop, 8 seeds: wounds | 146 | 76 |
| hunting deaths | 0 | 0 |
| Havens lost | 1 (cap 90916) | 0 |

Causes on C's wounds:
- capable: cornered 135, alone 134, tired 70, hurt 6, charged 1;
- playloop: alone 76, cornered 71, tired 55, charged 4.

Per-seed counts move both ways. A wound changes the run from then on, so
capable rising is divergence (90906 69, 90915 27), not a stronger rule.
- Rhesus macaque wounds: 43 to 2 (capable), 34 to 15 (playloop).
- Most C wounds come from bengal tiger, nilgai, wild boar, black bear and
  chital.

### 2. capable 90916, the lost Haven, traced day by day (trace.js)

**The chain "wounds, then fewer hunts, then hunger" is not what happened.**
- **The wounds.** All 5 in B went to one hunter, Pavel, on days 8-14 (boar,
  14-19 health each). He was alive at the end ("Pavel rests at Haven" on day
  123).
- **Hunting was not feeding Haven in either arm.** After day 15, hunting
  brought home 19,539 kcal in 95 trips in A and 2,376 in 17 trips in B. Haven
  ate what it gathered:
  - A: 2.58M kcal gathered and 0.16M fished;
  - B: 1.62M gathered and 0.20M fished.
- **The roster gap came from other causes.** B lost three residents on days
  32, 36 and 38 (gen_pf3290g, gen_l9d6jxw, diana_osei), none of them the
  wounded hunter. B ran with 6 people on days 38-80 where A had 9, so there
  were fewer gatherers.
- **B ran out of food.** Its pantry fell from day 75 and was empty on days
  117-118 and again from 122. The creek was fished out ("the water's fished
  out"). On days 122-124 B's trips brought in no food at all. Haven
  scattered at the end of day 124 (3/3 empty nights).
- **Other food was there but too little.** Gathering was the only real
  source at the end, about 9-13k kcal a day for 11 people. Preserved stores
  were 0-480 kcal.
- **A was on the same edge.** Its pantry was 172 kcal on day 108 and 0 on
  day 117, and a 50k-kcal inflow on day 121 carried it to the Table on day
  126.

So the loss is a late famine on a knife edge that both arms faced. It came
from a roster history that diverged after the early wounds, not from hunters
lost to boars. With 'trailed' removed (C), the same seed is not lost.

### 3. The rhesus macaque

- **closeDefense 'bite'.** It is in its own text only through the
  diseaseVector: "never let them bite". The codex speaks of bites as disease
  exposure, not as a close weapon. It passes the data test, but the support
  is thin.
- **difficulty 'medium'.** This is the hunt-hardness word: how hard it is to
  take (with fleeDifficulty 'medium', "the troop explodes in every
  direction"), the same as the vervet monkey. It is right for that use. It is
  the wrong scale for close danger: the wound threat multiplies
  closeDefense by difficulty, so a hard-to-catch 3,500-kcal monkey counts
  0.7, the same as a hard-to-catch dangerous animal would.
- Without 'trailed' its threat cornered is 0.875. It wounds only hunters
  out alone whose guard is under 1.17 (15 and 2 wounds in the replay).
- Agent proposal for the lead: base close danger on size (calories) or on a
  dedicated field, not on hunt difficulty. Alternatively, drop the
  macaque's 'bite' as unsupported by its codex. Not changed here.

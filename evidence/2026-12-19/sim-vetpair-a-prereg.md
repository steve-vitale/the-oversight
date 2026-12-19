# sim-vetpair-a — PREREG (frozen before sims)

Run fleshout-20261219T0442Z, Loop A, axis scale-onramp, arm
sim-vetpair-a. Base HEAD 66b77a526. CENSUS, measurement only,
ZERO src/js change expected; any src fix believed warranted is
documented as next blank, NOT landed (no flip this arm). Never
touch scripts/policies/competent.js shape section or
src/js/villager-objectives.js (Loop B territory).

Question (0315Z blank 1, sim-fullprice-a): WHY is the living
wave-4 veteran PAIR missing in ordinary play? Fullprice found
full priced/sat 1/8; defer5 veterans bar (2 living wave-4
killers) pinned standing at 199 for 98 seed-days, 98/98
veterans-short; tribute veterans-short 382d; lesser sat
d90–98 truncates the window. This arm decomposes pair supply
per seed: kills, distinct killers, kill days, killer survival,
scholar vs villager, pair coexistence, timing vs lesser
priced/sat.

Canon read: docs/CANON.md manifest, docs/MONSTER-WAVES.md
(wave 4 Mirror Draft standing>=100; wave 5 Producers
standing>=200 + wave-4 faced; readiness veterans demand
wave4:1 wave3+ killer, wave5:2 wave4+ killers — sim starting
points, Steve can overrule), docs/TABLE.md seat section via
grep (full/lesser), evidence/2026-12-19/sim-fullprice-a.md +
prereg fully, docs/MEASUREMENT.md §§9–15. No canon doc covers
"veteran pair supply" as such; the bar lives in code under
MONSTER-WAVES readiness + TABLE seat contract. No canon
invented.

## Code terms observed (read-only, enumerated from source)

Veteran for the wave-5 door / tribute: distinct `by` in
state.waveKillLog with w>=4 (wave-4+ kills, wave-5 kills also
count), killer ALIVE and on village roster, current scholar
counts (Steve RULED 2026-11-10; ladder.js countLivingVeterans,
standing.js livingVeteranIds(5) — same rule, roster check
both). Payable = non-scholar subset (tribute delivery pays 2
non-scholar). Pyrrhic kills count toward identity. Kill log
entry: {d, mid, w, by, via, trick}; `by` may be a non-roster
ally (e.g. other-village companion) — such kills never count
toward the pair. Readiness demand wave5 veterans=2
(standingCfg readyDemand). Deed w4 = distinct wave-4 types
faced (deedGateReady), separate from kills.

## Design

Fresh organic band 283101–283108. Freshness verified by
worker before prereg: whole-token grep `\b28310[1-8]\b` over
evidence preregs + evidence/**/*.md + scripts/*.js + docs/*.md
(git grep) = 0 hits; git ls-files filenames containing any
band seed = 0; convergence-tracker.md = 0 hits. No collision;
band stands.
Policy/driver: fullprice driver cloned verbatim (r378 policy,
ARM=B, MUSTER_HOLD=sitting, muster+march ON, STAGE_CAPSTONE
off, capstone delivery verb) + daily vetpair snapshot
(read-only, below). Shipped defaults: env -i run; flipped
stacks unset=ON, opt-ins unset=off, exactly fullprice pin
list, plus VETSHAPE deleted unset (living-veteran shape is
the shipped bar; VETSHAPE=1 would count dead killers) and
VETPAIR deleted unset (opt-in lever, not this census).
envState recorded per seed.
Horizon DAYCAP=140 death-aware (fullprice precedent; lesser
priced d29–46, sat d90–98 there — 140 contains pair window
with tail; never fixed 200). Pilot gate: 283101–283103 first
(driver clean, vetpair rows present, teleOnly 0, booksClose
or pop-zero), then 283104–283108. Pilot total = 8 seeds; no
confirm spend (census, classification completeness is the
metric; a confirm band is a next-run call).

Daily vetpair snapshot (new corpus file per seed, READ-ONLY):
day, scholarVid, roster [{vid,name,dead}] (name via existing
driver displayName read), livingVetIds = Game.livingVeteranIds(5),
livingVetCount, payableIds (livingVetIds minus scholarVid),
capstoneVeterans + payable (ladderCapstoneReady
military_tribute), readiness5Veterans
(waveCombatReadiness(5).veterans), seat, tableDone, rank,
deedW4, deedW5, unlockedWaveDerived (fullprice derivation),
popAlive. Plus existing corpus: fullprice daily, vetkill
(waveKillLog + scholarVidsByDay + finalRoster), deathcensus
(person deaths with name/cause), trust census, capture /
transcript / beats for sense test.
Neutrality: snapshot is pure reads (livingVeteranIds,
ladderCapstoneReady, waveCombatReadiness, roster/person reads
already used by fullprice census); it writes nothing to Game
state and consumes no RNG. Proof: det-gate — rerun pilot seed
283101 with VETPAIRCENSUS=0 (snapshot skipped, all else
identical) and require headline equality (end day, won, pop,
deaths, rank, seat, w>=4 kill count) vs recorder-on run.
Recorder-off corpus goes to a scratch EVIDIR, not committed.

## Frozen taxonomy (mutually exclusive, priority order)

Kill = waveKillLog entry w>=4. Roster killer = `by` non-null
and (on some daily roster snapshot or scholar on kill day).
Pair day = daily row livingVetCount>=2. Sat day = first
tableDone day. Per seed, first matching class wins:
1. pair-achieved — pair day exists on/before sat day (or any
   pair day if never sat).
2. window-truncated-by-lesser-sat — no pair by sat day, sat
   exists, and (first pair day after sat day OR second
   distinct roster killer's first kill after sat day).
3. wave4-never-unlocked — no kills, deedW4 faced 0,
   unlockedWaveDerived never >=4.
4. wave4-unlocked-never-faced — no kills, deedW4 0,
   unlocked >=4 on some day.
5. wave4-faced-no-kill — no kills, deedW4 >0.
6. kills-unattributed-or-nonroster-only — kills >0, distinct
   roster killers 0.
7. one-killer-only — distinct roster killers 1, kills by
   roster killers 1.
8. same-killer-repeat — distinct roster killers 1, roster
   kills >=2.
9. killers-died-before-pair — distinct roster killers >=2,
   never pair, and at second distinct killer's first kill no
   earlier roster killer was living-counted (dead, removed,
   or non-roster by then).
10. coexistence-not-counted — distinct >=2, earlier killer
    alive+roster at second kill, yet livingVetCount never
    >=2; classified ONLY with named reason from rows (e.g.
    scholar-succession identity, same-day death ordering);
    unexplained => unclassified.
Secondary tags (not classes): killer-died (per killer fate),
scholar-killer / villager-killer mix, sat-squeeze
(first-kill-to-sat days, lesser-priced-to-sat days),
village-lost, tribute-delivered, pair-payable-short
(pair achieved but payable <2).
Unclassified: missing vetpair/fullprice/vetkill rows, any
daily identity mismatch (livingVetCount != capstoneVeterans
or != readiness5Veterans), envState not all-unset, or class
10 without named reason.

## Bars

PRIMARY GO: 8/8 seeds classified, 0 unclassified, AND
dominant supply mechanism named with seed counts.
NO-GO: any unclassified seed; instrument gap named.
Guardrails: wall reported (national-ever/final rank, lesser+
full priced/sat, wins, wave4/5 fights+kills+faced, median
end day, people living, lost=deaths, exiled); teleOnly 0;
booksClose true except pop-zero village-lost; det-gate
headline equality; sense test — transcripts/captures read,
villager lines around kills/deaths quoted, robotic/repeated
flagged.
Panel §15: census has no treatment; identity panel
(before=after=census leg, medbehind-b/fullprice precedent),
attach compare .md; instrument, not judge. Never fake a
compare.
Telemetry: attempt verbatim vs scale-wall baseline on
per-seed trust JSONs; recorder refusal / corpus-shape LOUD
lines quoted and adjudicated; baseline NOT rolled.
Proof: scripts/test-sim-vetpair-a.js — classifier on staged
fixtures covering every class above + unclassified detection
+ identity mismatch. Metric-review section mandatory.

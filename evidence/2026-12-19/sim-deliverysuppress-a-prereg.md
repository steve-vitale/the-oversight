# sim-deliverysuppress-a — prereg (Loop A fleshout-20261219T0915Z, axis scale-onramp)

Frozen BEFORE corpus analysis. Census/diag arm: scripts + evidence
only, zero src/js change expected. No fresh sims unless committed
corpora lack a field named below; if so, name the field first.

## Question (feasttiming blank 2)

Why does early capstone (feast_embassy) delivery collapse wave
fighting and the national climb, replicated at two timings?
feastverb-a (delivery d19-41): wave-4 fights 13 vs 50 control,
wins 4/8 vs 8/8, national-ever 5/8 vs 7/8.
feasttiming-a (delivery d35-60 in 7/8): wave-4 fights 13 vs 96,
national-ever 5/8 vs 7/8, wins rescued 8/8 vs 7/8.
Canon: docs/CANON.md read; docs/TABLE.md + docs/SCALE.md are the
nearest canon (no feast/bundle/ladder canon doc in the manifest —
say so, do not invent). MEASUREMENT.md §§9-12, 14-15 read.

## Corpora (existing, committed; do not re-run what can be read)

- evidence/2026-12-19/sim-feastverb-a-corpus/{control,treatment}
  seeds 285101-285108, DAYCAP 120, ARM=B, MUSTER_HOLD=sitting.
- evidence/2026-12-19/sim-feasttiming-a-corpus/{control,treatment}
  seeds 288101-288108, same staging.
- Pilot analysis JSONs beside them for wall numbers.
Sibling feastgate band 292101-108 is NOT used. No new seeds
planned; any fresh band needs whole-token freshness verification
across ALL preregs first and a prereg amendment naming the
missing field.

## Candidate mechanisms (code trace first, then corpus test)

Delivery = Game.ladderDeliverCapstone('feast_embassy') in
src/js/table.js: writes pg.ladderCapstone/Day/Detail{bundleDay},
voices embassy + mercy lines, saves. Assembly (pre-delivery) =
feastBundleBuyOut/hostFeast writes feastLog bundle entry
(+4 ladder points per distinct bundleStage, ladder.js) and, for
buy-out, draws 8,000 kcal pantry. Driver delivery verb
(feastverb-driver-a.js): stage>=3 + ready capstone -> deliver
next dawn. Candidates:

- A. MERCY / tableActive state. tableActive() (table.js) holds
  from ANY capstone delivery until table phase 'done' — a village
  that delivers and never sits stays under sanctity indefinitely.
  Readers that could suppress fights/hunts/climb: villagerMonsterTick,
  resolvePatrol contact, monsterTurn contact, treeline/door
  re-engage, expeditionMonster gate (npc-triggers 'table_sits'),
  havenRaidTick + lingering gorge, favor outing/forage/water/
  company, win-plan hunt plans (deleted under tableActive),
  overtimeScaleFight. NOT gated (verify): scholar startCombat /
  tile-travel encounters, court/link verbs, hierarchy climb.
  Sub-channels: A1 ambient villager fights off; A2 win-plan hunts
  deleted; A3 raids/crises off (crises deed + raid fights stall);
  A4 secondary stall (no kills -> no veterans -> wave unlock /
  readiness stalls; no crises -> lesser/full deed stalls).
  Note: delivery does NOT set tableWaiting (verify in code +
  corpus rows) — 'tableWaiting suppression' as named in the
  predecessor blanks may be a mislabel for mercy/tableActive.
- B. +4 BUNDLE STANDING SHIFT. Assembly adds +4 counted ladder
  points (after track caps). Buy-out requires ladder stage>=3
  already and stage caps at 3, so B cannot raise stage at
  assembly in the buy-out path; test whether it ever (a) raises
  stage in served path, (b) holds stage 3 against later track
  decay (counted-without-bonus < 40 on later days), or (c) moves
  any deed/wave gate (deedGateReady/tableSeat read stage/peak,
  not counted directly). If none, B is dead as suppressor.
- C. DRAW / ASSEMBLY CHAOS. 8,000 kcal draw or feast draw
  diverting food/labor, or RNG/trajectory divergence from the
  extra verb. Test: pantry/pop/starvation post-assembly vs
  paired control; fight-rate change-point at assembly day vs
  delivery day (usually 1 day apart — if inseparable in corpus,
  say so and use control-arm delivered seeds + code readers to
  separate); pre-assembly paired identity check where fields allow.
- D. SOMETHING ELSE IN CODE. Enumerate every other reader of
  pg.ladderCapstone / ladderCapstoneDelivered / tableActive /
  tableWaiting in src/js + the sim policy/driver (competent.js
  read-only this arm; hierarchy.js read-only) that could suppress
  wave fighting, hunts, court trips, or the climb — including
  policy-side readers (capstone verbs stop after delivery;
  sit/wait decisions) and hierarchy.js's delivered read.
  Each reader classified: suppresses-fights / suppresses-climb /
  voicing-only / unrelated, with file:line.

## Corpus tests (per seed, both corpora, both legs)

For every seed-leg: assembly day/kind, delivery day/kind (any
capstone, control included), rank at delivery, national day,
final rank, sat/won, end day, pop, deaths.
Fight timelines anchored at treatment delivery day (paired
control anchored at same day): wildfights (villager field fights)
and ladderevents FIGHT rows, counts + per-10-days pre vs post,
by wave (w3/w4/w5 split); deed w1-w5 distinct + crisesN +
contestsN at delivery vs end (daily bundle/timing rows);
ladder stage/counted/bundleBonus at assembly, delivery, end.
Change-point read: does the fight-rate break sit at delivery,
before it (assembly), or neither (already-low pre-delivery)?
Control seeds that delivered any capstone (tribute/feast) are
the within-corpus contrast: same mercy state, later timing —
does their post-delivery fight rate also collapse, and were
deeds/climb already banked by then?

## Classification + GO bar (binding, §14)

Every treatment seed in both corpora (16) classified into
exactly one dominant-mechanism class (A1/A2/A3/A4/B/C/D/other/
no-suppression-observed) with seed-day counts; control delivered
seeds classified likewise as contrast. Completeness bar:
16/16 treatment seeds classified, 0 unclassified; any seed the
corpus cannot classify is named with the exact missing field.
GO = dominant mechanism named (one class covering >=12/16
treatment seeds, or A-family sub-channels jointly >=12/16 with
the split reported) supported by BOTH code-reader trace and
per-seed timeline counts. NO-GO / honest-unseparated = no class
reaches the bar; then evidence must carry the exact probe that
would separate candidates (spec only — e.g. delivery-delay
policy probe: assemble on FEASTVERB timing, withhold
ladderDeliverCapstone until w4-deed/national/sat-window, paired
identical seeds, primary = wave-4 fights + national-ever;
do NOT build it in competent.js this arm).
Wall numbers reported from corpora every run: national/table/
wins, wave 4-5 fights, median end day, per predecessor evidence
+ recomputed where corpus allows.
Sense test: transcripts around delivery read for village voice/
behavior (people vs robotic/static), incl. patrol/raid/hunt
lines post-delivery. Panel/telemetry: census arm, no before/
after sims — quote applicability honestly, do not fake a panel.
Metric review + ranked next blanks required in evidence.
Proof: scripts/test-*.js exercising the census classifier on
fixtures + corpus invariants. sim-findings lines proposed in
final report only; hidden_files not edited.

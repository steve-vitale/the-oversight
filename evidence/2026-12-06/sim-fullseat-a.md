# Full-seat conversion census — EVIDENCE (arm sim-fullseat-a)

Run: fleshout-20261206T0315Z (Loop A), axis scale-onramp.
Base master 1654de3fd; prereg 6511d9066 frozen before
corpus. DIAGNOSTIC ONLY, zero src/js. Fresh band
167101-167116 single leg x 120d death-aware win-truncated,
door substrate (DOORCHOICE=1 DOORPERSON=1, DOORVOICE/
DOORREACT default ON, WAITFULL/CAPFIRST OFF asserted =
sit-first), cloned doorreact driver +
scripts/fullseat-driver-20261206.js (daily census + sit-dawn
price snapshot) / fullseat-analyze-20261206.js. Pilot
167101-167108 extension rule MET (errors 0, sat 7/8,
residual 0) — confirm run, judged on full 16. Proof
scripts/test-sim-fullseat-a.js 14/14 pre-corpus (incl.
broken controls: unclassifiable lesser -> residual-other,
planted full -> full) and post-corpus. Panel §15 not run
per frozen prereg (pure diag, no before/after). Telemetry:
attempted vs scale-wall baseline — REFUSED
(recorder-corpus, exit 2, known); baseline NOT rolled.

## Verdict vs prereg (metric binding §14)
- **GATE: PASS.** Corpus 16/16, instrument errors 0,
  sat 13/16 (bar >=8).
- **PRIMARY: PASS.** Classification completeness 13/13
  lesser seats into named pillar classes (100%, bar
  >=90%), residual 0 (cap <=1), every sat seed has sit
  snapshot + offer day.
- **Answer: full seat 0/16 on this band** (prior bands
  2/16 — band variance, no regression claim from a
  single-leg diag). Lesser 13/13 sittings, wins 13/13.

## Blocker taxonomy (lesser denom 13, at sit dawn)
Primary (mutually exclusive pillars missing):
deed+capstone 11, capstone-only 2, ladder-only 0,
deed-only 0, all-three 0, residual-other 0.
**The ladder/standing pillar never blocks**: peak stage 3
on 13/13, national-counted at sit 49-87 against the 40
bar, standing shortfall 0 on every seed. Standing is not
the conversion problem; do not touch ladder thresholds
on this evidence.
Slot blockers (multi-label): **deed-slot:w5 11/13**
(wave-5 distinct faced 0 on 10, 1 on 1; bar is 2),
**capstone undelivered 13/13** (none-ready 6,
tribute-payable-short 4, ready-undelivered 3),
deed-slot:scale-national 4/13 (regional sitters, all
also w5+capstone-blocked — never binding alone),
deed-slot:w4 1, deed-slot:crises 1, contests/stage/food
0. Cross flags: national-never 4/13, sat-early-close
(D<=3) 10/13, far 3/13; distances [1,1,2,3x7,4,4,5].

## Why, in mechanism terms
1. **Wave-5 contact, not wave-5 unlock.** Wave 5 unlocked
   12/16, yet 10/13 lesser sitters had faced ZERO distinct
   wave-5 monsters by sit. The lesser seat was priced
   early (offer d33-58) and the sit waited on the day-90
   floor (sit d90-100, window median 52d): distance fell
   5-9 -> 1-5 across the window and deed units rose
   7-24, but w5 faced was 0 at offer on 13/13 and still
   0 at sit on 10/13. The long floor-wait is spent, just
   not on the one deed the full seat wants.
2. **Only one capstone road exists in practice.** Across
   all 16 seeds x all days: trade_charter ready-days 0,
   feast_embassy ready-days 0 — two of the three capstone
   deeds never once became deliverable. Military tribute
   is the only road, and its payable window (2 living
   non-scholar wave-4 veterans) rarely overlaps the deed
   gate: deed-ok days occurred on only 3 seeds, a
   deliverable capstone on 7, both on the same day on
   exactly 1 seed (167109, which then died d85 before
   the day-90 floor). At sit: 6 none-ready (veterans
   0-1 payable), 4 payable-short (scholar+1 split),
   3 ready-undelivered (tribute payable, but
   deliver-first only fires when the deed gate is
   already ok, and it wasn't).
3. National scale is third: 4 regional sitters, each
   already blocked twice over.

## Wall numbers (16 seeds, single leg)
National-ever 11/16 (297 national-days), regional 16/16,
lesser-ever 15/16, full-ever 0/16, sat 13/16 (13 lesser
+ 0 full, sit d90-100), wins 13/16 (beloved 7, feared 5,
witness 1), wave4 16/16, wave5 12/16, median gameDays
90, villages lost 2/16 (167103 d75, 167109 d85 — both
after a lesser offer, before the floor), vp deaths 108
pooled, starvation 2 pooled, all deaths 1,363. One
horizon truncation disclosed: 167111 survived to d120
national, seat none (wave-3 faced 1/3 and crises 2/3
short of even the lesser bar; living 7) — 120d did not
price it either way.

## Sense-test (3 lesser villages read end-to-end)
The audit names the true blockers aloud every time — no
silent pricing. 167108 (capstone-only, payable-short):
warm ESL teacher Grace Obi sat beloved d100, deed gate
fully ok (21/14/7/6/2 faced), National Standing, and the
ledger said only "no capstone deed delivered" — her
village had 2 living wave-4 veterans but only 1 payable
(she was the other), so the tribute could not be paid by
the person sitting. 167113 (capstone-only, none-ready):
withdrawn mushroom grower Zoltan Nagy walked the witness
door d90 with 3 wave-5 fought and deed ok; his payable
window had closed earlier (10 deliverable days, none
overlapping deed-ok), veterans 1/1 at sit. 167105
(ready-undelivered + national-never): warm housekeeper
Anna Powell, beloved d90, tribute payable 3/3 in hand,
blocked by 1-of-2 wave-5 faced and regional standing —
the audit named all three. In each story the village
looks like a winner that simply never assembled the
full-seat paperwork: the people, the standing, and the
door were all there.

## Village assessment
Who thrived: 13/16 sat and won, 11/16 national, standing
maxed everywhere. Who died: 2 villages with a lesser
offer in hand died waiting for day 90; 1 national village
never priced a seat at all in 120d. The blank documented
(not filled — diag): conversion is blocked by wave-5
faced contact during a 52-day median floor-wait plus a
capstone system with one live road whose payment window
misses the deed gate. Nothing here says villages are too
weak, too poor, or too low-standing for the full seat.

## Named next levers, ranked by blocker counts
1. **Wave-5 seek/contact in the offer->sit window**
   (11/13): first a supply-vs-contact diagnostic (are
   wave-5 monsters present but unfought during the
   floor-wait, or absent?), then a hunt-what-you-heard
   drive for villages holding a lesser offer. This is
   the binding slot.
2. **Capstone roads + delivery timing** (13/13): make
   charter/feast reachable at all (0 ready-days is a
   dead-road finding), and/or deliver-when-payable
   independent of deed-ok (3 ready-undelivered + disjoint
   windows; capstone-first under WAITFULL was
   concept-dead, but that substrate waited past the
   floor — the sit-first floor-wait window is a
   different, longer runway). Scholar-payable split
   (4/13) remains the known steve-call.
3. National conversion for regional sitters (4/13) —
   real but never binding alone; third.
Recommendation only; no build in this arm.

## Findings for coordinator
- [open] 2026-12-06 — table/fullseat — conversion census
  (sim-fullseat-a): full 0/16, lesser 13/13 classified
  (deed+capstone 11, capstone-only 2, residual 0);
  ladder/standing never blocks (nc 49-87 vs 40);
  w5-faced slot 11/13, capstone undelivered 13/13,
  charter/feast capstones 0 ready-days in 16 seeds;
  offer d33-58 -> sit d90-100 floor-wait median 52d not
  spent on wave-5 contact. Next: w5 supply-vs-contact
  diag, then capstone roads/delivery timing.

## Metric review (§14)
Metrics held, with one honest caveat: pillar taxonomy is
exhaustive by construction, so 100% completeness partly
proves the instrument, not the world — the information
is in the slot counts, distances, and window deltas,
which is where the verdict actually rests. Standing
shortfall was a dead metric (0 on 13/13; ladder distance
term never fired) — drop it next census, replace with
capstone-kind ready-days (which found the dead roads).
"Offer day" = seat first priced (d33-58), weeks before
the table announces at the day-90 floor; call the window
what it is — floor-wait — in future preregs. Convergence:
converging — lesser conversion is routine; full-seat
conversion is now named (w5 contact + capstone), not
converged.

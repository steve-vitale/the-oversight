# ASKSWEEP+ASKGATE flip re-test, screen-first — EVIDENCE (arm sim-askscreen-a)

Run fleshout-20261219T0015Z Loop A, axis scale-onramp;
adopting-finish by fleshout-20261219T0215Z after the
original worker died post-corpus, pre-evidence/commit
(no sims re-run, extension not spent, nothing flipped).
Base 24099304a, prereg 0350e6128 (FROZEN), instruments
ec1eb4768 (hashes pre-rebase; branch rebased onto
master 1a85d94c8 capflip merge, proof 17/17 re-run
green post-rebase, worktree clean). Canon read: docs/CANON.md — no canon doc
covers dawn-ask launch gates by name (prereg records
this). Pool 276101-276148, competent, 150d death-aware.
Corpus verified complete against prereg on adoption:
60 perseed files = 48 screen control + 8 pilot
treatment + 2 equiv + 2 gatealone; summaries + panel
compare parse; flags exact in every file (control
ASKSWEEP/ASKGATE=0, treatment =1/=1, equiv census=0,
gatealone 0/1; CAPSPEND=CAPRESERVE=CAPDAMP=0 pinned
all 60, isolating sibling capflip); instrumentErrors
0; identity equiv+gatealone whole-file exact on
276102/276106 modulo leg/flags/anchor (+census equiv).
Proof scripts/test-sim-askscreen-a.js re-run 17/17.
Telemetry vs scale-wall baseline attempted verbatim
on 'evidence/2026-12-18/perseed-askscreen-a/*treatment*'
— output verbatim: "telemetry-check: refusing
recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder
rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline
here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." Exit 2, baseline
NOT rolled. ZERO src change; stack stays opt-in.

## Screen: incidence + organic pool wall (organic)

Selected 19/48 (39.6%, near prereg's ~42% pricing):
276102/106/107/112/113/118/119/122/123/124/125/126/
131/136/141/144/145/147/148; never-launch 26/48.
Organic pool wall (shipped defaults, CAP pins =0):
national 38/48, sat 46/48 (full 12, lesser 34),
wins 46/48, wave4 48/48, wave5 33/48, median 93d,
lost 2 (276105/276142, also the only non-wins),
people 273 (5.69/village; monster 79, the wild 41,
a stranger 17, alien 15, wound 14, thirst 13,
ambush 12, sickness 11), starvation 9, asks 43,
launches 28, contacts 24 (directed 25, blind 3).
Binding dawns 1137, blocked 1109: no-initiator 676,
stage-blocked 293, pool-none 60, heard-none 17.
Ordinary villages mostly win and sit; full (12/48)
and wave5 (33/48) are the thin terms, not survival.

## Paired pilot wall (screened, NOT organic rates)

First-8 selected, control -> treatment. By
construction control launches 0, never-launch 8:
wins 8=8, national 7=7, sat 8=8 (full 0=0, lesser
8=8), wave4 8=8, wave5 4->5, median 91->90d,
lost 0=0, people 28->24, starvation 0=0, asks
1->7, launches 0->5, contacts 0->5 (directed 5,
blind 0), gate open 149d / blocked 60d, sweep
tries 152, sweep-seat launches 4/5. Blocked-dawn
deepest treatment: no-initiator 70, askgate-closed
51, pool-none 27, stage-blocked 27, heard-none 23
(share of blocked 4.8%->10.7%).

## Verdict vs frozen bars: PILOT NO-GO, killed-at-pilot

- gate/identity exact: PASS;
- launches 0->5, bar >= +3: PASS;
- never-launch 8->6, bar <= 5 (-3): FAIL — sole miss;
- people 28->24, PRIMARY bar <= ceil(28x1.10)=31:
  PASS (-0.8 people per launch gained);
- wins/national/sat/full/wave5 each >= control-1:
  PASS (8/7/8/0 flat, wave5 +1);
- lost 0=0 (bar <= +1), median 90 >= 86: PASS;
- heavy-contact-lost verbatim: none (max treatment
  contacts 4 on 276119, won): PASS.
Extension to pooled 16 NOT spent (§14: pilot miss is
a miss, no re-scoring), even though selected 19 >= 16
would have funded it on a GO. No flip earned.

## Conversions (2) and residuals (6), seed by seed

Conversions are only 2 villages; the 5 launches are
concentrated, which is exactly why launches passed
and never-launch failed:
- 276102, the one need-conversion: 1 directed launch
  (sweep tries 35, sweep-seat 0 — veto-lift/ordinary
  ask, gate open 25d), contacts 1, wave5 0->1,
  B1-readiness-held -> A-unlocked, vets 1->2ever,
  people 3->2, days 99->90, still lesser.
- 276119, redundant repeats: 4 sweep-seat launches/
  contacts (tries 63), but control already had
  vets2ever + wave5 + national; binding dawns
  16->41, people 5->2, full still 0. Launches
  without a readiness need.
Residual never-launch treatment seeds (6, not 2 —
2 is the conversion count): three already blooded
past need, three with true unmet need.
- 276106: no-initiator 10, pool-none 7, heard-none
  5, askgate-closed 7; already vets2ever/wave5.
- 276107: active-pair-other 8, pool-none 6,
  askgate-closed 6; ordinary ask d46 stood down
  d70; already vets2ever/wave5.
- 276113: askgate-closed 6 dawns, pool-none 3,
  binding only 11; vets max 5, wave5 yes, national
  NO (diplomacy 0 at max) — wrong blank entirely.
- 276112 (true need): no-initiator 22, heard-none
  16, askgate-closed 7, gate open 38d, tries 16,
  asks 0; vets 1, wave5 no, B1-held. Heard supply
  binds after the gate opens.
- 276118 (true need): no-initiator 15/15, census
  null both legs, treatment byte-identical to
  control modulo flags/leg — gate/sweep never
  engaged (tries 0, open 0) despite max-consecutive
  binding 14 selecting it; vets 1, wave5 no, B1.
  Selection predicts gate-would-open; no initiator
  ever reaches the sweep code.
- 276122 (true need): askgate-closed 7 of 11
  binding dawns, gate open 3d, tries 1; vets 0,
  C-w4-never-faced, wave5 no. The 7-day wait ate
  most of a short binding window.

## Panel (§15, instrument not judge)

Competent pilot 8, LAUNCHCENSUS=0 both, ASKSWEEP+
ASKGATE declared, CAP pins in substrate (compare
.md/.json + panel.json.gz pair attached):
review_required, flat — win/national/sitting
1/0.75/1 both legs, player deaths/run 1.5->1.125,
village deaths/run 97.875->96, named-class access
0.5=0.5, all no_material_signal. Panel agrees wall
flat, cost nil-to-negative; prereg bars judge NO-GO
on conversion breadth, not safety.

## Sense test

Ask voices truthful to veteran count: 276102 d53
Bongani to Carlos, "Nobody living has blooded a
fourth-draft beast, and the fifth wants two. Start
it with me — geared, three strong... Somebody has
to be first." (d59 Carlos: "We have the standing
and none of the blood"); 276119 d59 Emma to Kibe,
"You're the only one of us blooded on the fourth
draft, and the fifth wants two alive at once."
Sign/trick voices are per-person honest: same sign
d53, Carlos "We know its trick. Three strong, on
purpose" while James/Bongani say "We don't know
its trick yet"; 276119 voices name the sign source
("where Rafael said it would be", later Teresa,
later Kibe himself). No voice claimed unknown
sign/trick. Robotic tells unchanged: Emma d59 and
Amina d68 deliver the identical ask template to
Kibe; standdown self-reference third person
(276102 d87 Carlos, 276107 d70 Kowhai). Gate adds
no voice.

## Village assessment + reachability

Screened villages all win and sit lesser both legs
(8/8), national 7/8 (276113 the exception, on
diplomacy not blood), full 0/8 both — the screened
blank is full-seat conversion, and the stack does
not fill it. Who died: 3.5->3.0 people/village
pilot (monster/wild/ambush first both legs),
starvation 0; organic pool 5.69/village, lost
2/48. Reachability verdict: wave4 universal,
wave5 33/48 organic and 5/8 screened-treatment,
national 38/48, table/wins 46/48, full 12/48
organic but 0/8 screened — content reachable,
full thin, and launch supply is not its binding
term on this pool. Blank NOT filled: flip unearned
— 2/8 screened conversions (1 need, 1 redundant)
vs askgate's retrospective 5/8 screened rate.
Blanks exposed: selection selects binding, not
need (3/6 residuals already vets>=2; 276113's
blank is diplomacy); no-initiator villages where
the sweep never engages (276118); heard-none
supply after gate-open (276112).

## Metric review (§14)

Launches and never-launch diverged exactly as a
concentration warning: +5 launches on 2 villages
passed one bar while -2 never-launch failed the
other — conversion breadth, not launch count, is
the flip-relevant quantity, and the paired bars
caught it. People-per-launch-gained (-0.8) is
meaningless when launches are repeats on a village
that needed none. The selection rule (never-launch
+ binding>=8 + heard/pool) does not select need:
half the pilot already had 2+ veterans or a
non-blood blank, so the screened denominator
overstates addressable villages; a successor prereg
should add vets<2 during the binding stretch (and
exclude wave5-released/diplomacy-bound) rather than
re-scoring this run. Heard-none share-of-blocked
(10.7%) remains the honest read vs absolute dawns.
Convergence state: killed-at-pilot (axis not
converged — full 0/8 screened, 12/48 organic;
stack stays opt-in).

## Kill class + next blanks (findings for coordinator)

§14a: substrate/selection-thin, not CONCEPT-DEAD:
mechanism fired (gate open 149d, sweep launches 4,
one clean need-conversion, guardrails all pass,
people down), but screened-addressable != need-
addressable on this pool, so conversion breadth
(2/8) could not clear -3. Askgate pooled GO stands;
flip remains unearned on screened evidence too.
- [open] 2026-12-18 — scale-onramp — askscreen
  pilot NO-GO killed-at-pilot: launches 0->5 pass,
  never-launch 8->6 sole bar miss (-3 frozen),
  people 28->24, wall flat, extension unspent, no
  flip; conversions 276102 (need) + 276119
  (redundant repeats), residuals 276106/107/113
  already-blooded + 276112/118/122 true need
  (sim-askscreen-a).
- [open] 2026-12-18 — scale-onramp — selection
  rule selects binding not need: 3/6 residuals
  vets>=2, 276113 diplomacy-bound; successor
  screen should require vets<2 in binding stretch
  before any flip re-test (sim-askscreen-a).
- [open] 2026-12-18 — scale-onramp — 276118:
  selected (binding max-consec 14) yet census null
  and treatment identical to control; no initiator
  reaches sweep code — price initiator/plan-holder
  supply, not gate timing (sim-askscreen-a).
- [open] 2026-12-18 — scale-onramp — heard-none
  after gate-open binds true-need 276112 (16
  dawns, gate open 38d, asks 0); heard supply
  carried from launchsupply (sim-askscreen-a).
- [open] 2026-12-18 — scale-onramp — full-seat
  conversion downstream of contacts carried:
  screened full 0/8 both legs, contacts 0->5
  (sim-askscreen-a).
Next blank recommendation: need-screened re-test
(vets<2-in-binding selection) only if a flip is
still wanted; otherwise initiator supply (276118
class) + heard-none (276112 class) are the binding
terms, ahead of gate timing.

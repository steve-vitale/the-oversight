# Sole-shortfall capstone delivery actor (SOLESHORT) — EVIDENCE (arm sim-soleshort-a)

Run: fleshout-20261211T2115Z Loop A, axis scale-onramp.
Prereg e1dd5b6df frozen before build/corpus; build
e7aab245f. Policy-only (zero src/js): SOLESHORT=1 verb in
scripts/policies/competent.js delivers first deliverable
capstone only in the audited sole-shortfall window (seat
lesser, preview not ready, ladder peak >= 3, deed terms
waves/contests/crises/stageOk/foodDeeds all met, scale
free); unset/=0 zero reads, exact old. Paired pilot
186101-186108 x 120d death-aware win-truncated, capdeliver
substrate exactly (DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT/CAPVOICE default ON, WAITFULL/CAPFIRST
OFF, CAPDELIVER=0 both legs, asserted), control
SOLESHORT=0 / armed =1, cloned capdeliver driver/analyzer.
Proof scripts/test-sim-soleshort-a.js 11/11 pre- and
post-corpus. Extension rule NOT met — no confirm spend.
Telemetry: attempted vs scale-wall — REFUSED
recorder-corpus (exit 2, known); baseline NOT rolled.
One runtime restart killed armed 186108 mid-sweep;
resumed that seed only, files verified on disk.

## Verdict vs prereg (metric binding §14): NO-GO at pilot, mechanism-frequency miss
- GATE PASS: corpus 8/8 both legs, errors 0, control
  sat 8/8 (bar >= 5).
- PRIMARY PASS: full-ever armed 1 vs control 0 (bar
  control+1). The one conversion is exactly the designed
  case (below).
- MECHANISM FAIL: in-window deliveries armed 1 (bar
  >= 2). Window+deliverable co-occurred on only 1/8
  control seeds this band (186102, 13 census days);
  predecessor band census suggested 3/8. The bar was
  unreachable on this band regardless of actor behavior.
- GUARDRAILS ALL PASS, incl. the drain bar: wave-5 faced
  pooled armed 5 = control 5 (bar >= control-1) — no
  CAPDELIVER-style drain; sat 8=8, wins 8=8, lost 0=0,
  starvation 0=0, veterans-at-sit pooled armed 8 vs
  control 10 (floor 6; raw drop = exactly the 2-veteran
  price), voice silent deliveries 0.
- Extension NOT run (prereg: primary + mechanism +
  guardrails all required). Enablement: NO default flip.
  SOLESHORT stays opt-in (=1 only); CAPDELIVER unchanged
  opt-in. Convergence: killed-at-pilot as a default-flip
  candidate. §14a taxonomy: NOT concept-dead — the sole
  staged case converted with zero drain; the miss is
  mechanism frequency/pool size on an 8-seed pilot
  (metric/pool sizing), so the arm returns to the queue
  only as a pooled-first design, never a re-score of
  this pilot.

## Why, in mechanism terms
186102 is the payable-window case CAPFIRST named and
CAPDELIVER mistimed: deed fully ok by d72 (waves
19/10/7/3/2, national, peak 3), tribute payable exactly
2, preview not ready (floor-wait). Armed delivered d72;
Peyton and Mateo left; mercy held to the floor; sat FULL
d90, w5 faced 3. Control twin: CAPVOICE d64 named the
same pair deliverable, nobody delivered, payable decayed
2 -> 1 by d86 (scholar-split: readiness counts the
scholar, delivery pays 2 non-scholar veterans), and at
the d96 sit dawn deed was still ok but payable 1, so
sit-first could not deliver and sat lesser. Delivering
after the wave deed was banked cost no faced (3 = 3 on
the seed; 5 = 5 pooled) — the predecessor's drain does
not recur when delivery waits for sole-shortfall. The
binding constraint on this actor is opportunity
frequency: waves deed (w5 >= 2 distinct) held on only
1/8 seeds, and window+deliverable+peak>=3 together are
rarer than the predecessor band suggested. Scale-
remaining sub-window (capstone+scale) never fired this
band; untested, not disproven. Non-delivered armed seeds
7/8 are identical trajectories to control (deaths, sit,
gameDays) — verb touches nothing outside the window.
Classes armed: full 1, ready-but-undelivered 1 (186104,
waves unmet w5=1 — correctly not delivered),
payable-short 2, never-ready 4. Charter/feast roads
absent again (tribute-or-nothing).

## Wall numbers (pilot 8, both legs)
Control: national 6/8, regional 8/8, lesser-ever 8/8,
full-ever 0/8, sat 8/8 (8 lesser, sit d90-98), wins 8/8,
wave4 8/8, wave5-unlocked 5/8, w5 faced pooled 5
(3 seeds), median gameDays 92, lost 0, vp deaths 37,
starvation 0, deliveries 0. Armed: national 6/8,
regional 8/8, lesser-ever 8/8, full-ever 1/8, sat 8/8
(7 lesser + 1 full, sit d90-98), wins 8/8, wave4 8/8,
wave5-unlocked 5/8, w5 faced pooled 5 (3 seeds), median
91, lost 0, vp deaths 36, starvation 0, deliveries 1
(military_tribute d72, strict-sole, pre-sit; charter 0,
feast 0). Death causes pooled top both legs: expedition,
villager combat, combat (full split in
soleshort-pilot-summary.json). Ordinary-play read: full
seat remains rare (0/8 control, 1/8 armed on this band);
this actor converts the rare sole-shortfall case without
drain but does not move the wall at pilot scale.

## Sense-test (delivery voice, verbatim)
186102 d72: "◈ THE TRIBUTE — Peyton and Mateo walk out
of Haven in the table's service, two fighters the galaxy
asked for by name. The village is smaller tonight. The
seat is open." + mercy line "◈ THE TABLE — between now
and the seat, the world holds its breath. The wild can
still take your food — but it cannot take your people."
"The seat is open" is truthful here (deed ok at
delivery, strict-sole) — unlike the early-delivery case
where the honest clause is "still waits on the deeds".
Control twin's arc reads like people too: d64 Farid
Ahmed names Peyton Robles and Mateo Alvarez as the pair
who would leave; d86 Candra Firmansyah: "1 of 2 payable,
short by 1. Almost is not delivered. The count that
calls it ready includes you, and you cannot be the one
who leaves." Nobody acts on either line in control —
the blank this actor fills, at the one moment filling
it is safe. No silent delivery, no false claim.

## Village assessment
Who thrived: everyone sat and won both legs; armed
186102 took the full seat. Who paid: Peyton and Mateo
walked out d72 armed and their village lost nothing
measurable for it (faced, wins, deaths all held). Blank
filled: a delivery actor that waits until only capstone
(or capstone+scale) remains exists, is proof-tested, and
converted its one staged case. Blank documented: the
window is rare (~1/8 seeds here) because the waves deed
itself is rare — w5 >= 2 distinct faced is the upstream
binding term, not delivery timing. Reachability:
capstone roads unchanged (tribute live, charter/feast
absent); full-seat chain closes when delivery is late
AND payable has not decayed.

## Panel / instrument note
§15 panel (competent, pilot 8 seeds, 120d, substrate
env, before SOLESHORT=0 after =1, intervention SOLESHORT
declared): decision review_required; win/entry/sitting/
national paired delta 0; village deaths -1.125/run armed
(mercy window on the one delivered seed); no
regression_watch rows (20 no_material_signal, rest
descriptive/insufficient/not_observed). Panel has no
full-vs-lesser metric, so it cannot see this arm's
primary; bars above are judge
(soleshort-panel-compare.md).
Instrument notes: analyzer mechanism reads the delivery
before-snapshot (deed terms/peak/preview), not census
days — no post-delivery census blind spot. Driver ms
field is clock-skew garbage under load (negative values);
not used in any bar.

## Findings for coordinator (verbatim)
- [open] 2026-12-11 — table/capstone — SOLESHORT NO-GO
  at pilot (sim-soleshort-a): sole-shortfall delivery,
  pilot 186101-108: primary PASS full-ever armed 1 vs
  control 0 (186102 delivered d72 strict-sole, sat full
  d90; control payable decayed 2->1, sat lesser d96
  deed-ok), drain guardrail PASS w5 faced 5=5, but
  mechanism 1 < bar 2 (window+deliverable on 1/8 seeds
  this band vs 3/8 predecessor census) — extension not
  run, opt-in stays, no flip. Not concept-dead: returns
  only as pooled-first design; scale-remaining
  sub-window untested.
- [open] 2026-12-11 — table/capstone — waves deed
  (w5>=2 distinct faced) held on 1/8 seeds this band and
  gates every late-delivery actor's opportunity pool;
  delivery timing is solved-ish, deed frequency is the
  upstream term.

## Metric review (§14)
Metrics held; no re-score. The mechanism bar (>=2/8)
was sized from the predecessor band's 3/8 window census
and this band's pool was 1/8 — pool variance across
bands is the lesson: mechanism-frequency bars at pilot
n=8 need either a pooled-first design (16 seeds up
front, mechanism bar as rate) or a bar of >=1 with the
primary carrying the verdict. Primary full-ever +1 at
n=8 remains luck-heavy in general; here the paired
twin (same seed, payable decay named in-world) makes
the single conversion mechanism-readable, not just a
count. Faced guardrail did its job (5=5 vs predecessor
2 vs 8): the sole-shortfall gate is what removed the
drain, as designed.

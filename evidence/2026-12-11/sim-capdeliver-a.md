# Capstone delivery actor during floor-wait (CAPDELIVER) — EVIDENCE (arm sim-capdeliver-a)

Run: fleshout-20261211T1915Z, axis scale-onramp.
Prereg 9ebc555f8 frozen before corpus; build c003fad32.
Policy-only (zero src/js): CAPDELIVER=1 verb in
scripts/policies/competent.js delivers first deliverable
capstone on any lesser-offer floor-wait dawn, not gated
on deed-ok; unset/=0 zero reads, exact old sit-first.
Paired pilot 182101-182108 x 120d death-aware
win-truncated, door substrate (DOORCHOICE=1
DOORPERSON=1, DOORVOICE/DOORREACT/CAPVOICE default ON,
WAITFULL/CAPFIRST OFF asserted), control CAPDELIVER=0 /
armed =1, cloned capvoice driver. Proof
scripts/test-sim-capdeliver-a.js 11/11 pre-corpus.
Extension rule NOT met — no confirm spend. Telemetry:
attempted vs scale-wall — REFUSED recorder-corpus
(exit 2, known); baseline NOT rolled.

## Verdict vs prereg (metric binding §14): NO-GO, drain named
- GATE PASS: corpus 8/8 both legs, errors 0, control
  sat 8/8 (bar >=5).
- PRIMARY FAIL: full-ever armed 0 vs control 2 (bar
  control+1). Mechanism PASS: 4 armed sitters delivered
  before sit dawn (bar >=2) — the verb fires exactly as
  designed; the outcome moves the wrong way.
- GUARDRAIL FAIL (the drain): wave-5 faced pooled armed
  2 vs control 8 (bar >= control-1). Every delivered
  seed lost wave-5 faced vs its control twin: 182101
  2->0, 182103 2->1, 182104 1->0, 182107 3->1. Both
  control full seats (182103, 182107) became lesser
  armed; no armed seed gained full.
- Other guardrails PASS: sat 8=8, wins 8=8, lost 0=0,
  starvation armed 1 vs control 4, veterans-at-sit
  pooled armed 4 vs control 10 (floor 0 after price:
  4 tribute deliveries x2; raw drop = price + lost
  banking), voice silent deliveries 0.
- Enablement: NO default flip. CAPDELIVER stays opt-in
  (=1 only). Convergence: killed-at-pilot (concept:
  deliver-as-soon-as-deliverable; the actor mechanism
  works, the timing is wrong — see below).

## Why, in mechanism terms
Early delivery pays BOTH costs at once for the whole
remaining floor-wait (19-33 days here): (1) the two
blooded veterans leave — the party that banks wave-5
deeds is smaller; (2) delivery opens the mercy window
(tableActive from delivery: ambient killing pressure
suspended) — and ambient/roaming contact is apparently
where much wave-5 facing comes from on this substrate,
so the village is protected out of its own deeds.
182101 is the pure case: delivered d57, sat lesser d90
with ledger wanting "only 0 of 2 wave-5 faced" +
regional standing; control twin faced 2 and wanted
only scale. D at sit armed delivered seeds 1-3 (waves
term only) vs control twins 0-1. The capstone term is
zeroed by delivery on all 4 — paperwork done, war
deeds starved. Delivering LATE (deed-ok dawn, current
sit-first) pays both costs after the deeds are banked,
which is why control converts. The census blank was
real (deed in hand, nobody delivers) but filling it
naively is worse than the blank: the right actor, if
any, delivers when the remaining shortfall is ONLY
capstone (or near sit), not as soon as deliverable.
That is a different arm (deliver-when-only-capstone-
remains), not a retune of this one.

## Wall numbers (pilot 8, both legs)
Control: national 6/8, regional 8/8, lesser-ever 8/8,
full-ever 2/8, sat 8/8 (6 lesser + 2 full, sit d90-98),
wins 8/8, wave4 8/8, wave5-unlocked 5/8, w5 faced
pooled 8 (4 seeds), median gameDays 90, lost 0, vp
deaths 49, starvation 4, deliveries 2 (both tribute,
both sit-dawn deed-ok). Armed: national 6/8, regional
8/8, lesser-ever 8/8, full-ever 0/8, sat 8/8 (8 lesser),
wins 8/8, wave4 8/8, wave5-unlocked 5/8, w5 faced
pooled 2 (2 seeds), median 90, lost 0, vp deaths 44,
starvation 1, deliveries 4 (all military_tribute,
d57/60/71/69, all deed-not-ok, all pre-sit; charter 0,
feast 0 — tribute-or-nothing again). Death causes
pooled top both legs: expedition, villager combat,
combat (full split in capdeliver-pilot-summary.json).
Non-delivered armed seeds (182102/105/106/108) are
byte-identical trajectories to control (same deaths,
same seat) — verb touches nothing until deliverable.
Classes armed: capstone-delivered 4, never-ready 3,
payable-short 1 (scholar split, untouched).

## Sense-test (delivery voice, verbatim)
The chain reads like people, same dawn: 182107 d69
CAPVOICE "◈ THE CAPSTONE DEED — Asantewaa Quist:
'Paperwork, but ours: the capstone deed — the military
tribute — deliverable now, from Haven, whenever we
choose. Giulia Bianchi and Asantewaa Quist would be the
two who leave...'" then "◈ THE TRIBUTE — Giulia and
Asantewaa walk out of Haven in the table's service, two
fighters the galaxy asked for by name. The village is
smaller tonight. The deed is done — the seat still
waits on the deeds." + mercy line. Speaker names
herself in the pair and then actually leaves — truthful
and a little devastating. 182104 shows the arc: d64
short-by-1 voice (scholar split named), d71 deliverable
voice + delivery. No silent delivery, no false seat
claim; the honest seat clause ("still waits on the
deeds") is doing real work. The one false note is
structural, not verbal: nobody in-world connects "we
delivered early" to "the wild went quiet and the deeds
stopped" — the mercy line promises safety without
naming the deed cost. If early delivery ever ships for
humans, that trade deserves a voice (backlog).

## Village assessment
Who thrived: everyone sat and won both legs; control
182103/182107 took full seats. Who paid: 8 named
veterans walked out early armed (Nino/Sanjay,
Dipa/Mia, Jorge/Meera, Giulia/Asantewaa) and their
villages faced fewer wave-5 monsters for it. Blank
filled: the delivery actor exists and works (opt-in).
Blank documented: as-soon-as-deliverable is the wrong
trigger — mercy window + veteran drain starve the
wave-5 deed, the actual binding term (waves 26 of D
in census; capstone 9). Reachability: capstone roads
unchanged (tribute live, charter/feast absent);
full-seat chain closes only when delivery is late.

## Panel / instrument note
§15 panel (competent, pilot 8 seeds, 120d, substrate
env, before CAPDELIVER=0 after =1, intervention
CAPDELIVER declared): decision review_required;
win/entry/sitting/national paired delta 0; village
deaths -7/run armed (mercy window protecting people —
the same protection that starves wave-5 deeds). Panel
has no full-vs-lesser metric, so it cannot see this
arm's primary at all; bars above are judge
(capdeliver-panel-compare.md).
Instrument fix disclosed (bars unchanged): analyzer
held-deliverable initially read census deliverable-days
only; armed daily census is post-delivery so delivery
dawn never shows deliverable (mechanism read 0). Fixed
to count a pre-sit delivery as proof of held — the
prereg's own definition. Pilot judged once, after fix;
no bar moved. One runtime restart killed the control
sweep after 3/8 seeds; resumed remaining seeds, files
verified on disk, no overwrite.

## Findings for coordinator (verbatim)
- [open] 2026-12-11 — table/capstone — CAPDELIVER
  NO-GO killed-at-pilot (sim-capdeliver-a): deliver-as-
  soon-as-deliverable in floor-wait, pilot 182101-108:
  mechanism 4 deliveries pre-sit (all tribute d57-71)
  but full-ever armed 0 vs control 2, wave-5 faced
  pooled 2 vs 8 — early delivery pays veteran drain +
  mercy-window deed starvation for the whole wait;
  both control full seats lost. Opt-in stays, no flip.
  Next arm if any: deliver only when capstone is the
  sole remaining shortfall (or near sit), never early.
- [open] 2026-12-11 — table/capstone — mercy line
  promises safety, never names the deed cost of early
  delivery (ambient contact banks wave-5 faced);
  human-facing early delivery needs that trade voiced.
  [needs-eyes]

## Metric review (§14)
Metrics held; the drain guardrail (wave-5 faced) is
what caught this — full-ever alone at n=8 could have
been luck, but 4/4 delivered seeds losing faced vs
twin is mechanism, not noise. Veterans-beyond-price
floor passed while raw veterans fell 10->4: the floor
formula is too slack to bind at this n (floor 0);
next arm should bind raw veterans-at-sit delta or
faced-per-delivered-seed directly. Primary full-ever
+1 at pilot n=8 remains luck-heavy; mechanism +
guardrails carried the verdict honestly here.

# Deliver-in-window retest (SOLESHORT) — EVIDENCE (arm sim-windowdeliver-a)

Run fleshout-20261212T1515Z Loop A, axis scale-onramp.
Base 3bd956edc, prereg 6d831a70a frozen before corpus,
instruments f92d03b22. Adoption fleshout-20261212T1815Z:
rebased clean onto master f7c7c515a (prereg 76b7f6e84,
instruments ae93dbd46, evidence 85489804a); proof 13/13
green post-rebase; analyzer re-run on committed corpus
byte-identical to windowdeliver-pilot-summary.json.
Band 239101-239116 whole-token
verified zero hits (prereg); pilot 239101-239108 paired,
120d death-aware win-truncated, competent, shipped stack
defaults both legs (flipped flags unset = ON, opt-ins
=0), sole variable SOLESHORT control 0 / treatment 1.
Policy-only, zero src/js change; conversation.js and
src/js/win-plan.js untouched. Proof
scripts/test-sim-windowdeliver-a.js 13/13 pre- and
post-corpus. Pilot corpus 8/8 both legs, errors 0.
Extension NOT run — pilot gate failed (below), no
confirm spend, no re-score (§14). Summary
windowdeliver-pilot-summary.json; perseed-windowdeliver-a/
(16 files). §15 panel attached
(windowdeliver-panel-compare.md). Telemetry vs scale-wall
baseline attempted — REFUSED verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows
carry top-level anchorCommit, so they are sweep recorder
rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here.
Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." exit 2; baseline
NOT rolled.

## Verdict vs frozen bars (§14 binding): NO-GO at pilot

GATE pass: errors 0, flags exact (SOLESHORT sole
difference), stack fires both legs (initStamps 7,
sweeps 2, launches 5). PILOT GATE FAIL: in-window
deliveries treatment 0 (bar >= 1); full-ever 0 = control
0 (pass); no catastrophic drop (sat/wins/national
identical). Guardrails all pass trivially — trajectories
are IDENTICAL seed-for-seed both legs (classes, sit
days, deaths, gameDays all equal): the verb never fired
because the window never occurred. NO default flip;
SOLESHORT stays opt-in. Convergence: killed-at-pilot.
§14a taxonomy: METRIC-BROKEN (pool sizing), NOT
concept-dead — the mechanism was never staged on this
band, so the concept was not tested; predecessor staged
case converted (186102) and fulldeed priced 2/16
window-missed seeds on its band. Returns only as a
pooled-first design (16 paired up front, mechanism bar
as rate) or not at all; never a re-score of this pilot.

## Why: window co-occurrence 0/8 (daily census autopsy)

Deed terms (waves/contests/crises/stageOk/foodDeeds)
were met on only 1/8 seeds, for 2 days: 239104 d88-89
(deedOk, peak>=3) — but payable had already decayed
(payable>=2 for 9 days from d76, capstone never-ready
by sit d90), so terms+peak+payable co-occurred 0 days.
The mirror seed: 239102 held payable>=2 for 22 days
(from d71, maxPay 2, veterans 3) and deed-met d73, but
the crises term never closed (compound crises+capstone
at sit d100, scholar-split by then) — terms-days 0.
Remaining 6: deed-unmet (wave5-never-unlocked 3,
unlocked-no-contact 3), terms-days 0, maxPay 0-2.
Band deed frequency is the upstream term again:
deed-met-at-sit 2/8 here vs 9/16 on fulldeed's band;
wave5-unlocked 5/8, faced>=2 only 2/8. The
deliver-in-window pool is (deed terms met) x (payable
pair alive) x (before sit dawn) — each factor is
individually common enough, their intersection on an
8-seed pilot is not. Fulldeed's +2 expected conversion
was priced on ITS band's two window-missed seeds; it
does not transfer as a pilot expectation.

## Wall numbers (pilot 8, identical both legs)

national 7/8, sat (table) 8/8 all lesser, full 0/8,
full-ever 0/8, wins 8/8, wave5-unlocked 5/8, wave4 8/8,
deed-met-at-sit 2/8 (deed-met-but-lesser 2, deed-unmet
6), median gameDays 92, lost 0, starvation 1, people
deaths 46 (5.75/run), monster deaths 519. People
causes: the wild 17, a stranger 9, monster 7, contest
4, thirst 2, ambush/betrayal/sickness/Ugly-Eyes/the
night/starvation/alien 1 each. Capstone at sit:
never-ready 5, ready-not-payable scholar-split 3,
delivered 0 — tribute-or-nothing again, charter/embassy
absent. Ordinary-play read: villages sit and win lesser
reliably; full remains rare because the deed itself
(w5 faced>=2 + crises) closes late or never, and when
it closes the payable pair is usually already gone.

## Sense-test

No delivery occurred, so no delivery voice to judge;
the surrounding voice is truthful and specific. Audit
names exact shortfalls (239101 d97: "only 2 of 3
different wave-4 monsters faced; only 0 of 2 different
wave-5 monsters faced; no capstone deed delivered";
239108 adds crises 2/3 and regional scale truthfully).
CAPVOICE names the payable pair and the scholar split
in plain words (239102 d71 David Jordan: "the military
tribute — deliverable now... Oliver Moore and Adaeze
Nwosu would be the two who leave"; d69 Adaeze Nwosu
names the 1-of-2 shortfall and that the ready count
includes the scholar). One honesty gap: 239102's d71
"deliverable now, whenever we choose" is true of the
capstone but silent that crises still barred the full
seat — a player delivering then would still sit lesser
for a reason nobody voiced that day. Villagers also
voice the deed errand as people (239102 d72 Hannah:
"Not one Producer faced yet, and the full seat wants
two different kinds. Come and be seen by the first one
with me"). No silent or lying delivery; no robotic
repetition sampled.

## Village assessment

Who thrived: all 8 sat and won both legs; 239102/239104
banked the wave deed. Who paid: 239104 lost 13 people
and its payable pair before the deed closed d88;
239105 lost 12 with wave5 unlocking d91, a day before
its d92 sit — no runway. 239108 never reached national
(regional, crises 2/3) yet sat lesser d95. Blank
documented, not filled: the window this actor needs is
rarer than one pilot band — delivery timing is solved
and proof-tested, deed+payable co-occurrence is the
binding term, same conclusion as soleshort-a from the
other side of the stack flip. Reachability: lesser/
national/table/win reachable 7-8/8; full 0/8 this band;
capstone roads tribute-only.

## Panel

§15 panel (competent, pilot 8, 120d, substrate env,
SOLESHORT declared intervention): decision
review_required; every paired delta 0 (win/entry/
sitting/national/deaths identical — verb never fired);
no regression rows. Panel blind to full-vs-lesser;
bars above are judge (windowdeliver-panel-compare.md).

## Metric review (§14)

Pilot gate (deliveries >= 1/8) was sized from
fulldeed's 2/16 window-missed pricing, but that pricing
is conditional on deed-met villages (2/6 lesser), not
an unconditional per-seed rate — unconditional pool on
this band was 0/8. Lesson, second occurrence
(soleshort-a mechanism bar, now pilot gate): window
frequency bars need pooled-first design (16 paired up
front) or conditioning on deed-met contact. Primary
full-ever >= control+2 pooled remains the right judge
if re-run pooled; do not lower it to fit pilot noise.

## Findings lines for coordinator

- [open] 2026-12-12 — table/capstone — SOLESHORT
  deliver-in-window retest NO-GO at pilot
  (sim-windowdeliver-a, band 239101-108 paired, shipped
  defaults): deliveries 0, full 0v0, trajectories
  identical 8/8, guardrails pass, extension not run,
  opt-in stays, no flip. Window co-occurrence 0/8:
  deed terms met only 239104 d88-89 after payable
  decayed; 239102 payable 22d but crises term never
  closed. Deed-met 2/8 vs fulldeed 9/16 — pool
  variance, METRIC-BROKEN not concept-dead; returns
  only pooled-first. Gate audit: SOLESHORT wider than
  successor spec on scale (capstone+scale allowed),
  tested as-is.
- [open] 2026-12-12 — table voice — CAPVOICE
  "deliverable now, whenever we choose" (239102 d71)
  silent that crises still barred full; audit/CAPVOICE
  otherwise name exact gates and scholar split
  truthfully.

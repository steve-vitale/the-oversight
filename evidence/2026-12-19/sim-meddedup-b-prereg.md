# sim-meddedup-b — prereg (MEDSUPPLY double-depart dedup + MEDADMIN flip re-confirm)

Run fleshout-loop-b-20261219T0830Z, axis winnability-chain,
arm sim-meddedup-b (0630Z blank 1). Committed BEFORE any
sim of this arm and before the fix. Canon read:
docs/CANON.md; predecessor evidence sim-medadminconfirm-b
(prereg + amendments 1-4), sim-cabinet-b / sim-meddepart-b
as needed. No canon rate/kind/gate/price change; no
default flip in this arm (MEDADMIN/MEDSUPPLY/MEDDEPART/
CABINETPOOL all stay opt-in whatever the verdict — GO
means flip-ready for a later decision, not the flip).

## Predecessor verdict + audit (mechanism, file:line)

medadminconfirm pooled-16: primary + every guardrail
PASS, NO-GO HONESTY — same ruin searched twice on
288231 (5,5), 288239 (4,3), 288344 (3,3), identical both
legs, second search empty, deposit=found, found<=census
(no dose from nowhere). Metric review: fix dedup first
and KEEP the honesty bar; do not re-prereg a friendlier
bar. This arm does exactly that.

Audit of src/js/villager-objectives.js (pre-fix):
- medSupplyCandidate one-trip guard (~L521-525): another
  villager's MEDSUPPLY objective in state 'ready' or
  'out' blocks a new candidate — but NOT 'returning'.
- medSupplySearchAt (~L602-621): search on arrival sets
  o.state='returning', medicine carried on the objective.
- objReturnEffect medsupply branch (~L2921-2931): the
  searched-site registry (v.medSupplySearched) and the
  pharmacy deposit are written ONLY on return home.
So while searcher 1 is walking home ('returning'), the
pharmacy still reads bare (candidate gate L517), no
ready/out trip exists, and the site is not yet in the
searched registry: villager 2, who personally knows the
same ruin, is offered the errand, departs, and searches
the already-emptied ruin. Corpus events confirm the
shape on all three seeds: search day X by villager 1,
pick by villager 2 day X or X+1 (before villager 1's
deposit), second search empty, return-empty next day.
Two villagers, same target; not a retry, not same
villager twice.

Fix shape (frozen intent, code next commit): the errand
is one trip at a time UNTIL the searcher is home — the
candidate guard treats a live 'returning' MEDSUPPLY
objective like 'ready'/'out' (the hall knows the
searcher has not come back yet; no omniscient
searched-registry write at search time, perception law
kept). A dead holder does not block forever. Inside the
existing opt-in gate only: MEDSUPPLY absent/=0 behavior
byte-exact, proven in scripts/test-meddedup-b.js
(staged double-pick scenario red-before/green-after with
observable picks/searches counted, absent/=0 identity,
existing medadmin proof still green). No voice change
expected; if one proves necessary it stays truthful and
the commit is marked [needs-eyes].

## Band reuse (sanctioned, recorded)

Reuse medadminconfirm's exact 16 qualified seeds and
method — explicitly sanctioned by the 0630Z tracker
blank ("MEDSUPPLY double-depart dedup fix, then MEDADMIN
flip re-confirm reusing band/method") and the
medadminconfirm metric review. This is a re-confirm on
a reserved band, not a fresh-band claim; no new band is
touched, so no fresh-band check applies. Seeds (from
sim-medadminconfirm-b-pooled-analysis.json, selected
order): pilot 288122, 288155, 288376, 288295, 288329,
288120, 288182, 288193 (same pilot subset as
medadminconfirm); extension 288215, 288229, 288231,
288237, 288239, 288259, 288264, 288344. Shaped
deposit-rich substrate, disclosed; shaped != organic,
no organic convergence claim from this arm. Master has
moved since the medadminconfirm anchor (213111a82;
competent.js/game.js/conversation sibling landings), so
pre/post-fix corpus comparison on the three double
seeds is indicative; the paired legs within this arm
(same code, same seeds) are the judged comparison.

## Design (frozen)

BOTH legs run POST-FIX code, identical substrate to
medadminconfirm: FRAGILEFLOOR=3 + HEALHANDS=1 +
MEDSUPPLY=1 + MEDDEPART=1 + CABINETPOOL=1 +
SECONDLINK_CENSUS=1, competent policy, 150d death-aware
horizon (reachability; medadminconfirm villages
resolved ~26-150d, cap 150). Sole variable: control
MEDADMIN absent vs treatment MEDADMIN=1. Pilot = first
8 seeds paired; extension = next 8 paired ONLY if pilot
GO on all bars (pilot honesty failure kills the arm, no
extension spend). Pooled n=16 judged on pooled bars.
Instruments cloned from medadminconfirm under own names
(meddedup-b driver/analyzer/panel builder; declared
changes: arm/run/file labels, analyzer honesty checked
on BOTH legs, dedup bar + wave5-faced clause below,
analyzer selftest extended for both). Predecessors
unedited. Panel §15 attached (instrument, not judge;
intervention flags MEDSUPPLY,MEDDEPART,CABINETPOOL,
MEDADMIN declared). Telemetry vs scale-wall baseline
attempted; refusal quoted verbatim if refused, baseline
not rolled.

## Frozen bars (§14 binding, no re-score)

D = treatment seeds with administrations > 0.
Pilot n=8:
1. PRIMARY: administrations >=3 on >=2 seeds AND pooled
   administrations >=8 AND > control; medicine cures
   treatment >=2 pooled AND >= control.
2. SUBSTRATE: treatment pooled dosesDeposited >0 and
   stashMatchPD >0, else NO-GO SUBSTRATE-MISSING.
3. DEDUP: zero double-site searches in EITHER leg
   (honesty bar kept, not softened); empty searches
   reported, every empty explained in evidence.
4. GUARDRAILS (D-sized, medadminconfirm formulas):
   sickness deaths (fixed taxonomy) <= C+2; people
   deaths <= C+4D; searcher deaths == 0; wins,
   national, table-sat each >= C-min(2,D); lost <=
   C+min(2,D); median survival >= C-10d; subsistence
   deaths <= C+2D; wave5-faced >= C-min(2,D) (new
   clause per medadminconfirm metric review item 3).
   Wave4/5 unlock+faced, full seat reported both legs.
5. HONESTY (both legs, verbatim in spirit from
   medadminconfirm): knownDay <= depart/search day,
   deposit=found, NO double search of same ruin,
   found<=census, no dose from nowhere (taken ==
   lootMedDoses per search; administrations <=
   deposited per seed), every administration eff in
   {cure,ease} with kind/did/admin/patient,
   events==administrations, administrations==
   cures+eases, no self-administration, MEDDEPART
   fates unique + deferral voices truthful.
6. VALIDITY: 8/8 both legs, labels exact (substrate
   flags both legs; control MEDADMIN absent, treatment
   =1), competent, 0 instrument errors, proof green
   incl. absent/=0 identity, analyzer selftest green,
   instrumentation (fate picks == picks, unresolved 0).

Pooled n=16 (only after pilot GO): same bars scaled —
administrations >=3 on >=4 seeds AND pooled >=16;
medicine cures >=4 and >=C; guardrails same D-formulas
with wins/national/sat/wave5-faced >= C-min(3,D), lost
<= C+min(3,D); honesty/validity pooled both legs;
DEDUP pooled additionally: on each of 288231, 288239,
288344 exactly 1 search per leg (the three pre-fix
double-search seeds; staging intact + dedup effective).
Any bar missed = NO-GO with §14a classification; no
re-score against a friendlier metric. GO pooled =
MEDADMIN flip-ready verdict for a later flip decision;
this arm flips nothing.

Sense: administration/search/deposit voices read
verbatim; villagers-as-people assessment; wall numbers
(national/table/wins, wave4-5 unlock+faced, median
survival) labeled shaped. Convergence: converging
(shaped substrate only) if GO, else parked/
killed-at-pilot per classification.

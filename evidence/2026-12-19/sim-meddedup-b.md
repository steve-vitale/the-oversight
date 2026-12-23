# sim-meddedup-b — evidence (pilot GO / pooled GO, flip-ready, no flip)

Run fleshout-loop-b-20261219T0830Z, axis winnability-chain.
Prereg 56bf961a5 committed before fix and sims; bars never
changed. Canon: CANON.md; predecessor sim-medadminconfirm-b
prereg+amendments+evidence. Convergence: converging on
administration mechanism (shaped substrate only, no organic
claim). Verdict: **GO pooled-16 on ALL frozen bars** —
MEDADMIN is flip-ready for a later flip decision. Nothing
flipped in this arm: MEDADMIN/MEDSUPPLY/MEDDEPART/
CABINETPOOL all stay opt-in.

## Audit + fix

Mechanism (src/js/villager-objectives.js, pre-fix):
medSupplyCandidate's one-trip guard blocked a second pick
only while another MEDSUPPLY objective was 'ready' or
'out'. medSupplySearchAt sets state='returning' on search;
the searched-site registry and the pharmacy deposit write
only in objReturnEffect on return home. So on the returning
leg the pharmacy still read bare, no ready/out trip
existed, and the site was unregistered: a second villager
who personally knew the same ruin was offered the errand,
departed, and searched the emptied ruin. Corpus events on
288231/288239/288344 all show search day X by villager 1,
pick by villager 2 day X or X+1 before villager 1's
deposit, second search empty. Two villagers, same target;
not a retry.

Fix (9eba9eb95): the guard treats a live 'returning'
MEDSUPPLY objective like ready/out — one trip at a time
until the searcher is home (the hall knows they have not
come back; no omniscient searched-write at search time,
perception law kept). A dead holder does not block
forever. Inside the MEDSUPPLY opt-in gate only; no voice
change. Proof scripts/test-meddedup-b.js 40/40 (staged
double-pick: red pre-fix — same ruin offered on returning
leg and second search executed; green post-fix — candidate
null, searches/picks stay 1, empty 0; absent/=0 identity;
stocked gate after deposit; empty return blocks same site
but offers a different known site; dead holder unblocks).
Existing proofs green: medadminconfirm 50/50, medsupply
43/43, meddepart 61/61. Analyzer selftest 13/13.

## Verdict vs frozen bars (§14 binding, no re-score)

Band/method reused from medadminconfirm (sanctioned by
0630Z tracker blank + metric review; recorded in prereg).
Both legs post-fix, FRAGILEFLOOR=3 + HEALHANDS=1 +
MEDSUPPLY=1 + MEDDEPART=1 + CABINETPOOL=1, competent,
150d, sole variable MEDADMIN absent vs =1. Master moved
since medadminconfirm anchor 213111a82 (sibling landings),
so absolute numbers shifted vs that corpus; paired legs
here are the judged comparison.

PILOT n=8 (288122, 288155, 288376, 288295, 288329, 288120,
288182, 288193): **GO** all bars. Administrations 11
(>=8), >=3 on 3 seeds (>=2), medicine cures 11 vs control
0, D=5, searches 8=8, empty 0=0, double searches 0,
sickness 9 vs 12, people 60 vs 62, wins 6=6, national
7=7, sat 6=6, lost 2=2, median 90=90, subsistence 6 vs 7,
wave5-faced 2 vs 4 (bar >=2, pass exactly), searcher
deaths 0, honesty/validity/instrumentation clean both
legs. Extension rule met.

POOLED n=16: **GO** all bars.
- Primary: administrations 24 (>=16), >=3 on 6 seeds
  (>=4), on 9/16 seeds (D=9); medicine cures 24 vs
  control 0 (>=4); all 24 administrations cures, 0 eases,
  antibiotics/wound_fever.
- DEDUP: double-site searches 0 in either leg; searches
  16 control = 16 treatment (pre-fix corpus 19), empty
  searches 0=0 (pre-fix 3, all doubles); on each known
  double seed 288231/288239/288344 exactly 1 search per
  leg. Deposit=found=60 doses, found<=census 60=60, no
  dose from nowhere.
- Guardrails (D=9): sickness 16 vs 23 (<=C+2), people 107
  vs 124 (bar +36), wins 14 vs 13, national 15 vs 14, sat
  14 vs 13, lost 2 vs 3, median 91 vs 90, subsistence 12
  vs 10 (bar +18), wave5-faced 6 vs 7 (bar >=4),
  searcher deaths 0.
- Honesty both legs clean; validity 16/16 both legs;
  instrumentation fate picks=fates=22, unresolved 0.

Extension alone (reported, not judged): admin 13, >=3 on
3 seeds, cures 13 vs 0, D=4, searches 8=8 empty 0, wins
8 vs 7, national 8 vs 7, lost 0 vs 1, wave5-faced 4 vs 3.

## Funnel pooled 16 (shaped, paired)

Control: census 20 bottles/60 doses, picks/departs/
searches 22/16/16, deposited 60 doses 16/16 seeds, sick
PD 546, stashMatch 459 PD, ability cures 101, medicine
cures 0 — deposited doses still never administered without
MEDADMIN. Treatment: picks/departs/searches 22/16/16,
deposited 60, sick PD 507, ability cures 113, medicine
cures 24, administrations 24 on 9 seeds (0 on 7 seeds —
ability-cure skip / no cure-match occasion; doses remain).

## Wall numbers (shaped deposit-rich; shaped != organic)

Control 16: national 14, table sat 13 (full 1, lesser
12), wins 13, wave4 unlock 15, wave5 unlock 9, wave5
faced 7, faced-or-won-early 14, median 90d, lost 3,
people 124, sickness 23, subsistence 10.
Treatment 16: national 15, sat 14 (full 1, lesser 13),
wins 14, wave4 16, wave5 unlock 8, faced 6,
faced-or-won-early 15, median 91d, lost 2, people 107,
sickness 16, subsistence 12.
Organic convergence claim: NONE — selection required a
deposited matched dose, which ordinary villages stage
rarely (medadminconfirm screen: 16/288).

## Panel / telemetry

Panel §15 meddedup-b-panel.md (intervention flags
MEDSUPPLY,MEDDEPART,CABINETPOOL,MEDADMIN declared):
decision review_required (exit 2), table/win +0.0625
change_watch, national +0.0625 no_material_signal,
village deaths/run -0.31 no_material_signal, community
loss -0.0625 no_material_signal, rest not_observed
(pseudo-panel). Instrument, not judge; agrees movement
small and non-adverse. Telemetry vs scale-wall baseline:
recorder refusal verbatim, baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 16
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
(exit 2)

## Sense-read (verbatim)

24 administration voices, 22 unique; giver/patient/kind/
outcome truthful, e.g. "Lillian reads the label twice,
then gives Sekar the antibiotics from the pharmacy stores.
The wound fever breaks within the day. (Sekar is going to
make it.)" (288182 d18; Lillian then cured Nina d20,
Erich d21 — folk tender emerging, same as pre-fix corpus).
Identical re-cure line recurred 2x (David->Chloe d22 and
d23 on 288120; Andres->Nicole twice) — relapse voice
steve-call carried, not ruled here. Supply voices: 30
depart/deposit lines, all truthful ("Owen heads for the
old ruin they know — fever in the hall and the pharmacy
bare." / "🩹 Owen is back from the ruin with Antibiotics
(amoxicillin) — left in the pharmacy for whoever needs
it."); zero empty-handed returns pooled (pre-fix: 3, all
the double searches).

## Village assessment

Who thrived/died: 14/16 treatment villages won vs 13/16
control; 288239 flipped lost->won under treatment (admin
3, national reached); no adverse flip. Lost both legs:
288122 (national, wave5, d89) and 288376 (d69-75).
Medicine reached sick villagers in 9/16 villages vs 0/16
control; sick person-days 546->507; sickness deaths
23->16. Blank filled: MEDSUPPLY double-depart dedup (the
honesty blocker) + MEDADMIN flip re-confirm GO. Blanks
documented/open: (1) deposit staging rarity in fragile
villages (supply contact still binding, medadminconfirm
finding); (2) administrations 0 on 7/16 shaped seeds
despite deposited matched doses; (3) ease administrations
still 0 in field; (4) repeat-cure stewardship/relapse
voice steve-call.

## Metric review

Metrics held; no re-score. (1) Honesty bar kept verbatim
in spirit and now passes both legs — the bar was right;
the substrate was wrong. (2) Wave5-faced clause (added
per medadminconfirm metric review) passed pooled (6 vs 7,
bar >=4) and exactly at pilot (2 vs 4, bar >=2): teeth
without coin-flipping the verdict. (3) Known-double-seed
exactly-1-search clause was the sharpest dedup evidence
and held despite master drift. (4) D shrank 12->9 vs
medadminconfirm (drift + dedup trajectory change);
D-sized guardrails absorbed it. Next: MEDADMIN flip
decision (separate arm/coordinator call; flip shape was
frozen in medadminconfirm prereg: default ON, =0 off,
[needs-eyes]); MEDSUPPLY/MEDDEPART/CABINETPOOL flips
remain separate arms.

## Findings appended to sim-findings.md

- [fixed] medic supply double-depart root cause + fix.
- [open] MEDADMIN flip re-confirm pooled GO, flip-ready.
- [steve-call] repeat-cure/relapse voice recurred 2x.

# ASKSWEEP cost-gate re-price — PREREG (arm sim-askgate-a, FROZEN)

Run fleshout-20261218T2015Z Loop A, axis scale-onramp.
Base 996885b85. Canon read: docs/CANON.md (no canon
doc covers the dawn-ask launch gates by name;
MONSTER-WAVES readiness bar via seekflip/launchsupply
preregs), evidence/2026-12-18/sim-launchsupply-a.md +
prereg, docs/MEASUREMENT.md §§9-15. Territory:
src/js/win-plan.js + own scripts/evidence only.
hierarchy.js/game.js/villager-objectives.js/
competent.js/table.js untouched (siblings). No
monster stat, deed, win-price, readiness-bar, or
gate-threshold change. Villagers act only on
perceived/heard info; no roster shortcut.

## Why (launchsupply pilot autopsy, band 267101-108)

ASKSWEEP=1 (opt-in): launches 3->9, never-launch
5->3, contacts 3->10, wall flat, but people 45->58
vs bar <=50 NO-GO. Code reading + per-seed notes
name the cost shape, and rule out two suggested
gates: (a) heard-target — vetaskDawnAsk already
returns heard-none without a heard wave-4 species;
no launch ever lacked one. (b) fresh sign — all 9
treatment and 3 control pilot launches were
directed (blind 0 both legs); a sign gate would
have blocked none of the costly launches. The cost
was TIMING and REPEATS: 267105 three vets=0
launches d49/57/66 (control one, d64; people +2);
267103 binding only 4 dawns (village blooded
itself organically, maxVets 3) yet sweep launched
d48, people 3->10; 267106 the vets=1 conversion
launched d56+64, people +2; 267104 second launch
vets=1 d88, people +2. Sweep also acts through
the lesser-hunt veto removal, not only its seat
(267105 askSweepLaunches 0, launches 1->3).

## Gate design (ONE coherent gate, frozen numbers)

ASKGATE=1 layered on ASKSWEEP=1 (both opt-in;
ASKGATE alone, ASKSWEEP off, unset, or browser =
exact current shipped behavior, no stamps/stats/
voice). When ASKGATE is on, BOTH ASKSWEEP effects
(sweep seat in askSweepTick AND lesser-hunt veto
removal in vetaskDawnAsk) are active only while
the gate is OPEN; closed = exact shipped ask
behavior (ranger-seat ask, hunt vetoes).

OPEN iff both, read at attempt time:
1. PERSISTENCE: veterans have been the binding
   term (vetseekBinding non-null, vets 0 or 1)
   continuously for >= 7 days. Stamp
   v.askgateBindSinceDay on first binding
   observation (sweep tick or dawn ask); cleared
   when the sweep tick observes non-binding, so a
   lapsed window restarts the week. One weekly
   standing-voice cycle for the ordinary ask to
   happen before the sweep intervenes.
2. VALUE: vets == 1 (one kill finishes readiness)
   OR v.vetaskLastLaunchDay == null (first blood:
   the village has never launched a directed trio).
   No sweep-fed repeat launches at zero veterans.
Perception-clean: binding/veteran count is the
shortfall standing.js already voices weekly and
the ask voices name; last-launch is the village's
own memory. Actor set unchanged
(planActorsAtHaven). No new voice. Stats under
ASKGATE only: askGateSweepOpenDays /
askGateSweepBlockedDays (once per day) +
launchCensus 'askgate-closed' notes when
LAUNCHCENSUS=1.

§14b substrate: contact — binding dawns 18-51 per
seed on the census band; pool — never-launch 5/8
pilot, 10/16 census; verb exists (askSweepTick +
vetaskDawnAsk); horizon — binding starts d43-74,
sit ~d90, 150d contains the phenomenon.

## Design (frozen)

Band 270101-270116 (269101-116 rejected: 269113
whole-token hit as a count value in
evidence/2026-10-13/r8-ison.json). 270 band:
git grep -lwE whole-token over tracked evidence/
scripts/ docs/ src/ md+js+json exit 1 (no hits),
filenames no hits. Live claims checked
2026-12-18: fleshout-20261218T2015Z (this run,
capdamp124 sibling unnamed band), Loop B
fleshout-loop-b-20261218T1930Z (no band named);
265/266/267/268 bands avoided. Shipped defaults
(capped stack absent = ON), competent policy,
launchsupply driver substrate cloned verbatim
(same env pins), 150d death-aware win-truncated
horizon (median sit ~92; never fixed 200).
Legs: control = shipped defaults (ASKSWEEP=0,
ASKGATE=0, LAUNCHCENSUS=1); treatment =
ASKSWEEP=1 + ASKGATE=1 + LAUNCHCENSUS=1; equiv =
control with LAUNCHCENSUS=0; gatealone =
ASKGATE=1 + ASKSWEEP=0 + LAUNCHCENSUS=1.
Pilot 8 paired 270101-108 control vs treatment,
identical seeds. Identity: equiv and gatealone on
270101-102 each whole-file identical to control
modulo leg/flags/anchor (equiv also census).
EXTENSION RULE: pilot GO on ALL bars -> extend
270109-116 both legs, pooled 16 judged on pooled
bars below. Pilot NO-GO -> stop, killed-at-pilot,
no extension, no re-scoring (§14).
FLIP RULE: no flip in-arm even on pooled GO — a
two-flag stack earns a flip arm next run
(launchsupply precedent). Browser default
unchanged in this arm regardless.

## Bars (frozen, §14 binding; pilot / pooled)

PRIMARY cost: people deaths <= ceil(control x
1.10). Report people-per-launch-gained =
dPeople/dLaunches (n/a if dLaunches <= 0).
GO iff ALL:
- gate: errors 0, flags exact, identity exact
  (equiv + gatealone, 2 seeds each);
- launches >= control + 2 pilot / + 3 pooled;
- never-launch <= control - 2 pilot / - 3 pooled;
- people <= ceil(control x 1.10) (PRIMARY);
- wins/national/fullEver/wave5 each >= control - 1
  (frozen slack 1, both stages);
- lost <= control;
- median gameDays >= control - 5;
- heavy-contact-lost verbatim: NO seed treatment
  village lost AND control same seed not lost AND
  treatment contacts >= 4.
Report-only: asks, contacts, directed/blind,
sweep tries/launches, gate open/blocked days,
heard-none deepest dawns + share of blocked
dawns (must not balloon — judged in metric
review, not a bar), starvation, death causes.
§15 panel: balance-panel competent, pilot 8 (and
pooled 16 if extended), ASKSWEEP+ASKGATE declared
intervention flags, LAUNCHCENSUS=0 both panels,
attach compare .md/.json + panel.json.gz pair.
Panel is instrument, bars above judge. Telemetry
vs scale-wall baseline attempted verbatim on
treatment perseed glob; recorder refusal recorded,
baseline NOT rolled.

## Reporting

Wall both legs: national/sat(full+lesser)/wins/
wave4/wave5/median/lost/people+causes/starvation,
launches/never/contacts/asks, gate open/blocked,
sense-read of ask/standdown voices (truthful to
veteran count/heard knowledge, robotic tells),
village assessment (who thrived/died/why, blanks
filled/documented), metric review §14,
convergence state, findings lines for coordinator
(tracker/sim-findings NOT edited by worker).

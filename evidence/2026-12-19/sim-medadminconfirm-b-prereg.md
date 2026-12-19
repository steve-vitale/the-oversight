# sim-medadminconfirm-b — prereg (MEDADMIN fresh deposit-rich confirm)

Run fleshout-loop-b-20261219T0630Z, axis winnability-chain,
arm 1. Committed BEFORE any sim of this arm. Canon read:
docs/CANON.md, docs/DISEASES.md, docs/MEASUREMENT.md
§§9-12,14-15, sim-medadmin-b prereg+evidence,
sim-cabinet-b prereg, sim-medbehind-b evidence,
sickconfirm/fragilescreen selection method.

Predecessor verdict: MEDADMIN pilot PRIMARY PASS
(administrations 3 / medicine cures 3, folk tier, sole
seed 253187) but NO-GO GUARDRAIL people deaths 57 vs 51
(+6, bar +3), sole divergent seed. Mechanism proven on
1 seed; guardrail unjudgeable on 1 divergent seed.
This arm is the fresh-band confirm that evidence named.
No cure mapping invented; no canon rate/kind/gate/price
change; repeat-cure stewardship stays steve-call (not
silently ruled here); identical re-cure voice noted if
it recurs, not rewritten in-arm.

## Fresh pool (verified before writing)

Screening pool 288101-288356 (256 seeds, ascending),
extension 288357-288612. Whole-token check before
freezing: `git grep -nwE '288[123][0-9]{2}' -- '*.md'
'*.js'` = zero hits; extension pattern
'288(3[5-9][0-9]|[456][0-9]{2})' = zero hits.
(288740 in a Nov evidence file is a deletion count,
outside both pools; 288xxx kcal values in JSON corpora
are not seed tokens.) Filename hits are hash
substrings only.

## Design (frozen)

Substrate BOTH legs, identical to medadmin pilot:
FRAGILEFLOOR=3 + HEALHANDS=1 + MEDSUPPLY=1 +
MEDDEPART=1 + CABINETPOOL=1, competent, 150d
death-aware horizon (reachability; pilot villages
resolved ~26-103d, cap 150). Sole variable: control
MEDADMIN absent vs treatment MEDADMIN=1. MEDADMIN
consumes no RNG; trajectories diverge only through
administered medicine and its voices, so divergent
seeds = treatment seeds with >=1 administration (D).

SCREEN = CONTROL leg. Screen waves of 32 consecutive
pool seeds under control conditions (MEDADMIN absent)
at 150d. A seed QUALIFIES iff, on its control leg:
dosesDeposited >=3 AND stashMatch person-days >=3
(medDaily sick rows with non-empty stashMatch) AND
sick person-days >=10. This is the deposit-rich
shaping the pilot lacked (pilot: deposits on 2/8,
cure-matched on 1/8): selection is on the CONTROL
substrate staging the phenomenon, disclosed shaped,
never organic. Fragile leaning, frozen tier order:
tier A pc20-50 median <1000 (fragilescreen/sickconfirm
fragile definition, pantryCapMedian samples days
20-50), tier B 1000<=pc<2000, tier C pc>=2000 or
null. Selected order = tier A pool-order, then B,
then C. Screening stops after the wave in which
>=16 qualify AND >=8 of the qualified are tier A+B;
if pool exhausted first, extension block same rules;
if extension exhausted with <16 qualified or <8
A+B, judge on what exists if >=8 qualified (pilot
only, no extension, no flip), else NO-GO
SUBSTRATE-INSUFFICIENT, no treatment spend.
Screen summary JSON (every screened seed: pc20-50,
tier, deposited, stashMatchPD, sickPD, qualified,
days/lost/scale/people) committed; full per-seed
JSONs committed only for selected seeds (rest pruned,
reproducible from seed+anchor; sickconfirm precedent).
Selected seeds' screen files ARE the paired control
leg (deterministic; re-running would reproduce them
byte-for-byte in outcome fields) — analyzer points
--before at the screen dir. Treatment leg run fresh
on selected seeds. Pilot = first 8 selected;
extension = next 8 selected, only per rule below.

Instruments cloned from medadmin-b under own names
(medadminconfirm-b): driver (declared changes:
arm/run/file labels, MODE screen accepted as control
spelling with MEDADMIN absent gate), analyzer
(declared: SICKNESS taxonomy fix below, D-sized
guardrails, n-scaled primary, screen-summary mode),
panel builder, proof test. Predecessors unedited.

SICKNESS TAXONOMY FIX (findings item, frozen here):
sickness deaths = people deaths with cause in
{sickness, bad belly, wound_fever, gutrot, disease,
radiation_sickness, lockjaw, trembles, trichinosis}
or cause matching /food poisoning|bad belly|spoiled
gut|poisoned/i. (Death-cause honesty code stamps the
disease id when known; old list ['sickness','bad
belly'] hid wound_fever deaths 4 vs 0 in pilot.)
Old-taxonomy count also reported for comparability,
never judged.

## Frozen bars (§14 binding, no re-score)

Pilot n=8. D = treatment seeds with administrations>0.
1. PRIMARY (medbehind floor, both halves):
   a. Administrations >=3 on >=2 seeds AND pooled
      administrations >=8 AND > control administrations.
   b. Medicine cures (medicDutyCures.medicine)
      treatment >=2 pooled AND >= control.
2. SUBSTRATE: by selection every selected seed staged
   deposit+match on control; if treatment pooled
   dosesDeposited ==0 or stashMatchPD ==0, verdict
   NO-GO SUBSTRATE-MISSING regardless. If substrate
   staged but primary fails: NO-GO PRIMARY.
3. GUARDRAILS, sized to divergent-seed count D
   (formula frozen before sims; pilot lesson: one
   divergent seed swung people +6, wins/national/
   sat -1, lost +1 — a flat +3 people bar on D=1 was
   a coin flip, and flat bars would be equally
   unjudgeable at D=8):
   - sickness deaths (fixed taxonomy) <= C+2
     (direct-harm check stays tight at any D);
   - people deaths <= C + 4*D;
   - searcher deaths == 0 (any = FAIL, loud);
   - wins, national, table-sat each >= C - min(2, D);
   - lost <= C + min(2, D);
   - median survival >= C-10d;
   - subsistence deaths <= C + 2*D (reported + bar).
   Wave4/5 unlock+faced, full seat reported both legs.
4. HONESTY: as medadmin pilot (knownDay, deposit=
   found, no double search, found<=census, every
   administration eff in {cure,ease} with kind/did/
   admin/patient, events==administrations,
   administrations==cures+eases, administrations<=
   deposited per seed, no self-administration).
5. VALIDITY: 8/8 both legs, labels exact (substrate
   flags both legs; control/screen MEDADMIN absent,
   treatment =1), competent, 0 instrument errors,
   selection recomputed from screen summary by
   analyzer (not hand-copied), proof green incl.
   absent/=0 identity, analyzer selftest green.

EXTENSION rule (frozen): run extension 8 iff pilot
primary passes AND (pilot GO, or exactly one
guardrail clause breaches). Pooled n=16 then judged
with scaled bars: administrations >=3 on >=4 seeds
AND pooled >=16; medicine cures >=4 and >=C;
guardrails same D-formulas with wins/national/sat
>= C-min(3,D), lost <= C+min(3,D); honesty/validity
pooled. Pilot primary fail or >=2 guardrail clauses
breach = NO-GO, no extension spend.

FLIP rule (frozen): NO flip unless pooled-16 GO on
ALL bars. On pooled GO, flip MEDADMIN only: default
ON in shipped game (medAdminOn: absent = on,
MEDADMIN=0 = off, =1 = on), proof updated for new
identity (absent==on, =0 off exact), commit
[needs-eyes]. MEDSUPPLY/MEDDEPART/CABINETPOOL/
HEALHANDS/FRAGILEFLOOR stay opt-in — their flips are
separate arms; MEDADMIN default-on still administers
scholar-deposited pharmacy medicine in shipped play.
Anything short of pooled GO: opt-in stays, no flip.

Panel §15 treatment vs control attached (instrument,
not judge; intervention flags MEDSUPPLY,MEDDEPART,
CABINETPOOL,MEDADMIN declared). Telemetry vs
scale-wall baseline attempted; refusal quoted
verbatim if refused, baseline not rolled.
Convergence: converging (shaped only) if GO, else
parked/killed-at-pilot per §14a classification.
Sense: administration voices read verbatim; re-cure
identical-line recurrence noted; villagers-as-people
assessment from corpus.

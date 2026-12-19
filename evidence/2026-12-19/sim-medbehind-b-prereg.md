# sim-medbehind-b — prereg (medicine behind the tender; census-first)

Run fleshout-loop-b-20261219T0130Z, axis winnability-chain blank (3):
fragile family parked pending medicine-behind-tender mechanism
(healhands NO-GO PRIMARY sickness 8>4; folk presence without a cure
channel). Committed BEFORE any sim of this arm.

Canon read: docs/CANON.md, docs/DISEASES.md (incl. 2026-11-11
regional ruin medicines), healhands prereg+evidence, sickconfirm/
sickfloor evidence paths. Steve ruling: roster medics CAN cure by
healing ability OR proper medicine found.

## Code verified before prereg (what actually exists)

- Cure table (src/data/statusEffects.json, cureEffectFor):
  disease/fever: antimalarial cure; antibiotics/cold_remedy/ors
  ease. gutrot: antiparasitic cure; ors ease. wound_fever:
  antibiotics cure; bandage ease. radiation_sickness: no pill
  (field_medicine/triage cure, herbal ease). Trembles: nothing.
  Alien pool: never mundane medicine (two pools).
- Villager sick records map to disease ids only via
  villagerDiseaseId: 'wound fever'->wound_fever, 'gut rot'->gutrot,
  'tick fever'->disease, 'radiation sickness'->radiation_sickness.
  Other/unnamed vectors have no medicine match.
- Existing administration path: medicDutyCureAttempt, called ONLY
  for the medic-duty holder inside villagerCareTick, channel 2 reads
  ONLY Haven stash pharmacy (stashState().medicine), ONLY cure kinds
  (antibiotics/antiparasitic/antimalarial), consumes 1 dose, voiced.
  Ease kinds (cold_remedy/bandage/ors, antibiotics-on-fever) are
  NEVER administered to villagers; medicine in scholar pack or
  pantry is invisible to it; a non-duty tender (incl. HEALHANDS folk
  tender) administers nothing. useMedicine is scholar-self only.
- villagerCareTick tenders: occupation medics + duty holder only;
  tend = daysLeft-1. HEALHANDS care picks are objective presence,
  not a tend/cure event.

## Phase 1 census (declared before treatment sims)

Substrate: healhands treatment substrate — sickconfirm-selected
fragile 8 seeds 253107,253109,253124,253172,253175,253187,253192,
253193; FRAGILEFLOOR=3 + HEALHANDS=1 both legs; competent; 150d
death-aware (healhands horizon; sick villages lived 48-112d).
SHAPED, disclosed; shaped != organic, no convergence claim, no new
seed band. Control leg (MEDBEHIND absent) doubles as census leg:
daily pure-read recorder (both legs identical) counts, per day:
sick villagers (name/disease-id/severity/daysLeft), medicine doses
by kind in stash pharmacy / scholar pack / village pantry,
proper-medicine match per sick villager (cure-match and ease-match
separately, by location), duty holder present, medic-eligible /
occupation-medic / healing-ability holders alive and at Haven,
medicDutyCures cumulative, HEALHANDS care-pick stats cumulative,
medicine say-lines. Wrappers: medicDutyCureAttempt return count,
villagerCareTick calls (observation-only, no RNG/state writes;
stash read via existing v.stash, never stashState() creation).

Census questions: (a) sick-days with proper cure/ease medicine
present anywhere vs in stash; (b) who holds it; (c) does existing
path administer (duty cures by via); (d) medic-ability holders
present on sick-days; (e) sick-days with medicine present but no
administration possible under existing path (ease-only, pack/pantry
only, or no duty holder).

SUBSTRATE-MISSING rule (frozen): if pooled proper-medicine
(cure OR ease) sick-days across the 8 control seeds = 0, or total
medicine doses ever present on sick-days = 0, verdict
SUBSTRATE-MISSING, NO build, NO invented supply, document supply
blank, stop. If supply exists but ONLY where existing path already
administers it (stash cure kinds with duty holder present on all
such sick-days and duty cures fire), likewise no new mechanism —
document and stop. Build only if medicine sits unused behind
tenders (ease kinds, pack/pantry location, or non-duty tender).

## Phase 2 lever (only if census shows unused supply)

Opt-in MEDBEHIND=1 (absent/0 = exact identity: no computation
beyond env read, no RNG, no stats, no voice). Layered on
FRAGILEFLOOR=3+HEALHANDS=1 substrate for the pilot; mechanism
itself in disease/medicine territory (src/js/game.js
villagerCareTick/medicDutyCureAttempt area) and/or
villager-objectives.js only as needed. Do NOT touch competent.js,
win-plan.js, table.js.

Mechanism: a tender who perceives a sick villager AND knows proper
medicine is at hand administers it through the existing medicine
effect mapping (cureEffectFor): cure -> sick record deleted (same
bookkeeping as medicDutyCureAttempt cureIt); ease -> daysLeft-2,
severity-1 floor 1 (treatVillager ease shape). Consumes 1 dose.
Perception gate: medicine in village stash pharmacy or pantry at
Haven (communal stores a Haven tender can see/use) — never
scholar pack (that is the scholar's, deposit-is-consent), never
roster/global knowledge, tender must be at Haven with the patient.
Tenders: existing villagerCareTick tenders (occupation medics +
duty holder) plus, when MEDBEHIND on, a folk tender is NOT added
to villagerCareTick by this arm unless census shows tenders absent
while medicine present — folk administration of labeled medicine
needs no medical-skill claim ("the label says...") but scope is
frozen by census outcome recorded before treatment leg. Wrong
medicine never administered (cureEffectFor 'no' skipped, dose not
burned — unlike scholar gamble, tender reads label). Alien pool
refused. Radiation: no pill administered. Voice: plain words who
gave what to whom and what it does; folk lines never claim skill.
Stats only when MEDBEHIND engages: administrations by kind/effect/
location, with per-administration audit rows (day, tender, patient,
disease, kind, effect, doses before/after).

## Frozen bars (pilot n=8 shaped; §14 binding, no re-score)

Control = census leg (MEDBEHIND absent). Treatment = same 8 seeds,
sole delta MEDBEHIND=1. Fresh control on current master; paired
identical substrate.

1. Primary: (i) sickness people deaths T <= C (causes sickness /
   bad belly, healhands taxonomy); AND (ii) administrations pooled
   >= 3 AND on >= 2/8 seeds (effect observably fires; floor frozen
   here before census, not tuned to it).
2. Guardrails: lost T <= C+1; national T >= C-1; wins T >= C-1;
   people deaths T <= max(C*1.10, C+6); subsistence T <= C+3;
   median survival T >= C-7d. Wave5 faced + faced-or-won-early
   reported, not bars.
3. Validity/GATE: 8/8 both legs, labels exact (FF '3', HEALHANDS
   '1' both; MEDBEHIND absent control / '1' treatment), competent,
   0 instrument errors; proof green incl. off-identity exact,
   wrong-medicine and no-medicine controls; analyzer selftest
   green; perception audit: every administration row shows medicine
   existed at Haven stores, dose consumed, disease matched kind
   (cure/ease per cureEffectFor), tender+patient at Haven.
4. Sense: verbatim administration lines read; truthful, no skill
   claims folk don't have, no spam (<=1 administration per patient
   per day by construction of tend slot).

GO = all pass; earns fresh-screen confirm next run; NO flip in-arm
either way. NO-GO = parked, fast kill honored. Extension: none in
this run (pilot only; confirm is a next-run fresh screen).
Convergence state: parked unless GO (then converging, shaped).

Panel §15 attached (instrument, not judge). Telemetry vs scale-wall
baseline attempted; recorder refusal quoted verbatim if refused,
baseline not rolled. Findings to evidence for coordinator.

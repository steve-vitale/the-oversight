# sim-medadmin-b — prereg (medicine administration; opt-in MEDADMIN)

Run fleshout-loop-b-20261219T0530Z, axis winnability-chain,
arm 1. Predecessor sim-cabinet-b (0430Z): CABINETPOOL GO
pool+deposit (census 7 bottles/21 doses on 6/8, deposited
6 doses on 2 seeds, searches 3, empty 1/3) but medicine
cures 0 both legs — deposited doses never administered.
Committed BEFORE any sim of this arm. Canon read:
docs/CANON.md, docs/DISEASES.md, docs/MEASUREMENT.md
§§9-12,14-15, sim-cabinet-b + sim-meddepart-b +
sim-medbehind-b evidence. No cure mapping invented
('bad belly'/'food poisoning (raw)' still unmapped);
no canon rate/kind/gate/price change; no default flip.

## Audit (code + cabinet corpus — which gates actually bind)

Administration today has exactly ONE path:
villagerCareTick (src/js/game.js ~34425) -> duty holder
only (mid === duty) -> medicDutyCureAttempt (~34347)
channel 2: stash pharmacy kinds antibiotics/antiparasitic/
antimalarial, eff must be 'cure', class must match.
Every other gate below is a hard stop in front of a
deposited dose:

1. DUTY-HOLDER PRESENCE (BINDING, 253187). medicDutyHolder
   (~34250) requires an eligible villager (medical
   occupation / wound_care|herbal_medicine skill / healing
   ability, isMedicDutyEligible ~34241) alive, not away,
   not sev>=2 sick, physically at Haven. villagerCareTick
   returns early if NO occupation medic exists at all, and
   only the duty holder ever calls the cure attempt —
   non-duty occupation medics tend (daysLeft-1) and
   administer nothing (medbehind proof gap 3). Cabinet
   corpus 253187: antibiotics deposited d6, wound fever
   33 person-days after (cure match, sev2), duty/elig/
   ability/occupation at Haven = 0 on every day. Nobody
   whose job it is to hand over a labeled bottle, so 3
   doses sat untouched ~97 stash-days. This is the
   binding gate on the only cure-matched deposit.
2. KIND MATCH (BINDING, 253109; not fixable honestly).
   253109: duty present 87/88 days, antiparasitic
   deposited d10, sick mix tick fever 11 PD / radiation
   2 / bad belly 1 / food poisoning 1. Cure table
   (statusEffects.json): antiparasitic cures gutrot/
   trichinosis only; vs disease (tick fever) eff='no',
   vs radiation 'no' (no pill touches it, DISEASES.md).
   Zero stashMatch person-days. The dose correctly stays
   in the pharmacy — burning it would be a lie. MEDADMIN
   must NOT invent a mapping to fix this seed; it is the
   kind-match lottery, reported as such.
3. EASE KINDS NEVER ADMINISTERED (medbehind gap 1).
   Channel 2's kind list + eff!=='cure' guard skip every
   ease: bandage/cold_remedy/ors (ease-only kinds, canon
   2026-11-11) and antibiotics-vs-fever (ease). In 253187
   antibiotics:ease vs tick fever matched 76 PD from d6 —
   before the first wound-fever cure match at d22. Naive
   ease administration would burn all 3 doses easing
   sev1 tick fever and leave none to cure wound fever.
   Stewardship is part of administration: ease-only kinds
   may be given freely; a cure-capable kind is reserved
   for cures unless the patient is sev>=2.
4. TARGET SELECTION / TIMING. The duty holder attempts a
   cure only on the single sickest patient (lowest health,
   daysLeft>1) per tend slot (reach 1, triage 2). A
   kind-matched patient behind a sicker mismatched patient
   is never attempted that day; a patient at daysLeft==1
   (last chance) is excluded from targeting entirely.
   Ability channel runs first (good: medicine preserved
   when hands can cure) — MEDADMIN keeps that priority.
5. DOSE LOCATION. Only stashState().medicine is read.
   Scholar-pack medicine is invisible to tenders
   (medbehind gap 2) and pantry medicine likewise.
   Deposit-is-consent (medsupply canon): the pack is the
   scholar's property; MEDADMIN does NOT raid it. The
   deposited-dose blank is stash-side, so stash-only is
   the smallest honest lever. Pack/pantry stay documented
   blanks.
6. UNMAPPED VECTORS. villagerDiseaseId (~14949) maps
   wound fever/gut rot/tick fever/radiation only; bad
   belly + food poisoning (raw) return null and
   medicDutyCureAttempt refuses before any kind check.
   No mapping invented here (taxonomy blank, prior arms).

Net: on this substrate exactly one seed (253187) can show
administration at all, capped at 3 deposited doses;
253109's deposit is kind-mismatched by canon. The bar
below is sized to that cap (§14b pool sizing), not to
medbehind's pre-supply floor (>=3 on >=2 seeds), which
this substrate cannot reach — that floor returns on a
fresh band with more deposits, it is not lowered here
silently: this arm's verdict is pilot-only (below).

## Lever (ONE, opt-in MEDADMIN=1, no flip in-arm)

medAdminOn() typeof-guarded env read (browser-safe, same
shape as cabinetPoolOn); absent/=0 = exact current
behavior, proof-pinned (no stats object created, no voice,
no dose touched). Flag on, villagerCareTick first runs a
deterministic (no RNG) administration pass over ALL sick
villagers, before tenders tend:

- Administrator: duty holder if present, else eligible/
  occupation medic at Haven, else any living villager at
  Haven who is not the patient, not away, not sev>=2
  sick (roster order). Reading a label and handing over
  pills is folk-tier work (DISEASES.md cure tiers: folk
  remedies anyone); non-medic voice says so truthfully
  ("reads the label twice, then gives..."). [needs-eyes]
- Patients scanned cure-matches first (severity desc,
  daysLeft desc), then ease-matches; every sick villager
  is considered, not only the sickest; daysLeft==1 cure
  matches ARE attempted (last chance). One administration
  per patient per day (rec stamp).
- Kinds: all six (antibiotics, antiparasitic,
  antimalarial, cold_remedy, bandage, ors) matched by
  cureEffectFor + class, same table useMedicine reads.
  Cure preferred over ease for a patient. Ease rule:
  ease-only kinds (bandage/cold_remedy/ors) given at any
  severity with daysLeft>1; cure-capable kinds given for
  ease only at severity>=2 (reserve stewardship, gate 3).
  Wrong-kind doses are never burned (eff='no' skipped).
- Ability priority preserved: a patient the duty holder
  could cure by held ability (diagnosis gate mirrored)
  is skipped by the medicine pass — hands first, pills
  saved. (Non-duty ability holders do not cure today;
  unchanged.)
- Effects mirror existing channels: cure deletes the
  sick record, dose-1, medicDutyCures.medicine+1 (the
  medicine-cure counter, administrator named in voice +
  stats), radiation/remember/bond/markDiseaseKnown side
  effects as cureIt; ease = daysLeft-2 (min 1) +
  severity-1 (min 1), mirroring treatVillager ease,
  dose-1. Voice names giver, patient, kind, source
  (pharmacy stores) and outcome; ease voice does not
  claim a cure.
- Stats: v.medAdminStats {administrations, cures, eases,
  byKind, byAdminTier, events[{day,admin,patient,kind,
  eff,did}]} created only flag-on. Events are the
  honesty audit trail.
- Stash only (gate 5). No rate/kind/gate/price/perception
  change; sick villagers are hall-visible already.

Proof required regardless of field result (staged,
encounter-realistic): deposited dose + kind-matched sick
villager + NO duty holder => dose consumed, cure applied,
voiced; ease-only kind administered; cure-capable ease
reserved at sev1 / given at sev2; wrong kind untouched;
ability-cure patient skipped (dose saved); matched
patient behind sicker mismatched patient reached;
daysLeft==1 cure attempted; absent/=0 deep identity.

## Substrate + method (frozen)

Paired shaped fragile 8, SAME seeds as cabinet (declared
reuse; shaped != organic, no organic claim): 253107,
253109, 253124, 253172, 253175, 253187, 253192, 253193;
FRAGILEFLOOR=3 + HEALHANDS=1 + MEDSUPPLY=1 + MEDDEPART=1
+ CABINETPOOL=1 BOTH legs, competent, 150d death-aware
horizon (cabinet: villages resolve ~26-103d, cap 150).
Control MEDADMIN absent vs treatment MEDADMIN=1, fresh
both legs on current master. MEDADMIN consumes no RNG;
trajectories diverge only through administered medicine
and its voices. Driver cloned from cabinet-field-driver-b
under own names (medadmin-b), declared changes: env/
labels, CABINETPOOL=1 both legs, MEDADMIN allowlist + leg
gates, medAdminStats capture at end + medDaily stashMatch
already recorded both legs (substrate check).
Pilot = paired 8. Extension: NONE in-arm — shaped band is
exactly these 8 and only one seed carries a cure-matched
deposit; verdict is pilot-only. A confirm needs a fresh
fragile band with more deposits (next arm), where
medbehind's >=3-on->=2-seeds floor applies again. §14 binds.

## Frozen bars (§14 binding, no re-score, no flip in-arm)

1. PRIMARY administration (both halves):
   a. Treatment administrations (medAdminStats) >=2 pooled
      AND strictly greater than control administrations
      (control has no MEDADMIN; any control medicine cure
      via existing duty channel is counted and reported —
      administrations bar must beat it, not assume 0).
   b. Treatment medicine cures (medicDutyCures.medicine)
      >=1 pooled AND >= control medicine cures.
   Reachable cap stated up front: cabinet deposited 6
   doses/2 seeds, cure-matched only on 253187 (3 doses,
   wound fever recurring ~8 episodes). >=2 administrations
   requires the pass to fire repeatedly on that seed (or
   an ease elsewhere); >=3-on->=2-seeds is NOT reachable
   on this substrate and is not the bar (see audit).
2. SUBSTRATE check (classification, frozen): if treatment
   doses deposited ==0 OR treatment stashMatch cure/ease
   person-days (medDaily) ==0, verdict is NO-GO
   SUBSTRATE-MISSING (§14a) regardless of administrations
   (pool never staged the phenomenon). If substrate
   staged but administrations <2, verdict is NO-GO
   PRIMARY (administration pass did not convert a staged
   pool — mechanism or stewardship too tight; metric
   review must say which before any re-run). Kind-match
   failure on 253109 alone is neither: it is expected
   canon behavior, reported in funnel.
3. GUARDRAILS (treatment vs control): sickness deaths
   <= C+2; people deaths <= C+3; searcher deaths == 0
   (any = FAIL, loud); wins/national/table-sat each
   >= C-1; lost <= C+1. Wave4/5 unlock+faced, full seat,
   median survival reported both legs.
4. HONESTY clean: cabinet honesty checks (knownDay,
   deposit=found, no double search, found<=census) PLUS
   every administration event eff in {cure,ease} with
   kind/did recorded, events == administrations,
   administrations == cures+eases, doses consumed ==
   administrations (deposited - end stash - administrations
   >= 0 per seed; scholar-side stash moves reported if
   the residual is nonzero), no administration on a
   patient/kind the cure table refuses.
5. VALIDITY: 8/8 both legs, labels exact (both legs
   MEDSUPPLY=1 MEDDEPART=1 CABINETPOOL=1; control MEDADMIN
   absent, treatment =1), competent, 0 instrument errors;
   proof green incl. absent/=0 identity + staged
   administration demonstration; analyzer selftest green.

GO = primary + guardrails + honesty + validity all pass
(substrate staged implied). Panel §15 treatment vs
control attached (instrument, not judge; intervention
flags MEDSUPPLY,MEDDEPART,CABINETPOOL,MEDADMIN declared).
Telemetry vs scale-wall baseline attempted; refusal
quoted verbatim if refused, baseline not rolled.
Convergence: converging (shaped only, administration
blank) if GO, else parked/killed-at-pilot per §14a.

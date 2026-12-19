# sim-meddepart-b — prereg (departure conversion; opt-in MEDDEPART)

Run fleshout-loop-b-20261219T0330Z, axis winnability-chain.
Predecessor sim-medsupply-b NO-GO PRIMARY: perception+candidate
fire (33 notices, 18 picks/4 seeds) but pick->depart conversion
1/18, 1 search, 0 doses; corpus did not record which gate
converted each pick; silent conversion is the sense finding.
Committed BEFORE any sim of this arm. Canon read: docs/CANON.md,
docs/DISEASES.md, sim-medsupply-b evidence+prereg,
sim-medbehind-b evidence, docs/MEASUREMENT.md §§9-12,14-15.
Disease taxonomy unchanged: 'bad belly'/'food poisoning (raw)'
have NO canon cure mapping; none invented here.

## Audit (code, before prereg — every gate that can convert a pick)

All in src/js/villager-objectives.js unless noted; game.js only
hosts npcNodeTravel (night ban, engaged/away-ledger skips —
delays, objective stays ready) and villager-brain.js hosts
vbrainAlignObjective.

1. ALIGN OVERRIDE (pick-time, before departure): objPick counts
   the MEDSUPPLY pick in medSupplyFromSite, then finishLottery
   calls vbrainAlignObjective; a vbrain override (win-plan hold/
   launch, standing ASSIGN, DUTY top-score w>=core w, EXPEDITION
   hash on indoor core) rewrites the live objective kind. DUTY
   ads weigh 2.2-5.5 vs MEDSUPPLY candidate 2.5-4.5, so a soft
   duty ad can silently eat the medicine errand at pick time.
2. MEDIC DUTY (objMaybeDepart): duty holder's outdoor objective
   converts to indoor chore (medicDutyBlocked++), silent.
3. DANGER (objDanger score: heard gossip <=4 + rain + distance
   + temperament; go <=1, ask 2-3, tighten 4-5, defer >=6):
   - ask: companion asked (unless solo 'alone'); companion
     found -> both heal-gated then depart; companion heal
     sit-out or no companion -> objTightenOrDefer.
   - tighten: objTightenOrDefer shrinks only FORAGE/WATER/TRAPS
     to 1 node; MEDSUPPLY converts to indoor chore, silent.
   - defer: converts to indoor chore, silent.
   - go: rally-guard may add a companion; companion heal
     sit-out -> objTightenOrDefer -> chore for MEDSUPPLY.
4. HEAL GATE (objDepart/objHealGate): hurt searcher sat out;
   objDepart returns false, objective stays ready that day,
   hurtGate blocks re-departure same day; no fate recorded.
5. DELAYS (not conversions): night, engaged, away-ledger,
   expedition-owned, sick, hurtGate sat-out early returns in
   npcNodeTravel/objMaybeDepart — objective stays ready.
6. OVERWRITES: objTick expedition takeover rewrites objective
   to EXPLORE/expedition; a later objPick (idle/done/returning
   refresh, emergency) overwrites a ready objective; death
   idles it. None recorded against the pick.

## Lever (ONE, opt-in, no flip in-arm)

MEDDEPART=1 requires MEDSUPPLY=1 (medDepartOn = both '1').
MEDDEPART absent/=0 = exact MEDSUPPLY-only behavior;
MEDSUPPLY absent = exact identity overall (proof-pinned deep
identity both ways). Perception gates unchanged: searcher acts
only on personally known site + hall-visible sickness + bare
pharmacy (existing MEDSUPPLY candidate gates untouched).

A. INSTRUMENTATION (always under MEDDEPART): every MEDSUPPLY
   pick gets a pickId; exactly one fate record per pick in
   v.medDepartStats {picks, fates[], byGate{}, alignProtected,
   retries, deferVoices} — fate in {departed, danger-ask,
   danger-tighten, danger-defer, companion, duty,
   align-override, heal-sitout, expedition, repick, dead}
   with day, vid, name, site x/y, danger score/verdict where
   applicable, commitment tier, voice text where deferred.
   A pick with no fate at corpus end = silent conversion =
   instrumentation bar FAIL. Delays (night/engaged/sick) are
   not fates; the pick stays live until it departs or a gate
   converts it.
B. COMMITTED DRIVE (character tiers mirror candidate weights:
   high = heal goal or medic-eligible; mid = feed/protect;
   low = else):
   - Align: a MEDSUPPLY pick survives soft vbrain overrides
     (DUTY top-score, EXPEDITION hash) — committed errand, not
     a casual lottery win; counted alignProtected. Hard
     overrides (win-plan, standing ASSIGN) still convert:
     fate align-override, voiced deferral + retry (below).
   - go: depart (rally companion as today; companion heal
     sit-out no longer converts — searcher departs solo).
   - ask: companion asked as today (unless solo); companion
     departs with searcher; no companion / companion sit-out:
     high+mid depart solo (committed), low defers voiced,
     fate danger-ask (no companion) or companion (sit-out).
   - tighten: high departs solo despite tighten-level danger;
     mid+low defer voiced, fate danger-tighten.
   - defer (score>=6, extreme): all defer voiced, fate
     danger-defer. Nobody walks into that for a maybe-cabinet.
   - medic duty holder: hard block, defer voiced, fate duty
     (duty stays with the sick; candidate already excludes the
     holder, this covers duty reassigned after pick).
   - heal sit-out at departure: fate heal-sitout, voiced,
     retry. Expedition takeover / repick / death: fate
     recorded (expedition/repick/dead), no voice (not a
     decision the searcher made at the door).
   - Deferral voice (truthful, perceived facts only): names
     the sick in the hall (count + first name as seen at
     Haven), the bare pharmacy, and the gate in plain words
     (danger on the road / no one to walk with / duty holds
     me here / in no shape to walk); says they will try again
     at dawn. say() when player at Haven (existing departure
     convention); voice text always in the fate record.
     [needs-eyes] on the build commit (new voice).
   - Retry: deferral (danger/companion/duty/heal/align) sets
     a per-searcher retry {site, attempts, nextDay=day+1,
     expiresDay=day+5}; while need stands (candidate gates
     re-checked: sick in hall, pharmacy bare, site known+
     unsearched+in range, not duty/sick) the retry candidate
     targets the retry site at weight 9 (next-dawn priority,
     still lottery + align rules above). Bounded: <=5 retry
     picks (attempts incremented per retry pick) and <=5
     dawns from deferral, whichever first; cleared on depart.
C. Search/deposit/duty-cure downstream unchanged from
   MEDSUPPLY. No cabinet/supply change (ceiling documented).

## Substrate + method (frozen)

Paired shaped fragile 8, SAME seeds as medsupply (declared
reuse, identical-seed before/after on the substrate where
conversion bound; NOT fresh, no organic claim): 253107,
253109, 253124, 253172, 253175, 253187, 253192, 253193;
FRAGILEFLOOR=3 + HEALHANDS=1 both legs, competent, 150d
death-aware horizon (same as medsupply: reachability/scale
question, villages resolve ~48-95d, cap 150). Control
MEDSUPPLY=1 (MEDDEPART absent) vs treatment MEDSUPPLY=1 +
MEDDEPART=1, fresh both legs on current master. Driver cloned
from medsupply-field-driver-b under own names (medDepartStats
+ unresolved-pick snapshot recorded; searcher-death join kept).
Pilot = paired 8. Extension: none in-arm. §14 binds.

## Frozen bars (§14 binding, no re-score, no flip in-arm)

1. PRIMARY conversion: treatment searches >=3 pooled on
   >=2 seeds AND pick->depart conversion >=50% of treatment
   picks (departs/picks; picks=0 => bar missed, not vacuous).
2. INSTRUMENTATION: 100% of treatment picks fate-classified,
   zero silent conversions (unresolved picks = 0).
3. DOSES reported, not primary (cabinet ceiling ~0.64
   bottles/8 seeds). Classification frozen: searches bar met
   AND doses deposited ==0 AND every searched ruin
   cabinet-empty (lootMedDoses==0) => SUBSTRATE-MISSING
   (cabinet scale), not NO-GO mechanism. Searches bar missed
   => NO-GO mechanism/conversion, classified by gate counts.
4. GUARDRAILS (treatment vs control): sickness deaths
   <= C+2; people deaths <= C+3; searcher deaths on MEDDEPART
   trips == 0 (any = guardrail FAIL, reported loudly);
   wins/national/table-sat each >= C-1; lost <= C+1.
   Wave4/wave5 unlock+faced, full seat, median reported.
5. HONESTY audit clean: every depart/search knownDay <= day;
   deposit doses == found; no site searched twice; deferral
   voices name only perceived sick/pharmacy/gate (sense-read
   verbatim + fate voice fields); searched-report accurate;
   deposit-is-consent (existing path unchanged).
6. VALIDITY: 8/8 both legs, labels exact (control MEDSUPPLY=1
   MEDDEPART absent + no medDepartStats; treatment both =1),
   competent, 0 instrument errors; proof green incl. absent/=0
   deep identity both flags; analyzer selftest green.

GO = primary + instrumentation + guardrails + honesty +
validity all pass (doses classification may still read
SUBSTRATE-MISSING on cabinet scale — that is a GO on
conversion with supply ceiling named, not a mechanism NO-GO).
Panel §15 treatment vs control attached (instrument, not
judge; intervention flags MEDSUPPLY,MEDDEPART declared).
Telemetry vs scale-wall baseline attempted; refusal quoted
verbatim if refused, baseline not rolled. Convergence:
parked unless GO (then converging, shaped only).

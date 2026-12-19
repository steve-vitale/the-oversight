# sim-medadmin-b — evidence (PRIMARY PASS / NO-GO GUARDRAIL)

Run fleshout-loop-b-20261219T0530Z, axis winnability-chain.
Prereg committed before any sim: sim-medadmin-b-prereg.md
(378aedcaa). Build 47fc097df [needs-eyes]. Canon: CANON.md,
DISEASES.md, MEASUREMENT.md §§9-12,14-15. Convergence
state: converging on administration mechanism (shaped
substrate only, no organic claim) but verdict NO-GO on
frozen guardrail — MEDADMIN/MEDSUPPLY/MEDDEPART/
CABINETPOOL stay opt-in, no flip in-arm. Heartbeat blocked
by registry lock at start, succeeded on retry before sims.

## Audit headline (which gates bound)

One administration path existed: villagerCareTick ->
duty holder only -> medicDutyCureAttempt channel 2
(stash, cure kinds only). Binding gates: (1) duty-holder
presence — 253187 antibiotics + wound fever 33 PD, no
eligible villager any day, villagerCareTick early-returns
with no occupation medic; (2) kind match — 253109
antiparasitic vs tick-fever/radiation mix, eff='no' by
canon, correctly unburned; (3) ease kinds never given
(bandage/cold_remedy/ors + antibiotics-vs-fever), with a
stewardship trap: antibiotics:ease matched 76 PD from d6,
before the first wound-fever cure match d22; (4) target
selection — only sickest patient, daysLeft>1, attempted;
(5) location — stash only, pack/pantry invisible
(deposit-is-consent kept); (6) unmapped vectors (bad
belly/food poisoning) refuse before kind check.

## Lever built (opt-in MEDADMIN=1)

Deterministic (no RNG) administration pass at the head of
villagerCareTick over ALL sick villagers: administrator =
duty holder, else eligible/occupation medic at Haven, else
any healthy villager at Haven (folk label-reading voice).
Cure matches before ease; all six kinds via cureEffectFor
+ class; ease-only kinds given freely (daysLeft>1),
cure-capable kinds reserved for cures unless severity>=2;
wrong kind never burned; patient the duty holder could
cure by ability skipped (hands save pills); daysLeft==1
cure attempted; one administration/patient/day; cure and
ease effects mirror medicDutyCureAttempt/treatVillager;
v.medAdminStats events audit trail flag-on only.
Absent/=0 exact identity, proof-pinned. No canon rate/
kind/gate/price change.

## Verdict vs frozen bars (§14 binding, no re-score)

**NO-GO GUARDRAIL** — primary passes, one guardrail
breaches, so the run is NO-GO. No re-score.
- PRIMARY administrations: treatment 3 pooled (all cures,
  all folk tier, all 253187) vs control 0 (bar >=2 and
  >C). PASS.
- PRIMARY medicine cures: treatment 3 vs control 0
  (bar >=1 and >=C). PASS.
- SUBSTRATE staged: deposited 6 doses/2 seeds both legs,
  stashMatch 109 PD control (253187), census 7 bottles/
  21 doses both legs. PASS (not substrate-missing).
- GUARDRAILS: sickness 5 vs C 5 (<=+2 PASS), people
  deaths 57 vs C 51 (+6, bar <=+3 FAIL), searcher deaths
  0, wins 6>=6, national 3>=3, table sat 6>=6, lost
  2<=2. FAIL on people deaths alone.
- HONESTY clean, VALIDITY clean (8/8 both legs, labels
  exact, 0 instrument errors, fates 3/3 unresolved 0).
- Pairing exactness: 7/8 seeds identical outcomes both
  legs; the sole divergent seed is 253187, the sole
  administration seed. Control reproduces cabinet
  treatment wall exactly (national 4, sat 7, wins 7,
  people 51, sickness 5) — substrate check.

Kill classification (§14a): NOT concept-dead — the
mechanism administered exactly as designed (3/3 doses,
cure-matched, voiced, no waste). The guardrail breach is
single-seed trajectory perturbation on the one divergent
seed (below), the swing size cabinet's metric review
warned of; but §14 binds: guardrail breach = NO-GO
regardless of mechanism. The arm returns for a fresh-band
confirm with the same bars (medbehind floor >=3 on >=2
seeds applies there); it does not flip on this pilot.

## Funnel both legs (pooled 8 shaped fragile seeds)

Control (MEDSUPPLY+MEDDEPART+CABINETPOOL): census 7/21,
notices 30, picks/departs/searches 3, empty 1, doses
deposited 6 (253109 antiparasitic, 253187 antibiotics),
sick PD 331, ability cures 57, medicine cures 0,
administrations 0, stashMatch 109 PD all on 253187
(antibiotics ease 76 + cure 33), end stash 3+3 untouched.
Treatment (+MEDADMIN): notices 27 (253187 divergence),
searches 3, empty 1, deposited 6, sick PD 266, ability
cures 57, medicine cures 3, administrations 3 (cures 3,
eases 0, folk 3, antibiotics 3), end stash 253187 0 /
253109 3 (kind mismatch correctly preserved). Ease
stewardship held: no sev1 tick-fever dose burned d6-20;
first administration was the d21 wound-fever cure.

253187 story: Blanca (folk, no medic in village) cured
Sophia's wound fever d21, d24, d25 — same patient
recontracting within days (control: Sophia died to a
monster d23; treatment she lived to d31). All 3 doses
spent on one repeatedly-wounded villager in 5 days; the
village then diverged hard: sick PD 127->62 yet people
deaths 10->16 (wound_fever deaths 4, starvation 3,
monster 4), lost d60 regional vs won d103 national.
Curing her changed who ranged, fought, and ate; the
downstream deaths are not medicine toxicity (no dose
harmed anyone; sickness-cause deaths equal) but a
butterfly through a fragile village. Honest read: one
seed cannot distinguish "administration hurts" from
"any perturbation flips this village" — cabinet's own
perturbation flipped 253109/253187 the other way.

## Wall numbers (shaped fragile 8, paired; shaped != organic)

Control: national 4, table sat 7 (full 0, lesser 7), wins
7, wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 7, median 90d, lost 1, people 51,
sickness 5, subsistence 9.
Treatment: national 3, table sat 6 (full 0, lesser 6),
wins 6, wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 6, median 90d, lost 2, people 57,
sickness 5, subsistence 10. All deltas are 253187 alone.

## Proof (scripts/test-medadmin-b.js, 50/50)

Staged seed-11 encounter: absent and =0 identical (no
duty + antibiotics = still sick, doses untouched, no
stats, tend 4->3); on/no-duty cure (dose-1, counted,
voiced); folk administrator with nobody eligible (label
voice, cure lands); bandage ease administered (dose-1,
daysLeft eased, no cure claimed); antibiotics reserved
vs sev1 tick fever, given vs sev2; wrong kind untouched
(253109 shape); sole dose allocated to cure over ease
across patients; daysLeft==1 cure lands; duty ability
cure saves dose; pack medicine not raided. Analyzer
selftest 8/8 (GO, substrate-missing, primary-thin,
instrumentation, validity, honesty x2). test-medbehind-b
27/27 and test-cabinet-b 991/991 still green.

## Panel (§15, instrument not judge)

medadmin-b-panel.md/.json + before/after .json.gz
attached; compare with --intervention-flags MEDSUPPLY,
MEDDEPART,CABINETPOOL,MEDADMIN declared. Decision
review_required (exit 2): table/win/national -0.125
regression/change_watch, community loss +0.125, village
deaths/run -0.75 no_material_signal (panel counts all
deaths incl. scholar-side; analyzer people 57 vs 51 —
different populations, both reported), most metrics
not_observed (pseudo-panel). Panel does not override
verdict; it agrees the movement is one seed.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal
verbatim, baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
(exit 2)

## Sense-read (verbatim)

All 3 administrations, truthful giver/patient/kind/
outcome, folk competence explained not faked:
"Blanca reads the label twice, then gives Sophia the
antibiotics from the pharmacy stores. The wound fever
breaks within the day. (Sophia is going to make it.)"
(253187 d21, d24, d25 — identical line three times is
the honest repetition of the same act; flag: a re-cure
of the same patient within days could voice the relapse
("again") instead of reading as a fresh event. Needs
Steve's eyes before any flip [needs-eyes on build].)
Tend voice unchanged (sits-with 38 control / 36
treatment). 253109 pharmacy still stocked and silent —
now truthfully so: wrong bottle for the sickness in the
hall, and the pass correctly refuses to burn it.

## Village assessment

Who thrived/died: 7/8 identical both legs (6 won, 253175
lost d26 both). 253187 is the whole story: medicine
finally reached a sick villager in a village with no
healer at all — and that village, perturbed, died at
d60 instead of winning at d103. Searchers Fiona/Paisley/
Esperanza home alive both legs; nobody died on the
errand. Missing capability now, in order: (1) confirm
band — administration proven on 1 seed, guardrail
unjudgeable on 1 divergent seed; fresh fragile band with
more deposits, medbehind floor applies; (2) repeat-cure
stewardship — 3 doses to one recontracting patient in
5 days vs saving for others (design question, not a
silent rule: withholding from a sick villager in front
of you needs Steve's call); (3) contact — 4/7 census
bottles still unsearched; beyond-board scholar-only;
(4) pack/pantry location + unmapped vectors unchanged.
Blank filled: administration mechanism. Blank
documented: guardrail verdict on wider substrate.

## Metric review

Metrics held; no re-score. Notes: (1) administrations
primary was the right endpoint — it fired 3x exactly
where audit predicted and nowhere else; deposit/census
would have read identical both legs. (2) People-deaths
guardrail <=C+3 on a substrate where ONE divergent seed
swings +6 is a coin flip, not a safety measurement —
cabinet warned of this and the bar was kept anyway for
comparability; next prereg should size guardrails to the
divergent-seed count or judge them on the confirm band,
stated before sims, not after. (3) Analyzer SICKNESS
cause list ['sickness','bad belly'] misses wound_fever
deaths (treatment 253187: 4, control 0) — sickness
guardrail read 5=5 while wound-fever deaths moved;
taxonomy fix for next analyzer clone, disclosed here.
(4) stashMatchCurePD treatment reads 0 because cures
land before the daily snapshot — events, not snapshots,
are the administration record.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-19 — medic administration — MEDADMIN
  primary PASS (3 administrations/cures, folk tier,
  253187) but NO-GO GUARDRAIL: people deaths 57 vs 51
  (+6, bar +3), all on the sole divergent seed (won
  d103 -> lost d60). Mechanism proven, flip blocked
  pending fresh-band confirm (sim-medadmin-b evidence).
  [needs-eyes on build commit 47fc097df]
- [steve-call] 2026-12-19 — repeat-cure stewardship:
  all 3 doses cured the same recontracting patient in
  5 days. Save doses for other patients / relapse
  voice ("again"), or give to the sick villager in
  front of you every time?
- [open] 2026-12-19 — instruments — analyzer SICKNESS
  cause list misses wound_fever deaths; fix taxonomy
  in next clone (treatment 4 vs control 0 hidden).
- [open] 2026-12-19 — medic contact — unchanged: 4/7
  census bottles unsearched, beyond-board scholar-only,
  pack/pantry medicine invisible, bad belly/food
  poisoning unmapped.

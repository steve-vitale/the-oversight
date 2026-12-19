# sim-meddepart-b — evidence (GO CONVERSION / SUBSTRATE-MISSING cabinet)

Run fleshout-loop-b-20261219T0330Z, axis winnability-chain.
Prereg committed before any sim: sim-meddepart-b-prereg.md
(29868512b). Build 84fd5ad4a [needs-eyes]. Canon: CANON.md,
DISEASES.md, MEASUREMENT.md §§9-12,14-15. Convergence state:
converging on conversion (shaped substrate only, no organic
claim); MEDSUPPLY/MEDDEPART stay opt-in, no flip in-arm.
Heartbeat at start timed out at 60s (registry lock held);
noted and continued per brief, did not block.

## Audit headline (which gate actually binds)

Every conversion gate was audited (prereg): vbrain align
override at pick time, medic-duty block, danger ask/tighten/
defer (MEDSUPPLY not in the FORAGE/WATER/TRAPS tighten-shrink
set, so tighten = chore), companion refusal/sit-out routing
into tighten-or-defer, heal sit-out, expedition takeover,
repick/death overwrite, plus delay-only gates (night, engaged,
sick, away-ledger). In the treatment corpus the binding gate
was ALIGN: 2 of 3 picks would have been eaten by a soft vbrain
override (DUTY top-score / EXPEDITION hash) at pick time and
were protected by the committed drive; the third needed no
protection. Danger/duty/companion/heal gates fired ZERO times
in treatment — every protected pick then departed same-day.
Control (MEDSUPPLY only, same seeds/master) converted 2/16
picks to departures; the corpus still cannot name control's
gates (instrumentation is treatment-only by design), but the
alignProtected count + same-day departures identify soft align
override as a first-order silent converter, ahead of the door
danger gates the medsupply evidence suspected.

## Lever built (opt-in MEDDEPART=1, requires MEDSUPPLY=1)

Fate instrumentation (one fate per pick: departed / danger-ask
/ danger-tighten / danger-defer / companion / duty /
align-override / heal-sitout / expedition / repick / dead, with
day/searcher/site/tier/danger/voice), committed drive (soft
align protection; high tier departs despite tighten; high/mid
depart solo at ask without companion; low defers voiced at
ask; all defer voiced at defer-level danger, duty, heal
sit-out, hard align override), truthful deferral voice naming
hall-visible sick + bare pharmacy + gate, bounded next-dawn
retry (weight 9, <=5 retry picks, <=5 dawns). Absent/=0 exact
MEDSUPPLY-only identity; MEDSUPPLY absent exact identity
overall (proof-pinned). Perception gates unchanged.

## Verdict vs frozen bars (§14 binding, no re-score)

**GO CONVERSION / SUBSTRATE-MISSING (cabinet scale)** — the
frozen classification: searches bar met, doses deposited 0,
every searched ruin cabinet-empty.
- PRIMARY: searches 3 pooled on 3/8 seeds (bar >=3 on >=2)
  AND conversion 3/3 = 100% (bar >=50%). PASS, exactly at the
  searches floor.
- INSTRUMENTATION: fatePicks 3 = picks 3, fates 3, unresolved
  0. PASS — zero silent conversions.
- DOSES: 0 found/deposited, byKind {}, medicine cures 0 both
  legs; lootMedDoses 0 on all 3 searched ruins => cabinet
  SUBSTRATE-MISSING, not mechanism NO-GO.
- GUARDRAILS: sickness 8 vs control 7 (<=+2), people 60 vs 64
  (<=+3), searcher deaths 0, wins 6=6, national 4 vs 5 (>=-1,
  exactly at margin), table sat 6=6, lost 2=2. PASS.
- HONESTY clean, VALIDITY clean (8/8 both legs, labels exact,
  control medDepartStats null, 0 instrument errors).

## Funnel both legs (pooled 8 shaped fragile seeds)

Control (MEDSUPPLY=1): notices 29, picks 16 (253107: 9,
253187: 6, 253109: 1), departs 2, searches 2, empty 2,
doses 0, conversion 12.5%. Sick person-days 255 (tick fever
152, wound fever 67, bad belly 16, radiation 13, food
poisoning (raw) 7 — last two still no canon cure mapping).
Ability cures 49, medicine cures 0, searcher deaths 0.
Treatment (+MEDDEPART=1): notices 28, picks 3 (253107 d15
Esperanza, 253109 d9 Paisley, 253187 d5 Fiona — all low tier,
all knownDay < depart day), departs 3, searches 3, empty 3,
doses 0, conversion 100%. Gate counts: departed 3;
danger-ask/tighten/defer 0, companion 0, duty 0,
align-override 0, heal-sitout 0, expedition/repick/dead 0;
alignProtected 2, retries 0, deferVoices 0. Sick person-days
275, ability cures 58, medicine cures 0, searcher deaths 0.
Pick count falls 16->3 because a completed search reports the
site searched-empty to the hall and the errand correctly stops
re-bidding; control picks accumulate precisely because they
never convert. Denominator caveat in metric review.

## Wall numbers (shaped fragile 8, paired; shaped != organic)

Control: national 5, table sat 6 (full 0, lesser 6), wins 6,
wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 6, median 90d, lost 2, people 64,
sickness 7, subsistence 11.
Treatment: national 4, table sat 6 (full 0, lesser 6), wins 6,
wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 6, median 90d, lost 2, people 60,
sickness 8, subsistence 10. National -1 is 253187 flipping
national->regional (still won, 90d); with zero doses moved
this is trajectory perturbation from protected picks/departures,
inside the frozen guardrail margin, reported not hidden.
Master has moved since medsupply (control here is MEDSUPPLY=1
on current master, not the medbehind census leg).

## Proof (scripts/test-meddepart-b.js, 61/61)

Staged average encounter (seed 19 full roster, sick villager +
occupation-medic duty tender + heal-goal high searcher + low
searcher + known ruin): tighten danger converts without
MEDDEPART and departs with it (away ledger + node + voice
observed); ask + low + solo defers with truthful voice + retry
next dawn at weight 9, retry departs and clears; defer-level
high defers (where reachable in staging); duty hard block and
companion sit-out fate-recorded; soft DUTY align protected,
hard ASSIGN align converts with fate+retry; search->deposit->
duty-cure end-to-end (3 doses deposited, patient cured, 1 dose
consumed); fate completeness; absent/=0 deep identity both
flags (snapshot deep-equal, no stats/retry/voice). Analyzer
selftest 7/7 (incl. GO, cabinet SUBSTRATE-MISSING, missing-fate
instrumentation NO-GO). Existing test-medsupply-b 43/43 still
green. Old-code-fails: medDepart* functions absent on master
without this change (asserted in proof).

## Panel (§15, instrument not judge)

meddepart-b-panel.md/.json + before/after .json.gz attached;
compare with --intervention-flags MEDSUPPLY,MEDDEPART declared.
Decision review_required (exit 2): national -0.125
regression_watch, village deaths +2.5/run regression_watch
(panel counts all deaths incl. scholar-side rows; analyzer
people deaths 60 vs 64 — different death populations, both
reported), table/win delta 0, most metrics not_observed
(pseudo-panel from field legs). Panel does not override verdict.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal verbatim,
baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." (exit 2)

## Sense-read (verbatim)

Treatment departures/returns, all truthful (known ruin, fever
in hall, pharmacy bare, empty cupboards, searched report
matches voice, no re-search):
"Fiona heads for the old ruin they know — fever in the hall
and the pharmacy bare. \"If there's medicine left out there,
I'll find it.\"" (253187 d5, known since d1)
"🩹 Fiona is back from the ruin empty-handed. \"Searched every
cupboard. No medicine left in that place — don't send anyone
else.\"" (d6)
Same shape for Paisley (253109 d9-10) and Esperanza (253107
d15-16). No deferral occurred in the corpus, so deferral voice
is proof-pinned only (staged, seed 19): searcher stays, names
the sick villager + bare pharmacy + gate reason + "I have not
forgotten. I will try again at dawn." — needs Steve's eyes on
the wording before any flip [needs-eyes on build commit].
Sense finding vs medsupply: the silent-conversion class is
closed for treatment picks — every pick either visibly
departed or would have carried a named fate + voice.

## Village assessment

Who thrived/died: 6/8 won both legs; lost both legs 253175
(26d, village rank — died early before any pick) and 253109
(national but not won, 86d). Treatment searchers Fiona,
Paisley, Esperanza all came home empty-handed and alive;
nobody died on the errand. Sickness deaths 8 vs 7, people
deaths down 64->60, ability cures up 49->58 — perturbation
scale, no medicine mechanism to credit (zero doses exist on
this substrate: 3 searched ruins, 3 empty cabinets).
Missing capability now, in order: (1) cabinet pool — one home
ruin/seed at 8% cabinet; conversion is solved on this
substrate and supply is still lottery-thin (beyond-board
buildings / trade / cabinet scale is the next blank);
(2) seeds with no pick at all (253124/253192 notices but no
candidate win; 253172/253193 zero notices — perception/contact
still thin); (3) administration gaps from medbehind remain
moot until a dose exists. Blank filled: departure conversion
+ fate instrumentation. Blank documented: cabinet scale.

## Metric review

Metrics held; no re-score. Notes: (1) conversion denominator
is endogenous — success shrinks picks (searched report stops
re-bidding) while failure inflates them, so 100% on n=3 picks
is weaker evidence than the same rate on n=16; the searches
bar (>=3 on >=2 seeds) is the load-bearing half and met
exactly. A confirm on a fresh band should keep both bars and
report picks alongside. (2) alignProtected was not a frozen
bar but proved the diagnostic: soft align override, not door
danger, was the binding converter on this substrate — future
errand levers (any new objective kind) should expect the same
silent align tax and either protect or instrument it.
(3) Danger-tier shape (tighten/ask) never fired in corpus;
it is proof-pinned only — do not claim field evidence for it.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-19 — meddepart — GO CONVERSION /
  SUBSTRATE-MISSING (cabinet): MEDDEPART conversion 3/3,
  searches 3 on 3 seeds, 100% fates, guardrails pass; 0 doses,
  all searched ruins cabinet-empty. Soft vbrain align override
  was the binding silent converter (alignProtected 2/3 picks),
  door danger/duty/companion gates fired 0x in treatment
  (sim-meddepart-b evidence). No flip in-arm; confirm needs
  fresh band + Steve eyes on deferral voice.
- [open] 2026-12-19 — medic supply — cabinet pool is now the
  binding blank: conversion solved on shaped substrate, supply
  capped ~0.64 bottles/8 seeds (one home ruin, 8% cabinet);
  beyond-board buildings (villager node clamp 0..8), trade, or
  cabinet scale next.
- [open] 2026-12-19 — instruments — any new objective kind
  pays a silent align tax (DUTY top-score / EXPEDITION hash
  rewrite at pick time, pick already counted); instrument or
  protect new errands by default.
- [open] 2026-12-19 — disease taxonomy — 'bad belly' / 'food
  poisoning (raw)' still unmapped (27/275 treatment sick
  person-days; no mapping invented).

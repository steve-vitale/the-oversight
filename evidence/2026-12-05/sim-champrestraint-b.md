# sim-champrestraint-b — evidence (lead-protection restraint on holderlaunch pair)

**Verdict: NO-GO** (frozen prereg §3, `sim-champrestraint-b-prereg.md`)
on two bars: **P-SPREAD** (any-tier seeds 5 → 6, bar before+2)
and **G-VILLAGES** (villages lost 8 → 11, bar ≤ before+2; the
unrestrained half passed, 11 ≤ 10+1). The lead-death guardrails
this arm was built for **both pass** — absolute 2 → 1
(unrestrained 1, after 1) and per-fought 6.06% → 2.94%
(unrestrained 2.50%) — but honestly: on this band the
unrestrained pair never produced the lead-death cost in the
first place (1 death in 40 fought, an 8-round fight taking 90
damage, identical in both pair legs), so restraint had almost
nothing to prevent. It fired 4 times, kept 75% of unrestrained
kills (6 of 8), and the villages it walked home did not
obviously thank it. All three levers stay env-gated OFF; no
ENABLE-GO, no default flip. Kill taxonomy (§14a): **guardrail
breach + weak primary on a hard band, concept unproven** — not
CONCEPT-DEAD (the mechanism fired exactly where staged and the
standing199 lead-death shape is real), and not a re-score.

Band 114401–114416 fresh (prereg §2), competent verbatim, 150d,
substrate pinned all legs; before all three levers unset,
unrestrained GEARACCESS+HOLDERLAUNCH=1, after all three =1.
Base master `0db4b74bd`, prereg `ee8ddc68a`, lever+instruments
`ce35a45f5`. Pilot gate (§9) passed on 114401–114408: restraint
fires 3 (≥2), any-tier seeds after 3 ≥ before−1, lead deaths
after 0 ≤ unrestrained+1; remaining 8 seeds ran all legs;
judged on 16.

## Frozen bars (§3) — exact numbers

| Bar | Rule | Before | Unrestrained | After | Pass |
|---|---|---|---|---|---|
| P-SPREAD | any-tier seeds ≥ before+2 | 5 | 6 | 6 (+1) | **FAIL** |
| P-KILLS | kills ≥ before, kill seeds ≥2, ≥50% unrestrained | 4 kills, 2 seeds | 8 kills, 5 seeds | 6 kills, 4 seeds (75%) | pass |
| P-IDLE | idle ≤ before−2 or ≤1 | 7 | 1 | 1 | pass |
| G-LEAD-ABS | lead ≤ before+1 AND ≤ unrestrained | 2 | 1 | 1 | pass |
| G-LEAD-RATE | lead/fought ≤ before+2pp AND ≤ unrestrained+1pp | 6.06% (2/33) | 2.50% (1/40) | 2.94% (1/34) | pass |
| G-VP | vp deaths/100d delta ≤ +2.0 | 10.40 | 10.42 | 11.70 (+1.30) | pass |
| G-VILLAGES | lost ≤ before+2 AND ≤ unrestrained+1 | 8/16 | 10/16 | 11/16 (+3) | **FAIL** |
| G-COMMUNITY | panel 16/16, ≠ regression_signal | 0.500 | — | 0.6875, regression_watch | pass |
| W0 | 0 errors; flags match legs | — | — | — | pass |
| INSUFFICIENT | holder/deposit/restraint fires ≥3 | 0/0/0 | 211/24/0 | 204/19/4 | not hit |
| All-deaths (diagnostic) | not judged | 72.92/100d | 81.33 | 83.94 | — |

Analyzer selftest 28/28; proof `test-champrestraint-b.js` 26/26
(encounter-gear staged party: wounded lead 30 HP + tier-3
holder + wave-4 → voiced walk-home, no fight damage, expedition
cut short; healthy lead / no holder / wave-3 / HP=40 boundary
all inert; off and off-after-on inert); holderlaunch proof
re-run 29/29 post-corpus.

## What the three legs did

This is a hard band: 114407 lost day 32 in every leg, 8/16
villages lost even before, standing 199 on 9 before-leg seeds.
The pair still works directionally — fought 33 → 40
unrestrained, kills 4 → 8 on 5 seeds, idle stranded 7 → 1,
wave-5 reach 5/16 → 8/16, tier strikes 48 → 130 — but the
any-tier seed spread is only +1 here (vs +7 on the standing199
band): five before-leg villages already got a tier weapon into
a wave-4 fight. The village-collapse cost from holderlaunch
arm 1 **replicates on this band**: lost 8 → 10 unrestrained,
median survival 150 → 145d, and restraint does not buy it back
(11 lost, median 135d). Across three bands the pair's
villages-lost delta reads +4 / −2 / +2 (unrestrained) — band
luck dominates, cost is real sometimes, and no restraint at
the fight door addresses it: villages are spent by launching
more, not by dying at doors.

Restraint's 4 fires: 114402 d68 (Aki, 34 HP, algorithm — Sam
called it; that village survived unrestrained at 199 and was
lost d107 after), 114405 d59+d74 (Caleb, 38 HP, algorithm,
twice; unrestrained Caleb's village killed 2, after 0 kills
but standing 585 vs 540, survived both), 114412 d58 (Alexei,
14 HP, strike — Pamela called it; survived 620, 1 kill, the
clean save shape). Net: restraint traded contact for safety
at roughly even value on n=4, with the one clear village flip
going the wrong way. The single after-leg lead death
(114416 d103, eater, 8 rounds, 90 taken) is byte-identical to
unrestrained — a healthy lead losing a long fight, outside
this lever's design envelope by construction.

## Wall numbers

Before: national 0/16, table — (not observed), wins 0/16,
wave-4 15/16, wave-5 5/16, median survival 150d, villages
lost 8/16. Unrestrained: national/table/wins 0/16, wave-4
15/16, wave-5 8/16, median 145d, lost 10/16. After: 0/16
everywhere, wave-4 15/16, wave-5 8/16, median 135d, lost
11/16. Scale wall unmoved; best standing 690 (114401, both
pair legs, from 199 before) still reads regional.

## Balanced panel (§15) + telemetry

`champrestraint-b-panel.md` attached (16 paired,
review_required screen). Community loss 0.500 → 0.6875
regression_watch (G-COMMUNITY passes on the frozen rule);
village deaths/100d 72.46 → 83.50 regression_watch (all-deaths
definition, diagnostic); national 0 → 0. Telemetry vs
scale-wall baseline: **recorder-refusal as expected** ("all 16
--current rows carry top-level anchorCommit…"), reported
as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: 114401 pair legs (199 → 690, wave-5, 1 kill —
the pair's best conversion), 114411 (lost both pair legs but
standing 475 with 3 kills, spent winning), 114414 (395 → 645).
Who died and why: the band's quiet villages get spent —
114410 survived pinned before, lost d98 in both pair legs;
114409 survived before, lost d145 pair legs at standing 330;
114403 survived before, lost d104 pair legs. Restraint voice
in-corpus 4/4 fires: "Sam looks at Aki's wounds and shakes
their head. 'Not like this. We walk home while we can still
walk.'" — reads as a person protecting their leader. One
sense defect found and fixed post-corpus: when the holder IS
the wounded lead, the line read "Caleb looks at Caleb's
wounds…" (2 of 4 fires); now "Caleb looks down at their own
wounds…" with a proof check (26/26). Behavior identical;
corpus lines are the pre-fix wording, disclosed here.
Knowledge/capability missing: not restraint — villages still
die at 199 or spend themselves reaching 300–690 without a
second link; the scale wall, not the door, binds.

## Metric review (§14)

Bars held as frozen; NO-GO stands, no re-score. Two honest
notes for the NEXT prereg: (1) P-SPREAD's +2 is band-sensitive
— it measured +2/+7/+1 across the three pair bands while
kills/idle/wave-5 moved consistently; a spread bar pooled
across bands or a kill-seed-spread primary would price the
pair more stably than any single band. (2) G-LEAD as now
frozen (abs + rate, both baselines) behaved exactly as
intended — it passed because there was little to prevent;
the standing199 band remains the only one where lead deaths
actually spiked, so restraint's value is still untested where
it matters. A restraint confirm would need a band screened
for unrestrained lead-death incidence (or deliberate reuse of
a lead-death band as a mechanism check, labeled as such) —
spending another fresh band hoping lead deaths show up is how
this arm got n=4 fires. Convergence: **converging** — pair
effect consistent in direction, cost localized to village
spend, restraint mechanism proven staged + in-corpus but
unpriced.

Next blank: (1) pair enablement decision needs the
villages-lost cost priced across bands, not another single
band — pooled re-judge of the three existing corpora under
one frozen rule, or Steve-call on accepting the spend;
(2) veterans-bind villager voice (tracker blank #2);
(3) gear social life / corpse loot.

## Incidents

Heartbeat timed out once mid-confirm (registry contention,
known; noted, continued). Sibling load stretched each 8-seed
leg to ~6–8 min wall (4-way seed-parallel chunks). No VM
restart, no write flap, master did not move under the arm.
Corpus ~159MB across 48 per-seed files, committed whole per
arm convention.

## Files

Prereg `sim-champrestraint-b-prereg.md` (`ee8ddc68a`);
lever+instruments `ce35a45f5` (CHAMPRESTRAINT in
`src/js/villager-agency.js`, env-gated OFF, off byte-identical
by construction + proof; driver/analyzer/panel-builder/proof);
corpora `perseed-champrestraint-b-{before,unrestrained,after}/`
(16×3); analyses `champrestraint-b-{before,unrestrained,after}-analysis.json`,
`champrestraint-b-compare.json`; panel `champrestraint-b-panel.md`
+ `.json` + `-{before,after}.json.gz`. Finding appended to
hidden_files/sim-findings.md (pair villages-lost cost across
bands). No push/bump/merge/flip by worker — coordinator merges
--ff-only, merged locally pending ship.

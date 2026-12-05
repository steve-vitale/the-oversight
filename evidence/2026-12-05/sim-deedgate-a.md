# Deed gate / table leg diagnosis — EVIDENCE (arm sim-deedgate-a)

Run: fleshout-20261205T0715Z (Loop A). Axis: scale-onramp.
Base master 67fd32515 (courtshape flip); prereg bd97330d8;
instruments 952227bcf; proof 16/16 before corpus.
Fresh band 150901-150916, 16 seeds x 150d death-aware, one
shaped leg, flags pinned explicit COMPETENT_TALK=1
PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
COURT_SHAPE=host; RAISER_SEAT/ANSWERMAIL_DRIVE unset.
Competent policy. DIAGNOSTIC ONLY: no src/js change, no win
price / deed gate / bar touched. Heartbeat at start:
registry lock held >120s, skipped (noted, tree-only work).
Pilot §9: first 8 national-ever 7/8, 0 instrument errors —
extend rule met, judged on full 16. (Pilot batch hit a
900s wall-clock timeout under sibling load after 5 seeds;
remaining seeds run in batches, corpus complete 16/16.)

## Verdict vs prereg (metric binding §14)
- **GATE: PASS.** National-ever 14/16 (bar >=6), 0 instrument
  errors, corpus 16/16.
- **PRIMARY: PASS — DIAG-GO.** Attribution 14/14 national
  seeds (100%, bar >=80%) on BOTH hierarchies, margins
  quantified per seed in deedgate-summary.json.

## Answer: which leg binds, by how much, why
**The table is not blocked by a deed bar. It is offered,
announced, and never sat — and the predecessor "table 0/16"
was partly an instrument read error.**

1. **Instrument defect (predecessor corpora).** Courtconfirm/
   courtshape drivers read `tableWaiting` from `state` and
   `tableDone` from `state.prog`; both live on `scholar.prog`
   (progState()). Those reads are always false — proof test 16
   pins it live, and this corpus records the legacy reads
   alongside: legacy 0/16 while true pg waiting/announced is
   **16/16**. Reconstructing lesser-seat legs from the old
   daily census: lesser legs met in 16/16 courtshape-shaped
   and 16/16 courtconfirm-armed seeds. The offer was there
   in both predecessor bands; the instrument could not see it.
2. **Sitting leg = policy verb absence (14/14 national,
   16/16 overall).** Lesser seat first earned d32-70
   (median ~42, BEFORE national), tableWaiting + announced
   16/16 (announce line at d90, win-day floor), preview-ready
   on 408 national-seed-days (11-45 per seed, first ready
   d90-93), and `tableTakeSeat` calls **0**, `tableScene`
   calls 0, sat 0, wins 0. Competent.js has no take-seat,
   capstone-deliver, or door-choice verb (capable.js does
   take the seat). This is a policy blank, not a reachability
   defect and not a hard bar: a human player is told at d90
   and nagged by overtime beats (31 lines) to sit from Haven.
3. **Full-seat leg splits 9/5 among the 14 nationals.**
   - 9/14 **capstone-delivery verb absence**: deedGateReady
     ok for 2-81 days (first d71-141), ladder peak 3, a
     capstone READY and payable (tribute veterans>=2 payable
     in all 9) — but `ladderDeliverCapstone` calls 0, so
     delivered never happens and tableSeat stays 'lesser'.
     Readiness is not delivery; the delivery verb is a
     Haven-panel player action competent never takes.
   - 5/14 **deed bar, narrow**: 4 seeds short exactly **1
     distinct wave-5 monster faced** (w5=1 vs bar 2;
     150902/150909/150911, plus 150906 w5=0 short 2 and
     wave-5 never unlocked), 1 seed (150901) waves complete
     but crises 2 vs bar 3. Every other full leg passes
     (contests 7-21 vs 3, stage, food deed, national,
     ladder peak 3 counted 55-105 vs 40). Supporting bands
     agree: courtshape-shaped nationals deed-ok 10/14
     (3x w5=1, 1x w4=2/w5=0), courtconfirm-armed 10/12
     (2x w5=0). The w5-distinct leg is the only genuinely
     hard deed bar, and it binds the FULL seat only — it
     never blocks the lesser seat or the sitting.
4. **Not pacing/horizon**: lesser seat lands ~d42, offer
   ready from d90, ~60 days of standing offer inside the
   horizon. Not national: 2 non-national seeds (150908,
   150913) also held lesser seat + announced offer.

## Wall numbers (fresh band, 16 seeds)
national-ever 14/16 (1,034 national-days, end national
13/16), lesser seat 16/16, full seat 0/16, table waiting/
announced 16/16, sat 0/16, wins 0/16, wave-4 unlocked
16/16, wave-5 unlocked 14/16, median gameDays 151,
village-lost 3/16, deaths 1,690 (starvation 2,
villager-combat 1,544 by analyzer regex; causes:
expedition 660, villager combat 489, combat 395,
the wild 52). Ladder peak stage 3 in 16/16.

## Sense-test (§4)
No deed-silence on the sitting path: Arc IV line 16/16,
"THE TABLE IS SET... take your seat from Haven" 16/16 at
d90, overtime nags name the seat and the standing cost.
The full-seat shortfall is named only in the Haven preview
/ sitting audit (code-read: tablePreview.fullShortfall,
fullSeatShortfall) — a player who never opens Haven never
hears what the full seat wants, but that is the designed
Haven-verb surface, not silence. Capstone voicing could
not be verified from corpus: ladderStageBeat speaks via
sysSay, which the say-wrap does not capture (0 capstone
lines in bucket; code has the stage-3 beat naming
"tribute, charter, or embassy"). Instrument limit, noted.

## Village assessment
Held-national villages are strong and bleeding: ladder
counted 55-105 (bar 40), contests survived 7-21, pantry
often 10k+ kcal at horizon, living roster 5-10 in survivors
— yet ~105 deaths per village over 150d, almost all combat/
expedition. Three villages were lost late (d134-146) with
the offer standing. Who thrived: villages that banked
wave-5 breadth early (deed-ok from d71-102) sat on a
payable tribute capstone for 50-80 days. The blank filled:
the table-offer instrument now reads the right fields, and
the binding legs are named. The blank documented: competent
cannot sit, deliver, or choose a door, so every competent-
policy band will keep reporting sat/wins 0 no matter how
strong the village — wins are unmeasurable on this policy.

## Next arm (named, not started)
sim-sitverb-a (policy-side, env-gated): competent takes the
seat when preview-ready (and optionally delivers a payable
capstone first for the full seat), door choice by a frozen
rule; measure sat/win conversion on a fresh band. That is
the winnability measurement the scale wall now needs —
national and the offer are both solved on this substrate;
the sitting + doors are the unmeasured chain. Predecessor
drivers' table reads should be fixed wherever reused
(this arm's driver is the corrected copy).

## Metric review (§14)
Metrics held. One correction for future preregs: "table"
must be split into offer (waiting/announced), sat
(tableDone), and win — the single legacy field conflated
an instrument bug with a policy blank for two bands.
§15 panel: instrument-only, no default/game-code change —
no new panel; courtshape panel stands. Telemetry-check vs
scale-wall baseline attempted: recorder-corpus refusal
(exit 2, expected); baseline NOT rolled. Convergence:
converging (diagnosis complete; next lever is the sit verb).

# FIRSTCONTACT enablement confirm — EVIDENCE (arm sim-firstflip-a)

Correction, 2026-12-24 (w5): "village deaths" here count slain monsters. People only, counted again from the archived runs (git 718d04022c, `evidence/2026-12-12/perseed-firstflip-a`): 29 to 37 over 8 runs, +1.0 a run, exactly on the +1.0 bar, so the pilot would not have been stopped on it. Starvation still rose from 1 to 4.

Run fleshout-20261212T0515Z Loop A, axis scale-onramp.
Base 5433ff9b7, prereg 6df015643 frozen before corpus,
driver/analyzer 340a66538. Fresh band 206101-206116,
paired FIRSTCONTACT 0 vs 1, firstcontact substrate
(W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0, INITSTAMP default ON),
120d death-aware win-truncated. Pilot 8 (206101-108)
both legs, 16/16 errors 0 (runtime restart killed armed
pilot at 7/8; missing seed 206108 re-run alone, driver
refuses overwrite so no seed repeated). Existing proof
scripts/test-sim-firstcontact-a.js 10/10 post-corpus
(opt-in gate unchanged). Summary
firstflip-pilot-summary.json; perseed-firstflip-a/
(16 files). §15 panel attached (firstflip-panel-
{before,after}.json.gz, compare md/json: review_required
screen, village deaths +2.625/run regression_watch —
panel rows cross-check analyzer villageDeaths exactly
per seed, both legs). Telemetry vs scale-wall baseline
attempted — REFUSED recorder-corpus exit 2 (known);
baseline NOT rolled. Index clobber after both
safe-commits, repaired per AGENTS.md, tree clean.

## Verdict vs frozen bars (§14 binding, pilot 8): NO-GO, killed-at-pilot, deaths

Extension rule NOT met (deaths breach at pilot), so
judged at pilot per prereg; pooled 16 not run, no flip.
GATE pass. MECHANISM pass (sweeps 2 armed / 0 control,
voices 2). PRIMARY pass: faced pooled 10 -> 13,
deed-met-at-sit 2 -> 3. GUARDRAILS pass: wins 8 = 8,
national 8 = 8, full-ever 2 -> 1 (within frozen -1),
wave5-unlock 3 = 3, lost 0 = 0, median gameDays 91 = 91.
DEATHS FAIL on village definition: total deaths
646 -> 667 (+21, +3.25%, within +5% — pass) BUT village
deaths (panel definition) 80.75 -> 83.375/run
(+2.625/run, bar +1.0 — BREACH). Prereg: deaths breach
= NO-GO for flip even if primary passes. VOICE pass
(2 = 2 = 2 captured, control 0; sense-read below).
FIRSTCONTACT stays OPT-IN; no src change. Kill class:
deaths guardrail, not concept — primary repeated.

## What moved, per seed

6/8 seeds identical legs (no sweep: 5 never unlock
wave 5 — 206101/102/105/106/108; 206103 unlock d53
faced 6 deed+full both legs, no sweep needed/fired).
All pilot villages national + won + sat both legs;
wave-5 unlock is again the first gate (3/8).
206104 (unlock d57): control faced 0, deed unmet,
34 no-contact days (ranging 17, supply 13), sat lesser
d90, deaths 61. Armed: Boateng+Leo sweep d57, faced 3,
deed met, no-contact 34 -> 7 — but sat still lesser
d92 (deed was not the only missing pillar), deaths
61 -> 83 (+22), person deaths 7 -> 17, starvation
0 -> 4. The conversion was real and expensive: armed
person deaths cluster d71-80 (wound_fever, alien,
monster, 4x starvation d78-79 incl. Leo the sweep
companion, the wild) — a village that ranged far,
met Producers, and then bled/starved through the
following fortnight. This one seed is the entire
deaths breach (+22 of +21 net).
206107 (unlock d58): control faced 4, deed+full, sat
d91, deaths 97. Armed: Theo+Taine sweep d58 (faced
none yet at sweep time), faced 4 = 4, deed met, but
full-ever LOST (sat lesser d90), deaths 97 -> 96,
person 5 -> 3. Sweep on an already-converting seed
perturbed the endgame shape without adding contact.
Class split control: supply 21, ranging 17, timing 4,
perception 3 (45 days) -> armed supply 11, ranging 2,
perception 3 (16 days): sweeps again erase ranging.

## Wall numbers (pilot 8, judged n)

Control -> armed: national 8 -> 8/8, sat 8 -> 8,
full-ever 2 -> 1/8, wins 8 -> 8/8, wave5-unlocked
3 -> 3/8, faced pooled 10 -> 13, deed-met at sit
2 -> 3/8, median gameDays 91 -> 91, lost 0 -> 0,
starvation 1 -> 4, total deaths 646 -> 667 (+3.25%),
village deaths 80.75 -> 83.375/run (+2.625),
person deaths 29 -> 37, sweeps 2, no-contact days
45 -> 16. Organic read: ordinary villages in this
band sit, win, reach national; full seat gated first
by wave-5 unlock (5/8 never), then contact — and
contact responds to sweeps, at a deaths price that
has now shown in both bands (predecessor +39 pooled,
panel +2/run; here +21 pilot, +2.625/run, concentrated
in the converting seed both times).

## Sense-test

2 sweep lines, both name holder + companion +
direction, truthful faced count, claim no sign/
location: 206104 d57 Boateng points southeast. "Leo —
blind sweep, far out. Nobody has brought word of a
Producer, so we go and be seen by one." 206107 d58
"No sign worth walking," Theo says to Taine. "So we
range far south together — the ledger wants two
different Producers faced and we have faced none of
them yet." Coherent, in-world, no robotic repetition
beyond template family. [needs-eyes] voice unchanged
from predecessor.

## Village assessment

206104 armed is the blank and the bill in one village:
the errand worked as a plan (sweep on unlock day,
3 Producers faced, deed met) and the village paid
10 extra person deaths and 4 starvations and still
sat lesser — contact bought, seat not. 206107 shows
the opposite risk: sweeping when contact would have
come anyway costs endgame shape (full -> lesser) for
no gain. Blank documented, not filled: sweep has no
"contact likely anyway / village fragile" restraint —
pantry>=3 gate did not prevent the d78-79 starvation
cluster. A future arm could price sweep by village
fragility (pantry margin, wounded count) or require
a ranging-days threshold before first sweep; that is
a new lever shape, not this confirm. Unlock 5/8 never
remains the dominant choke.

## Metric review (§14)

Bars held and bit exactly where designed: primary
repeated (+3 faced, +1 deed on 2 sweeps), total-deaths
+5% passed, village +1/run failed — the two definitions
are not redundant; village/run is the binding one
because total is diluted by monster deaths (~90% of
count). Person deaths 29 -> 37 (+28%) is the human
price neither definition names directly; a future
confirm should consider person-deaths as a third
definition. Pilot-kill on deaths means pooled truth
unknown — frozen extension rule traded that knowledge
for not spending confirm seeds on a breaching lever;
honored as written. Full-ever -1 within tolerance but
directionally against flip (206107). Convergence:
converging on contact mechanism, NOT converged on
enablement — lever works, price unproven-safe;
FIRSTCONTACT opt-in stays.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — FIRSTCONTACT enablement confirm NO-GO killed-at-pilot (sim-firstflip-a, band 206101-108): faced 10->13, deed 2->3, sweeps 2, wins/national 8=8, full 2->1, total deaths +3.25% pass but village deaths +2.625/run breach +1 bar. Opt-in stays, no flip. Deaths price concentrated in converting seed 206104 (+22, person 7->17, starvation 0->4, still lesser).
- [open] 2026-12-12 — win-plan — sweep restraint blank (sim-firstflip-a): no fragility/ranging-threshold restraint; 206107 sweep on already-converting seed lost full-ever for no contact gain; 206104 pantry gate did not prevent post-sweep starvation cluster. Future arm: price sweep by village fragility or require ranging-days threshold.

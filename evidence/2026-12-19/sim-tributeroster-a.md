# sim-tributeroster-a — tribute delivery roster consistency (Loop A fleshout-20261219T0615Z)

Consistency fix landed [needs-eyes]. Prereg frozen first
(sim-tributeroster-a-prereg.md, 2f92f2c24), instruments
0d540092c, fix d8f05c8ca (src/js/table.js only + proof).
Fresh organic band 286101–286108 (whole-token 0 hits pre-run),
ARM=B, MUSTER_HOLD=sitting, DAYCAP 120 death-aware, env -i,
shipped defaults (envState all-unset 8/8 both legs).
Control corpus BEFORE fix, treatment AFTER, same driver/seeds.
Corpora sim-tributeroster-a-corpus-{before,after}/ (402 files
each). Proof scripts/test-sim-tributeroster-a.js: pre-fix
6 pass / 2 fail (a1/a2 = the bug), post-fix **8/8**.

## Verdict vs frozen bars: GO

Primary correctness: all staged cases pass post-fix —
(a1) scholar+1 roster+non-roster ally: refuses veterans-short,
nobody removed, nothing recorded, no tribute line (pre-fix:
delivered, paid roster+ally). (a2) ally logged first + 2
roster: pays the 2 roster veterans, ally unnamed (pre-fix:
paid ally+first roster). (b) 2 living roster deliver, names =
record first names. (c1) scholar+1 roster: readiness ready
(veterans 2, payable 1), delivery refuses honestly, scholar
never paid. (c2) scholar+2 roster: delivers roster pair,
scholar stays. (d/d2) dead roster veteran never paid.
(e) counters exclude ally+dead, include scholar, agree.
Scholar deviation (prereg, recorded before work): assignment
(c) as worded would overturn the documented readiness/delivery
split + open scholar-payment steve-call; frozen interpretation
keeps scholar+1 refusing (vetpair blank 1 wording). Coordinator
to confirm or route to Steve.

Guardrails: **legs identical**. National-ever 5/8 = 5/8,
wins 8/8 = 8/8, sat 8/8 (lesser 7 + full 1) both, full
priced 1/8 = 1/8, full sat 1/8 both. Corpus diff: only the 8
trust JSONs differ, solely in convoFiles path strings
(before/ vs after/ dir). The bug did not trigger organically
on this band (no ally was payable-selected in control), so
the fix is inert here — correctness rests on the staged
proof + 283103, guardrail rests on identity. No drop, no
stop condition.

Wall (ordinary, unshaped, both legs): national-ever 5/8,
final global 5 + regional 3, lesser priced 8/8, full priced
1/8 sat 1/8 (286101, tribute d88, sat d94), lesser sat 7/8,
wins 8/8, wave-4 fights 130 / kills 35, wave-5 fights 5 /
kills 2, pair-achieved 7/8, median end day 92.5, people
living 54, lost 63 deaths, exiled 0, teleOnly 0, booksClose
true 8/8. Tribute delivered 4/8 (286101 Zoe+Akmaral d88,
286103 Hassan+Nathan d89, 286107 Kelly+Devon d75, 286108
Marcus+Miguel d88) — all roster names, no "Someone".

## Audit: every veteran/tribute counting site (src/js)

| Site | Rule | Verdict |
|---|---|---|
| ladder.js countLivingVeterans (→ _ladderLivingVeterans, ladderCapstoneReady veterans/payable) | alive + roster; scholar counts (bar), payable = non-scholar subset | consistent (reference) |
| standing.js livingVeteranIds(w) (→ waveCombatReadiness veterans, villageBlooded, hold/shortfall/veteran/defer voices) | alive + roster; scholar counts. VETSHAPE=1 opt-in instrument counts dead too (default off, Steve's bar-shape call pending) | consistent at shipped default |
| table.js ladderDeliverCapstone military_tribute | WAS: vpOf !dead + not scholar, NO roster → ally payable. NOW: + roster, mirroring payable subset; names record-first | **was the sole inconsistency; fixed** |
| table.js _capVoiceState (deliverable names) | roster + living + non-scholar; silence if names<2 | consistent (already) |
| table.js tableDeedRecords (audit kills voice) | historical: all w>=4 log rows with known mid, killer vid carried, no living/roster filter | voice-only history; ally kill could be voiced as village deed — see steve-call |
| progression.js deedGateReady / tableSeat | faced-based distinct types, no killer counting | n/a, consistent |
| game.js veteran-kill beat (recordWaveKill) | voices killer via disp/displayName, fallback "Someone" | voice-only; ally killer voices as "Someone" (283103 x2) — naming gap, not counting |
| game.js villageDebrief kills | counts log rows, names monster not killer | historical, consistent |
| convoTopics.js t2MournRel bothVet | any-wave log row for speaker + dead | relationship voice, own-history; no gate |
| villager-brain/win-plan hasKillWaveAtLeast, villager-goals ownW4Kill | by===vid own kills only | first-person, consistent |
| win-plan lastKillDayOf | monster-type kill day, killer-blind | type history, consistent |
| finishLog tbKillMatched | killer must be a fighter in that fight | attribution, consistent |
| app.js capstone button/refusal | shows on ladderCapstoneReady.ready; refusal text generic | consistent; scholar+1 button shows then refuses (voiced by cap voice, known trap) |
| fieldFights/game BLOODED | villageBlooded() = readiness count | consistent via standing |

No other site pays or gates on a non-roster killer. Ally
kills count NOWHERE for bars/payment after this fix; they
remain in history/voice (kill log, deed voice, kill beat).

## Steve-call (documented, not decided here)

Should foreign-ally wave-4 kills count anywhere consistently?
Options: (1) nowhere (current after fix — ally help is real
in the fight, invisible to bars/payment; deed-voice/kill-beat
naming still leaks "Someone"); (2) everywhere (readiness +
payable include living allies — Haven could pay another
village's fighter, fiction needs a price/consent story);
(3) bar-only (ally counts toward readiness like scholar,
never payable — mirrors scholar split). Also still open:
scholar+1 payment (what the scholar pays). Proposed finding
for coordinator to append; no ally counting broadened here.

## Village assessment

286101 (full sat d94, pop 8, 7 deaths): pair d63, tribute
Zoe+Akmaral d88, seat open at delivery — the full road
walked cleanly. 286102 (lesser sat d90, pop 2, 13 deaths):
global, pair d65, never delivered — village bled to 2.
286103 (lesser d93, pop 9): pair only d88, tribute d89,
too late for full deeds. 286104 (lesser regional d92, pop
9): same-killer-repeat, no pair ever, never national.
286105 (lesser regional d90, pop 9): pair d67, no delivery,
no national. 286106 (lesser d93, pop 3, 12 deaths): pair
d93 = sat day, global but spent. 286107 (lesser d90, pop 8,
2 deaths): healthiest, tribute d75 early, full deeds still
short. 286108 (lesser regional d94, pop 6, 14 deaths, 6 by
strangers): tribute d88 despite the bleeding. Deaths band:
stranger/monster/wild dominate; nobody exiled.

## Sense test: PASS (treatment captures)

4 tribute lines, all roster first names, seat clause truthful
("The seat is open" only 286101 where full priced; "seat
still waits" elsewhere). Veteran-kill beat names real killers
(Tomas, Zoe, Nino...); 0 "Someone just put down". Generic
"Someone" filler lines exist (fire/garden ambience) — known
filler family, not naming a person. Staged pre-fix naming
also exposed displayName "A person, maybe 30s" in tribute
line for unknown roster villagers — fixed record-first
(_capVoiceState precedent), proof asserts it.

## Panel / telemetry

Balanced panel (vetpair clone): sim-tributeroster-a-panel.md
+ before/after .json.gz, decision review_required (screen),
all observed paired deltas 0 (table 1.0, national 0.625,
village deaths 7.875), rest not_observed. Instrument, not
judge. Telemetry attempted vs scale-wall baseline: 3 LOUD
(national/table/wins 12/16/16 → 0, n=8) — same corpus-shape
mismatch as vetpair/fullprice (trust JSONs nest under
census{}; recorder reads top-level 0); actual national-ever
5, table sat 8, wins 8, exiled 0. Baseline NOT rolled.

## Metric review

1. Correctness primary held; staged ally (real data person
   off roster) reproduces the exact selection path. Organic
   guardrail band never triggered the bug, so identity proves
   no-regression, not effect size — honest limit, named.
2. DAYCAP 120 vs vetpair 140: all seeds ended d90–94 (sat),
   horizon never bound. Fine.
3. Analyzer tributeLines added; delivered day still snapshot-
   lagged up to a day (vetpair metric-review item, unchanged).
4. Naming fix rode along (record-first): voicing-only,
   [needs-eyes] covers it; flagging here so it isn't silent.

Convergence: GO fix; scale-onramp not converged — full
1/8 priced+sat this band, pair 7/8 but delivery 4/8 and
full deeds still bind. Next blank: scholar+1 payable trap /
ally-credit steve-call (above), then pair-to-delivery
conversion (286102/105/106 pair without delivery).

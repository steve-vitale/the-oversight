# sim-tributeroster-a — PREREG (frozen before sims/fix)

Run fleshout-20261219T0615Z, axis scale-onramp, arm
sim-tributeroster-a. Base HEAD 875bc8da6. Consistency fix, NOT a
design change. Territory src/js/table.js + tests/driver/evidence/
panel only. NO competent.js, NO villager-objectives.js.

Blank (0442Z sim-vetpair-a blank 1): seed 283103 tribute delivery
paid "Ivan and Someone" — second veteran was a non-roster foreign
ally (village_spl_21_29711_p0) whose wave-4 kill never counted
toward readiness (roster check in ladder.js countLivingVeterans /
standing.js livingVeteranIds) but DID count at delivery
(table.js ladderDeliverCapstone isLiving: vpOf !dead + not
scholar, no roster check).

Canon read: docs/CANON.md manifest (no standing/table/tribute
canon doc listed; the rule lives in code comments: ladder.js
countLivingVeterans — alive + roster, scholar counts per Steve
RULED 2026-11-10, payable = non-scholar subset; table.js delivery
comment — readiness counts scholar toward BAR, delivery pays 2
NON-scholar, scholar+1 refuses 'veterans-short', what scholar
pays is an open steve-call), docs/MEASUREMENT.md §§9-15 skim,
evidence sim-vetpair-a.md + sim-fullprice-a.md. No canon invented.

## Assignment deviation recorded BEFORE work (scholar case)

Assignment proof (c) as worded ("scholar+roster veteran
delivers") would overturn the documented readiness/delivery
split and the open scholar-payment steve-call — a design change,
which the same assignment forbids ("consistency fix, NOT a design
change"; vetpair blank 1: "scholar+1 must refuse honestly").
Frozen interpretation: scholar passes the roster check in the
COUNTERS (readiness veterans includes scholar); delivery pays
only living roster non-scholar veterans. Proof (c) staged as:
scholar+1 roster => readiness ready (veterans 2, payable 1),
delivery refuses veterans-short, nobody removed; scholar+2
roster => delivers paying the 2 roster veterans, scholar stays.
If coordinator/Steve wants scholar+1 to deliver, that is the
steve-call, not this arm.

## Audit scope (frozen)

ALL veteran/tribute counting sites in src/js: counters
(ladder.js countLivingVeterans/_ladderLivingVeterans/
ladderCapstoneReady, standing.js livingVeteranIds/
waveCombatReadiness/villageBlooded + veteran voices), deed
gates (progression.js deedGateReady — faced-based, check),
delivery (table.js ladderDeliverCapstone), voicing
(table.js _capVoiceState/tableDeedRecords, game.js veteran-kill
beat, app.js capstone button/refusal), plus every other
waveKillLog reader (convoTopics, villager-brain, villager-goals,
win-plan, finishLog, party-formal) classified roster-consistent
/ own-kill-only / historical-voice / inconsistent. Audit table
in evidence. Fix ONLY delivery selection to mirror counters:
living + roster + non-scholar (payable). Do NOT broaden ally
counting anywhere. Steve-call documented: should foreign-ally
kills count anywhere consistently (nowhere vs everywhere)?

## Primary metric: correctness (staged proof, real calls)

scripts/test-sim-tributeroster-a.js, real ladderDeliverCapstone
calls on staged state, observable state change (roster,
progState().ladderCapstone, capture lines):
(a1) scholar+1 roster vet+non-roster ally vet (283103 shape):
     delivery refuses veterans-short; nobody removed; no
     capstone recorded; no "Someone" tribute line.
(a2) 2 roster vets + earlier-logged non-roster ally vet:
     delivery succeeds paying the 2 ROSTER vets; ally not named.
(b)  2 living roster vets: delivers, both removed, names roster.
(c)  scholar cases per deviation note above.
(d)  1 living + 1 dead roster vet (+scholar to pass readiness
     where needed): dead vet never paid; refuses if payable<2.
(e)  counters agree: ladderCapstoneReady veterans/payable and
     livingVeteranIds(5) exclude ally+dead, include scholar.
GO requires ALL proof assertions pass. Pre-fix, (a1)/(a2) must
FAIL (bug reproduced) — run proof before fix and record.

## Sim guardrail (paired pilot, identical seeds)

Fresh band 286101-286108 (whole-token grep 28610[1-8] over
evidence/**/*.md + scripts/*.js + docs/*.md = 0 hits; filenames
0; verified before prereg). Organic shipped defaults, driver
cloned from vetpair-driver-a (ARM=B, MUSTER_HOLD=sitting,
env -i, flipped unset=ON, opt-ins unset=off, VETSHAPE unset).
Horizon DAYCAP=120 death-aware: lesser sat d90-98 in
fullprice/vetpair bands, full priced by ~d96; 120 contains the
seat window + tail, never fixed 200 (§10).
Control corpus FIRST on pre-fix code, then fix, then treatment
corpus, same driver/seeds/policy. No env toggle for the fix.
Guardrails (treatment vs control, n=8): national-ever, wins,
sat (lesser+full), full priced each not worse by >1. Fix is
stricter, so a drop is information, reported honestly; if full
priced drops >=2 (or any guardrail breached >1): STOP, do not
commit fix, evidence-only commit, report to coordinator.
Wall reported both legs: national/table/wins, wave4-5
fights/kills, median end day, deaths, exiled, tribute
delivered + paid names (any "Someone" = sense-test failure).
Panel §15: balanced-panel clone of vetpair builder, before=
control corpus, after=treatment corpus, paired seeds; attach
compare .md. Instrument, not judge.
Telemetry: attempt vs scale-wall baseline on treatment trust
JSONs; quote LOUD/refusal, adjudicate, baseline NOT rolled.
Sense test: tribute delivery lines in captures read; names
must be roster people; flag any "Someone" naming anywhere.
Metric review mandatory. Convergence line mandatory.

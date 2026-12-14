# Full-after-deed pricing census — PREREG (arm sim-fulldeed-a)

Run fleshout-20261212T1315Z Loop A, axis scale-onramp,
tracker blank 3. Base 33d593b78. INSTRUMENTS ONLY, zero
src/js change. Predecessors: sim-stackflip-a (band
231101-116 treatment: deed-met-at-sit 5, full-ever 3,
composite 8; stack now DEFAULT ON) and sim-wave5gate-a
(wave-5 unlock gate = living veterans, not standing).
Question: under shipped defaults, when a village banks
the wave-5 deed (faced >= 2 distinct wave-5) and still
sits lesser, WHICH exact full-seat gate(s) price the
gap, how far short, and for how many days? This arm
prices; it does NOT build the converting lever.

## Band / leg / substrate (frozen)

Fresh band 236101-236116. Whole-token verify before
corpus: evidence md + scripts js grep -w per seed —
only hit is 236101 as a range-bound mention
("229101-236101" freshness-method text) in
journey-landing-r357-prereg.md +
journey-establishment-r358-prereg.md, not a used seed;
236102-236116 zero hits; filenames no 23610x/23611x;
live claims assign 236101-116 to this arm (sibling
vetpair 237101+, Loop B 233/234 claimed, actual 235).
Single leg, competent, 120d death-aware (sits ~d90-113
on predecessor bands; dead villages stop), clone of
stackflip-driver-20261212.js treatment leg +
wave5gate census pattern. Shipped defaults: W5SEEK /
MEETSUPPLY / SIGNSCHOLAR / FIRSTCONTACT /
HOLDERBYPASS / DEEDPARTY / ASKVOICE UNSET (= ON);
INITSTAMP unset. Other opt-ins pinned =0 explicitly:
SIGNLAUNCH, COMPWIDE, HOLDERSUCC, RANGERSTAMP,
FRAGILESWEEP, WINDOWRESTRAINT, WAITFULL, CAPFIRST,
RETEND, RETEND2, FLEESTAY, SOLESHORT, VETPAIR
(VETPAIR does not exist in src/js on this base — grep
hits only old scripts/vetpair-b-*; pinned anyway so a
sibling landing cannot contaminate). Harness substrate
identical to stackflip treatment (talk/partystart/
tierstrike/counter/court host/doorchoice/doorperson
on; sitverb/doorvoice/doorreact default ON).
Recorder: daily fulldeed gate-distance census, pure
reads only, no RNG, no mutating Game calls beyond
clone lineage. FULLDEED_CENSUS=0 skips the added
recorder (identity check). Refuses overwrite.
§15 panel N/A: single-leg census, no intervention leg
to compare (wave5gate precedent).

## Full-seat gate enumeration (from code, exhaustive)

tableSeat() full iff deedGateReady().ok AND ladder
peakStage >= 3 AND capstone delivered (table.js).
deedGateReady() ok iff ALL of (progression.js):
waves w1>=5 w2>=5 w3>=4 w4>=3 w5>=2 distinct faced;
contestsSurvived>=3; crises>=3; scaleRank national/
global; integrationStage>=2 (integration>=40);
foodDeeds = sentimentTaught. Ladder peak>=3 =
nationalCounted >= 40 at peak (per-track cap 24 +
bundle bonus, ladder.js thresholds 12/26/40).
Capstone delivered (any one; readiness ladder.js):
military_tribute living wave-4 veterans>=2 AND
payable (non-scholar)>=2 to actually deliver (scholar
split); trade_charter chartered trade link>=1 AND
scale national+; feast_embassy bundle feast done AND
live ladder stage>=3. Timing/offer layer (not in
tableSeat): arc IV + tableWaiting (checkArc: seat
full/lesser + stage>=2 + breadth>=12 + crises>=2 +
arc II/III terms), announced only day>=90
(winDayFloorOk), preview ready (tableWaiting, seat
not none, day>=90, entry block clear), competent
sits first preview-ready dawn (WAITFULL=0: never
waits, never declines), deliver-first at sit dawn
only when deedGateReady ok + a payable-ready capstone
(sitVerbDeliverFirst). Deed-after-sit is impossible
(run ends at sit); timing is priced as runway =
sitDay - deedMetDay and unlock-to-sit gap.

## Terminal classes (one per seed, residual must be 0)

Order: lost (villageLost, never sat) / never-sat
(sub: full-ever, lesser-ever, seat-none-ever; offer
waiting/announced state; arc) / full (seat full at
sit) / full-ever-lesser-at-sit (full on some daily
census, lesser at sit; slipped gates enumerated —
only scale/stage can slip, rest are banked) /
deed-met-but-lesser (faced5>=2 at sit, never full) /
deed-unmet-at-sit (faced5<2 at sit). Residual =
sat with seat none, missing sit snapshot, or
unclassifiable — counted, never hidden.

deed-met-but-lesser pricing: EVERY unmet gate at sit
multi-labelled from the enumeration above (w1-w4
faced shortfalls, contests, crises, scale, stage,
food deed, ladder peak + nationalCounted distance to
40, capstone undelivered + per-route readiness
distances: veterans/payable, chartered links, bundle,
embassy stage), sole-gate vs compound, plus daily
gate-distance census from deedMetDay to sit (how far,
how many days each gate stayed unmet, closest
approach). Capstone sub-classes: ready-payable-but-
undelivered (delivery window missed / deedGate not ok
so deliver-first never fired), ready-not-payable
(scholar split), never-ready (which route closest).

deed-unmet-at-sit sub-classes (primary, in order):
wave5-never-unlocked / unlocked-no-contact
(faced5=0) / contact-faced-1 (faced5=1). Tags:
sat-before-runway (unlockDay within 7d of sitDay or
unlock on/after sitDay), holder/companion block
(sweep blocks / no-companion counts, fit-holder days
from gate ledger), faced5 deed fights vs field fights.

## Bars (frozen, §14 binding)

Pilot 8 (236101-236108): GATE (errors 0, flags exact,
stack mechanism fires: initStamps+sweeps+launches>0)
+ COMPLETENESS (residual 0, one class/seed, census
coverage >=0.95 of days to sit/end, sit snapshot on
every sat seed) + CONTACT (deed-met or deed-unmet
class present) — pass extends pooled 16, fail stops
and reports NO-GO (no re-score).
Pooled 16 GO iff: GATE + COMPLETENESS as above;
CONTACT deedMetAtSit >= 3 (the pricing pool;
stackflip treatment had 5/16 — below 3 the gap
cannot be priced on this band); IDENTITY recorder-off
re-run of 2 seeds identical won/lost/gameDays/deaths/
sit/says. deed-met-but-lesser count itself is the
measurement, not a bar: 0 lesser with deedMet>=3
prices the gap as empty on this band and still GOes.
Judge only these bars. Metric review required.
Proof scripts/test-sim-fulldeed-a.js: classifier
exhaustive on synthetic gate states (every terminal
class + every gate label + residual path), recorder
neutrality (pure-read shape). Telemetry-check vs
scale-wall baseline attempted, refusal verbatim,
baseline NOT rolled. Evidence
evidence/2026-12-12/sim-fulldeed-a.md: verdict, priced
gate table (counts + distances + days), wall
(national/sat/full/wins/wave5-unlock/deed/median/
lost/people deaths+causes), village assessment,
sense-test (does voice explain lesser-vs-full
honestly? quote), ranked next lever with expected
conversion count. Convergence: converging |
converged | parked | killed-at-pilot stated.

# sim-tradepeer-b — PREREG (FROZEN before sims)

Run fleshout-loop-b-20261212T1930Z Loop B, axis
winnability-chain. Base master `064b16d34`. Canon read:
docs/CANON.md manifest, docs/MEASUREMENT.md §§9–12,14–15,
evidence/2026-12-06/journey-scale-r337.md + prereg,
TRADEPEER block in scripts/policies/competent.js. Loop A
live on win-plan.js/table.js, sibling B arm on
villager-objectives.js — untouched. Only code file this
arm may change: scripts/policies/competent.js (policy
only, zero src/js), and only on pooled GO (flip below).

## Why

Charter/feast capstone roads show 0 ready-days in every
census (fulldeed 236101–116: charter 0/16, bundle 0/16,
tribute the only road). CHARTERVOICE (default ON, r337)
names the charter road in-world, but `proposeTrade` is a
player button the competent policy presses only under
opt-in `TRADEPEER=1` (r337: ON 3/8 seeds formed ≥1 bond,
4/4 proposals formed, deep road missed — max 2 bonds, 0
charter-ready; TRADEPEER stayed opt-in, never judged
paired on shipped defaults). Question: on today's shipped
defaults, does enabling TRADEPEER form trade bonds /
seasoned routes toward a charter without costing the wall?
If yes pooled, flip it default-ON so the competent player
(and every later census) actually walks the named road.

## Design (frozen)

Fresh band **246101–246116** verified by this arm:
whole-token `rg -w '24610[0-9]|24611[0-6]'` over
evidence/**/*.md = zero hits; lever-claims grep for 2461
hits only this run's own claim
(fleshout-loop-b-20261212T1930Z.json). No collision, no
shift. Pilot 246101–246108 paired; confirm 246109–246116
spent ONLY if pilot extension rule passes (pooled n=16
judged). Paired identical seeds, competent, **150d
death-aware** horizon (§10 reachability lever: regional →
national → seat ~d90–110, seasoning needs 30d past a late
bond; never fixed 200).

Substrate = dawnask driver family shipped defaults both
legs: flipped stack UNSET = ON (W5SEEK DEEDPARTY
MEETSUPPLY SIGNSCHOLAR FIRSTCONTACT HOLDERBYPASS ASKVOICE
INITSTAMP; SITVERB/DOORVOICE/DOORREACT/CHARTERVOICE
default ON unset), harness pins COMPETENT_TALK/
PARTYSTART/TIERSTRIKE/COUNTER_ANSWER=1, COURT_ANSWER=1
COURT_SHAPE=host, DOORCHOICE/DOORPERSON=1; other opt-ins
pinned =0 (SIGNLAUNCH COMPWIDE HOLDERSUCC RANGERSTAMP
FRAGILESWEEP WINDOWRESTRAINT VETSEEK VETTRICK VETREENGAGE
SOLESHORT) or absent (VETASK VETPAIR WAITFULL CAPFIRST
RETEND RETEND2 FLEESTAY DOORTIE). **Sole variable:
TRADEPEER absent (control) vs TRADEPEER=1 (treatment).**
Driver scripts/tradepeer-b-driver.js (dawnask clone +
daily trade census: bonds/bondList/seasoned/chartered/
eligible peers/charter-ready/known/maxOpinion; record-only
proposeTrade wrap; ctx tradePeerLog captured). Analyzer
scripts/analyze-tradepeer-b.js (`--selftest` green
pre-corpus). Proof scripts/test-tradepeer-b.js: gate
semantics, eligibility fixtures (regional+, opinion≥10,
known, no active link, bonds<3, capstone undelivered,
pendingCounter, exiled/joined/over/won/lost, throttle 7d,
decline + engine-stamp cooldown 28d, walked counter),
unset vs =0 byte-identical probe seed 246999 (outside
band) 90d. Max 4 concurrent node sims (load high).

## Bars (frozen, §14 binding)

Definitions: bondsFormed = distinct (peer, formedDay)
trade bonds seen in daily census; seasonedDays = summed
seasoned trade bonds per census day (bond-days, census
day ≤ sit day); charterReadyDays = census days
ladderCapstoneReady('trade_charter').ready.

GATE: instrument errors 0 both legs, classifier residual
0 both legs, equal n, recorded flags exact per leg,
control proposals 0 and tradePeerChecks 0 (any control
activity = INVALID).

SENSE: every treatment proposal opinion ≥10, ≥7d spacing,
no re-ask of a declined peer within 28d (analyzer log
audit = 0 bad); strict charter-voice lines ("charter
road") all carry tariff 1,000 + no-mutual-defense clause
(0 untruthful by that check, both legs); proposal/charter
lines read in samples for truthful peer/terms.

PILOT EXTENSION (n=8; fail = killed-at-pilot, confirm
unspent, gate stays opt-in): GATE + SENSE + guardrails
(below) AND treatment bondsFormed ≥4 AND ≥ control +3
AND seeds with ≥1 bond ≥ control +2.

PRIMARY (pooled n=16): bondsFormed treatment ≥8 AND
≥ control +6 AND seeds ≥1 bond ≥6/16 AND ≥ control +4
AND (seasonedDays ≥ control +10 OR charterReadyDays >
control). Seeds ≥3 bonds, chartered days, proposals/
countered/declined/walked reported, not judged.

GUARDRAILS (pilot and pooled): national, wins, sat, full,
wave5-unlocked each treatment ≥ control −1; lost ≤
control +1; median gameDays ≥ control −5; people deaths
≤ max(ceil(control×1.10), control+5) (§14c). Filler share
not measured by this driver (no talk census) — n/a,
disclosed, not judged.

GO = GATE + SENSE + PRIMARY + GUARDRAILS pooled. Only
then flip TRADEPEER default-ON in competent.js (house
guard: on unless `='0'`), prove unset == =1 equivalence
on pilot seeds, [needs-eyes] in flip commit. NO-GO /
killed-at-pilot: gate stays opt-in, no flip, §14a kill
class named (substrate/mechanism/concept).

## Reporting

Wall numbers both legs: national/sat/full/wins/wave4+
wave5-unlocked/median/lost/people deaths + causes.
§15 balanced panel on pilot seeds (and pooled if run),
TRADEPEER declared intervention, panel env = driver
substrate; attach compare .md/.json + panel .json.gz.
Telemetry-check vs scale-wall baseline verbatim in
evidence; never roll baseline. Village assessment +
sense-testing quotes, metric review (§14), convergence
state, findings lines in evidence only (coordinator
handles sim-findings.md).

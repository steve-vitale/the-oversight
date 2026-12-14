# Unlock-vs-sit + first-contact census — PREREG (arm sim-unlocksit-a, FROZEN)

Run fleshout-20261211T2315Z Loop A, axis scale-onramp,
base 50c8b4067, branch sim-unlocksit-a. INSTRUMENT/CENSUS
ONLY: zero src/js changes, zero policy changes. Sibling
sim-compwide-a owns win-plan.js; this arm edits no src.
Predecessor: sim-launchpool-a (pool 15 seed-days/2 of 16;
6 never-unlock, 4 unlock at/after sit, 2 holder-no-contact,
2 first usable sign same day deed met; aim converts 7/7).
Tracker blanks (1) first-contact supply for stamped holders
who never meet a Producer, (2) unlock-vs-sit timing.
Canon read: docs/CANON.md, docs/MONSTER-WAVES.md (wave 5
Producers: standing>=200 AND wave-4 faced, on wave-3 rung;
readiness demand armored4/armed6/tricks3/veterans2;
deed bar 2 distinct wave-5 faced), docs/MEASUREMENT.md
§§9-12,14-15 via predecessor preregs, launchpool +
signlaunch prereg/evidence. No canon doc covers Producer
sign/tracks or first-contact ranging; none invented.

## Substrate (exact launchpool/signlaunch directed baseline)

Competent policy, DOORCHOICE=1 DOORPERSON=1, DOORTIE unset,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host), W5SEEK=1, MEETSUPPLY=1,
SIGNSCHOLAR=1, DEEDPARTY=0, SIGNLAUNCH=0 (explicit: census
of current directed baseline, NOT the signlaunch lever).
120d cap, death-aware win-truncated (contains unlock
~d50-93, sit ~d90-108 per launchpool). All opt-ins stay
opt-in under any verdict; this arm flips nothing.

## Seeds

Pilot 191101-191108, confirm 191109-191116. Whole-token
freshness verified before prereg: git grep -lw each of
191101-191116 over evidence/*/sim-*-prereg.md = 0 hits
all 16; no live lever-claim file contains any of them
(sibling compwide band 190101-190116 not used). Extension
rule (frozen): extend pilot 8 -> pooled 16 iff pilot
instrument valid: errors 0, classification residual 0 on
pilot, unlock/sit/offer/deed day capture complete-or-
explicitly-never 8/8. If pilot invalid, fix instrument,
re-run pilot on SAME seeds (instrument fix only, no
substrate change), then apply same rule. Judged pooled 16.

## Instrument (record-only, cloned launchpool lineage)

Driver scripts/unlocksit-driver-20261211.js (per-seed
rowSeq/state fresh per seed via loadGame per seed, refuses
overwrite, out evidence/2026-12-11/perseed-unlocksit-a/).
Launchpool wraps kept (aim/launched/depart/expedition/
fieldFight/deedFight/gate/spawn/cast/sit/door/say) plus:
- daily unlock census (pure reads only, no extra
  villageStandingTotal call beyond launchpool's existing
  unlockedWave/standing reads): villageStanding breakdown
  (total/war/diplomacy/plenty/warPts/links/feasts), capped
  total (war+diplomacy+min(plenty,100)), gated standing
  (launchpool w5.standing), peak wave, waveLedgerPoints
  1-5, waveEngaged 3/4/5 distinct faced, readiness 4+5
  (armored/armed/tricks/veterans/short/demand), deferral
  4+5, tableWaiting/tableAnnounced (pg), seat, holders,
  meetSigns, facedW5, w5alive count.
- waveUnlockBeat + tableAnnounce record-only wraps
  (day+wave / day). Wraps record, never mutate, no RNG.
Analyzer scripts/unlocksit-analyze-20261211.js exports
classifier + binding-term fn for the proof.

## Definitions (frozen)

Per seed: unlockDay = first daily unlockedWave>=5 (beat
day cross-check); offerDay = first daily tableWaiting;
announceDay = first tableAnnounce wrap / daily
tableAnnounced; sitDay = first tableTakeSeat ok;
deedDay = first day distinct facedW5>=2 (daily + deedFight
cumulative, earlier wins, source named); holderDays =
daily rows with >=1 w5seek holder before sit/end;
firstHolderDay likewise. Runway = sitDay-unlockDay
(negative = unlock after sit), offerRunway =
offerDay-unlockDay, deedRunway = deedDay-unlockDay.
Producer contact (anyone) = fieldFight wave5 OR deedFight
wave5 OR sign noted (meetSigns entry / stats) OR gate
seek/avoid wave5; firstContactDay + actor(s) named where
the event carries vid/source. Usable sign = meetSigns
entry non-Haven tile (freshness judged at launchpool's
14d rule where relevant). Ranging launches = launched
expeditions by w5seek-stamped holder; directed = meetSign
on expedition or launchedEv sign same day/vid; else
undirected. Deed-unmet-at-sit = sat and facedW5<2 at sit
(or never sat and faced<2 at end, flagged no-sit).

Binding unlock term (never-unlock / pre-unlock days),
from state, gate order: (i) w3-rung (day<25 or
ledgerPts2<bar2); (ii) readiness4-defer (raw>=100,
rd4 short, gated held 99); (iii) standing-short
(capped<200: name raw/capped/gated + war/diplo/plenty
split + shortfall; subclass plenty-cap-pin if raw>=200
>capped, gated=199); (iv) readiness5-defer (capped>=200,
rd5 short named, gated=199); (v) w4-not-faced (gated>=200,
waveEngaged4=0); (vi) other-named. ALL failing terms also
listed; primary = first failing in this order. Standing
pin 199 is a symptom, never the named cause alone.

## Seed classifier (exactly one bucket, precedence frozen)

1. sign-same-day-deed: deedDay exists and first usable
   sign day == deedDay.
2. deed-met: deedDay exists (<= sitDay or no sit).
3. never-unlock: unlockDay never (subclass = binding
   term at sit/end; lost flagged separately).
4. unlock-at-or-after-sit: unlockDay >= sitDay.
5. holder-no-contact-supply: holderDays>0, unlock<sit
   (or no sit), facedW5=0, and NO Producer contact by
   anyone before sit/end (supply: nobody met one).
6. holder-no-contact-perception: holderDays>0, faced<2,
   contact by someone before sit/end but no holder was
   actor/source of a contact and no directed launch
   (contact happened, holder wasn't there / didn't learn
   in time to act); subclass faced0/faced1.
7. contact-timing: first contact or first usable sign
   day >= sitDay (or == sitDay after sit attempt order
   unknowable — named same-day), deed unmet at sit.
8. runway-shortfall-other-named: unlock<sit, deed unmet,
   none above; subclass named explicitly (no-holder-ever /
   faced1-second-contact-short / directed-but-no-meet /
   holder-contact-faced1 / no-sit-end). An unnamed
   residual is classifier failure, residual must be 0.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- GATE/GO (instrument validity): corpus 16/16, instrument
  errors 0, every seed exactly one bucket residual 0,
  unlock/sit/offer/deed capture complete-or-explicitly-
  never 16/16, directed stat = launched sign events
  pooled, proof test green pre+post corpus.
- PRIMARY deliverable: bucket distribution (all 16 and
  deed-unmet-at-sit subset), runway distribution
  (unlock->sit/offer/deed), named binding term per
  never-unlock seed, first-contact supply/perception/
  timing split. No lever GO claimed; next-lever ranking
  by bucket size, perception-clean only.
- Wall every report: national/full/sat/wins, wave5-
  unlocked, deed-met, median survival (gameDays), lost,
  death causes. Single leg: §15 panel N/A (census, no
  before/after; stated like launchpool). Spot trajectory
  sanity vs launchpool wall shape named in evidence.
- Telemetry: telemetry-check vs scale-wall baseline on
  per-seed glob attempted; recorder-refusal known, LOUD
  lines reported, baseline NOT rolled.
- Sense-test: sample say lines around unlock/offer/sit/
  deed window per seed; is deed/unlock voiced to people
  or silent/System-only? Flag robotic/repeated verbatim.
- Village assessment >=2 seeds; metric review mandatory;
  convergence line mandatory.

## Proof

scripts/test-sim-unlocksit-a.js: staged classifier
fixtures (never-unlock each binding subclass, unlock-
after-sit, holder-no-contact-supply, -perception,
sign-same-day-deed, deed-met, contact-timing, runway-
other) each exactly one correct bucket; binding-term
fixtures (standing-short, plenty-cap-pin 199, readiness5-
defer 199, w4-not-faced, w3-rung); record-only wrap
fixture (wrapped fn return + state deep-equal unchanged,
no RNG consumed). No concurrent jest; cache
/tmp/jest-cache-sim-unlocksit-a if jest used at all.

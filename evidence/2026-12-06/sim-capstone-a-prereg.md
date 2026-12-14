# Capstone delivery census — PREREG (arm sim-capstone-a, FROZEN)

Run: fleshout-20261206T0515Z (Loop A), axis scale-onramp.
Base HEAD a88038edd, branch sim-capstone-a. DIAGNOSTIC
ONLY, scripts-only: zero src/js changes; no contests.js
(Loop B live), no table.js/ladder.js/policy/harness edits;
sibling sim-w5seek-a band/files untouched. Question
(0415Z blank 3, from sim-fullseat-a + sim-w5contact-a):
capstone undelivered 13/13 lesser sitters (none-ready 6,
tribute-payable-short 4, ready-undelivered 3 at sit dawn);
charter/feast 0 ready-days in 16 seeds; tribute the only
live road; deed-ok + deliverable same-day on 1 seed, which
died before the day-90 floor; w5contact deed-met sitters
still lesser at D=1 (capstone blocks alone). WHY is the
capstone never delivered in the offer->sit floor-wait:
delivery-timing, dead roads, or price — and what is the
smallest next lever (documented, not built)?

Canon read: docs/CANON.md; docs/TABLE.md via fullseat
prereg (full seat = deedGateReady ok + ladder peak >=
National + delivered capstone); src/data/ladder-
capstones.json + src/js/ladder.js ladderCapstoneReady +
src/js/table.js ladderDeliverCapstone (the three roads,
enumerated from code, no others exist): military_tribute
(ready: >=2 living wave-4 veterans incl. scholar, Steve
2026-11-10; delivery pays 2 NON-scholar veterans — the
readiness/payment split), trade_charter (>=1 active
chartered trade link + national/global scale; chartered
set only by the Charter national beat, hierarchy.js
answerNationalChoice trade shape, >=3 trade bonds),
feast_embassy (feast-log bundle:true entry + ladder stage
>=3; bundle written by hostFeast complete bundle or
feastBundleBuyOut 8,000 kcal). Delivery actor in code:
app.js Haven panel button (player) — no villager/NPC
delivery path exists; in sims the competent policy's
sitVerbDeliverFirst delivers only on a dawn the deed gate
is already ok (CAPFIRST/WAITFULL OFF on this substrate).
docs/MEASUREMENT.md §§9-12,14-15; evidence sim-fullseat-a
+ sim-w5contact-a + preregs. No canon doc sets a target
capstone-delivery rate — none invented; this arm
classifies mechanism, it does not set a game bar.

## Substrate (cloned w5contact/fullseat driver, single leg)
scripts/capstone-driver-20261206.js, clone-extended from
w5contact-driver-20261206.js (fixed live lineage, per-seed
rowSeq reset in harness). Same door substrate:
DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT unset
default ON (asserted), pinned COMPETENT_TALK=1
PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
BROADCASTGRANT/PRIZEORDER/TRUSTVOICE unset default ON
(asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted) =
sit-first. Driver-side instrumentation only, record-only
wraps, no RNG draws, no state writes beyond precedent
reads; new reads raw-state only (state.feastLog,
state.nationalShape/Day, hierarchyState link kind/status/
chartered counts).

Daily census (fullseat census + price snapshot, plus
capstone census): per road ready/reason + prerequisites —
tribute veterans/payable (scholar-veteran = veterans -
payable), charter charteredLinks + active trade links +
all link kind/status/chartered counts + scale rank +
pendingNational shape + nationalShape, feast bundle flag
+ feastLog length/bundle entries (day/stage/buyout) +
ladder stage/peak + pantry kcal (buy-out price 8,000
context); deed ok + breakdown, seat/preview, delivered
capstone, roster/living (precedent). Event wraps
(record-only): ladderDeliverCapstone, feastBundleBuyOut,
stageNationalBeat, answerNationalChoice, answerCounter,
proposeLink, tendLink, answerAccord, answerGlobalChoice,
tableScene, chooseTableOption; tableTakeSeat sit-dawn
price snapshot + tableStartPath sitter snapshot
(precedent); say bucket = w5contact regex widened with
bundle/feast/veteran/blooded, cap 800. Refuses overwrite.

## Band, horizon, staging (§§9-11)
Fresh band 174101-174116 (16 seeds, single leg, no
before/after). Verified unused before prereg: git grep -w
for 174101-174116 over evidence/**/*.md, scripts/*.js,
docs/*.md = 0 hits (Loop B 171101/172101 and sibling
~173101 not touched). Horizon 120d death-aware
win-truncated (fullseat/w5contact precedent: sits
d90-108; any seed still waiting at d120 reported as
truncated, not dropped). Staged: pilot 174101-174108
first; extend to 174109-174116 iff pilot instrument
errors = 0, sat >= 4/8, residual-unclassified = 0.
Judged on the full 16 when extended.

## Frozen taxonomy (before corpus)
Window per seed: offerDay (first daily census seat !=
none) through sitDay inclusive; census days in
[offerDay, sitDay] plus the sit-dawn price snapshot.
Denominator: lesser sitters. Definitions, frozen:
- ready(road, day): ladderCapstoneReady(road).ready on
  that census day (or sit snapshot).
- deliverable(road, day): ready AND (road != tribute OR
  payable >= 2). Charter/feast ready = deliverable (no
  further price at delivery).
- ready-days / deliverable-days per road counted in
  window and pre-offer separately; first ready /
  deliverable day; deliverable-at-sit from sit snapshot.
- deed-ok days in window; overlap days = census days
  where some road deliverable AND deed gate ok same day.
- delivery attempts = ladderDeliverCapstone calls with
  day/result; delivered = progState ladderCapstone set.
Primary class, exactly one per lesser sitter, in order:
1. other-named:capstone-delivered — capstone delivered
   by sit yet seat lesser (deed/ladder blocked; named,
   classified, not residual).
2. ready-but-undelivered — >=1 deliverable census day in
   window (sit snapshot counts) and not delivered.
   Subflags: deed-never-ok-in-window /
   deed-ok-but-no-overlap / overlap-but-no-delivery /
   deliverable-at-sit / deliverable-window-closed-before-
   sit (last deliverable day < sitDay).
3. payable-short — tribute ready >=1 day in window but
   payable never >=2 in window, no road deliverable in
   window (the scholar-split price). Subflag: max payable
   in window, shortfall = 2 - max payable.
4. ready-only-outside-window — some road deliverable
   pre-offer, none deliverable in window, tribute not
   payable-short in window (window/timing closed).
5. never-ready — no road ready on any census day up to
   sit. Subflags name the nearest prerequisite per road:
   tribute max veterans/payable, charter max chartered /
   max active trade links / national-ever, feast bundle-
   ever / stage-3 days.
6. residual-unclassified — missing offer/sit snapshot or
   window data inconsistent; reported honestly, never
   re-bucketed after corpus.
Secondary multi-labels: per-road ready-days (window +
pre-offer), first-ready vs offer/sit/floor (day 90),
payable-short days, deed-ok days, overlap days, delivery
attempts/refusals, charter/feast prerequisite maxima,
distance-to-full D decomposition at sit (wave/contest/
crisis/scale/stage/food/ladder/capstone terms, fullseat
D formula), capstone voice lines in window split
pre-sit vs sit-day (capstone/tribute/charter/embassy/
bundle/ledger-still-wants regex) for sense-read.

Primary metric = classification completeness + class
distribution over lesser sitters.

## Bars (metric binding §14 — miss = NO-GO for the census)
- GATE: corpus 16/16 files, instrument errors 0,
  sat >= 8/16, lesser sitters >= 6 (else substrate cannot
  stage the question).
- PRIMARY: classification completeness >= 90% of lesser
  sitters into the named classes above AND
  residual-unclassified <= 1; every sat seed has a sit
  snapshot + offer day.
- Answer required regardless of class mix: delivery-
  timing vs dead-roads vs price, with counts; smallest
  next lever named (recommendation only, no build).
- Wall reported regardless: national/table/full/lesser/
  wins/wave4/wave5/median gameDays/villages lost.
- Balanced panel §15 not required: pure diagnostic, zero
  src change, no before/after claim (fullseat precedent)
  — stated here so the omission is frozen, not drift.
  Telemetry-check attempted vs scale-wall baseline and
  reported (known recorder-corpus refusal acceptable;
  baseline NOT rolled on refusal).
- Proof: scripts/test-sim-capstone-a.js classifier unit
  checks incl. broken controls (planted delivered /
  ready-but-undelivered / payable-short / outside-window /
  never-ready classify exactly; unclassifiable ->
  residual-unclassified), passing pre- and post-corpus.
- Sense-test: read capstone voice lines verbatim — is the
  missing capstone voiced truthfully in-world during the
  wait, robotic, or absent? Quote honestly. Village
  assessment in plain words. Metric review required.
- Deliverable: evidence sim-capstone-a.md + this prereg +
  corpus summary JSON + proof.

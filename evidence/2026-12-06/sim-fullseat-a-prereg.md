# Full-seat conversion census — PREREG (arm sim-fullseat-a, FROZEN)

Run: fleshout-20261206T0315Z (Loop A), axis scale-onramp.
Base master 1654de3fd, branch sim-fullseat-a (worktree
sim-capfirst-a). DIAGNOSTIC ONLY: zero src/js changes, no
contest-policy / flip-driver / table.js / hierarchy.js /
competent.js edits. Question (0115Z blank 1): villages now
reach the table and win (doorvoice 162xxx: national 13/16,
table 15/16, wins 15/16, full seat 2/16; doorreact 163xxx:
national 11/16, table 16/16, wins 16/16, full 2/16) — WHY
do the rest take lesser seats (feared/beloved/
indispensable) instead of the full seat? Capstone-first is
concept-dead and passive wait was best of the tried levers;
this census names what actually blocks conversion at the
sit dawn, ranked, before any new lever is built.

Canon read: docs/CANON.md, docs/TABLE.md (full seat =
deedGateReady() — waves faced 5/5/4/3/2 distinct, 3+
contests, 3+ crises, stage>=2, food-thesis deed,
national/global scale — PLUS ladder peak >= National
(40 counted points) PLUS a delivered capstone; lesser =
4/4/3, 2+, 2+, regional+, stage>=2, food deed, ladder
peak >= Village), docs/MEASUREMENT.md §§9-12,14-15,
evidence sim-doorvoice-a + sim-doorreact-a. No canon doc
covers conversion-rate targets for full vs lesser; none
invented here — this arm measures, it does not set a bar
for the game.

## Substrate (cloned doorreact driver, single leg)
scripts/fullseat-driver-20261206.js, clone-extended from
doorreact-driver-20261206.js. One leg, defaults as shipped:
DOORCHOICE=1 DOORPERSON=1 (temperament varies the door),
DOORVOICE/DOORREACT unset default ON, pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/PRIZEORDER/
TRUSTVOICE unset default ON (asserted); WAITFULL/CAPFIRST/
RETEND/RETEND2/FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset
OFF (asserted) — i.e. sit-first: the bot sits the first
dawn the preview is ready, delivering a capstone first only
if the deed gate is already ok that dawn. That sit dawn is
the conversion moment this census prices. Driver-side
instrumentation only (reads game state, record-only wraps):
daily census (scale rank/stage, ladder stage/peak/counted/
tracks/capped/bundle, national-counted recomputed
driver-side as sum(min(track,24))+bundleBonus — the
40-point rung's own cap, since villageLadder().counted is
capped toward the NEXT rung), deed breakdown, capstone
ready reads (reason/veterans/payable/chartered/bundle),
seat + preview, roster/living/pantry, wave unlock; a
before/after snapshot wrapped around tableTakeSeat (the
sit-dawn price); tableStartPath sitter/door snapshot;
say bucket. Refuses overwrite.

## Band, horizon, staging (§§9-11)
Fresh band 167101-167116 (16 seeds, single leg, no
before/after). Verified unused before prereg: git grep for
each literal over evidence/**/*.md, scripts/*.js,
docs/*.md = 0 hits (doorbeat's 166xxx not reused;
161101-165116 known used). Horizon 120d death-aware
win-truncated, the door substrate: prior bands sat
d90-112 with no horizon truncation, and the seat is priced
at the sit dawn — a longer horizon cannot convert a seat
already taken; any seed still waiting at d120 is reported
as truncated, not silently dropped. Staged: pilot
167101-167108 first; extend to 167109-167116 iff pilot
instrument errors = 0, sat >= 4/8, residual = 0. Judged on
the full 16 when extended.

## Frozen taxonomy (before corpus)
Per seed: standing trajectory (daily national-counted,
max, at offer, at sit), scale stage reached
(village/regional/national/global ever + at sit), offer
day (first daily census seat != none), preview-ready day,
sit day, seat taken (full/lesser/none), door walked,
offer->sit window (days, national-counted delta, deed
units gained, rank change, capstone deliverable
gained/lost), wave/veteran state at sit (faced w1-w5,
living wave-4 veterans + payable, max wave unlocked).
Full-seat price at offer AND at sit: deed gate ok?,
standing shortfall points (40 - national-counted, floored
0; pillar judged on ladder PEAK >= 3 per tableSeat),
which deed slots empty, capstone state.

Primary blocker (mutually exclusive, lesser-seat denom) —
which of the three full-seat pillars were missing at sit:
deed-only | ladder-only | capstone-only | deed+ladder |
deed+capstone | ladder+capstone | all-three-pillars |
residual-other (no pillar missing yet lesser, or sit
snapshot missing/inconsistent — reported honestly, never
re-bucketed after corpus).
Secondary multi-label slot blockers at sit (counts may
exceed lesser n): deed-slot:w1|w2|w3|w4|w5|contests|
crises|scale-national|stage|food; standing-shortfall
(ladder peak < 3); capstone-none-ready |
capstone-ready-undelivered | capstone-tribute-payable-
short (tribute ready but payable < 2 and no other
deliverable capstone). Cross flags: national-never (no
national/global day by sit), sat-early-close vs
sat-early-far by frozen distance D = wave shortfalls +
contests/crises shortfalls + scale/stage/food 1 each +
ladder (0 peak>=3; 1 if national-counted>=32; else 2) +
capstone (0 delivered or deliverable-ready; else 1) —
the WAITFULL closability metric, D<=3 = close.

## Bars (metric binding §14 — miss = NO-GO for the census)
- GATE: corpus 16/16 files, instrument errors 0, sat
  >= 8/16 (else substrate cannot stage the question).
- PRIMARY: classification completeness >= 90% of lesser
  seats into named pillar classes AND residual <= 1;
  every sat seed has a sit snapshot + offer day.
- Wall reported regardless: national/table/full/lesser/
  wins/wave5/median gameDays/villages lost (+ regional,
  wave4, deaths, starvation).
- Balanced panel §15 not required: pure diagnostic, zero
  src change, no before/after claim — stated here so the
  omission is frozen, not drift. Telemetry-check run on
  the corpus vs scale-wall baseline and reported (known
  recorder-corpus refusal acceptable, baseline not rolled
  on refusal).
- Proof: scripts/test-sim-fullseat-a.js classifier unit
  checks incl. broken controls (planted unclassifiable
  lesser lands in residual-other; planted full-seat seed
  classified full; planted capstone-only / all-three /
  payable-short / distance cases exact).
- Sense-test: read 2-3 lesser-seat villages end-to-end
  (says + census story): who sat, which door, what was
  missing, whether the window was used or wasted.
  Village assessment in plain words. Metric review
  section required in evidence.
- Deliverable: evidence sim-fullseat-a.md + this prereg +
  corpus summary JSON + proof. Named next lever(s) ranked
  by blocker counts — recommendation only, no build.

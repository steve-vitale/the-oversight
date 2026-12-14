# Doorperson second-band confirm (DOORPERSON) — PREREG (arm sim-doorperson2-a)

Run: fleshout-20261205T2215Z (Loop A), arm 1 of 2.
Axis: scale-onramp. Base: master ad7c66bcd (branch
sim-doorperson2-a in reused tree
~/workspace/worktrees/sim-capfirst-a; doorperson arm
merged at base). Policy-side only, confirm/pricing
arm: DOORPERSON already exists opt-in OFF in
scripts/policies/competent.js; NO src/js change, no
win price / deed gate / bar touched, standing
computation untouched. Canon read: docs/CANON.md,
docs/TABLE.md (seven paths, per-path minimum seat,
audit/why lines), docs/MEASUREMENT.md §§9-12,14-15
(incl §13 playstyle balance), evidence
sim-doorperson-a prereg + evidence in full. TABLE.md
covers the target; no canon invention.

## Question
Doorperson band 1 (159101-159116) was GO at the exact
bar: distinct 3 (beloved 9 / feared 4 / witness 2),
max share 9/15 = 60.0% vs control why-count beloved
13/15, sat/wins 15=15, tied pool 13/15, fallback 0.
Its recommendation: price a second band before any
default-door-policy call. This arm replicates the
exact design on a second fresh band. Does the
per-scholar temperament tie-break inside the tied-max
pool again produce distinct >=3 with max share <=60%
at no sat/win cost? §13: multiple table paths
reachable, no degenerate single route.

## Design (exact replication)
- Two paired legs, identical seeds: control
  DOORCHOICE=1 DOORTIE=1 DOORPERSON unset (last judged
  signal) vs armed DOORCHOICE=1 DOORPERSON=1 DOORTIE
  unset. BOTH legs pin COMPETENT_TALK=1 PARTYSTART=1
  TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
  BROADCASTGRANT/PRIZEORDER unset (default ON,
  asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/
  FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset (default
  OFF, asserted). Competent policy both legs.
- Substrate re-verified against current master
  ad7c66bcd before prereg: sitVerbOn SITVERB!=='0'
  (default ON); CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
  PRIZEORDER default ON (only ==='0' disables, src/js);
  WAITFULL/CAPFIRST/RETEND/RETEND2/RAISER_SEAT
  ==='1' (default OFF); FLEESTAY ==='1'/'narrow'
  (default OFF); ANSWERMAIL_DRIVE ==='1' (default
  OFF); doorPersonOn DOORPERSON==='1' (opt-in OFF).
  No substrate difference from doorperson band 1.
- Fresh paired band 160101-160116. Freshness verified
  by this worker 2026-12-05 before prereg: whole-token
  grep (git grep -w '16010[1-9]|16011[0-6]') over all
  1,264 evidence/*/sim-*-prereg.md = 0 hits; grep -w
  same pattern over goal hidden_files/*.md = 0 hits.
  A named band is used even without corpus — none
  named. (Doorperson used 159101-159116; retendflip
  confirm reserved 158101-158116; neither reused.)
- Horizon 120d death-aware, win-truncated stated
  explicitly (§10): table floor d90, band-1 sittings
  d90-96, games end by win ~d90-120, so 120d contains
  sit + door beats for the modal village; a village
  unsat at d120 is reported as horizon truncation,
  named per seed. NOT a fixed-200d.
- Pilot §9: first 8 paired (160101-160108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings >=6/8 with tie-break evaluated on >=4 and
  tied-max pool present on >=4; distinct armed initial
  doors >=2; max single-door count <=6/8 armed
  sittings (pooled <=60% still reachable); armed wins
  >= control wins - 1. Else stop, judge pilot only
  (killed-at-pilot, scaled bars), still write
  evidence. No confirm spend on invisible effect.
  Confirm judged pooled on all 16 (pilot+extension),
  never extension alone.
- Instrument: clone doorperson driver/analyzer to
  doorperson2-* names (pg census, record-only wraps,
  say bucket incl. door beats); flags asserted per
  leg; refuses overwrite. Originals untouched.
  Per-seed door table: offered, standings, tied set,
  temperament/sharing/curiosity/occupation, chosen,
  both legs.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORCHOICE=1 DOORTIE=1 DOORPERSON=0
  after DOORCHOICE=1 DOORTIE=0 DOORPERSON=1,
  --intervention-flags DOORTIE,DOORPERSON. Attach
  compare .md/.json + panel.json.gz under
  evidence/2026-12-05/doorperson2-*; never commit
  cases/. Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal
  expected (known); baseline NOT rolled on unexplained
  deviation; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses as written per bar). NO per-100d
death-rate bars — pooled paired counts only.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete for
  seeds run.
- MECHANISM: armed picks recorded >=12/16 (pilot
  >=6/8 sittings; doorchoicePicks +
  doorpersonEvaluated) AND tied-max pool present
  (size >=2) on >=50% of armed sittings AND standings
  parsed for >=90% of armed offers AND temperament
  recorded on 100% of evaluated offers (fallback
  counted separately, must be 0 for mechanism pass)
  AND chosen door in tied-max pool on 100% of
  evaluated AND chosen standing = max printed standing
  on 100% of evaluated.
- PRIMARY (door variety at no win cost): distinct
  armed initial doors >=3 (pilot >=2) AND max
  single-door share <=60% of armed sittings, count
  form stated per band-1 metric review: <=9/15 if 15
  sittings, <=9/16 if 16 sittings, <=8/14 if 14,
  <=7/13 if 13, <=7/12 if 12 (i.e. floor(0.6 x
  sittings) in every case; pilot <=60% of pilot
  sittings, e.g. <=4/7, <=4/8) AND armed sat >=
  control sat - 1 AND armed wins >= control wins - 1.
- GUARDRAILS (pooled paired counts, absolute):
  starvation armed <= control + 2 AND per-seed armed
  <= control + 1 on >=14/16 (pilot >=6/8); vp (people)
  deaths pooled armed <= control + 10; villages lost
  armed <= control + 1. Any breach = NO-GO even if
  primary hits.
- Wall numbers every leg regardless: national/table/
  full/sat/wins + door distribution, wave4/5 unlocked,
  median survival (gameDays), villages lost, vp
  deaths, starvation, full/lesser seats, offered/tied/
  temperament/chosen per sitting, downgrade offers/
  picks.
- Sense-test: read door beats/transcripts both legs;
  quote lines; does the chosen door match the scholar's
  temperament/occupation and the village's story,
  weakest fits disclosed, robotic/repeated voice
  flagged as findings.
- Classification if primary misses (§14a): one door
  still sweeps because tied pool rarely contains a
  third door or temperament distribution on the band
  is skewed = substrate/pool (named with counts);
  identity unreadable = substrate-missing; variety
  reachable but wins/sat lost = concept/price. Not
  CONCEPT-DEAD unless variety was reachable, scholars
  varied, and the pick still degenerated.

## Default-flip recommendation rule (frozen)
Recommend flipping DOORPERSON to default-ON for the
competent bot's door policy ONLY IF ALL hold:
(1) this band's PRIMARY passes on the judged seeds
(distinct >=3 AND max share <=60% count form above
AND sat/wins >= control-1) with mechanism + guardrails
passing; AND (2) pooled-with-band-1 armed sittings
(band 1: beloved 9/feared 4/witness 2 over 15 sittings
+ this band) give distinct >=3 AND pooled max share
<=60% (count form floor(0.6 x pooled sittings)).
Otherwise: opt-in settled / steve-call, stated with
which clause failed. This arm does NOT flip any
default in code whatever the verdict — recommend only;
coordinator/Steve decide. DOORPERSON stays opt-in OFF
in this branch.

## Proof
Reuse scripts/test-sim-doorperson-a.js (25 checks) +
inherited test-sim-doorchoice-a.js + test-sim-doortie-a.js;
run before corpus, post-corpus, post-rebase. New test
only if a gap appears. Never concurrent jest;
--cacheDirectory=/tmp/jest-cache-doorperson2 if jest.

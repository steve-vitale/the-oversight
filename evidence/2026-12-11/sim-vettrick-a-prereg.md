# Vettrick: trick-aware vetseek target preference — PREREG (arm sim-vettrick-a, FROZEN)

Run fleshout-20261212T0215Z Loop A, axis scale-onramp,
base 89578a809, branch sim-vettrick-a. Sibling
sim-initstamp-a touches win-plan.js holder-stamping;
this arm's win-plan.js hunks stay in the vetseek /
target-selection region only.
Predecessor: sim-vetseek-a (pooled 16, band 194101-116):
NO-GO SUBSTRATE-MISSING — trio stamps/launches work
(65 trios, avoidW4 92->48, fieldW4 91->170) but gate
seek 1, vetseekContacts 0, wave5-unlock 12=12,
trickHolds 81 armed vs 28 control. A geared trio
meeting a wave-4 species whose trick the village has
not learned gets seek withheld (winplan_trick_gate)
and evades/flees (66/75 of 170). Its metric review
binds this successor: mechanism on vetseekContacts
(NOT gate seek), co-primary wave-4 kills by distinct
villagers and/or wave5-unlock.
Canon read: docs/CANON.md, docs/MONSTER-WAVES.md
(wave 4 Mirror Draft standing>=100 HP 850-1500;
wave 5 standing>=200 + wave-4 faced; readiness5
veterans demand 2 is Steve's bar, not tuned;
trick learning = two survived observations ->
state.villagerTricks, villageKnowsTrick unifies
ledger counter + observations), docs/MEASUREMENT.md
§§9-15, sim-vetseek-a + sim-unlocksit-a evidence.
No canon doc covers veteran-seeking; none invented.
Pre-prereg audit (this arm): plan.target is a label
only — expeditionMonster picks uniformly from
monsterWavePool (villager-agency.js), needWave=4
already makes any wave-4 beast isTarget at the gate.
A target-preference that only relabels plan.target
is therefore inert by construction. The preference
must express in ranging, exactly as MEETSUPPLY
expresses sign knowledge in the encounter pick
(0.50 sign-ground Producer pick). This arm does
both halves and says so plainly.

## Lever (env-gated VETTRICK=1, layered on VETSEEK=1; default OFF exact old)

Both legs VETSEEK=1. Control VETTRICK=0, armed
VETTRICK=1 — the only difference.
1. Target preference (win-plan.js vetseekHeardTarget):
   heard wave-4 candidates in the existing channel
   order (know.fought reversed, villageSlain,
   wavesFaced wave-4, villageLastSeenDay freshest;
   Suburb excluded, never a worldMonsters scan).
   Armed: the first candidate whose trick the
   village knows (villageKnowsTrick — village
   knowledge, perception-clean) wins over the old
   first-heard pick. If NO heard wave-4 species has
   a known trick: fall back to exact old pick (no
   preference invented, no trick-learning in this
   arm — that is a separate named blank). Preference
   overrides counted (vettrickPrefs) and voiced once
   per village per species, naming the beast and
   that its trick is known (truthful by the check).
2. Ranging expression (villager-agency.js
   expeditionMonster, MEETSUPPLY idiom): a
   vetseek-stamped plan holder/companion whose
   target species is trick-known and present in the
   encounter pool meets that species with p=0.50
   instead of the uniform pick (vettrickPicks).
   One extra RNG draw only when eligible; env-off
   draws nothing and is exact old. They range where
   that beast's sign is known — the target came
   from heard channels only, never a roster/global
   species scan beyond the existing pool pick.
All other gates stand (trio geared party of 3,
trick gate, outmatched avoid, trust/fitness).
No deed/price/readiness/standing change.
Encounter-gear law: trio stays geared party of 3
as the vetseek gate constructs; no solo/un-geared
forced contact. VETSEEK stays opt-in regardless of
this arm's verdict; only VETTRICK may flip, and
only on pooled GO below.

## Substrate (exact unlocksit/vetseek, both legs)

Competent policy, DOORCHOICE=1 DOORPERSON=1,
DOORTIE unset, DOORVOICE/DOORREACT unset default ON
asserted, WAITFULL/CAPFIRST unset OFF asserted,
pinned talk/partystart/tierstrike/counter/court
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host),
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0, VETSEEK=1 both legs.
120d cap, death-aware win-truncated (vetseek
horizon: unlock ~d45-93, sit ~d90-101).

## Seeds

Pilot 199101-199108, confirm 199109-199116, paired
identical seeds both legs. Whole-token freshness
verified before prereg: git grep -lwE
'19910[1-9]|19911[0-6]' over evidence/*/sim-*-prereg.md,
scripts/*.js, docs/*.md = 0 hits (exit 1).
Extension rule (frozen): extend pilot 8 -> pooled
16 iff pilot mechanism fires (armed vetseekContacts
> 0 and > control) AND pilot guardrails hold
(wins/national armed not down >1, lost armed not
up >1) AND instrument errors 0 both legs. If
mechanism is 0 on pilot, kill at pilot (§9).
Judged pooled 16 when extended; pilot-only verdict
otherwise, named as such.

## Definitions (frozen)

vetseekContacts = winPlanStats.vetseekContacts
(gate seek by vetseek-stamped plan, wave 4).
trickHolds = winPlanStats.trickHolds.
Distinct W4 killers = per-seed distinct killer ids
in killsEv wave>=4, summed over seeds (scholar
counts as a villager, Steve 2026-11-10).
Living veterans = max daily rd5.veterans per seed;
vets2-ever = that max >= 2. Wave5-unlocked = max
daily unlockedWave >= 5. Wall: national/full-ever/
sat/wins, wave4/wave5-unlocked, deed-met at sit
(facedW5>=2), median gameDays, lost, deaths,
starvation, villager combat deaths (§14c),
trickHolds, vetseekContacts, vettrickPrefs/Picks.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- MECHANISM (pilot gate + pooled): pooled armed
  vetseekContacts >= 4 AND > control pooled.
  (Vetseek armed was 0; gate seek is NOT the metric.)
- CO-PRIMARY: pooled distinct W4 killers armed >=
  control + 3 OR wave5-unlocked armed >= control
  + 2; AND the other of the pair not down > 1
  (distinct not down >1 if unlock carries, unlock
  not down >1 if distinct carries).
- TRICK EXPECTATION (reported, judged as direction
  only, not a substitute): trickHolds armed <
  control expected; if trickHolds rises while
  mechanism passes, name it in metric review.
- GUARDRAILS (breach = NO-GO even if primary met):
  wins armed not down >1; national not down >1;
  lost not up >1; starvation deaths not up >2
  pooled; median survival not down >5d; villager
  combat deaths reported (§14c, investigate if
  up >25%).
- ENABLEMENT: pooled GO -> flip VETTRICK (and only
  it) default ON (VETTRICK=0 exact old, proof
  re-run); VETSEEK stays opt-in either way.
  NO-GO/killed-at-pilot: VETTRICK stays opt-in.
- §15 panel: balance-panel competent, judged seeds,
  120d, substrate env both legs, VETTRICK declared
  intervention flag; compare .md attached. Panel
  is instrument, bars above are judge.
- Telemetry: telemetry-check vs scale-wall baseline
  on per-seed glob attempted; refusal known,
  baseline NOT rolled.
- Sense-test: vettrick voice truthful (species
  named is the stamped target, trick known at
  voice time), no robotic repetition beyond
  once-per-species; seek parties geared trio;
  village assessment >=2 seeds; metric review +
  convergence line mandatory.

## Proof

scripts/test-sim-vettrick-a.js: env-off exact old
(VETTRICK=0/unset: first-heard pick unchanged, no
voice, no steering draw/pick), preference picks
trick-known heard species over trick-unknown
first-heard, no preference invented when none
known (exact old fallback), perception-clean
(unheard trick-known species never targeted;
suburb never), steering pick only for vetseek
plan + trick-known target in pool, voice
once-per-species truthful. Pre/post corpus.
Driver scripts/vettrick-driver-20261211.js (vetseek
clone, LEG=control|armed, VETSEEK=1 both legs,
refuses overwrite, out
evidence/2026-12-11/perseed-vettrick-a/); analyzer
scripts/vettrick-analyze-20261211.js. No concurrent
jest; cache /tmp/jest-cache-sim-vettrick-a if used.

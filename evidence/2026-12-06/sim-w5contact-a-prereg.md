# Wave-5 supply-vs-contact census — PREREG (arm sim-w5contact-a, FROZEN)

Run: fleshout-20261206T0415Z (Loop A), axis scale-onramp.
Base HEAD 3b5ebdb8a (doorbeat evidence tip), branch
sim-w5contact-a. DIAGNOSTIC ONLY, scripts-only: zero src/js
changes; no table.js / contests / harness / policy edits
(arm sim-doorfinal-a + Loop B arenafall run in parallel).
Question (0315Z blank 1, from sim-fullseat-a): full seat
0/16, lesser 13/13, wave-5 faced missing 11/13, wave 5
unlocked 12/16, offer d33-58, sit d90-100, floor-wait
median 52d, w5-faced 0 at offer 13/13 and 0 at sit 10/13 —
WHY do lesser sitters never face wave-5 during the long
offer->sit floor-wait: no supply, supply but no seek, seek
but no contact, or contact but insufficient (<2 distinct)?

Canon read: docs/CANON.md, docs/MONSTER-WAVES.md (wave 5 =
The Producers; gate standing >=200 AND wave-4 faced; spawn
ratio 55% newest wave; titans Finale/Nielsen excluded from
wanderer cast/pool), docs/TABLE.md via fullseat prereg
(full deed bar w5 >=2 distinct faced), docs/MEASUREMENT.md
§§9-12,14-15, evidence sim-fullseat-a + prereg. No canon
doc covers wave-5 seek/contact behaviour or a target rate
for it — none invented here; this arm classifies, it does
not set a bar for the game and does not build the fix.

## Substrate (cloned fullseat driver, single leg)
scripts/w5contact-driver-20261206.js, clone-extended from
fullseat-driver-20261206.js. Same door substrate:
DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT unset
default ON (asserted), pinned COMPETENT_TALK=1
PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
BROADCASTGRANT/PRIZEORDER/TRUSTVOICE unset default ON
(asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted) =
sit-first. Driver-side instrumentation only, record-only
wraps, no RNG draws, no state writes beyond the fullseat
precedent reads; new reads are raw-state reads
(state.worldMonsters, state.village.agency/winPlan,
state.villageSlain, state.villageLastSeenDay,
deedState wavesFaced via deedGateReady precedent) — never
agencyState()/winPlanOf()/worldMonsters(), which create
state (winPlanOf would ignite the plan store).

Daily census (fullseat census + price snapshot, plus):
unlockedWave + standing total; alive world monsters by
wave with w5 list (id, tile, hp, veteran, Manhattan dist
to Haven + to scholar); w5 species in monsterWavePool vs
in data; known/rumored w5 (deed-faced ids, villageSlain
ids/counts, villageLastSeenDay entries, villagers whose
agency know.fought holds a w5 species, win-plan holders
by stage with target/needWave); active expeditions
(vid, target tile, sinceDay, w5 monster on target tile);
distance-to-full inputs via the price snapshot (deed w,
contests/crises, rank, ladder peak/nationalCounted,
capstone state — fullseat distance D recomputed in the
analyzer, same formula).

Event wraps (record-only, return values untouched):
spawnWorldMonster + removeWorldMonster (spawned/removed
supply, id/wave/tile/day); castMonster (wanderer/contest
supply draws, result id/wave); startExpedition (attempt,
launched = expedition record created, target tile,
directed opts, launcher's plan target/needWave read raw,
w5 monster on target tile at launch, nearest alive w5
dist from target); recordDeedFight (faced contact events,
id/wave/day); fieldFight (vid, monster id/wave, outcome —
evade/vFlee/mFlee/vKill/vDie/alreadyDead); recordWaveKill
(kills, id/wave/via); tableTakeSeat sit-dawn price +
tableStartPath sitter snapshot (fullseat precedent);
say bucket = fullseat regex widened with hunt/producer/
wave-5/fifth/seek/going-after lines, cap 800. Refuses
overwrite.

## Band, horizon, staging (§§9-11)
Fresh band 169101-169116 (16 seeds, single leg, no
before/after). Verified unused before prereg: git grep
for 169101-169116 literals over evidence/**/*.md,
scripts/*.js, docs/*.md = 0 files. Horizon 120d
death-aware win-truncated, the door substrate (fullseat
precedent: sits d90-100, no truncation of the priced
moment; any seed still waiting at d120 reported as
truncated, not dropped). Staged: pilot 169101-169108
first; extend to 169109-169116 iff pilot instrument
errors = 0, sat >= 4/8, residual-unclassified = 0.
Judged on the full 16 when extended.

## Frozen taxonomy (before corpus)
Window per seed: offerDay (first daily census seat !=
none) through sitDay inclusive; events/census days in
[offerDay, sitDay]. Denominator: lesser sitters.
Definitions, frozen:
- supply-available in window: >=1 census day in window
  with >=1 alive w5 world monster, OR >=1 w5
  spawnWorldMonster event in window, OR >=1 w5 castMonster
  draw in window. (Unlocked alone is NOT supply; it is a
  subflag.) Known/rumored is recorded separately and does
  not by itself count as supply.
- seek in window: >=1 LAUNCHED expedition in window that
  is w5-directed: launcher's plan target is a w5 species
  or needWave >= 5 at launch, OR a w5 monster stood on
  the launch target tile. Generic launches (random/other
  target) are counted secondary, never as seek.
- contact: deed-faced distinct w5 (deedGateReady w5 at
  sit snapshot); fieldFight evades are secondary contact
  evidence, not deed contact.
Primary class, exactly one per lesser sitter, in order:
1. contact-insufficient — faced distinct w5 at sit == 1.
2. other-named:w5-deed-met — faced >= 2 (w5 was not the
   blocker; named, classified, not residual).
3. faced == 0 and no supply-available in window —
   no-supply (subflags: never-unlocked-in-window /
   unlocked-no-spawn-or-cast / supply-only-outside-window).
4. faced == 0, supply available, zero seeks — supply-no-seek.
5. faced == 0, supply available, >=1 seek — seek-no-contact
   (subflag evade-only if a w5 fieldFight evade occurred
   in window with no deed contact).
6. residual-unclassified — missing offer/sit snapshot or
   window data inconsistent; reported honestly, never
   re-bucketed after corpus.
Secondary multi-labels: unlock day vs offer day, supply
census-days + spawn/cast counts in window, known/rumored
w5 before/at offer, plan-target-w5 holder-days in window,
generic vs directed launches, w5 evades/kills with days,
distance-to-full D at offer / sit / window minimum.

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
- Wall reported regardless: national/table/full/lesser/
  wins/wave5/median gameDays/villages lost.
- Balanced panel §15 not required: pure diagnostic, zero
  src change, no before/after claim (fullseat precedent)
  — stated here so the omission is frozen, not drift.
  Telemetry-check attempted vs scale-wall baseline and
  reported (known recorder-corpus refusal acceptable;
  baseline NOT rolled on refusal).
- Proof: scripts/test-sim-w5contact-a.js classifier unit
  checks incl. broken controls (planted no-supply /
  supply-no-seek / seek-no-contact / contact-insufficient
  / w5-deed-met classify exactly; unclassifiable ->
  residual-unclassified), passing pre- and post-corpus.
- Sense-test: read sample says/transcripts — do villagers
  ever voice wanting/needing wave-5, or is the deed
  invisible to them? Quote honestly. Village assessment
  in plain words. Metric review section required.
- Deliverable: evidence sim-w5contact-a.md + this prereg
  + corpus summary JSON + proof. Named next lever
  (supply vs seek vs contact) — recommendation only.

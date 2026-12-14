# Launch-pool census: why fresh sign + deed-unmet rarely directed-launches — PREREG (arm sim-launchpool-a, FROZEN)

Run fleshout-20261211T2215Z Loop A, axis scale-onramp,
base ef13d92f7, branch sim-launchpool-a. DIAGNOSIS census,
no game-code change. Predecessors: sim-meetsupply-a
(directed launches 5 on 3/16 seeds, deed-met flat 7=7
NO-GO) and sim-signscholar-a (directed-seed share 1/16,
deed-met flat 3=3 NO-GO; blank 1: why holders with a
fresh sign don't launch directed). Canon read:
docs/CANON.md, docs/MONSTER-WAVES.md (wave 5 Producers,
deed bar 2 distinct faced), docs/MEASUREMENT.md
§§9-12,14-15, both predecessor evidence + signscholar
prereg. No canon doc covers Producer sign/tracks or hunt
ranging direction; none invented as canon.

## Why fresh instrumented corpus (not corpus re-read)

Predecessor perseed files carry daily meetSigns/plans/
facedW5 and launch events, but NOT launch-time aim calls
(winPlanMeetAim result + member w5seek stamps),
winPlanMeetLaunched events, depart-gate returns
(winPlanDepart / vbrainExecuteDepart), or holder
sick/health/away state. Without those, launcher-unstamped
vs aim-missed vs no-launch vs aimed-but-not-credited
cannot be separated exactly. So: record-only instrument
cloned from signscholar driver + aim/launched/depart
wraps + holder-state census. No game code touched, no
RNG consumed by wraps (record-only, asserted by proof
fixture + stats sanity), perception law intact: only
signs already in village.meetSigns (perceived + told)
count; no worldMonsters/roster shortcut in any
recommendation.

## Substrate (exact signscholar armed leg)

Competent policy, DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court, W5SEEK=1,
MEETSUPPLY=1, SIGNSCHOLAR=1, DEEDPARTY=0. 120d cap,
death-aware win-truncated (predecessor horizon: contains
the deed window, unlock ~d50-90, sit ~d90-108).
MEETSUPPLY/SIGNSCHOLAR stay opt-in under any verdict;
this arm flips nothing.

## Seeds

Fresh pilot band 187101-187108. Whole-token freshness
verified before prereg: git grep -lw each of
187101-187116 over tracked evidence/scripts/docs
*.md/*.js = 0 hits all 16 (bands used today per brief:
181101-116, 182101-108, 183101-116, 184101-116,
185101-116, 186101-108). Extension rule (frozen):
extend to confirm 187109-187116, judged pooled 16, iff
pilot non-directed pool (below) < 20 seed-days (too thin
to classify); else judge pilot 8 only. No other
extension trigger.

## Definitions (frozen)

- Seed-day: one daily census row (day D, end-of-day
  snapshot) joined to that day's launch/aim/depart
  events (event day == D).
- Deed-unmet day: distinct wave-5 faced (census
  facedW5) < 2.
- Fresh usable sign: a village.meetSigns entry with
  D - sign.day <= 14 and sign tile != Haven tile.
  (MeetAimSign's own rule, read at census.)
- Pool day: deed-unmet AND fresh usable sign present.
- Directed launch day: >=1 winPlanMeetLaunched event
  with aim.sign on day D. Non-directed pool = pool days
  with no directed launch that day.
- Deed party launched that day: >=1 winPlanMeetAim call
  (aim is called only inside a party-launch path) OR a
  launched expedition by a w5seek-stamped holder.
- Funnel (all seed-days): total -> deed-unmet ->
  +wave5 unlocked -> +lesser seat -> +w5seek holder ->
  any sign -> fresh usable (pool) / Haven-only-fresh /
  stale-only -> aim called -> directed launch /
  undirected deed launch / no deed launch.

## Blocker classifier (exactly one per non-directed pool day, precedence frozen)

1. aimed-but-not-credited: aim returned a sign that day
   but no directed launch was credited (launch failed
   after aim, companion blocked, or homebody handoff
   walked the sign tile without meetLaunched credit;
   subclass named from expedition events).
2. sign-arrived-after-launch: aim was called and
   returned null/stale, and every fresh usable sign at
   census was noted on day D itself (sign reached the
   village after that day's launch window; includes
   stale-at-launch).
3. launcher-unstamped-w5seek: aim called, returned
   null, fresh usable sign predates day D, and no aim
   member carried w5seek+needWave5 (aim's only other
   null cause under MEETSUPPLY=1).
4. party-launched-undirected-aim-missed: a deed party
   launched (w5seek holder expedition) with no aim call
   that day (ordinary expedition path, not party_launch).
5. food-wound-gate: no deed launch, and every w5seek
   holder at census is sick or health < 70 (the
   companionLaunchable wound bar), or pantry < 4500
   kcal/living (3 days at 1500) with no holder launch.
6. party-too-small: no deed launch, w5seek holder(s)
   present at Haven in party stage with party length 0
   and a depart-gate hold recorded that day (companion
   wait; PARTY_WAIT_DAYS shape).
7. no-party-launched: no deed launch and none of the
   above (subclass named: holder-away-on-expedition /
   holder-gear-stage / no-w5seek-holder[seat,unlock] /
   dawn-not-chosen-or-depart-hold-other).
8. other-named: anything else, named explicitly; an
   unnamed residual is a classifier failure, not a class.
Haven-tile and stale-at-launch are funnel classes on
deed-unmet days (pool excludes them by construction);
they are reported in the funnel, expected 0 in-pool.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- GATE: corpus complete (8 or 16 seeds per extension
  rule), instrument errors 0, directed-launch stat
  (meetDirectedLaunches) equals launched-event count
  pooled (instrument sanity).
- PRIMARY: blocker distribution over non-directed pool
  seed-days. GO iff >=80% of non-directed pool
  classified into named blockers 1-7 (i.e. other-named
  <=20%) AND top blocker >=40% of non-directed pool
  (an actionable choke) — OR pool itself <5 seed-days
  pooled over judged band (sign supply is the choke,
  also a verdict). Otherwise NO-GO (diagnosis
  inconclusive), reported as such.
- Wall numbers every report: national/table/full/
  lesser/sat/wins, wave4/5-unlocked, faced pooled,
  deed-met, median survival (gameDays), lost, death
  causes. Single leg, no before/after: §15 panel N/A
  (no lever; panel compares legs, this is a census) —
  stated, not skipped silently.
- Telemetry: telemetry-check vs scale-wall baseline on
  per-seed glob attempted; LOUD lines reported, baseline
  NOT rolled.
- Sense-test: read directed/stale/empty + holder voice
  lines verbatim; flag robotic/repeated.
- Village assessment >=2 seeds; metric review mandatory;
  convergence line mandatory; next blank named with a
  perception-clean recommendation only.

## Proof

scripts/test-sim-launchpool-a.js: staged fixtures for
every blocker class 1-8 + directed success + funnel
classes (Haven-only, stale-only), classifier exact-one
per day, precedence collisions resolved as frozen.
Analyzer scripts/launchpool-analyze-20261211.js exports
the classifier for the proof; driver
scripts/launchpool-driver-20261211.js refuses overwrite.

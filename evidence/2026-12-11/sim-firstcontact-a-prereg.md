# First contact given fit holder — PREREG (arm sim-firstcontact-a, FROZEN)

Run fleshout-20261212T0315Z Loop A, axis scale-onramp.
Base 8ed70fe6b. Predecessor sim-initstamp-a (pooled 16, GO,
INITSTAMP default ON under W5SEEK): no-fit runway 42->3,
downstream flat — faced 19=19, deed-met 6=6, full 3=3,
wins 15, national 12/16, wave5-unlock 10/16. Fit holder
present yet faced 0 on 198104/198114/198115. Named next:
first-contact lag given fit holder, metric bound to CONTACT
not ownership. Prior: unlocksit first-contact supply 3 /
perception 0 / timing 0; meetsupply/signscholar/signlaunch
NO-GO (gains on already-deed-met seeds).
Canon read: docs/CANON.md, docs/MONSTER-WAVES.md (wave 5
Producers; no canon doc covers first-contact ranging cadence
or blind sweeps — none invented), docs/MEASUREMENT.md
§§9-15 (via predecessor preregs), sim-initstamp-a.md,
sim-unlocksit-a.md. Heartbeat registry jam at start
(timeout 60, known) — noted, not stalled on.

## Root cause from code reading (before any corpus)

Two contact channels, different supply:
1. World channel: Producer must exist in worldMonsters
   (spawn/cast). Unlocksit's 3 "supply" seeds: zero spawns/
   casts after late unlock on 2, holder-death/no-successor
   on 1 (now subsumed by INITSTAMP).
2. Expedition channel (the holder's channel):
   expeditionMonster (villager-agency.js) draws UNIFORMLY
   from monsterWavePool() = all species wave<=unlockedWave
   (game.js) — 69 species at uw5, 10 wave-5, so 14.5% of
   expedition monster encounters are Producers REGARDLESS of
   worldMonsters supply. Per leg: encounter chance
   0.10+dist*0.035 (dist = Manhattan from Haven), one roll
   per member per leg. MEETSUPPLY's 0.50 sign-ground pick
   needs a prior perceived sign — chicken-and-egg for FIRST
   contact (faced 0 / no sign). SIGNLAUNCH likewise requires
   a fresh usable sign. So with a fit holder and no sign,
   first contact is a ranging lottery: holder launch
   cadence x legs x distance x 10/69. Dominant actionable
   class = ranging/launch (more, farther holder legs);
   world-supply absence does not block this channel, and
   no canon-legal spawn buff is invented. Census below
   still classifies every fit-holder-no-contact seed-day
   into supply / ranging / perception-pathing / timing so
   the split is measured, not asserted.

## Lever (env-gated FIRSTCONTACT, default OFF, src/js/win-plan.js only)

firstcontactOn = W5SEEK=1 AND FIRSTCONTACT=1; unset/=0
exact old (no launch/stamp/voice/RNG/stats). Dawn ask in
winPlanHavenTick after signlaunchDawnAsk (signlaunch
territory first). All required: plan w5seek needWave 5,
stage party/hunt, holder alive not scholar, uw>=5, deed
unmet (distinct w5 faced <2), NO fresh usable Producer
sign (meetAimSign has no .sign — blind case only; fresh
sign stays meetsupply/signlaunch), holder at Haven not
away/engaged/on-expedition, pantry-days>=3 when measurable,
holder companionLaunchable + armed, companion from
deedpartyCandidates NON-widened pool (trust>=15 ranger,
Haven-sensed; up to 3 ranked tries, launchable + armed —
deedparty/compwide widening NOT reused), 5-day sweep
cooldown (village.firstContactLastDay), one try/holder/day.
Sweep: shared far target — direction rotates deterministically
by day among 8 compass dirs, target clamped to board edge
at holder's maxDist reach (min dist 3 when board allows),
duration 20 parts (top of ordinary 8-20 range). Both launch
via startExpedition shared target; plan stage hunt, party
recorded both ways (signlaunch shape). Voice: one truthful
line naming holder, companion, direction, faced count, and
that there is no fresh sign — blind sweep, no Producer
location claimed. Perception-clean: direction is chosen,
never sensed/roster-fed; people Haven-sensed only.
Stats firstContactSweeps/Voices/Blocks/NoCompanion.
No deed bars, win prices, readiness, spawn, or pool changes.
fieldFights.js untouched.

## Census classifier (analyzer, both legs)

Fit-holder-no-contact seed-day: uw>=5, faced<2 that day,
>=1 fit holder (alive, not sick, health>=70), day<=sit/end,
no new distinct w5 faced that day. Class, in order:
- timing: <=3 days remain to sit/end;
- supply: zero wave-5 alive in worldMonsters that day;
- ranging: no fit holder on expedition and no holder
  launch that day;
- perception/pathing: holder ranged/launched, no contact.
(Supply before ranging matches unlocksit naming; evidence
must report the expedition-pool caveat above alongside.)

## Measurement

Paired identical seeds, fresh band 203101-203116
(whole-token `git grep -l -wE '20310[1-9]|20311[0-6]'`
over evidence/**/*.md scripts/*.js docs/*.md = 0 hits
before prereg). Substrate = initstamp substrate with
INITSTAMP default ON both legs (unset; asserted not '0'):
competent, DOORCHOICE=1 DOORPERSON=1, DOORTIE unset,
DOORVOICE/DOORREACT unset default ON, WAITFULL/CAPFIRST
unset OFF, COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host,
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 HOLDERSUCC=0 both legs; only delta
FIRSTCONTACT 0 vs 1. 120d death-aware win-truncated
(unlock ~d45-95, sit ~d90-108 in predecessors; contains
full runway). Driver/analyzer cloned from initstamp
lineage, record-only wraps, daily census.
Pilot 8 (203101-203108) both legs. Extension to pooled 16
iff pilot: errors 0 AND sweeps>=1 armed / 0 control AND
facedPooled armed >= control AND no guardrail breach
below. Else judged at pilot, killed-at-pilot.

## Bars (§14 binding)

GATE: errors 0 both legs, paired n equal.
MECHANISM: proof test pass (env-off exact old, blind sweep
launches far+long+voiced, fresh-sign/deed-met/uw<5/
cooldown/pantry/no-companion blocks, classifier fixtures);
armed sweeps>=1, control sweeps 0, voices==sweeps.
PRIMARY (contact-bound): facedPooled armed > control
AND deedMetAtSit armed >= control. (First-contact lag
given fit holder reported; not a bar — lag is undefined
on never-contact seeds and would reward truncation.)
INSUFFICIENT-DATA: control has zero fit-holder-no-contact
seed-days AND zero uw5 deed-unmet seeds (nothing to move).
GUARDRAILS (all): wins, national, fullEver, wave5-unlock
armed >= control; lost, starvation armed <= control;
median gameDays armed >= control - 2 (sweeps risk real
fights; 2d tolerance pre-registered, deaths reported).
VOICE: sweep lines captured == sweeps, name holder+
companion+direction, claim no sign/location.
GO = all pass at judged n. GO does NOT flip default
(opt-in stays; coordinator/confirm decision). NO-GO:
lever stays opt-in, kill classified (concept / incidence /
guardrail / voice). §15 balanced panel attached as
instrument, not judge. Telemetry-check vs scale-wall
baseline attempted; refusal noted, baseline not rolled
if refused.

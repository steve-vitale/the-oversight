# Sign + launch together — PREREG (arm sim-signlaunch-a, FROZEN)

Run fleshout-20261211T2215Z Loop A, axis scale-onramp, base
8e1114132, branch sim-signlaunch-a. Predecessors:
sim-meetsupply-a NO-GO pooled 16 (faced 29 vs 25, deed-met
7=7, directed 5 launches on 3/16 seeds); sim-signscholar-a
NO-GO pooled 16 (scholar signs 5, directed-on-scholar-sign
0, deed-met 3=3, directed-seed share 1/16). Residual
(2115Z blank 2): a fresh usable Producer sign only aims a
party IF one happens to launch; sign+launch together is
untested. Canon read: docs/CANON.md, docs/MONSTER-WAVES.md
(wave 5 Producers), docs/TABLE.md (full-seat deed gate:
2+ distinct wave-5 faced), docs/PARTY.md,
docs/MEASUREMENT.md §§9-12,14-15, predecessor evidence +
preregs. No canon doc covers Producer sign/tracks or
sign-triggered launching; none invented as canon — the
lever is a measured design proposal, env-gated opt-in.
Sibling sim-launchpool-a censuses the launch funnel in
parallel; this arm is the build, not a duplicate census.

## Code audit (why directed fires on 1-3/16 seeds)

- Directed aim exists only inside a launch that already
  happened: brain party_launch (vbrainExecuteDepart),
  winPlanDepart launchParty (unreachable in sims — brain
  owns dawn), deedpartyDawnAsk (DEEDPARTY=0 on substrate).
  Nothing reads a fresh sign as a reason to launch.
- The brain launch needs the dawn lottery to pick
  party_launch (w 5.0) for a holder whose findCompanion
  copy returns someone (trust>=15, wanderer/explorer
  profile, at Haven, alive, not away/engaged/on-expedition)
  and whose depart-fitness (armed + ammo) passes. A holder
  waiting at party stage with a fresh sign can wait the
  sign out (signscholar 185107: 20 party-days, no directed
  launch; meetsupply 181113: 29 party-days, 0 launches).
- Aim must read ANY member's w5seek stamp (meetsupply
  pilot v1 inert: launcher often unstamped, companion
  carries the stamp) — winPlanMeetAim already does; this
  arm's launcher is the stamped holder, and the aim call
  passes the full member list.
- Fight gate: w5seek seek contact needs the fighter's own
  plan w5seek-stamped, stage hunt/standing, party >=2, all
  armed. A launched pair of armed villagers with the
  holder stamped satisfies it; solo/unarmed would not.
- Sign store (MEETSUPPLY): village.meetSigns
  [{mid,x,y,day,source,kind,scholar?}], cap 16, noted only
  from perceived + survived-to-tell Producer contact
  (villager field/gave-room; scholar under SIGNSCHOLAR).
  Usable = age <=14d, node != Haven tile, freshest wins
  (meetAimSign). Perception law: this arm reads only that
  store and Haven-sensed people; never worldMonsters, a
  roster scan for the sign, or unperceived coordinates.

## Build (smallest honest lever)

Env SIGNLAUNCH opt-in =1 only, layered on MEETSUPPLY=1 +
W5SEEK=1 (inert unless both). Unset/=0 exact old: no
launch, no stamps, no voice, no extra RNG, no new stats.
File: src/js/win-plan.js only (signlaunch dawn ask inside
winPlanHavenTick, after deedpartyDawnAsk; directed-day
stamp in meetLaunched, armed only). No policy files, no
brain-file edits (sibling surfaces untouched). No
win-price, deed-gate, ladder, threshold, fight-gate
changes. [needs-eyes] in build commit.

SIGNLAUNCH dawn ask, per w5seek holder at Haven on the
Haven tick the agency loop already runs (same seat as
deedpartyDawnAsk; the agency loop's own gates — ranger
profile or party_launch commit, at Haven, not night, not
indoor-objective, village-danger trigger — all stand
upstream and are reused, not bypassed). Fires only when
ALL hold:
1. Holder plan w5seek-stamped, needWave 5, stage party or
   hunt (gear stage = not ready; standing/table = other
   business), holder not the scholar, alive, not away, not
   engaged, not on expedition.
2. Deed unmet: distinct wave-5 faced < 2 (wavesFaced,
   same read as meetDirectedDeedUnmet) and wave 5
   unlocked.
3. Fresh usable sign: meetAimSign(hx,hy).sign exists
   (age <=14d, non-Haven tile). Stale/Haven-only/no sign
   = no launch, no voice.
4. Cooldown: no directed launch (any path) in the last
   7 days — village.meetDirectedLastDay, stamped in
   meetLaunched only under SIGNLAUNCH=1 — and this holder
   has not already tried today (plan.signLaunchTryDay,
   armed only). 7d choice: a directed trip runs 2-5 days
   of parts; a week lets it return and report before the
   village spends another pair on the same sign, and the
   sign (14d life) still allows one retry.
5. Food gate (added, documented): pantryDaysEstimate()
   when available must be >= 3 days — the same hungry
   threshold the bonds/muster ticks in this file use.
   Below that the village feeds itself first; no launch.
6. Holder readiness (reused): companionLaunchable(holder)
   — gear-up, armed-or-armored, not sick, range >=1,
   health <70 needs medicine/healer — plus holder armed
   (seek gate is all-armed). Wounded/starving holders do
   not launch a doomed party.
7. Companion (reused gates, fallback within them):
   deedpartyCandidates filtered to non-widened only
   (trust>=15 AND wanderer/explorer profile — exactly
   findCompanion's willingness bars; at Haven, alive, not
   scholar/away/engaged/on-expedition), ranked by
   companionRank; try up to 3 ranked candidates through
   companionLaunchable + armed. No widened pool (that is
   DEEDPARTY's lever, off here), no roster recall: only
   Haven-sensed people. Party size = holder + 1 companion
   (the existing deed-party shape; trio/quad levers are
   other arms, off substrate).
Launch: shared target = sign node (aim via
winPlanMeetAim(holder, hx, hy, [holder, companion]) so
any member's stamp aims), duration 8+rand13 parts (the
existing party-launch shape; one RNG draw, armed leg
only, only on a launch that passes every gate).
startExpedition holder then companion; both expedition
records verified before counting; plan stage hunt, party
mirrored on companion plan (needWave copied; companion
w5seek stamp NOT forged — the holder's stamp is the
deed drive, as in deedparty/brain launches).
winPlanMeetLaunched stamps meetSign on both records and
counts the directed launch (meetDirectedLaunches /
meetDirectedDeedUnmet / meetDirectedScholarSign as
applicable). Stats (armed only): signLaunchLaunches,
signLaunchVoices, signLaunchBlocks (gate-blocked tries
that reached the companion/food/readiness stage),
signLaunchNoCompanion.
Voice: the launch reason is spoken in-world on every
signlaunch launch (cooldown bounds it to <=1 per 7 days;
it replaces, never doubles, the meet directed line that
day by pre-stamping meetVoiceDay): holder names the
companion, the sign source (first person when source ==
holder), species as the village knows it, direction from
Haven, and sign age in days — all read from the sign
store, truthful numerals only, no silent launch.
Depart beat (winPlanDepartLaunchBeat) still runs as on
every party launch.

## Measurement

Paired legs identical seeds, fresh band 188101-188116
(whole-token freshness verified before corpus: git grep
-lw each seed over tracked evidence/scripts/docs
*.md/*.js = 0 hits all 16). Substrate exactly
signscholar's, with SIGNSCHOLAR=1 BOTH legs so the sign
store (villager + scholar signs) is identical supply and
SIGNLAUNCH is the only delta: DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court, W5SEEK=1 both
legs, MEETSUPPLY=1 both legs, SIGNSCHOLAR=1 both legs,
DEEDPARTY=0 both legs, control SIGNLAUNCH=0, armed
SIGNLAUNCH=1. 120d death-aware win-truncated (same
horizon rationale as predecessors: contains the deed
window, unlock ~d50-104, sit ~d90-108).
Driver/analyzer cloned from signscholar lineage
(scripts/signlaunch-{driver,analyze}-20261211.js) +
signlaunch stats and per-seed directed-on-deed-unmet
seed share; rowSeq: lineage carries none, nothing
resurrected.
Pilot 8 paired (188101-188108) first; extend to confirm
8 (188109-188116), judged pooled 16, iff ALL pilot
GO-sniff: errors 0 both legs; control sat >=4/8;
eligible >=4/8 (eligible = w5 unlocked before sit/end
AND lesser priced, either leg); armed signLaunchLaunches
>=1; armed directed-on-deed-unmet seeds >=1; armed faced
pooled >= control-1; pilot guardrails sat >= control,
lost <= control+1. Else judge pilot only (scaled bars).
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before SIGNLAUNCH=0 after SIGNLAUNCH=1
(MEETSUPPLY=1, W5SEEK=1, SIGNSCHOLAR=1, DEEDPARTY=0
both), intervention declared; attach compare md/json +
panel gz; never commit cases/. Telemetry-check vs
scale-wall baseline attempted on armed per-seed glob;
recorder refusal known; baseline NOT rolled on
LOUD/refusal.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control
  sat >=8/16 (pilot 4/8), eligible >=8/16 (pilot 4/8).
  Eligible < bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY deed-met: deed-slot met (faced >=2 at sit,
  sat) armed >= control+2 seeds (pilot +1).
- MECHANISM: armed directed-on-deed-unmet SEEDS >=4/16
  (pilot >=2/8) — seeds with meetDirectedDeedUnmet >=1 —
  AND armed signLaunchLaunches >=1 AND control
  signLaunch stats all 0. (Baseline shape: directed-seed
  share 1/16 signscholar, 3/16 meetsupply; the bar asks
  the launch lever to put directed hunts on a quarter of
  seeds while the deed is still unmet.)
- VOICE: control signlaunch voice lines 0; every armed
  signlaunch launch speaks exactly one launch-reason line
  (signLaunchVoices == signLaunchLaunches); every sampled
  line truthful (named source/species/direction/age match
  the sign census) 100%; no sampled line speaks of its
  own speaker in the third person.
- IDENTITY: control signLaunch stats all 0; proof
  fixture SIGNLAUNCH=0 exact old incl. planted fresh-sign
  broken control (no launch, no stamp, no voice),
  unset/=0 byte-identical, SIGNLAUNCH=1 with MEETSUPPLY=0
  or W5SEEK=0 inert; stale/Haven-tile/deed-met/no-sign/
  cooldown fixtures do not launch; wounded-holder and
  starving-village fixtures blocked by gates.
- GUARDRAILS: faced pooled armed >= control; wins armed
  >= control; lost armed <= control+1; median survival
  (gameDays) armed >= control-5d; starvation deaths
  pooled armed <= control.
GO = gate+primary+mechanism+voice+identity+guardrails.
Enablement FROZEN: SIGNLAUNCH stays opt-in =1, default
OFF, under BOTH verdicts (meetsupply/signscholar
precedent: land lever default-OFF + evidence either way,
verdict honest). No default flip is authorized by this
arm. MEETSUPPLY/SIGNSCHOLAR/W5SEEK/DEEDPARTY defaults
untouched.
Wall numbers both legs every report: national/table/
full/lesser/sat/wins, wave4/5-unlocked, faced, deed-met,
median survival, lost, death causes.
Sense-test: read launch-reason lines verbatim around
directed launches. Village assessment 2 seeds. Metric
review mandatory. Convergence line mandatory.

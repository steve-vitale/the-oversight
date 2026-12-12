# Second-veteran pair-hunt drive — PREREG (arm sim-vetpair-a, FROZEN)

Run fleshout-20261212T1315Z Loop A, axis scale-onramp.
Base 23ba3c23e (stackflip landed). Canon read:
docs/CANON.md, docs/MEASUREMENT.md §§9-15,
evidence/2026-12-12/sim-wave5gate-a.md (B1 readiness-held
4/16: wave-5 gate = 2 LIVING wave-4+ killers, villages
field 0-1, diagnosis voiced, nobody voices a PLAN to
blood a second fighter) + sim-stackflip-a.md (stack
default ON). Prior art read: sim-vetseek-a NO-GO pooled
(trio launches real, trickHolds bound, seek 1) +
sim-vettrick-a NO-GO (contacts 39, kills flat — fight
conversion bound). This arm is NOT vetseek re-run: the
candidate to be blooded holds the plan, the living
veteran is the named partner who walks with them, on
the new shipped-stack substrate. Loop B live on
conversation.js/competent.js — untouched. Touch ONLY
src/js/win-plan.js + scripts/evidence.

## Lever (exactly this, nothing else)

Opt-in VETPAIR=1 (browser-safe typeof guard, default
OFF; flip is a later arm). =0/unset/other exact identity
(no stamps, no voice, no RNG, no writes).
- Gate: standingDeferral(5).deferred live AND
  waveUnlockReady(5) short includes 'veterans' AND
  living veterans <=1 (vetseekBinding read, reused).
- Candidate: plan holder at Haven, not scholar, not
  w5seek/table, NOT already a wave-4+ killer (the one
  to blood), heard wave-4 species via vetseekHeardTarget
  channels (know.fought/villageSlain/wavesFaced/
  lastSeen; never worldMonsters, never Suburb).
- Partner (perception-gated): a Haven-sensed villager
  (atHaven, alive, not away/engaged/on-expedition,
  trust>=15, wanderer/explorer — findCompanion bars):
  if living veterans==1 the partner IS that veteran
  (must be sensed; unsensed veteran = no plan, no
  roster magic); if 0, the findCompanion pick.
- Plan: plan.vetpair=true, plan.vetpairPartner=pid,
  needWave=4, target=heard species, stage gear/party by
  gear. Voiced once per village per (vets,partner)
  state, naming candidate + partner + true count
  (0 or 1 of 2), plan language, no template rota.
- Launch (existing winPlanDepart launchParty): first
  companion = named partner if still Haven-sensed +
  companionLaunchable at launch, else findCompanion
  fallback (counted); trio second companion via
  winPlanSecondCompanion (gate extended to vetpair
  stamps, vetseek idiom); co-tasked party counting in
  winPlanFightParty extended likewise; fight-gate seek
  on wave 4 bumps vetpairContacts. Companion plans
  inherit vetpair stamp. Standdown when binding ends.
- Stats: vetpairPlans/Voices/Launches (named partner
  actually launched with candidate)/Fallbacks/Contacts/
  Standdowns in winPlanStats.

## Design (frozen)

Fresh band 237101-237116 verified by this arm:
whole-token git grep over evidence/**/*.md +
scripts/**/*.js no hits, tracked filenames no hits,
live claims: ours 237, sibling fulldeed 236, Loop B
233/234 claimed (organicpool2 actually 235101+ per
coordinator note) — no collision. Paired identical
seeds, competent, 120d death-aware win-truncated
(wave5gate/stackflip horizon; unlock d54-95, sit ~90).
Shipped stack defaults ON both legs: W5SEEK/MEETSUPPLY/
SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/ASKVOICE/
INITSTAMP all UNSET both legs. Other opt-ins pinned =0
both legs: SIGNLAUNCH COMPWIDE HOLDERSUCC RANGERSTAMP
FRAGILESWEEP WINDOWRESTRAINT VETSEEK VETTRICK
VETREENGAGE. Harness substrate = wave5gate/stackflip
driver family (COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER=1, COURT_ANSWER=1 COURT_SHAPE=host,
DOORCHOICE/DOORPERSON=1, SITVERB/DOORVOICE/DOORREACT
default-ON unset). SOLE delta: VETPAIR=0 control vs
VETPAIR=1 treatment, recorded in flags.
Driver vetpair-driver-20261212.js (wave5gate clone:
daily gate census pure reads + say capture), analyzer
vetpair-analyze-20261212.js (wave5gate classifier +
vetpair bars). Pilot 8 (237101-108) both legs first;
extend pooled 16 only if pilot passes. Proof
scripts/test-sim-vetpair-a.js green pre+post corpus:
gate fires only under deferral+short veterans, =0
identity/silence, browser-form (no process) OFF, voice
truthfulness (names/count), candidate+partner
perception-gated (unsensed veteran / already-killer
candidate = no plan).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n, recorded flags exact per leg.
MECHANISM: treatment vetpairPlans>0 AND
vetpairLaunches>0 (named pair actually walked);
control all vetpair stats 0 (any control activity =
INVALID). Voices <= plans, sense-read truthful.
PRIMARY: wave5-unlocked treatment >= control+2 AND
vets2ever (seeds ever fielding >=2 living wave-4
killers, daily gate census) treatment >= control AND
living-veterans-at-sit sum treatment >= control.
Second-blooded events (distinct w4 killers all, pooled)
+ max-living-veterans sum reported.
GUARDRAILS: wins treatment >= control; national >=
control; sat >= control; lost treatment <= control;
median gameDays treatment >= control-3; starvation
treatment <= control.
PEOPLE DEATHS: treatment people/run <= control/run+0.5
(kind person+villager; monster deaths activity only).
GO = all above. Any miss = NO-GO, no re-scoring,
binding term + §14a kill class named. Lever stays
opt-in either way (flip = later arm).

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR mechanism absent (plans=0 or launches=0
treatment pilot), OR catastrophic: wins or national
down >=2, lost up >=2, people/run up >1.0, starvation
up >=3. Otherwise extend pooled 16 even if pilot
primary unmet (small-n).

## Reporting

Wall numbers both legs: national/sat/full-ever/wins/
wave4+wave5-unlocked/median/lost/starvation, people
vs monster deaths + people cause shares, terminal
classes, deferral days. §15 balanced panel
before/after attached (competent/16/120d, VETPAIR
declared intervention; panel env = driver substrate).
Telemetry vs scale-wall baseline attempted; refusal
recorded verbatim, baseline NOT rolled. Village
assessment (who thrived/died/why), sense-test quotes
(pair-plan voice truthful, reads like people planning),
metric review (§14), convergence state, findings lines.

# Holder succession — PREREG (arm sim-holdersucc-a, FROZEN)

Run fleshout-20261212T0015Z Loop A, axis scale-onramp.
Base 578106ea5. Predecessor sim-unlocksit-a (pooled 16):
first-contact split supply 3/11 deed-unmet, perception 0,
timing 0. Seed 191107: sole stamped holder Liam stamped
health 6 on unlock d69, died d70, NO successor stamped in
31d runway, Producers alive unmet, sat lesser faced 0.
Seeds 191105/191113 zero Producer spawns/casts after late
unlock = supply proper, census/document only in this arm;
spawn director NOT retuned. Sibling sim-vetseek-a owns
wave4-seek; Loop B owns bond-initiation/competent talk.
Home: src/js/win-plan.js holder stamping only.
Canon read: docs/CANON.md, docs/MEASUREMENT.md §§9-15,
evidence/2026-12-11/sim-unlocksit-a.md + prereg. No canon
doc covers holder succession; none invented.

## Root cause (code audit, before any corpus)

1. w5seek stamp is opportunistic, not village-level:
   w5seekTick only retargets an EXISTING plan, called only
   from winPlanHavenTick, which agencyTick calls only for
   wanderer/explorer villagers at Haven, not night/indoor/
   engaged/on-expedition. Plan seeding has the same profile
   gate. Nobody is responsible for "a holder exists".
2. No health floor on stamping: Liam stamped at health 6.
   Launchability bar elsewhere is health>=70
   (companionLaunchable / startExpedition hurt<70), so a
   holder stamped below 70 can never launch.
3. Death deletes the plan (winPlanOnVillagerDeath) and no
   memory that a deed holder ever existed survives; after
   deletion nothing re-stamps. 191107 daily: holders [Liam]
   d69, [] d70-101; plans: Devon+Liam d65-68, Devon only
   d69-72 (never stamped — never ticked in window or
   scholar-excluded), ZERO plans d73-101 (no wanderer/
   explorer Haven tick seeded one in 29 days). Eligibility
   was not empty of people (living 6-7); the stamp path
   simply never ran for anyone.
4. table-stage plans are excluded from w5seekTick, further
   narrowing the pool to non-table plan holders who tick.

## Lever (env-gated HOLDERSUCC, =0/unset exact old)

holdersuccOn = W5SEEK=1 AND HOLDERSUCC=1 (measurement);
default-ON flip (unless =0, still under W5SEEK) only on GO.
Succession tick piggybacks winPlanBondsTick head (agency
calls it every tick; bonds' own national early-return is
after the succession call). Conditions, all required:
seat lesser, faced<2, unlockedWave>=5 (same deed state as
w5seekTick); a predecessor holder existed (living unfit
w5seek holder, or holderSuccMemory of last observed
holder now dead/gone/unfit); NO living fit holder exists.
Fit = w5seek plan + alive + health>=70 + not sick (away/
on-expedition fit holders count — they are doing the job).
Unfit = dead/gone, health<70, or sick. Party-wait-forever
is NOT unfit here (deedparty owns companion supply).
Successor: Haven-sensed villager (atHaven filter, the
findCompanion/deedparty perception precedent — roster is
iterated but only sensed-at-Haven people are eligible),
alive, not scholar, health>=70, not sick/away/engaged/
on-expedition, npcMaxDist>=1 (can walk), armed (geared).
They know the shortfall via village deed voice (w5seek/
shortfall talk is public at Haven; predecessor existed).
Ranking deterministic, no RNG: existing plan holder
first, then armored, then health desc, then vid. Stamp
mirrors w5seekTick fields (needWave 5, w5seek, heard
target via w5seekHeardTarget, node null, party [],
holdSinceDay -1, stage party/gear by gear) +
plan.holderSucc {from, day, reason}; creates plan if
none. Voice: one say() line naming successor, predecessor,
reason (died / hurt / sick), deed shortfall; deterministic
rotation, no RNG. Stats holderSuccStamps/Voices. Memory
updates to successor so chains succeed again. No eligible
successor = no stamp, no voice (honest; retried next tick).
Initial stamping unchanged: no predecessor, no succession.

## Measurement

Paired identical seeds, fresh band 195101-195116
(whole-token check before prereg: git grep -lw each seed
over evidence/*/sim-*-prereg.md = 0 hits all 16; live
claim file names this band for this arm only). Substrate
exactly unlocksit: competent, DOORCHOICE=1 DOORPERSON=1,
DOORTIE unset, DOORVOICE/DOORREACT unset default ON,
WAITFULL/CAPFIRST unset OFF, pinned talk/partystart/
tierstrike/counter/court (COMPETENT_TALK/PARTYSTART/
TIERSTRIKE/COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=
host), W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0 both legs; only delta HOLDERSUCC 0 vs 1.
120d death-aware win-truncated (unlock ~d45-93, sit
~d90-108 per unlocksit; contains full runway).
Driver/analyzer cloned from unlocksit lineage
(scripts/holdersucc-{driver,analyze}-20261211.js) +
holderSucc stats + fit-holder census (health>=70, not
sick, alive) in daily holders.
Pilot 8 paired (195101-195108) first. Extension rule
(frozen): extend to pooled 16 UNCONDITIONALLY if pilot
instrument valid (errors 0 both legs, corpus 8/8 both
legs) — holder-death incidence is band-lumpy (unlocksit
1/16 seeds), so a 0-incidence pilot must not kill the
concept; judged pooled 16. Pilot invalid => fix
instrument, rerun pilot same seeds, same rule.
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before HOLDERSUCC=0 after =1, intervention
declared; attach compare md/json + panel gz; never
commit cases/. Telemetry-check vs scale-wall baseline
attempted on armed per-seed glob; recorder refusal known;
baseline NOT rolled on refusal.

## Definitions (frozen)

Fit-holder-day: daily row uw>=5 with >=1 fit holder.
No-fit runway days: daily rows uw>=5, seat lesser,
faced<2 (daily seat detail w5), zero fit holders, before
sit/end. Incidence seed: control no-fit runway >=3 days.
Succession stamp: stats.holderSuccStamps (armed only).

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

- GATE: corpus complete both legs, instrument errors 0.
- MECHANISM fixture (proof test): holder dies => successor
  stamped same tick, voiced naming both + reason; holder
  unfit (health<70) alive => successor stamped; sick =>
  successor; HOLDERSUCC=0/unset exact old (no stamp, no
  voice, no memory write); no eligible successor => no
  stamp/voice; fit holder exists => no stamp; no
  predecessor => no stamp; deed met / uw<5 => no stamp.
- PRIMARY field: pooled no-fit runway days armed <
  control AND armed holderSuccStamps >=1 pooled AND
  control stamps 0. If control incidence seeds =0 pooled
  (no seed >=3 no-fit days): field verdict INSUFFICIENT-
  DATA (not concept-dead, not GO); env stays opt-in.
- GUARDRAILS pooled: wins, national, full-ever, faced
  pooled, deed-met-at-sit armed >= control each; lost
  armed <= control; starvation deaths armed <= control;
  median gameDays reported (no bar).
- VOICE: armed holderSuccVoices == holderSuccStamps ==
  captured succession lines; control 0; sampled lines
  name real predecessor/successor/reason, no verbatim
  robotic repeat beyond template rotation.
- GO = GATE + MECHANISM + PRIMARY + GUARDRAILS + VOICE.
  GO flips HOLDERSUCC default ON (under W5SEEK); else
  stays opt-in, code+evidence land as measured.
- Wall every report: national/full/wins/wave5-unlocked/
  faced/deed-met/median/lost both legs. Sense-test +
  village assessment + metric review + convergence line
  mandatory. Findings lines for coordinator.

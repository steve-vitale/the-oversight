# Trickopen: known trick opens a party damage window — PREREG (arm sim-trickopen-a, FROZEN)

Run fleshout-20261212T0315Z Loop A, axis scale-onramp.
Base e12be49ad (vettrick pooled NO-GO). Sibling
sim-firstcontact-a owns win-plan.js; Loop B owns
conversation/rolepick. This arm touches
src/js/fieldFights.js only (+ own scripts/evidence).
Canon read: docs/CANON.md, docs/MONSTER-WAVES.md
(counters: lateral trick trivializes its fight;
waves 3-5 signature counterplay learned via two
survived observations -> state.villagerTricks;
wave-4 HP 850-1500; readiness-5 veterans bar is
Steve's, not tuned), docs/MEASUREMENT.md §§9-15,
sim-vettrick-a prereg+evidence. No canon doc covers
party trick-openings; none invented — lever is a
balance expression of the counter canon, Steve can
overrule.

## Pre-prereg audit (this arm, code-read)

How trick knowledge affects field fights today
(fieldFights.js):
1. Intent: villageKnowsTrick -> intent engage /
   trick-known (learn-first overridden).
2. Execution: ONLY the lead villager performs the
   trick (villagerTrickAction, one call site), and
   performing it SPENDS the lead's action — no
   strike that round (parity). Allies strike
   normally, unmodified. For every-round tricks
   (eulogy contradict, algorithm tank until tank
   holds, focus bore, tos examine) the lead deals
   ~0 damage for the whole fight; party DPS is the
   single ally slot (FIGHTALLY2/ALLYSLOT3 default
   OFF in this substrate, so a travelling trio
   fights as lead+1).
3. Morale: trickLog non-empty (or trick-known
   intent) suppresses hopeless-flee while lead
   HP >25% — they hold, but holding is not
   converting: vettrick armed field W4 vFlee 85,
   vDie 16, vKill 5 (control 51/11/4).
4. Several trick successes are dismissals
   (mFlee: eulogy 3 contradicts, eater poison,
   focus bore, tos loophole) — no kill, no
   veteran banked. The veteran bar needs kills.
5. FIGHTOPEN=1 (landed 2026-10-16, default OFF)
   already opens round 1 with the trick for 5
   species (congregation/reunion/editor/
   cancellation/audit) — but the opener still
   costs the lead's strike and gives the party
   nothing; vettrick's forced contacts were
   Reunion (opener exists, still flees) and
   Eulogy (trick already fires every round).
   Opener timing is therefore NOT the missing
   term; the trick landing must change what the
   PARTY can do. Conversion term = party damage
   during trick rounds.

## Lever (env-gated TRICKOPEN=1, default OFF exact old)

In fieldFight, wave>=4, when the lead performs a
known trick this round (trickAct non-null — which
already requires village counter/trick knowledge,
perception-clean: no knowledge, no trickAct, no
window) AND at least one ally is live in the
fight, the trick OPENS the beast: every ally
strike that same round deals x2 (the opening the
trick creates; lead still spends their action on
the trick — parity cost unchanged). Log line per
opening round naming lead + trick type (truthful,
no silent action). Counters on rec both modes
(record-only): trickOpen {on, eligibleRounds,
fires, bonusDmg}; eligibleRounds counts trickAct
rounds wave>=4 with a live ally in BOTH legs so
the pool is priced even when env off. Env-off:
no multiplier, no log line, no RNG drawn,
outcome/log byte-identical. Solo fights, wave<4,
trick-unknown: untouched. No deed/price/
readiness/standing change. Encounter-gear law:
party is whatever geared party the substrate
brings (vetseek trio); no solo/un-geared forcing.
TRICKOPEN may flip default only on pooled GO;
VETSEEK/VETTRICK stay opt-in regardless.

## Substrate (vettrick exact, both legs)

Competent policy, DOORCHOICE=1 DOORPERSON=1,
DOORTIE unset, DOORVOICE/DOORREACT unset default
ON asserted, WAITFULL/CAPFIRST unset OFF asserted,
pinned talk/partystart/tierstrike/counter/court
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host),
W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0
SIGNLAUNCH=0. BOTH legs VETSEEK=1 VETTRICK=1:
vettrick's contact-forcing is the substrate that
stages trick-known party meetings (its NO-GO was
conversion, not contact); without it trick-known
party W4 fights are too rare to price conversion.
Only difference: control TRICKOPEN=0, armed
TRICKOPEN=1. FIGHTOPEN/FLEESTAY/FIGHTALLY2/
ALLYSLOT3 unset both legs (asserted).
120d cap, death-aware win-truncated (vettrick
horizon: unlock ~d45-93, sit ~d90-101).

## Seeds

Pilot 202101-202108, confirm 202109-202116,
paired identical seeds both legs. Whole-token
freshness verified before prereg: git grep -lwE
'20210[1-9]|20211[0-6]' over
evidence/*/sim-*-prereg.md, scripts/*.js,
docs/*.md = 0 hits (exit 1); same grep over
goal hidden_files/sim-findings.md +
convergence-tracker.md = 0 hits.
Extension rule (frozen): extend pilot 8 -> pooled
16 iff pilot mechanism fires (armed trickOpen
fires > 0 and bonusDmg > 0) AND pilot guardrails
hold (wins/national armed not down >1, lost
armed not up >1) AND instrument errors 0 both
legs. Mechanism 0 on pilot = kill at pilot (§9).
Judged pooled 16 when extended; pilot-only
verdict otherwise, named as such.

## Definitions (frozen)

trickOpen fires/bonusDmg/eligibleRounds = summed
per-seed from fieldFightsEv rec.trickOpen.
Distinct W4 killers = per-seed distinct killer
ids in killsEv wave>=4, summed (scholar counts,
Steve 2026-11-10). Living veterans = max daily
rd5.veterans; vets2-ever = max >= 2 (second
veteran banked). Wave5-unlocked = max daily
unlockedWave >= 5. Field W4 outcomes from
fieldFightsEv wave==4. Wall: national/full-ever/
sat/wins, wave4/wave5-unlocked, deed-met
(facedW5>=2), median gameDays, lost, deaths,
starvation, villager combat deaths (§14c),
vetseekContacts, trickHolds.

## Frozen bars (§14 binding; miss = NO-GO)

- MECHANISM (pilot gate + pooled): pooled armed
  trickOpen fires >= 8 AND bonusDmg > 0 AND
  control fires = 0.
- CO-PRIMARY: pooled distinct W4 killers armed
  >= control + 2 OR wave5-unlocked armed >=
  control + 2; AND the other not down > 1.
- CONVERSION (reported, direction judged, not a
  substitute): field W4 vKill armed vs control
  and vFlee/vDie shares named in evidence.
- GUARDRAILS (breach = NO-GO even if primary
  met): wins not down >1; national not down >1;
  forced-hunting displacement: wave5-unlocked
  not down >1 AND vets2-ever not down >1;
  lost not up >1; starvation not up >2 pooled;
  median survival not down >5d; villager combat
  deaths reported (§14c, investigate if up >25%).
- ENABLEMENT: pooled GO -> flip TRICKOPEN (only
  it) default ON (TRICKOPEN=0 exact old, proof
  re-run). NO-GO/killed: stays opt-in, defaults
  NOT flipped, say so.
- §15 panel: balance-panel competent, judged
  seeds, 120d, substrate env both legs,
  TRICKOPEN declared intervention; compare .md
  attached. Panel is instrument, bars judge.
- Telemetry: telemetry-check vs scale-wall
  baseline on per-seed glob attempted; refusal
  noted, baseline NOT rolled if refused.
- Sense-test: opening log lines truthful (lead
  performed that trick that round, ally live),
  no robotic repetition beyond one line per
  opening round; village assessment >=2 seeds;
  metric review + convergence line mandatory.

## Proof

scripts/test-sim-trickopen-a.js: env-off exact
old (no multiplier/log/RNG trace in staged
party trick fight), armed window x2 ally strike
same round only, solo/no-ally no window,
trick-unknown no window, wave<4 no window,
lead still spends action (no lead strike on
trick round), counters both modes, analyzer
fixtures. Pre/post corpus.
Driver scripts/trickopen-driver-20261211.js
(vettrick clone, LEG=control|armed, VETSEEK=1
VETTRICK=1 both legs, TRICKOPEN leg diff,
refuses overwrite, out
evidence/2026-12-11/perseed-trickopen-a/);
analyzer scripts/trickopen-analyze-20261211.js.
No concurrent jest; cache
/tmp/jest-cache-sim-trickopen-a if used.

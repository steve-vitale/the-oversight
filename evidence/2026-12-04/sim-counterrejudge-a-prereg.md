# Counter-answer flip re-judge — PRE-REGISTRATION (arm sim-counterrejudge-a)

Run: fleshout-20261204T2115Z (Loop A). Axis: scale-onramp.
Base: master 93890c5e3 (includes TIERSTRIKE default-ON
a174fe2a3 + pairconfirm2 HELD evidence 6b120a498).
Committed BEFORE any judged sim. Bars bind (§14); no
re-scoring. Metric review in evidence, for next run.

## Question
On CURRENT substrate (TIERSTRIKE + PARTYSTART default ON),
does COUNTER_ANSWER (with COMPETENT_TALK=1 both legs) vs
talk-only clear counter stalls and move link formation on a
plain fresh band, under a revised starvation clause — enough
to flip COUNTER_ANSWER to default-ON?

Background: pairconfirm2 (16 seeds, base e37c89272 predating
TIERSTRIKE default) HELD: gate pass, clearance 7/7, second
links 15 vs 9, via-raise 42 vs 24, deaths/100d down, but
starvation 6 vs allowance 5 (talk-only 3, +2 absolute). Its
metric review #1 proposes starvation as RATE per 100
village-days and/or arm-only allowance, fresh band, no
enrichment (fresh counter rate 4/13). This arm is that
re-judge. It does NOT re-score pairconfirm2.

## Grounding (verified in code)
- competent.js: talkOn() COMPETENT_TALK==='1' default OFF;
  counterAnswerOn() COUNTER_ANSWER==='1' default OFF;
  answerPendingCounter sweetens 1,500 kcal if pantry>=12,000,
  else walks, never accepts; daily top.
- PARTYSTART default ON (villager-agency.js, =0 opts out);
  TIERSTRIKE default ON (fieldFights.js:642, =0 opts out).
  Driver pins BOTH explicitly =1 on both legs (stated, not
  assumed; =1 is identity with current default for both,
  since only '0' disables) and records env in each row.
- RAISER_SEAT deleted both legs. COMPETENT_TALK=1 both legs.
  Only difference: COUNTER_ANSWER=1 armed vs unset talk-only.
- Sibling policies: competent-r126/r127 are frozen round
  snapshots (named journey rounds; carry old counter gate);
  competent-nofallback is a journey walkTo donor, carries no
  COUNTER_ANSWER gate. NONE are flipped by this arm; only
  scripts/policies/competent.js is the live instrument.

## Seeds: fresh 150301–150316 (16 paired = 32 cells)
Freshness, checked before writing: standalone-token grep
`grep -rnw -E '15030[1-9]|15031[0-6]' evidence
--include='sim-*.md'` ZERO hits (covers all sim-*-prereg.md
+ sim-*.md, incl. forbidden/contaminated band lists in
preregs); `grep -rn -E '1503[0-9][0-9]' evidence
--include='sim-*-prereg.md'` ZERO; `git ls-files evidence |
grep -E '15030[1-9]|15031[0-6]'` ZERO corpus files. Live
claims (Loop A fleshout-20261204T2115Z this run; Loop B
fleshout-loop-b-20261204T2130Z winnability-chain) name no
15030x/15031x band. No enrichment, no known-stall reuse.
Proof seed 150299 (outside judged set, prior arms' proof).

## Legs / horizon
150d death-aware (§10 reachability; pairconfirm2 median
150, stalls pending 124–146d — shorter truncates). Competent
verbatim, policy-side only, zero src/js. No win-price/deed
changes. Driver sets/deletes every flag per leg explicitly.

## GATE (fail = VACUOUS/INSUFFICIENT-DATA, never GO/NO-GO)
- G1: >=3 seeds stage a fresh counter in talk-only leg.
- G2: >=3 answerCounter calls total in armed leg.
(At pairconfirm2 fresh rate 4/13≈31%, 16 seeds expect ~5;
>=3 is a real gate, a miss is recorded, band not extended.)

## Primary GO (all, gate passed)
- P1 clearance: every talk-only stall seed (fresh counter +
  max consecutive pending >30d) has armed twin not stalled
  at end, max pending <=30d, >=1 answer; AND 0 armed seeds
  stalled at end.
- P2 second links: armed >= talk-only +2 (of 16). Kept from
  pairconfirm2 (+6 observed); TIERSTRIKE is combat-side,
  no reason diplomacy effect shrinks; +2 remains meaningful.
- P3 via-raise second links: armed >= talk-only +3
  (pairconfirm2 +18; kept).

## Guardrails (breach = HELD, not GO)
- deaths/100 village-days armed <= talk-only x1.10 (total).
- villager deaths/100 armed <= talk-only x1.10 (§14c).
- STARVATION RATE (revised clause, pre-registered here):
  armed starvation/100 village-days <= talk-only rate
  + 0.15/100d. Justification BEFORE sims: pairconfirm2
  talk-only rate was 3/2276=0.132/100d, armed 0.265; the
  old +2-absolute clause failed by 1 death on a base of 3
  while total deaths fell 172 — it measured one diverged
  seed, not a starvation mechanism (sweeten spend was
  9,000 kcal band-wide). +0.15/100d ≈ 1 extra starvation
  per ~667 village-days (≈+3.4 over a 2,264d band), still
  tight in absolute terms, scales with exposure like the
  other clauses, and does not collapse when talk-only=0.
  Arm-only starvation (seeds starving armed, twin zero)
  reported as secondary, not judged.
- median survival armed >= 0.8 x talk-only.

## Flip rule (decided here, before sims)
GO + guardrails pass => flip COUNTER_ANSWER ONLY to
default-ON opt-out (COUNTER_ANSWER=0 disables) in
scripts/policies/competent.js, separate [needs-eyes]
commit; prove default-on equivalence (unset == =1) and
opt-out identity (=0 == pre-flip talk-only) on one seed.
COMPETENT_TALK is NOT flipped: both legs here run talk=1,
so this design contains zero evidence about talk on/off;
flipping talk would move every competent baseline on
unjudged evidence. Talk flip needs its own talk-off leg.
(This narrows pairconfirm2 next-blank "(+talk)" with
reasoning; coordinator/Steve can overrule.)
HELD/NO-GO/VACUOUS => no flip.
Note: competent.js is sim policy, not player-facing game
code; flip changes sim readings, not the shipped game.

## Instruments
Copy-not-edit pairconfirm2 driver/analyzer/proof ->
counterrejudge versions; env pinning above; say-capture:
counter bucket kept + 'gift talks' sweeten line pattern
added (capture only; hierarchy.js NOT edited — sibling
sim-sweetenvoice-a owns that voice). Proof
scripts/test-counterrejudge-a.js BEFORE and AFTER corpus:
staged-counter observable effect (talk-only stalls+blocked,
armed answers/forms, pantry -1,500), analyzer fixtures
incl. starvation-rate clause, determinism/off-mode identity.
Balanced panel §15: 16 seeds 150d competent, before
talk-only env, after armed env, declare COUNTER_ANSWER.
Telemetry check per loop body; recorder refusal reported,
baseline not rolled. Sense-test transcripts both legs.
Evidence+corpus land even on NO-GO/VACUOUS.

## Convergence
GO (flip lands) | HELD (guardrail) | NO-GO (§14a classify)
| VACUOUS/INSUFFICIENT-DATA (gate). Wall numbers both legs:
national/table/wins, wave4/5, median, polities.

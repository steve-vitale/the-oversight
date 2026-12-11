# Capstone delivery actor during floor-wait (CAPDELIVER) — PREREG (arm sim-capdeliver-a)

Run: fleshout-20261211T1915Z, axis scale-onramp.
Frozen BEFORE any corpus sims. Base: worktree HEAD at
prereg commit. Canon read: docs/CANON.md; no canon doc
covers ladder-capstone delivery specifically (docs/TABLE.md
covers the table generally, capstone barely) — design
ground truth is src/js/table.js ladderDeliverCapstone /
tableCapVoiceBeat comments + evidence/2026-12-06/
sim-capstone-a.md + sim-capvoice-a.md. MEASUREMENT.md
§§9-12,14-15 read.

## Question
Dec 6 census: 7/15 lesser sitters held a deliverable
capstone 4-41 census days in the offer->sit window, 0
delivery attempts in lesser windows — the only sim actor
(sitVerbDeliverFirst, scripts/policies/competent.js)
delivers only on a dawn deedGateReady().ok, which never
occurred in a lesser window. CAPVOICE now voices the deed
in-world during floor-wait (default ON) but delivery is
still human-button-only. If the village delivers as soon
as deliverable during floor-wait, does the full seat
rise — or does paying tribute veterans away early drain
the veterans/party the wave-5 deed needs (tribute strips
BLOODED same day; known cost)? Both are real answers.

## Build (policy-side only; audit result)
Audit: a policy verb CAN express it. Game.ladderDeliverCapstone
does not require deed-ok (CAPFIRST precedent), records
permanently, opens the mercy window, and already voices
truthfully in-world (tribute: names of the two who leave +
mercy line + honest seat clause via _capstoneSeatLine;
charter/embassy: road + seat clause + mercy line). No
game-side verb needed; zero src/js changes.
- CAPDELIVER=1 opt-in verb capDeliverVerb in
  scripts/policies/competent.js, called in daily() right
  before takeSeatVerb. Gate: env on, not over, table not
  done, tableSeat().seat === 'lesser' (the CAPVOICE
  floor-wait window), capstone not yet delivered; deliver
  first deliverable road in SITVERB_CAPSTONES order
  (military_tribute payable>=2, trade_charter ready,
  feast_embassy ready); one attempt per dawn, honest
  refusal stands; ctx counters capdeliverAttempts/
  Delivered/Day/Failed/Err.
- CAPDELIVER unset/=0: env check first, zero Game reads,
  zero ctx writes — exact old sit-first behavior.
- No price/who-pays change (scholar-split shortfall-1 is
  a steve-call, untouched). No buy-out verb (feast road
  delivered only if bundle already served). Road split
  recorded.
- Default flip (CAPDELIVER default ON, =0 exact old) ONLY
  if pooled GO bars pass; otherwise opt-in stays.

## Substrate / seeds / horizon
Paired legs, identical seeds, door substrate as
capstone/capvoice: DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT/CAPVOICE default ON (unset, asserted),
WAITFULL/CAPFIRST OFF (unset, asserted), SITVERB default
ON. Control CAPDELIVER=0 vs armed CAPDELIVER=1.
Driver cloned from capvoice-driver-20261206.js (fixed
live lineage; per-seed rowSeq reset; seq orders says,
deliveries, sit attempts).
Pilot: 8 seeds 182101-182108. Confirm (extension only):
182109-182116. Band freshness verified whole-token
(rg -lw '18210[1-9]|18211[0-6]' evidence scripts docs
*.md/*.js: zero hits; control token 179101 hits, so the
check works).
Horizon 120d death-aware win-truncated (as census:
offer d31-58, sit d90-119; 120d covers the sit window,
dead/won villages stop). Policies: competent only
(substrate policy; variants would break pairing with the
census baseline).

## Bars (binding, §14)
GATE: corpus complete both legs, instrument errors 0,
control sat >= 5/8 pilot (>=10/16 pooled).
PRIMARY (pilot): full-ever armed >= control + 1 AND
mechanism: >= 2 armed sitters who held a deliverable
capstone in the offer->sit window have it DELIVERED
before the sit dawn (delivery day < sit day; capstone
term at sit therefore zero by delivery, not merely by
still-deliverable — distParts counts still-deliverable
as zero too, so delivery-before-sit is the honest
mechanism metric; D decomposition reported alongside).
GUARDRAILS (drain risk, binding; pilot and pooled):
sat armed >= control; wins armed >= control; lost
armed <= control; wave-5 faced pooled (sum of deed w5
at sit / max faced) armed >= control - 1; starvation
armed <= control + 2; living wave-4 veterans at sit:
armed pooled >= control pooled - 2*(armed tribute
deliveries) - 2. (Adjustment from the suggested raw
"not below control", reason: tribute delivery removes
exactly 2 living veterans by design, so the raw bar
fails mechanically on any successful delivery and
measures the price, not drain beyond it. The binding
question is drain BEYOND the price paid; outcome
guardrails above — sat/wins/lost/wave-5-faced — carry
the real drain risk. Raw veterans-at-sit both legs
reported regardless.)
Primary pass + any guardrail fail = NO-GO with the drain
named. That is a result, not a run failure.
EXTENSION: run confirm 182109-182116 only if pilot
PRIMARY passes, all guardrails pass, errors 0.
POOLED GO (16 seeds): full-ever armed >= control + 2,
mechanism >= 4, all guardrails pooled. Pooled GO ->
flip default ON. Pilot GO without pooled GO (or no
extension) -> opt-in stays, say so.
VOICE: every armed delivery voiced in-world by the
game's own delivery lines (road, who/what paid, honest
seat clause); sense-read every delivery line; a silent
or lying delivery line = guardrail fail.

## Panel / telemetry / proof
§15 balanced panel compare attached (competent, pilot
seeds or pooled if extended, 120d, substrate env,
CAPDELIVER declared intervention flag); panel is
instrument, bars judge. Telemetry deviation check
attempted vs scale-wall baseline; recorder refusal
known — report, never roll baseline.
Proof scripts/test-sim-capdeliver-a.js before corpus:
identity off (zero reads/writes, throwing fake Game),
deliverable -> delivered once + voiced, not-deliverable
-> no delivery/no spam, seat-not-lesser -> no delivery,
broken controls (payable-short tribute not delivered;
already-delivered not re-delivered; refusal stands).
Evidence carries metric-review section (§14).
Convergence state reported: converging | converged |
parked | killed-at-pilot.

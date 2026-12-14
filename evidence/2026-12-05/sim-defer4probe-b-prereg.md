# sim-defer4probe-b — prereg (DIAG, instrument-only, ZERO src/js)

Run fleshout-loop-b-20261205T0630Z, axis winnability-chain,
tracker blank #4. Branch sim-defer4probe-b off c205d07a6
(sim-leadshield-b tip; includes leadshield, fine — this arm is
instrument-only, no merge/push/bump by worker).

## Question

sim-defervoice-b landed the defer4 veterans-bind voice default
ON but INSUFFICIENT-DATA: band 114701–114708 competent on the
holderlaunch substrate produced ZERO defer4 pin-days (villages
blood a wave-3 killer before raw standing reaches 100;
gated-99 days 0/8; rd4 veterans-short 22–35 snapshot days/seed,
all at standing<100). Evidence:
evidence/2026-12-05/sim-defervoice-b.md.

The defer4 veterans pin needs, simultaneously (standing.js
standingDeferral(4) + waveCombatReadiness(4)): raw standing
≥100 (t4), peak<4, rd4 not ready, and 'veterans' in rd4.short
— i.e. nobody living has killed a wave-3+ beast (demand 1).
Raw standing = war 25/ledger point + diplomacy 34/seasoned
regional+ link + plenty 20/quality≥1 feast. A war-road village
bloods its veteran on the way to 100 by construction; the pin
needs a bread/bonds-road or combat-weak village (or a late
veteran death before release).

QUESTION: which existing substrate/policy actually produces
defer4 pin-days, at what incidence, and when it does, does the
landed defer4 voice fire truthfully on cadence (defervoice
bars A/B/E form)?

## Candidate substrates (surveyed, not invented)

Surveyed scripts/policies/ for bread/bonds/feast/courtship/
covenant standing growth. Three distinct roads, frozen:

1. **socialite** (scripts/policies/socialite.js) — bread/social:
   competent + talks, hostFeast every 7 days from day>6, moots.
   Five quality feasts = 100 plenty alone, earliest ~d35 if
   quality holds — the fastest pure-bread crossing; competent
   combat inherited is the risk (may blood wave-3 first).
2. **linkfeast** (scripts/policies/competent-linkfeast-b.js,
   TAKESEAT_B unset so the sit drive is OFF) — bread+bonds
   composite on the staged-ally substrate: feast drive
   (donate-down + feast-at-dusk) + link drive. Fastest combined
   standing growth; strongest combat (staged rally) is the risk.
3. **scaleclimb** (scripts/policies/competent-scaleclimb-b.js)
   — bonds-only LEAD road on plain competent: propose
   subordinates from d10, tend below seasoned bar; 3 seasoned
   regional+ links = 102 diplomacy in one jump, earliest ~d40
   (30-day seasoning). No feast layer, no staged rally — the
   weakest-combat bonds road of the three.

Courtship/covenant variants exist (competent-courtship-b,
competent-covenant-b) but walk the same bonds jump later
(peer-league seasoning + aid spend); held as redesign
candidates if all three fail, not run here (no seed shopping
across substrates beyond the frozen rule below).

## Env pins (explicit, driver-enforced)

DEFERVOICE unset (default ON — voice observation leg only, no
before leg; defervoice already proved silence/identity).
VETVOICE unset. The eleven defervoice substrate flags
(VETREENGAGE PARTYSIZE4 FLEEREPAIR2 FIGHTALLY2 SENSEEXPED
SPEARGATE BOWOPEN PARTYSTART TIERSTRIKE GEARACCESS
HOLDERLAUNCH) ALL UNSET — deliberately: they strengthen
combat/party and suppress the pin; this probe asks which
existing substrate produces the pin under the default game.
TAKESEAT_B unset. Driver refuses to run if any pin is violated.

## Seeds, horizon, extension rule (frozen)

Pilot: 115001–115008 on EACH substrate (same seeds paired
across substrates), 150d death-aware (§10 reachability lever;
defervoice precedent; pin can also form late via veteran death
before release; dead villages stop via harness).
Band freshness: grep of evidence/*prereg*.md + convergence
tracker + sim-findings for 115001–115016 = zero hits
(2026-12-05, pre-corpus).

Extension (only the winning substrate, to 115009–115016):
winning = most pilot seeds with ≥7 defer4 pin-days; tie →
most total pilot pin-days; further tie → order socialite,
linkfeast, scaleclimb. Extend iff pilot pin incidence:
≥1 seed with ≥7 pin-days OR ≥21 total pin-days on the winner.
No other extension, no substrate swap after seeing results.

## Metrics and bars (binding, §14)

Pin-day (defervoice definition): daily snapshot with
standingDeferral(4).deferred true AND rd4.short includes
'veterans'. Also recorded per seed: raw/war/diplomacy/plenty
daily, first raw≥100 day, first living wave-3 veteran day
(rd4.veterans>0), gated-99 days, defer4 lines verbatim,
wall numbers (national/table/wins, wave4/5 unlocks, median
survival, villages lost).

- **Primary**: defer4 pin-days per seed + seeds with ≥7
  pin-days, per substrate.
- **GO** (substrate found): at least one substrate yields
  ≥2 seeds with ≥7 defer4 pin-days (defervoice bar-A
  judgeable). Winner judged on pilot+extension seeds if
  extended; others on pilot seeds (asymmetry is the design,
  disclosed here).
- **Voice bars A/B/E** (defervoice form), judged ONLY on
  seeds with ≥7 pin-days: A ≥1 defer4 line per such seed,
  every line on-pin ±1d, gaps ≥7d, count ≤ceil(pin/7)+1;
  B every line truthful (nobody/not-one + third-draft remedy,
  rd4.veterans=0 within ±1d snapshot, no wave titles, no
  "99"); E rotation on qualifying pins (≥3 lines and
  eligible bound ≥3 per line: max speaker ≤ceil(lines/2),
  no 3 consecutive same speaker).
- **Insufficient-data rule**: no substrate reaches ≥2 seeds
  ≥7 → verdict INSUFFICIENT-DATA for voice confirmation and
  substrate NO-GO (none yields the pin at judgeable
  incidence); never re-scored. ≥2 such seeds but A/B/E fail
  → voice NO-GO. GO + A/B/E pass → GO.
- Sense-test: read actual defer4 lines verbatim, judge
  truthful/sensical, speaker rotation. If zero corpus pin,
  staged/fixture check in the proof stands in (stated plainly).

## Instruments

Copy-extend defervoice driver/analyzer (no new harness):
scripts/defer4probe-field-driver-b.js (policy by env
SUBSTRATE=socialite|linkfeast|scaleclimb, snapshot = defervoice
snap reused), scripts/analyze-defer4probe-b.js. Proof
scripts/test-defer4probe-b.js: pin-detection fixtures (defer4
vs defer5 vs released vs standing<100), analyzer verdict
fixtures, staged defer4 voice fire/cadence/silence; run pre-
and post-corpus. Harness rules: eval FULL src/js/*.js in
index.html order minus DOM-only app.js/sprites.js/
tile-scenes.js/move-anim.js/drama.js (via sim-harness);
seed Math.random BEFORE eval; never stub Game.save.

Panel (§15): driver has no panel builder and this is a
single-leg instrument probe with no before/after lever;
paired-seed cross-substrate comparison + fixture evidence
suffices (defervoice precedent). Telemetry check vs
scale-wall baseline run and reported; recorder-refusal
expected, never roll the baseline.

Convergence state reported at end. Metric review mandatory.

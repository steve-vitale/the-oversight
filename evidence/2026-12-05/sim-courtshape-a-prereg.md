# Shaped court answer (HOST) — PREREG (arm sim-courtshape-a)

Run: fleshout-20261205T0615Z (Loop A). Axis: scale-onramp, tracker
blank #1. Base: 9475f98e0 (master tip at arm start = courtconfirm
evidence commit). Frozen: win prices, deed gates, seasoning/trust
bars, feast-bundle buy-out — untouched. No src/js change. Policy-side
env gate only; default behavior byte-identical when unset. COURT_ANSWER
stays default OFF unless the frozen flip rule below fires AND all bars
pass at 16 seeds; flip (if GO) = policy default ON with shaped answer,
[needs-eyes], coordinator/Steve can overrule.

## Question
Courtconfirm (150601-150616, 16 seeds, 150d, competent +
COMPETENT_TALK=1/PARTYSTART=1/TIERSTRIKE=1/COUNTER_ANSWER=1):
gate 12/16 staged, feast answered 12/12, national-ever 0/16 -> 12/16
all held, starvation +0.092/100d PASS, panel community-loss PASS,
but deaths +3.11/100d breached the +2.0 guardrail (combat channels,
answered seeds only; 4 unstaged seeds byte-identical). Flip held.
This arm tests ONE shaped answer: does it keep national while cutting
the death cost inside the same +2.0 bar feast failed?

Canon: docs/CANON.md, docs/SCALE.md (First Court feast/host/cold,
national = polity moment, one rung/season, REFUSE on every beat),
docs/MEASUREMENT.md §§9-15, courtconfirm prereg+evidence (direct
predecessor), courtmail prereg+evidence.

## Mechanism reading (code, before choosing the shape)
answerNationalChoice lead branch (src/js/hierarchy.js ~2759-2823):
- FEAST: -5,000 pantry kcal (proportional trust if thin), trust +10
  each sub, opinion +5. No body loaned.
- HOST: representative loaned 7 days (best-standing available body,
  never the player; +3 trust / no loan if none available), trust +6
  each, NO kcal.
- COLD: tribute +10% each, trust -12 each, opinion -5. No kcal.
All three set nationalLive the same day; downstream national effects
are shape-blind: tribute routing x1.25, weekly polityNews (RNG draws),
young-national raid cooldown (protective), scale-discovery echoes,
global-beat staging. Nothing in any shape touches combat directly.

Honest prior: no shape plausibly touches the combat-death channel
directly. The candidate channels feast-vs-shaped can move are
(1) pantry kcal (food = energy/healing/feastburn; the Nov 14
starvation cost was feast-shaped, though courtconfirm pantry at
staging was 6,905-114,318 kcal and the thin-pantry seed improved),
(2) trust/opinion level (realm persistence, tribute/aid obligations),
(3) a loaned body absent 7 days (host only: one fewer exposed, one
fewer defender), (4) timing/exposure (delay only). If the +3.11 is
national-exposure or RNG-divergence after the answer, every same-day
shape inherits it and this arm is a clean NO-GO that returns the cost
to Steve as a design call with shape ruled out. That is a result.

## Chosen shape: HOST (COURT_SHAPE=host)
Lead answer becomes 'host' instead of 'feast'; other shapes keep the
courtmail map (conquest mercy / belong swear / covenant pact / trade
sign), never refuse/walk. Mechanism claim: keeps 5,000 kcal in the
granary at wave-4/5 pressure (channel 1), trust +6 still clears the
seasoned bar with margin so national should hold (primary-safe),
loaned speaker is the honest price a food-careful competent player
pays. Cleanest contrast: same answer day, same national start, only
kcal/trust/body differ — separation is maximal and interpretable.
Rejected: COLD (trust -12 can drop seasoned links under the trust-40
polity bar -> dissolution contaminates primary; tribute +10% confounds
food channel). DELAYED feast (cuts national-exposure days against a
fixed horizon — games the metric, starves deed/table legs of national
time, arbitrary delay). PANTRY/ROSTER-FLOOR feast (pantry at staging
mostly >> any sane floor on courtconfirm substrate -> shaped ~= feast
on most seeds, no separation, wasted band).

Implementation: scripts/policies/competent.js only. COURT_SHAPE=host
(with COURT_ANSWER=1) maps lead->host; unset/other = current map
byte-identical. Exported courtShape() for proof. No default change
in this commit; flip only via frozen rule below.

## Design
Fresh band 150701-150716 (16 seeds), 150d death-aware (reachability
horizon §10; courtconfirm courts staged d58-104, pending tail needs
full window; dead villages stop +10d tail via driver).
Freshness re-verified by this arm before sims: grep of
evidence/*/sim-*-prereg.md + evidence/*/sim-*.md for each seed
150701..150716 = 0 hits; band-prefix grep 15070/15071 in preregs = 0;
no perseed corpus named 1507xx; hidden_files band files
(reunionwild2-after-band.log, sim-heraldband-pilot-prereg-2018.md)
contain 0 hits for 15070/15071; Dec evidence grep 150701/150716 = 0.

Paired legs, identical seeds/flags except court env:
- CENSUS: COURT_ANSWER=0 explicit, COURT_SHAPE unset.
- FEAST: COURT_ANSWER=1, COURT_SHAPE unset.
- SHAPED: COURT_ANSWER=1, COURT_SHAPE=host.
All legs pinned: COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1. RAISER_SEAT / ANSWERMAIL_DRIVE unset.
Driver/analyzer/proof copy-extended from courtconfirm
(scripts/courtshape-*-20261205.js, scripts/test-courtshape-a.js);
per-seed corpus evidence/2026-12-05/perseed-courtshape-a/;
overwrite refusal; proof BEFORE corpus, re-green after.
Balanced panel §15 (scripts/balance-panel.js, competent, same
16 seeds/150d/substrate flags) census-vs-shaped, COURT_ANSWER +
COURT_SHAPE declared intervention flags — panel is instrument, bars
below are judge. Telemetry check vs scale-wall baseline attempted;
recorder refusal expected, baseline NOT rolled.

Pilot gate §9: first 8 seeds (150701-150708) all three legs first;
extend to 16 only if pilot stages >=3 courts (census) AND shaped
answers >=75% of staged. Otherwise stop, judge
INSUFFICIENT-DATA/NO-GO at pilot, do not spend confirm.

## Bars (binding, §14 — a miss is NO-GO, never re-scored)
Judged at 16 seeds (pilot numbers reported, not judged, unless the
pilot gate stops the arm):
- GATE: court staged >=6/16 census AND census answers = 0 on all
  staged seeds (0 instrument errors required, all legs).
- PRIMARY: shaped national-ever >= feast national-ever - 2 seeds
  AND shaped answers >=75% of census-staged seeds (paired).
- GUARDRAILS: deaths/100 village-days shaped <= census + 2.0 (the
  bar feast failed at +3.11); starvation deaths/100 village-days
  shaped <= census + 0.15; balanced panel census-vs-shaped shows no
  regression_signal on community loss.
- FLIP RULE (pre-registered): ONLY IF gate + primary + all
  guardrails pass at 16 seeds, flip the POLICY default in
  scripts/policies/competent.js: courtAnswerOn !== '0' (=0 opt-out,
  mirror counterAnswerOn) AND shaped answer as policy default
  (COURT_SHAPE unset -> host for lead; COURT_SHAPE=feast restores
  feast). Separate commit, [needs-eyes]. Any miss = no flip, levers
  stay env-gated, NO-GO recorded, kill classified per §14a.
Primary metric: shaped-vs-census deaths/100d delta at held national.
Reported every leg, not barred: national/table/wins, wave4/5 reach,
median survival, national-at-end, pending days, per-seed death
deltas (shaped/feast vs census), death causes, feast-leg guardrail
replication on the fresh band. Every evidence file carries metric
review (§14). §14c: villager combat deaths reported per leg.

## Sense-test
Read court staging/answer say lines from corpus (host line especially:
loaned speaker voiced?); court-silence voice gap check as before;
flag robotic/repeated lines in evidence + findings.

## Proof
scripts/test-courtshape-a.js BEFORE corpus, re-green after: flag
pinning all three legs (incl COURT_SHAPE pin/unset), verdict fixtures
per bar clause (gate, primary national-margin + answer-rate,
guardrail deaths/starvation/panel each failing alone, pilot-gate
fixtures), COURT_ANSWER off = no pick / on+unset = feast map /
on+host = host lead + unchanged other shapes, live miniature (beat
stages -> shaped answers host -> national; census leaves pending),
overwrite refusal. No staged combat fixture (encounter-gear rule
n/a). Jest cache /tmp/jest-cache-sim-courtshape-a if jest runs.

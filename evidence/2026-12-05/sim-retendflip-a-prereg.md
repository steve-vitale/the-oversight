# RETEND2 default-ON flip pricing — PREREG (arm sim-retendflip-a)

Run: fleshout-20261205T2115Z (Loop A), arm 1 of 2. Axis:
scale-onramp. Base: branch sim-retendflip-a cut from local
master 6bf5219ad in worktree sim-capfirst-a (reused, clean;
coordinator heartbeat 21:17:52Z). Policy-side only, NO src/js
change, no win price / deed gate / seasoning bar touched
(trust>=40 + age>=30 frozen).

Canon read first: docs/CANON.md, docs/TABLE.md (seven paths,
earned prereqs, full/lesser seat), docs/MEASUREMENT.md
§§9-15, evidence/2026-12-05/sim-retend2-a-prereg.md +
sim-retend2-a.md + sim-seasoning-a.md + sim-retend-a.md,
sim-corpseflip-b-prereg.md (flip-pricing shape). No canon doc
covers a re-tend cadence or grain-send floor (stated in
retend2 prereg, not invented here).

## Question / blank
sim-retend2-a GO pooled 16 (trust-short link-days 649->317,
-51.2%, margin 7.5 link-days; seasoned-sub-days +438;
staged/national 13->14; starvation 7=7; vp +21; lost 4=4)
but judged on stale substrate (SITVERB=0, CORPSEGEAR off
both legs, 150d no-win census) and RETEND2 stayed default
OFF, flip left as coordinator call. This arm prices the
flip on current substrate, corpseflip-style: single lever,
absolute guardrails. Does default-ON re-tending keep a
meaningful primary effect without paying starvation / vp /
lost / sat-wins prices when games actually sit and win?

## Build (frozen shape)
- retend2On() in scripts/policies/competent.js: ON unless
  RETEND2=0 (mirror sitVerbOn). Unset / =1 / any other value
  = on; =0 = exact old behavior (zero reads when RETEND also
  off; RETEND=1 + RETEND2=0 = old flat-floor behavior).
- Disclosed consequence: RETEND=1 with RETEND2 unset now
  gets the roster floor (RETEND2 wins, as both-set rule
  already stated). RETEND flat floor reachable only via
  RETEND=1 RETEND2=0.
- Candidates / priority / cap 2/dawn / verb tendLink /
  floor formula 1,500 + 2,000 x living: unchanged.
- [needs-eyes] on flip build commit (player-visible default
  behavior change in competent play; grain sends + voice).
- Inherited proofs asserting RETEND2 default OFF
  (test-sim-retend2-a.js; test-sim-retend-a.js fixtures with
  RETEND=1 / RETEND2 unset) updated minimally: pin
  RETEND2=0 where off/flat-floor semantics are the subject,
  update retend2On expectations. No assertion weakened;
  every edit disclosed in evidence. Historical drivers
  (retend/retend2/capfirst/doortie) not edited — their
  delete-RETEND2 control legs are historical instruments;
  re-running them post-flip would need RETEND2=0 pinning
  (noted as finding if GO).

## Design (frozen)
- Fresh paired band 158101-158116 (16 seeds). Freshness
  verified by this worker before prereg: whole-token grep
  -wE '15810[1-9]|15811[0-6]' over evidence/*/sim-*-prereg.md
  and goal hidden_files/*.md -> 0 hits (substring hits in
  commit hashes in sim-transplant15* preregs are not seed
  names); no perseed-*1581* dirs. Naming here reserves band
  including unrun confirm.
- Legs paired identical seeds, competent only (disclosed
  single-policy, as predecessors): before RETEND2=0, after
  RETEND2 UNSET (unset is the treatment). RETEND unset both.
- Horizon 120d death-aware, win-truncated stated: current
  substrate sits/wins ~d90 (recent bands median 90-103,
  wins 14-15/16); 150d is win-truncated in practice
  (sim-corpsegear-b finding) and would mostly measure
  post-win nothing. 120d keeps tail past win point;
  exposure ends at win/loss both legs alike. Trust-short
  pool will be smaller than retend2's 150d no-win 649 —
  bars sized for that below.
- Substrate both legs identical: pins COMPETENT_TALK=1
  PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host; SITVERB / CORPSEGEAR / GRANTVOICE /
  BROADCASTGRANT / PRIZEORDER unset (default ON, asserted
  in driver: env unset + gate functions where exported);
  WAITFULL / CAPFIRST / DOORCHOICE / DOORTIE / RETEND /
  FLEESTAY / RAISER_SEAT / ANSWERMAIL_DRIVE unset OFF
  (asserted env-unset in driver). Sole variable: RETEND2
  =0 vs unset.
- Pilot §9: first 8 seeds paired (158101-158108) both legs.
  Extend to 16 iff ALL: 0 instrument errors both legs;
  after fired >=6 pooled on >=3/8 seeds; after trust-short
  link-days <= before; after staged >= before-1; after
  starvation <= before+1; after sat/wins >= before-1.
  Else stop, judge pilot only (killed-at-pilot, scaled bars
  below). No confirm spend on invisible/harmful effect.
- Instrument: clone-adapt retend2 driver/analyzer ->
  scripts/retendflip-driver-20261205.js +
  retendflip-analyze-20261205.js (same census + say bucket;
  legs before/after; corpus
  evidence/2026-12-05/perseed-retendflip-a/
  retendflip-{before,after}-s<seed>.json, refuses
  overwrite; analyzer pure, verdict per clause + pilotGate,
  writes retendflip-summary.json). Census adds seat kind /
  door from calls where available (tableTakeSeat args/ret,
  preview seat) for wall reporting; descriptive only.
- Proof scripts/test-sim-retendflip-a.js BEFORE corpus:
  flip default (unset on, =0 off exact, =1 on), opt-out
  zero-read, unset-vs-=1 fixture identity, floor audit
  fixtures, substrate asserts (driver setFlags), analyzer
  bars per clause + pilot gate. Re-run post-corpus,
  post-rebase; inherited retend/retend2 proofs re-run.
- §15 panel: balance-panel.js competent, judged seeds,
  120d, substrate env both legs, before RETEND2=0 after
  RETEND2 unset, --intervention-flags RETEND2. Attach
  compare .md/.json + panel.json.gz both legs under
  evidence/2026-12-05/retendflip-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline on after glob;
  recorder-refusal expected; report LOUD lines with
  verdict; baseline NOT rolled on unexplained deviation.

## Metric definitions (frozen, as retend2)
- Trust-short link-day: census day x active Haven-primary
  subordinate link age>=30 trust<40, pooled.
- Seasoned-sub-days: census days x seasoned active
  Haven-primary subs, pooled.
- Staged = stageNationalBeat >=1; national-ever =
  nationalLive any census day or answerNationalChoice
  success; sat = tableTakeSeat success / tableDone;
  wins = Game.won. Full/lesser from preview/seat census +
  take-seat outcome, descriptive.
- vp deaths = kind villager|person pooled; starvation =
  cause /starv/i pooled. Absolute pooled counts only.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged pooled 16 if extended, else pilot 8 with scaled
clauses noted. Justification from retend2 corpus: primary
-51.2% at 150d no-win with 7.5-link-day margin and one seed
worsening +48 — regression to a thinner effect expected on
win-truncated substrate, so primary bar is -40%, not -50%.
Starvation was flat (7=7) under roster floor vs +3 kill
under flat floor; vp cost was +21 over 150d no-win
exposure (~60% exposure here => ~+13 expected); lost flat;
staged/national +1.
- GATE: before trust-short link-days >=80 pooled (pilot
  >=40) AND 0 instrument errors both legs AND corpus
  complete AND before fired = 0 AND after env unset /
  before env =0 exact in every file. Pool absent =
  NO-GO metric-broken, never GO.
- MECHANISM: after fired >=16 pooled on >=6/16 seeds
  (pilot >=8 on >=3/8) AND mean trust gain/fired >=6 AND
  floor audit 100%: every fired log entry satisfies
  pantryBefore >= 1,500 + 2,000 x living (and floorMin
  matches formula).
- PRIMARY: after trust-short link-days <= 60% of before
  pooled.
- SECONDARY: after seasoned-sub-days >= before.
- GUARDRAILS (absolute pooled deltas): starvation
  after <= before+2 (pilot +1); vp deaths after <=
  before+20 (pilot +12); villages lost after <= before+1;
  sat/wins after >= before-1 each; staged after >=
  before-1; national-ever after >= before-1; median
  survival after >= before-10 (win-truncation: earlier
  wins lower gameDays honestly; -5 retend2 bar was sized
  on no-win census).
GO iff gate + mechanism + primary + secondary + guardrails
all pass. Enablement frozen: GO => flip stands default ON.
NO-GO => revert flip to default OFF (opt-in RETEND2=1 exact
as before), land evidence+instruments only, classify kill
(concept-dead / price / metric-broken per §14a).
- Sense-test: read grain/drift/young-bonds say lines both
  legs; maintenance or spam; silent floor refusals counted.
- Wall numbers every report: national/table/wins, wave4-5
  unlocks, median survival, full seats, door distribution.
- Metric review + convergence state mandatory in evidence.
- Findings appended to goal hidden_files/sim-findings.md
  (retend2 flip item marked fixed/open accordingly).

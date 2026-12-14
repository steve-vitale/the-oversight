# COURT_ANSWER confirm — PREREG (arm sim-courtconfirm-a)

Run: fleshout-20261205T0415Z (Loop A). Axis: scale-onramp.
Base: 41a728df1 (master tip at arm start; worktree ff-merged to it before
prereg — COUNTER_ANSWER default-ON flip included). Frozen: win prices,
deed gates, seasoning/trust bars, feast-bundle buy-out — untouched.
COURT_ANSWER stays default OFF unless the frozen flip rule below fires
AND all bars pass; flip (if GO) mirrors counterAnswerOn (=0 opt-out),
[needs-eyes], coordinator/Steve can overrule.

## Question
Courtmail pilot (150421-150428, 8 seeds, 150d, competent +
COMPETENT_TALK=1/PARTYSTART=1/TIERSTRIKE=1): DIAG-GO + PILOT-GO — court
staged 4/8, answers 0 (policy-pick absence), COURT_ANSWER=1 answered
4/4, national-ever 0/8 -> 4/8, deaths +0.42/100d, starvation +0.000,
table/wins 0/8. Nov 14 answercourt confirm on a different substrate
(scaleclimb, no talk pin) was NO-GO on starvation cost 6 vs 3 pooled —
Steve-call pending. COUNTER_ANSWER has since flipped default ON
(41a728df1). This arm is the honest 16-seed confirm on current
substrate BEFORE any COURT_ANSWER flip: does the answer hold at
confirm size, and does the Nov 14 starvation cost repeat?

Canon: docs/CANON.md, docs/SCALE.md (national = polity moment, one
rung/season, beats played, REFUSE on every beat), docs/MEASUREMENT.md
§§9-15, courtmail prereg+evidence. Mechanism already pinned there:
staging engine-daily (hierarchyDaily -> _checkNational ->
stageNationalBeat), answering player-verb only (answerNationalChoice;
app.js buttons / variant policies), competent verbatim pick added by
courtmail as COURT_ANSWER env gate (default OFF, shape map lead feast /
conquest mercy / belong swear / covenant pact / trade sign, never
refuse/walk). This arm changes no mechanism; it measures at 16 seeds.

## Design
Fresh band 150601-150616 (16 seeds), 150d death-aware (reachability
horizon §10; court stages ~d63-106 in pilot, pending tail needs full
window; dead villages stop +10d tail via driver).
Freshness verified by this arm before sims: grep of
evidence/*/sim-*-prereg.md and evidence/*/sim-*.md for each seed
150601..150616 = 0 hits; band-prefix grep 15060/15061 in preregs = 0;
no perseed corpus named 1506xx; hidden_files has no
forbidden/contaminated band list (name scan: only reunionwild2 log +
heraldband prereg, neither names this band).

Paired legs, identical seeds/flags except COURT_ANSWER:
- CENSUS: COURT_ANSWER=0 explicit.
- ARMED: COURT_ANSWER=1.
Both legs pinned: COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 (explicit both legs so substrate is explicit even
though default is now ON). RAISER_SEAT / ANSWERMAIL_DRIVE unset.
Driver/analyzer/proof copy-extended from courtmail
(scripts/courtconfirm-*-20261205.js, scripts/test-courtconfirm-a.js);
per-seed corpus evidence/2026-12-05/perseed-courtconfirm-a/;
overwrite refusal; proof BEFORE corpus, re-green after.
Balanced panel §15 (scripts/balance-panel.js, competent, same
16 seeds/150d/flags, COURT_ANSWER declared intervention flag) —
panel is instrument, bars below are judge. Telemetry check vs
scale-wall baseline attempted; baseline NOT rolled without coordinator.

Pilot gate §9: first 8 seeds (150601-150608) both legs first; sniff =
court staged >=2/8 census. If sniff fails, stop, report
killed-at-pilot / substrate note, do not spend remaining 8. If passes,
run 150609-150616 both legs, judge on full 16.

## Bars (binding, §14 — a miss is NO-GO, never re-scored)
- GATE: court staged >=6/16 census AND census answers = 0 on all
  staged seeds (0 instrument errors required).
- PRIMARY: armed answers >=75% of census-staged seeds (paired) AND
  national-ever armed > census (strictly, count of seeds).
- GUARDRAILS: deaths/100 village-days armed <= census + 2.0;
  starvation deaths/100 village-days armed <= census + 0.15 (rate
  form — the Nov 14 cost channel); balanced panel shows no
  regression_signal on community loss (village deaths metric).
- FLIP RULE (pre-registered): flip COURT_ANSWER default ON in
  scripts/policies/competent.js (courtAnswerOn: !== '0', =0 opt-out,
  mirror counterAnswerOn) ONLY IF gate + primary + all guardrails
  pass. Any miss = lever stays default OFF, NO-GO recorded, kill
  classified per §14a. Flip commit separate, [needs-eyes].
Primary metric: staged-seed answer rate + national-ever delta.
Reported, not barred: table/wins, wave4/5 reach, median survival,
national-at-end, pending days, per-seed death deltas, death causes.
Every evidence file carries metric review (§14).

## Sense-test
Read court staging/answer/dissolution say lines from corpus; note
court-silence voice gap if present (pilot: 3 staging lines then
silence for 45-88 pending days, no reminder/convo topic).

## Proof
scripts/test-courtconfirm-a.js BEFORE corpus, re-green after: flag
pinning (both legs incl COUNTER_ANSWER=1 explicit), verdict fixtures
per bar clause (gate staged/answers, primary rate/national,
guardrail deaths/starvation/panel each failing alone), COURT_ANSWER
off = no pick / on = shape map, overwrite refusal. No staged combat
fixture (encounter-gear rule n/a). Jest cache
/tmp/jest-cache-courtconfirm if jest runs.

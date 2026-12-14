# Known-stall-seed reproduction probe — PRE-REGISTRATION (arm sim-stallprobe-a)

Run: fleshout-20261204T2315Z (Loop A). Axis: scale-onramp.
Base: master 3cffcf438 (counterrejudge VACUOUS evidence tip;
TIERSTRIKE + PARTYSTART default ON, sweetenvoice landed).
Committed BEFORE any judged sim. Bars bind (§14); no
re-scoring. Metric review in evidence, for next run.
Diagnostic only: no flip, no src/js change in this arm.

## Question
Counterrejudge on fresh 150301–150316 was VACUOUS (0 counters,
0 answers, all 64 propose judgments 57–84, counter band 35–54
never hit, legs identical). Pairconfirm2 on a counter-enriched
band got counters on 3/3 known-stall seeds + 4/13 fresh.
Was the vacuity band luck, or has the substrate shifted
(TIERSTRIKE/PARTYSTART default ON, sweetenvoice) so counters
no longer stage under talk-early play? This probe re-runs the
3 known-stall seeds on CURRENT substrate before any confirm
spend (tracker blank #1).

## Grounding (verified in code)
- hierarchy.js proposeLink: judgeLink score >=55 accept,
  35–54 _stageCounter (pendingCounter, "table is set"),
  <35 decline. answerCounter paths (sweetenvoice lines):
  accept-peer ("take X's terms — the covenant/charter
  stands"), accept-subordinate ("take X's terms — no gift"),
  sweeten-short ("can't cover the sweetener"), sweeten-success
  ("gift talks … at YOUR terms"), sweeten-fail ("takes the
  food … turns you away"), walk ("walk away from X's table").
- competent.js: COMPETENT_TALK=1 both legs; COUNTER_ANSWER=1
  armed leg only, unset talk-only. Driver pins PARTYSTART=1 +
  TIERSTRIKE=1 both legs (current defaults, stated not
  assumed), RAISER_SEAT deleted. Only difference between legs
  is COUNTER_ANSWER.
- No dedicated scale/diplomacy canon doc in docs/CANON.md
  manifest; hierarchy/scale covered piecemeal by DESIGN.md /
  BALANCING.md / MAP.md. Not inventing canon.

## Seeds: 3 known-stall (deliberate reuse) + 5 fresh = pilot 8
Known-stall reuse, named: 150261, 150270, 150274 (pairconfirm2
stall seeds, counters 3/3 there). Reuse is the point of the
probe — reproduction on current substrate.
Fresh: 150401–150405. Freshness checked before writing:
standalone-token grep `grep -rnw -E '15040[1-5]' evidence
--include='sim-*.md'` ZERO hits; `grep -rn -E '1504[0-9][0-9]'
evidence --include='sim-*-prereg.md'` ZERO; `git ls-files
evidence | grep -E '15040[1-5]'` ZERO corpus files.
(Coordinator found zero prereg hits for 150401–150416;
verified here for 150401–150405.) Proof seed 150299 (outside
judged set, prior arms' proof).

## Legs / horizon
150d death-aware (§10; counterrejudge/pairconfirm2 median
150d, stalls pending 124–146d — shorter truncates).
Competent verbatim + talk, policy-side only, zero src/js.
Legs: talkonly (COUNTER_ANSWER unset) vs paired
(COUNTER_ANSWER=1). Driver sets/deletes every flag per leg.

## Primary metric + DIAG thresholds (bind)
Primary: counter staging on the 3 known-stall seeds in the
TALK-ONLY leg (judgeLink lands in 35–54 / counter stages /
pending raise >30d).
- DIAG-GO: >=2/3 stall seeds stage a counter OR stall
  (fresh counter + max consecutive pending >30d) on talk-only
  → counters still occur on current substrate; counterrejudge
  vacuity was band luck; flip re-judge on an enriched band is
  justified next.
- DIAG-NO-GO: 0/3 stage/stall AND every propose judgment on
  the stall seeds scores >54 → substrate shift; counters
  effectively extinct under talk-early play. Name mechanism
  from score distribution (record every propose judgment
  score/day/target, both legs, all seeds).
- Anything between (1/3, or 0/3 with declines <35 mixed in)
  is DIAG-MIXED, reported as such, no re-scoring into GO/NO-GO.

## Secondary (reported, not judged)
Answers + clearance on paired leg (answerCalls, sweeten
formed/held/failed, walked, kcal; stall seeds cleared?);
second links + via-raise both legs; propose judgment band
counts (accept/counter/decline) + full score list; fresh-seed
counter rate. Wall numbers both legs: national/table/wins,
wave4/5 unlocks, median survival, second links, polities
(polityEver), deaths/100d (total + villager), starvation
rate/100d, scale ranks.

## Instruments
Copy-not-edit counterrejudge driver/analyzer/proof ->
stallprobe versions (scripts/stallprobe-driver-20261204.js,
stallprobe-analyze-20261204.js, test-stallprobe-a.js);
corpus evidence/2026-12-04/perseed-stallprobe-a/.
Answer-line capture fix (tracker blank #4): counterSays
pattern extended to match ALL answerCounter paths —
gift talks | takes the food | walk away from |
take .*'s terms | can't cover the sweetener — plus existing
negotiation-specific staging terms; NO bare 'counter' term
(#2809 flooding). Proof must show capture regex matches each
answer path's line (sweetenvoice lines verbatim fixtures) and
does not match kitchen-counter / counter-tactic decoys.
Analyzer: DIAG verdict per thresholds above (pure function,
fixtured GO/NO-GO/MIXED), propose score distribution emitted.
Proof BEFORE and AFTER corpus: staged-counter observable
effect, capture fixtures, analyzer fixtures, determinism/
off-mode identity, overwrite refusal. Never assert empty
corpus.
Balanced panel §15: 8 seeds 150d competent, before talk-only
env, after paired env, declare COUNTER_ANSWER intervention;
attach compare .md. Telemetry check vs scale-wall baseline;
report LOUD lines, do NOT roll baseline. Sense-test
transcripts both legs (counter/answer/formation lines).
Evidence+corpus land on any verdict.

## Convergence
DIAG-GO | DIAG-NO-GO | DIAG-MIXED. No flip in this arm
either way; GO justifies an enriched-band re-judge next.

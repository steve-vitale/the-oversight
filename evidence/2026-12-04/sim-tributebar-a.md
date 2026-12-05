# Tribute-bar + national-road census — EVIDENCE (arm sim-tributebar-a)

Run: fleshout-20261204T2315Z (Loop A). Axis: scale-onramp.
Base 3cffcf438; prereg 11cec2f1f; instruments dd943dda8.
Diagnosis-only, zero src/js, no gate/price touched.

## Verdict vs prereg (metric binding)
DIAG-GO required top binding leg >=6/8, 0 unclassified.
Result: **L5 beat-unanswered 5/8, L2 polity-count 3/8,
0 unclassified — DIAG-GO NOT met (5<6), honestly.** The
census still answers the question completely: national is
0/8 for exactly two reasons, neither is a frozen gate value.

| Seed | Binding leg | Polity day | Beat day | Max lead active/seasoned | Best trusts | Wave | Days |
|---|---|---|---|---|---|---|---|
| 150411 | L5 unanswered | 61 | 77 lead | 8/7 | 90,67,66,62 | 5 | 150 |
| 150412 | L5 unanswered | 62 | 65 lead | 3/3 | 61,54,51 | 5 | 150 |
| 150413 | L2 count | — | — | 1/0 | 30 | 5 | 150 |
| 150414 | L5 unanswered | 62 | 66 lead | 4/4 | 90,79,61,52 | 5 | 150 |
| 150415 | L5 unanswered | 78 | 79 lead | 5/4 | 79,64,64,50 | 5 | 150 |
| 150416 | L2 count | — | — | 1/0 | 30 | 4 | 89 lost |
| 150417 | L5 unanswered | 52 | 63 lead | 4/4 | 68,59,53,52 | 5 | 150 |
| 150418 | L2 count | — | — | 1/0 | 30 | 5 | 150 |

## Why national is 0 — the two walls
1. **The court sits, nobody answers (5/8).** Every village
   that formed a polity staged the First Court (lead shape,
   d63–79) and then sat pending 73–88 days to horizon.
   answerNationalChoice calls: **0 on all 8 seeds.**
   nationalLive is set only inside that player verb
   (hierarchy.js:3063); competent verbatim never calls it
   (only variant policy competent-answercourt-b does).
   These villages are not short of anything: 3–7 seasoned
   subordinates, trusts 50–90, rung gate passed. One answer
   (feast/host/cold) makes them national that day.
2. **The counter stall (3/8).** 150413/150416/150418 never
   got past 1 link (the ladder stage-3 gift link,
   metaProgression.js _ladderRewardLink). Every proposeLink
   returned 'counter' (20+9+15 = 44/44 calls; first counter
   d6–7, the rest re-hit the pending counter, which never
   expires). answerCounter calls: 0 — COUNTER_ANSWER is
   default OFF (pairconfirm2 HELD / counterrejudge VACUOUS).
   So the same unanswered-mail shape blocks both ends of
   the road: counters at link 2, court at national.

Seasoning/trust/age/rung never bind: L1/L3 = 0/8.
Counterfactuals on observed distributions (not landed):
answer-the-beat -> national 5/8; seasoned 3->2, trust
40->30/35, age 30->14/21 -> still 5/8 staged (the L2 seeds
have 1 link; no bar revision rescues them). **The tribute
bar, trust bar, and seasoning bar are not the wall.
Unanswered player-mail in the sim policy is.**

## Tribute census
Rate 4,000 kcal/wk/link, Haven primary on every link.
Tribute says 692; paid-in-full lines 11; thin/nothing 6;
**waived 399** (deposit gate: pantry full, wagons turned
away, trust +1). Arrears peak 0 on 6/8 (2,482 on 150415;
9,000 on lost 150416). payTribute calls 0 (Haven never
subordinate — counter-accept, the only flip, never happens).
tendLink calls 66 (win-plan tends trust<50, stops once
pendingNational stages). Tribute is mostly ceremonial at
current pantry levels; it neither starves nor funds anyone.

## Other national senses (not conflated)
Ladder National Standing (stage 3, 40 pts): **8/8**, counted
66–92 pts. Military-tribute capstone ready 7/8. Deed gate:
scale leg false 8/8; all other legs true on 5/8 — with the
beat answered, deedGateReady.ok would be 3/8 (150411/415/417;
150412/414 short wave-5 distinct). Trade-charter/feast
capstones ready 0/8.

## Wall numbers
National/table/wins **0/8**, wave4 8/8, wave5 7/8, median
survival 150d, survivors 7/8 (150416 lost d89), regional
8/8, second links 5/8, polities 5/8, beat staged 5/8,
beat answered 0. Deaths 931/1,139 village-days
(81.7/100d): expedition 374, villager combat 284, combat
180, the wild 28, monster 27, starvation 1.

## Village assessment
Five villages built real realms — 150411 ended with 8 links,
7 seasoned, standing 763 — and then ignored their own first
court for 75 days while speakers presumably waited. Three
villages were named a price in week one (bow at 5,000/wk)
and never answered, asking again 9–20 times into the same
pending counter; they still reached wave 5 and ladder
National Standing on one gift link. Who died: 150416, lost
d89, arrears 9,000, the only village tribute ever hurt.
Missing capability is not food, trust, or deeds — it is a
speaker who answers mail: counters and courts alike.

## Sense-test
- Beat narration is good and specific (150411 d76: speakers
  named, FEAST/HOST/COLD priced). Then silence: no reminder,
  no impatience, no dissolution for 73–88 pending days —
  the court waits forever without a word. Robotic by omission.
- Waived-tribute line repeats verbatim 399 times across the
  band (110 on 150411 alone) — template flood, carried class.
- Formation line verbatim template every link (carried).
- Trader realm rumor ("FOUR fires under one head") fires
  even on L2 seeds that will never get there — honest lore.
- Instrument gap: say bucket missed counter lines (regex
  had no counter terms); calls record proves 44 counters.

## Sized next lever (proposal, NOT landed)
Policy-side, no gate/price change: competent answers staged
national beats (shape-mapped feast/swear/pact/sign/mercy,
as competent-answercourt-b already implements) -> national
5/8 on this band, deed-ok 3/8. That is a measurement-policy
default decision for coordinator/Steve (same class as
COUNTER_ANSWER flip, currently HELD), so this arm does not
flip it. Pair it with the counter-answer decision: together
they unblock both mail stalls; separately each leaves 3/8
or 5/8 at zero. Engine-side alternative if Steve wants the
village itself to answer: ANSWERMAIL_DRIVE-style daily
answerer extended to pendingNational (currently explicitly
excluded, hierarchy.js _answermailDriveDaily) — bigger call,
player-choice canon (Steve 2026-10-26: only player chooses
path) argues policy-side first.

## Panel / telemetry / proof
No code changed: balanced panel vs itself vacuous, not run
(per prereg). Telemetry vs scale-wall baseline: REFUSED
recorder corpus (anchorCommit rows), same known outcome;
baseline NOT rolled, no LOUD lines exist.
Proof scripts/test-tributebar-a.js 10/10 BEFORE and AFTER
corpus (live miniature: polity -> beat staged -> regional
until answer -> national; trust-39 third link no beat).
Corpus evidence/2026-12-04/perseed-tributebar-a/ (8 files,
0 instrument errors), summary tributebar-summary.json.

## Metric review
DIAG-GO >=6/8 top-leg was the wrong shape for a two-wall
road: 5/3 split is a complete diagnosis that "fails".
Next census prereg: DIAG-GO = 0 unclassified AND every leg
with >=2 seeds sized. Also capture counter say-lines.

## Findings for coordinator
- NATIONAL 0 = UNANSWERED MAIL, BOTH ENDS: court staged
  5/8 pending 73–88d, answers 0; counter stall 3/8 (44/44
  proposes counter, answers 0). No bar revision moves it.
- TRIBUTE CEREMONIAL: 399 waived vs 11 paid lines, arrears
  0 on 6/8; payTribute never called in competent sims.
- LADDER NATIONAL 8/8 (66–92 pts) while scale national 0/8 —
  the two "nationals" diverge completely in sims.
- COURT SILENCE: pendingNational has no reminder/impatience
  narration over 73–88 days (voice blank, player-visible).

## Convergence
Converging on diagnosis; scale-onramp NOT converged.
Next lever is the answer-mail policy decision (sized above).

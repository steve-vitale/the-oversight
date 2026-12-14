# Court-mail mechanism census + contingent COURT_ANSWER pilot — PREREG (arm sim-courtmail-a)

Run: fleshout-20261205T0215Z (Loop A, back-to-back round 2). Axis: scale-onramp.
Base: 141e07d31 (master at registration). Frozen: win prices, deed gates,
seasoning/trust bars, feast-bundle buy-out — none touched, none re-proved.
No default flips. COURT_ANSWER (if built) default OFF, policy-side only.

## Question
Tributebar census (150411-150418, 150d): national/table/wins 0/8, regional
8/8, polities 5/8, court staged 5/8 pending 73-88d, answers 0; counter
stall 3/8; tribute waived 399 vs paid 11. Diagnosis was unanswered mail at
both ends. This arm pins the COURT end on CURRENT substrate: who stages,
who is supposed to answer, why answers are 0, and — only if the mechanism
is policy-pick absence — whether an env-gated competent-policy answer is
justified as a pilot, with the Nov 14 starvation cost measured, not assumed.

## Prior lever, NOT re-run (2026-11-14 answercourt)
evidence/2026-11-14/sim-answercourt-b.md (pilot GO 5/8 vs 0/8) +
sim-answercourt-confirm-b.md (16 fresh seeds: national-ever 13/16 vs 0/16,
NO-GO on cost bar ONLY: starvation 6 vs 3, bar <=baseline+2; median
survival 121.5 vs 124.5d passes). That lever composed onto
competent-scaleclimb-b (active courtship core: propose d10, tend-below-bar)
with env defaults (no talk pin). Current substrate differs: competent
verbatim + COMPETENT_TALK=1/PARTYSTART=1/TIERSTRIKE=1 pinned, links arrive
via villager raise + win-plan tend, COUNTER_ANSWER default OFF (HELD).
Steve-call on accepting the Nov 14 cost is still pending per coordinator
brief; this arm does not flip any default and does not re-judge that bar.

## Mechanism map (code-read, before sims)
Canon: docs/CANON.md, docs/SCALE.md (national = polity moment, one rung/
season, beats played never silent flip, REFUSE on every beat), docs/TABLE.md
(full seat needs national), docs/MEASUREMENT.md §§9-12,14-15.
1. Staging: hierarchyDaily (hierarchy.js:4080) -> _checkNational (:2562)
   daily. Gates: not nationalLive/pendingNational, not scaleRefused, scholar
   not exiled, networkLive AND day-networkLiveDay>=30 (one rung/season),
   polity qualifies (lead/conquest polityOf :2348, belong :2365, covenant
   :2404, trade :2415, priority in that order, per-shape defer respected).
   stageNationalBeat (:2684) sets state.pendingNational {led,primary,shape,
   villages,day} and narrates the court + priced answers + REFUSE aloud.
2. Answering: nationalLive set ONLY in answerNationalChoice (:2735, :3063).
   Shape answers: lead feast/host/cold, conquest yoke/mercy/release,
   belong swear/serve/walk, covenant pact/pool/walk, trade sign/bargain/
   walk, refuse (permanent) any shape. Callers: app.js DOM buttons
   (app.js:17018 data-national; rendered :17663 — NOTE render branches on
   pn.led only: lead gets First Court buttons, every non-led shape gets
   Binding swear/serve/walk buttons, incl. conquest/covenant/trade whose
   engine branches do not accept swear/serve), debug scenarios, and variant
   policies (competent-answercourt-b on scaleclimb). Competent verbatim
   (scripts/policies/competent.js) has ZERO references to pendingNational/
   answerNationalChoice (grep, this arm) — daily() (:3627) answers counters
   only via answerPendingCounter (:747, COUNTER_ANSWER-gated, default OFF).
3. Engine answerer: _answermailDriveDaily (hierarchy.js:3999, ANSWERMAIL_
   DRIVE=1, default OFF) answers accords/tends/renegotiations/demands via
   _availableRepresentative — explicitly "never answers counters or
   national/global beats" (:3996). Player-choice canon (Steve 2026-10-26:
   only the player chooses the village's path) argues policy-side first.
4. Silence: no reminder/impatience/dissolution for a pending court whose
   polity still holds — _checkNational returns early while pendingNational
   (:2638); only exile (:2624, dies aloud) or realm dissolution ends it.
   No convoTopics court topic (grep: 0 hits). Win-plan stops tending once
   pendingNational stages (win-plan.js:1797,1824). In-world: speakers ride
   in, are priced aloud once, then wait forever unmentioned. Voice blank.
5. Blockers that are NOT the mechanism (to verify in census): exile,
   scaleRefused, polity dissolving under the beat, unknown shape.

## Design
Fresh band 150421-150428 (8 seeds), 150d death-aware (reachability horizon
§10; tributebar median survival 150d, court stages ~d63-79, pending tail
needs the full window). Freshness (local_seed_band_freshness): grep
evidence/*/sim-*-prereg.md for 15042/15043/15044 = 0 hits; grep
evidence/*/sim-*.md for 150421-150428 = 0; no perseed corpus named 15042x;
goal hidden_files has no forbidden/contaminated band list (per
sim-tierconfirm-b-prereg) and counterrejudge prereg names none for 15042x.
Checked 2026-12-04 by this arm before any sim.

Leg CENSUS (always): competent verbatim, COMPETENT_TALK=1, PARTYSTART=1,
TIERSTRIKE=1 pinned; COUNTER_ANSWER/RAISER_SEAT/ANSWERMAIL_DRIVE/
COURT_ANSWER unset (tributebar flags verbatim). Daily court-state snapshot:
day, scaleRank, networkLive(+Day), pendingNational {shape,day,villages},
nationalLive/globalLive, scaleRefused, scholar exiled, polity {shape,size},
links (other/kind/primary/subordinate/age/trust/seasoned/arrears),
pendingCounter/pendingAccord, pantryKcal, roster/living, unlockedWave,
standing, ladder, deed legs. Record-only wraps: stageNationalBeat,
answerNationalChoice, answerCounter, proposeLink, tendLink, answerAccord,
answerGlobalChoice. Say capture: court/national/realm/speakers/counter-
answer lines (anchored, no bare 'counter'). End: won/table/survival/deaths
by cause (starvation named).

Leg PILOT (contingent, paired identical seeds): only if census DIAG-GO
(below) AND mechanism = policy-pick absence. Lever: COURT_ANSWER=1 in
scripts/policies/competent.js, mirroring COUNTER_ANSWER exactly — env gate
default OFF, answerPendingCourt called once at top of daily() right after
answerPendingCounter, shape map lead feast / conquest mercy / belong swear
/ covenant pact / trade sign (Nov 14 map; never refuse/walk; unknown shape
not answered, counted). No pantry gate (feast is proportional when thin;
pantry at answer day recorded to judge the cost channel honestly). Same
flags otherwise. Balanced panel (§15) before/after if pilot runs; panel is
instrument, bars below are judge. Telemetry vs scale-wall baseline per
coordinator closeout (recorder corpus refusal known; do not roll).

## Bars (binding, §14 — a miss is NO-GO, never re-scored)
DIAG-GO (census): court stages on >=4/8 seeds AND answerNationalChoice
calls = 0 on all staged seeds AND one named single mechanism accounts for
every staged-unanswered seed (blockers exiled/refused/dissolved/unknown
counted separately; if they explain >=1 staged seed, mechanism is not
single and DIAG-GO fails as written). 0 instrument errors required.
PILOT-GO (only if DIAG-GO + policy-pick absence): answers >=1 on >=3 of
the census-staged seeds (paired), AND guardrails: total deaths/100
village-days armed-minus-census <= +2.0, starvation deaths/100 village-days
armed-minus-census <= +0.15 (Nov 14 cost was starvation: 6 vs 3 pooled on
16 seeds ≈ +0.15/100d at their exposure — measured here, same order).
National-ever / polity / table / wins movement reported, NOT barred
(8-seed pilot, §9 sniff test; confirm is coordinator's call).
Primary metric: staged-seed answer rate (pilot) / staged-unanswered count
with named mechanism (census). Every evidence file carries metric review.

## Proof
scripts/test-courtmail-a.js BEFORE corpus, re-green after: flag pinning,
analyzer fixtures (staged-unanswered / answered / blocker / never-staged),
COURT_ANSWER off = no pick (fake Game), on = shape map x5 + unknown-shape
refusal + never refuse/walk, live miniature (3 seasoned subs + rung ->
beat stages -> competent daily with gate ON answers -> national; gate OFF
leaves pending), overwrite refusal. Jest cache /tmp/jest-cache-sim-courtmail-a
if jest runs. Encounter-gear rule: no staged combat fixture in this arm.

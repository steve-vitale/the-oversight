# RETEND2 default-ON flip pricing — evidence (arm sim-retendflip-a)

Run: fleshout-20261205T2115Z (Loop A), arm 1 of 2. Axis:
scale-onramp. Prereg: `sim-retendflip-a-prereg.md` (frozen,
§14 binding; prereg 860941863, flip build a6a1a801e, base
master 6bf5219ad; rebased onto master 64d4270f0 post-
corpus, corpus judged on its substrate disclosed, proof
re-run post-rebase 12/12 + inherited 15/15 + 12/12;
branch head d50944871 pre-this-note). Policy-side only, NO src/js change, no
win price/deed gate/seasoning bar touched (trust>=40 +
age>=30 frozen). Heartbeat script run mid-arm from main
tree: ok (no timeout).

## Verdict vs frozen bars
**NO-GO at pilot — killed-at-pilot, extension rule failed
on two clauses. Confirm 158109-158116 NOT run. Flip
REVERTED (89b45a4b0): RETEND2 default back OFF, opt-in
RETEND2=1 exact as retend2. Evidence+instruments land.**
Pilot 8 paired (158101-158108), 120d death-aware
win-truncated, current substrate (SITVERB/CORPSEGEAR/
GRANTVOICE/BROADCASTGRANT/PRIZEORDER default ON unset;
pins COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host; WAITFULL/CAPFIRST/
DOORCHOICE/DOORTIE/RETEND/FLEESTAY/RAISER_SEAT/
ANSWERMAIL_DRIVE unset OFF, driver-asserted; before
RETEND2=0, after RETEND2 unset; all 16 files anchorCommit
a6a1a801e29a, env labels exact, 0 instrument errors):
- GATE: **FAIL pool.** Before trust-short link-days 6
  pooled (pilot bar >=40). Errors 0=0, before fired 0,
  corpus 16/16 complete — the pool the lever exists to
  drain is essentially absent on this substrate/band.
- MECHANISM: **FAIL fired.** After re-tends fired 2 pooled
  on 2/8 seeds (pilot bar >=8 on >=3/8; extension bar
  >=6 on >=3/8 also failed). Mean gain 8.0/fired (bar
  >=6 PASS), floor audit 2/2 (158102 d95 pantry 46,728
  floor 23,500 living 11; 158106 d31 pantry 21,570 floor
  21,500 living 10 — 70 kcal above floor). Candidates 16,
  skipped-pantry 14: where candidates existed the roster
  floor mostly refused them; on 4/8 seeds no candidate
  ever existed in ~90 days.
- PRIMARY: **FAIL.** Trust-short link-days 6 -> 6 (bar
  <=60% of before = <=3.6). The only pool is 158105
  (6 link-days both legs, 6 candidates all pantry-refused).
- SECONDARY: PASS seasoned-sub-days 1,150 -> 1,153 (+3,
  all 158106).
- GUARDRAILS (pilot absolute): starvation **FAIL** 1 -> 3
  (+2, pilot bar +1; pooled-16 bar was +2); vp 30 -> 37
  (+7, bar +12 PASS); villages lost 0=0 PASS; sat 8=8,
  wins 8=8 PASS; staged 7=7, national-ever 7=7 PASS;
  median survival 92=92 PASS.
- EXTENSION RULE: **FAIL** firedVisible (2 < 6) and
  starvNotWorse (+2 > +1); errors/direction/staged/
  sat-wins clauses passed. Per frozen prereg, confirm
  not run, judged pilot only. No re-scoring.
Kill taxonomy (§14a): **METRIC-BROKEN / substrate pool
absent, with a price signal** — not concept-dead. The
retend2 mechanism GO stands on its substrate; on current
substrate the phenomenon it treats (old cold bonds
accumulating trust-short days) barely stages before the
win truncates the run, so a default flip is near-inert
(2 fires/8 seeds) and cannot earn its guardrail risk.
The starvation +2 is one seed (158106, below) and reads
as trajectory churn from a single d31 tend, not the
retend-a grain-drain shape — but the frozen bar binds
regardless of mechanism story.

## Why the pool vanished (autopsy)
Retend2 control pool was 649 link-days/16 seeds at 150d
with SITVERB=0 (no sitting, no win truncation; realms
dissolved and re-formed for 60+ post-staging days).
Here every pilot village sat and won by d90-101, staged
d58-79 (7/8), and villager-side tending already runs
dense before any player re-tend: tendLink calls 90 pooled
before-leg (4-18/seed), grain lines weekly per fire from
~d13. Bonds season and stay seasoned; trust-short
age>=30 exposure totals 6 link-days. The seasoning-era
window-miss is, on this band/substrate, already covered
by villagers acting like people — the blank retend2
filled in census conditions does not present in
win-truncated competent play. Candidates that do appear
(158105/158106/158107) are mostly in thin-pantry villages
the roster floor correctly refuses (14/16 skipped) —
the retend2 tension again, now with almost no surplus
side to balance it.

## Wall numbers (pilot 8 paired, 120d win-truncated)
- Staged 7/8 = 7/8 (158106 never stages either leg, yet
  sits lesser and wins d90 both); national-ever 7/8 = 7/8;
  national-days 192 = 192.
- Table-offered 8/8 both; sat 8/8 = 8/8; wins 8/8 = 8/8;
  full seats 2/8 = 2/8 (158103, 158107, military_tribute
  delivered); lesser 6/8 both. Doors: feared 8/8 both
  legs (first-option drain, DOORCHOICE/DOORTIE off).
- Wave 4 unlocked 8/8 both; wave 5 6/8 -> 7/8 (158106
  unlocks wave 5 only after-leg; 158108 max wave 4 both).
- Median survival 92 = 92 gameDays (win days 90-101).
  Villages lost 0 = 0. Deaths pooled 606 -> 605; vp
  30 -> 37; starvation 1 -> 3.
- Trust-short 6 -> 6; seasoned-sub-days 1,150 -> 1,153;
  max seasoned subs unchanged per seed. Tend calls
  90 -> 93 (2 player re-tends + 1 extra villager tend
  downstream on 158106).
- Six of eight seeds are byte-identical in every judged
  row; only 158102 (1 tend d95, no judged delta) and
  158106 (1 tend d31, all deltas) diverge.

## Village assessment
All eight villages thrived by the wall's lights: every
one sat, every one won, two at the full seat. Who paid:
158106 after-leg — the one village that never staged
(max 2 seasoned subs, regional at sit), where the d31
re-tend of village_1 (trust 38->46, pantry 21,570 vs
floor 21,500) churned the trajectory into a harder run:
vp deaths 3 -> 10 (monster 1->5, the wild 1->3,
starvation 0->2, dehydration 1->0), seasoned-days +3,
wave 5 unlocked, still sat/won d90. One grain send at
the floor's edge bought realm depth the village never
converted to a court, and the village buried seven more
people. 158105 is the honest near-miss the lever was
built for — 6 trust-short link-days, drift warnings 5,
candidates 6 — and the floor refused every tend
(thin pantry); it staged d62 and won anyway. Blank
documented, not filled: default-ON re-tending has no
pool to work on in current competent play; the opt-in
remains for census-like conditions (long no-sit runs,
dissolving realms) where retend2 priced it GO.

## Sense-test (transcripts read, both legs)
- Grain voice is maintenance, not spam, and it is mostly
  villager-driven already: *"🌾 Haven sends 1,500 kcal of
  grain to Ashford's fire — not tribute, the other way
  around. Someone's grandmother over there will remember
  who fed her. (Trust +8.)"* weekly per named fire from
  d13, funeral-feast and trader lines around it (*"Word
  with the traders: Emberhold sent another fire grain
  when their stores ran thin... That's a thing villages
  DO now."*). The 2 player re-tends are indistinguishable
  in voice from villager tends — correct register.
- Young-bonds line 14 = 14 both legs, firing at
  formations (158102 d41/d62, 158105 d27/d33/d39) where
  a new fire is in fact young; drift warnings 1 = 1
  pooled in analyzer count (158105's 5 bucket lines are
  mostly "drifting closer" doorway lines; true bond
  drift d95 Bloodied). No new misnaming from the flip.
- Silent floor refusal persists: 14 candidate dawns
  refused with no in-world line (retend2 finding 2
  stands). Villagers-as-people: dense, in-voice; the
  blank remains coverage, not robotic dialogue.

## Instruments / proof / panel / telemetry
- Analyzer `scripts/retendflip-analyze-20261205.js` over
  `perseed-retendflip-a/` (16 files) ->
  `retendflip-summary.json` + `retendflip-pilot-summary.json`
  (bars.go=false: gatePool/mechanismFired/primary/
  guardStarv false; pilotGate.extend=false).
- Proof `scripts/test-sim-retendflip-a.js`: PASS 12/12
  pre-corpus under flip (default-on, =0 exact old,
  unset-=1 identity, floor audit, substrate asserts,
  analyzer clauses); re-pinned to reverted gate and
  PASS 12/12 post-corpus (unset off, =1 opt-in, unset-=0
  identity). Inherited `test-sim-retend-a.js` 12/12 and
  `test-sim-retend2-a.js` 15/15 pre-corpus with minimal
  RETEND2=0 pins; both restored byte-identical to base
  on revert and re-greened 12/12 + 15/15 post-revert.
- Panel §15: **review_required** (8 paired competent
  pilot seeds, 120d, RETEND2 declared intervention,
  flip-build substrate both legs; compare attached
  `retendflip-panel-compare.md`, panel.json.gz both legs,
  cases deleted). Win/table/national/community-loss
  deltas all 0 no_material_signal; watch rows: first
  bearer survival through d60 -0.125, player deaths/run
  +0.125 — the 158106 churn, corroborating the vp/
  starvation guardrail signal. No regression_signal row.
  Panel = instrument, frozen bars = judge.
- Telemetry-check vs scale-wall baseline: attempted on
  after glob — REFUSED recorder-corpus input (exit 2,
  rows carry anchorCommit), as prereg expected. Baseline
  NOT rolled. No LOUD lines produced.

## Metric review
The primary metric did not break; the pool did. Sizing
error was mine: I discounted retend2's 649 pool for
win-truncation (~60% exposure) but not for villager
tending density + sit-by-d90 truncating the post-staging
dissolution exposure that made up most of that pool.
Gate pool >=40 pilot did its job — it stopped a confirm
spend on an absent phenomenon, and the extension rule
stopped it twice over. For any future flip re-price:
probe pool incidence first on current substrate (before-
leg census only), and only prereg a flip if trust-short
pool stages at >=~5 link-days/seed; otherwise opt-in
settled is the honest end state. Starvation pilot bar
+1 vs pooled +2: single-seed churn breached pilot while
sitting exactly at the pooled bar — absolute guardrails
at pilot n price churn as price; that is the frozen
design (corpseflip-style), noted not re-scored.

## Convergence state
Killed-at-pilot (metric-broken pool + price signal).
Scale-onramp on this band is saturated at pilot scale
(staged/national 7/8, sat/wins 8/8, full 2/8); axis not
converged — 158106-shape non-stagers still sit lesser
without a court, doors still feared 8/8, silent floor
refusals open. RETEND2 opt-in settled default OFF.

## Findings (appended to goal sim-findings.md)
1. [open] RETEND2 flip NO-GO killed-at-pilot: pool
   absent on current substrate (6 link-days/8 seeds vs
   gate 40), fired 2, primary 6=6, starvation +2
   (158106 churn), sat/wins/staged/national flat 8/8/
   7/8. Flip reverted, opt-in settled; do not re-price
   default without pool-incidence probe showing
   trust-short staging in win-truncated play. Band
   158101-158116 named (confirm seeds unrun, reserved).
2. [open] Villager tending already covers the seasoning
   window in competent play (90 tend calls/8 seeds
   before-leg); retend2's GO was a census-substrate
   (SITVERB=0, 150d) phenomenon. Census-vs-play pool
   divergence is the generalizable lesson for flip
   pricing.
3. [open] Silent floor refusal + thin-village exclusion
   stand (14/16 candidates pantry-refused, no voice);
   retend2 findings 2-3 unchanged by this arm.

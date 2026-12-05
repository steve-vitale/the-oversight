# Re-tend with roster-scaled pantry floor — evidence (arm sim-retend2-a)

Run: fleshout-20261205T1515Z (Loop A), adoption-finished under
fleshout-20261205T1715Z. Axis: scale-onramp.
Prereg: `sim-retend2-a-prereg.md` (frozen, §14 binding; prereg
d3f9a1dc2, build 2ef778fd9, base fbff8bcfa). Policy-side only,
NO src/js change, no win price/deed gate/seasoning bar touched
(trust>=40 + age>=30 frozen). RETEND2=1 default OFF; no flip
in this arm (prereg froze no enablement).

## Adoption disclosure
The 1515Z worker timed out after pilot paired (155101-155108)
+ confirm control (155109-155116); the 1515Z coordinator died
after merging sibling sim-doortie-a. Adoption verified the
inherited corpus before running anything: 24/24 files parse,
flags exactly as prereg (SITVERB=0, COMPETENT_TALK/PARTYSTART/
TIERSTRIKE/COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host,
RETEND/WAITFULL/CORPSEGEAR/FLEESTAY/DOORCHOICE/RAISER_SEAT/
ANSWERMAIL_DRIVE unset, RETEND2=1 armed only), 0 instrument
errors, all anchorCommit 2ef778fd94a1. Pilot extension rule
was met on every clause (see below), so adoption ran ONLY the
missing confirm armed leg 155109-155116, same driver/flags/
150d horizon, on the ORIGINAL substrate (no rebase before
corpus completion — master had moved: doortie, corpseflip
CORPSEGEAR default ON in src/js/villager-build.js, journey
r321; mixing substrates would invalidate pairing). Corpus
32/32, all anchorCommit 2ef778fd94a1. Panel likewise built
pre-rebase on the corpus substrate. Branch rebased onto
current master only after corpus+panel+evidence commit;
corpus/panel files unchanged by the rebase; proof re-greened
post-rebase (below). Heartbeat script timed out under
registry flock contention (15s adoption attempt; predecessor
noted 60s) — noted, skipped per briefing.

## Verdict vs frozen bars
**GO — pooled 16 paired (155101-155116), 150d, SITVERB=0.**
Pilot (155101-155108) extended: 0 errors both legs, fired 18
on 7/8 seeds (bar >=8 on >=3/8), trust-short 412 -> 216
(direction), staged 7 -> 8, starvation 5 = 5. Pilot primary
alone was 216 vs <=206 (miss by 10) — extension rule, not
the primary, governs pilot spend, and it passed honestly.
Confirm judged pooled 16 vs frozen bars, no re-scoring:
- GATE: PASS. Control trust-short link-days 649 pooled
  (bar >=100), 0 instrument errors both legs, corpus 32/32.
- MECHANISM: PASS. Armed re-tends fired 34 pooled on 11/16
  seeds (bar >=20 on >=6/16), mean trust gain 8.0/fired
  (bar >=6; every fired tend paid full 1,500 kcal, 51,000
  pooled). Candidates 227, skipped-pantry 110, skipped-living
  5 — the roster floor refused about half the candidate
  dawns it saw, by design. Floor audit from corpus log:
  34/34 fired tends satisfy pantryBefore >= 1,500+2,000*living
  (never took the pantry below one gross adult-day per mouth).
- PRIMARY: PASS, narrowly. Trust-short link-days 649 -> 317
  pooled (-51.2%, bar <=50% of control = <=324.5; margin
  7.5 link-days). Per-seed: 0->0, 85->6, 43->21, 20->7,
  29->29, 206->141, 0->0, 29->12, 0->0, 66->0, 61->0,
  102->45, 0->0, 0->0, 2->2, 6->54. Eight seeds improve,
  six are exact no-ops on the metric, one (155116) worsens.
- SECONDARY: PASS. Staged 13/16 -> 14/16, national-ever
  13/16 -> 14/16, seasoned-sub-days 4,287 -> 4,725 (+438).
- GUARDRAILS: PASS all. Starvation 7 = 7 (bar <= control+2;
  the retend-a kill shape does not recur), vp deaths
  181 -> 202 (+21, bar +40), villages lost 4 = 4 (bar +1),
  median survival 150.5 -> 151 gameDays (bar >= control-5).
GO iff all pass — all pass. No kill taxonomy applies.
Descriptive vs retend-a pilot (different band, not judged):
34 fired / 51,000 kcal over 16 seeds vs 32 / 48,000 over 8 —
the roster floor roughly halves tend frequency per seed and
the starvation cost disappears with it. RETEND2 stays
default OFF in this landing; a flip is a coordinator/Steve
call and should be priced on the current substrate
(CORPSEGEAR now default ON), not assumed from this band.

## Wall numbers (16 paired, 150d death-aware, SITVERB=0)
- Staged 13/16 -> 14/16 (155103 stages only armed, d105;
  staging days otherwise identical except 155106 d126 -> d106
  armed). Answered 13 -> 14. National-ever 13 -> 14;
  national-days 834 -> 885 (+51).
- Table-offered 16/16 both; sat/wins 0/16 both (SITVERB=0
  pin, expected — win reach unmeasured here by design).
- Wave 4 unlocked 16/16 both; wave 5 11/16 both.
- Median survival 150.5 -> 151 gameDays. Villages lost
  4 = 4 (control 155107/109/112/116; armed 155106/107/109/112
  — 155116 survives armed to horizon, 155106 is lost armed
  d144 where control survived; net even, composition swaps).
- Deaths pooled 1,727 -> 1,746; vp 181 -> 202; starvation
  7 = 7. Death-cause mix barely moves (monster expedition/
  villager-combat/combat dominate both legs; villager monster
  deaths 38 -> 55 is the largest vp mover, contest 7 -> 12,
  stranger 9 -> 13 — downstream trajectory noise on seeds
  whose realms deepened, inside the frozen vp guardrail).
- Trust-short link-days 649 -> 317; seasoned-sub-days
  4,287 -> 4,725; max seasoned subs up on 7/16 seeds
  (5->7, 2->3, 4->5, 3->5, 5->6, 5->7, 3->5).
- Tend calls total 163 -> 206 (villager bonds tick + player
  re-tends; armed re-tends 34, so ~9 extra villager tends
  also fired downstream of deeper realms).

## Village assessment
Thirteen control villages staged a First Court; armed, a
fourteenth (155103) joins them — the exact seasoning shape:
control ends regional, living 3, pantry 359, two seasoned
subs max, 43 trust-short link-days; armed re-tends village_0
d45/d62 from fat pantries (99,688 / 28,323 kcal, floors
23,500 / 21,500), a third fire forms d72, court stages d105,
national to horizon — though it ends living 1, pantry 0, vp
deaths 13 -> 21: the realm was bought by a village that
nearly emptied. Who thrived cleanly: 155110/155111 (66->0 and
61->0 trust-short, seasoned-days +60/+68, national both,
starvation unchanged) and 155102 (85->6, max seasoned 5->7).
Who paid: 155106, the deepest cold realm on the band (206
control link-days, 130 candidates, 58 pantry-skips — the
floor mostly refused it), staged 20 days earlier armed but
was lost d144 with the band's only armed-side starvation
delta (+1); and 155116, which survived armed where control
was lost d121 yet never staged either leg and accumulated
54 trust-short link-days armed (its 4 re-tends kept a realm
alive that still could not season — survival without scale).
155109 died d48 both legs before any candidate existed;
155113/114/115 are clean no-ops (0 fired, identical rows).
Blank filled: surplus-only re-tending keeps the retend-a
primary effect (halved trust-short exposure, +438 seasoned
days, +1 staged/national) with the starvation guardrail
flat. Blank documented: thin villages are still mostly
refused (110 pantry-skips; 155105 fired 1 of 26 candidates,
155106 5 of 130) — the floor protects the fire by declining
to help the neediest realms, exactly the tension the prereg
named. That is now a measured trade, not a guess.

## Sense-test (transcripts read, both legs)
- Re-tending reads as maintenance, not spam: 34 extra grain
  lines over 16 seeds x 150d, engine voice — *"🌾 Haven sends
  1,500 kcal of grain to Thornfield's fire — not tribute, the
  other way around. Someone's grandmother over there will
  remember who fed her. (Trust +8.)"* Weekly rhythm per link,
  named fires, honest price, refused 0. One seed (155101)
  shows displacement, not addition: the armed d35 re-tend
  replaces the villager tick's d36 tend of the same link,
  totals identical — the player doing a day early what the
  village would have done, which reads fine.
- Drift warnings RISE armed: 3 -> 11 (analyzer count). This
  is the opposite of retend-a (3 -> 0) and it is honest
  voice, not spam: deeper realms have more seasoned bonds
  that can later cross down through 40 (155106 d132/d137,
  155112 d118 x2, 155116 d126/d131, 155103 d57/d67 before its
  court). The warning names a real cooling fire each time
  (*"⚠️ Emberhold's fire is drifting from ours — their speaker
  doesn't linger at the gate the way they used to..."*); a
  player hearing it armed at least has a verb that answers
  it, and the floor sometimes refuses that verb — the
  refusal is silent in-world (policy-side), which is the one
  sense gap: nothing tells the player "we would tend, but
  the pantry cannot spare it." Noted as a finding, not fixed
  here (policy arm, no src/js).
- Misnamed young-bonds voice: 27 control / 28 armed lines.
  On this band it mostly fires truthfully at formation
  (checked late firings against census: 155108 d93, 155114
  d88, 155116 d86 each coincide with a brand-new age-0 link
  beside two seasoned bonds — "these bonds are young" is
  true of the new fire, and the court had not yet come on
  any of them). The one armed-only firing (155103 d72) is
  the formation that enables its d105 court. So the
  seasoning-a misname residual does NOT reproduce as a false
  statement on this band; the line still cannot name the
  old-cold case when it occurs (seasoning finding 1 stands
  on its own band), but armed play does not make it falser.
  Villagers-as-people: lines in-voice and human; the blank
  remains coverage (silent floor refusals, old-cold naming),
  not robotic dialogue.

## Instruments / proof / panel / telemetry
- Analyzer `scripts/retend2-analyze-20261205.js` over
  `perseed-retend2-a/` (32 files) -> `retend2-summary.json`
  (bars.go=true, every clause true; pilot summary preserved
  as `retend2-pilot-summary.json`, pilotGate.extend=true).
- Proof `scripts/test-sim-retend2-a.js`: PASS 15/15
  post-corpus pre-rebase, PASS 15/15 post-rebase;
  `scripts/test-sim-retend-a.js` PASS 12/12 both times
  (RETEND flat floor unchanged, off zero-read both envs).
- Panel §15: **review_required** (16 paired competent seeds,
  150d, RETEND2 declared intervention, corpus substrate both
  legs — CORPSEGEAR unset/off; compare attached
  `retend2-panel-compare.md`, panel.json.gz both legs, cases
  deleted). National access 0.8125 -> 0.875, table
  entry/sitting 0 = 0 (SITVERB=0), community loss 0.25 = 0.25
  no_material_signal; cost rows regression_watch: player
  deaths/run +0.375, village deaths/run +1.1875, eligible NPC
  named-class access -0.0216. No regression_signal row.
  Panel = instrument, frozen bars = judge; the watch rows
  corroborate the pooled vp cost (+21) already judged inside
  its guardrail above.
- Telemetry-check vs scale-wall baseline: attempted on armed
  glob — REFUSED recorder-corpus input (exit 2, rows carry
  anchorCommit), as prereg expected. Baseline NOT rolled.
  No LOUD lines produced.

## Metric review
Metrics held and judged as frozen; the extension rule and
the guardrails both did their jobs (pilot primary miss did
not block a legitimate confirm; starvation flat at confirm
is the result the floor was built to produce). Three notes
for the next arm, not re-scores: (1) the primary margin is
thin (317 vs 324.5) and single-seed-sensitive — 155116 alone
contributes +48 armed-side; a flip-pricing arm should expect
regression toward a smaller effect and pre-register
accordingly, ideally on the current CORPSEGEAR-ON substrate.
(2) Trust-short link-days still pool pre-staging blockage
with post-staging dissolution exposure; here both moved the
right way (staged +1, national-days +51 corroborate).
(3) vp deaths +21 inside a +40 guardrail is the real cost
signal (panel watch rows agree); if a flip arm tightens
anything, a vp co-primary (§14c spirit) is the honest add.

## Convergence state
Converging. Scale-onramp staging 14/16 armed on this band
with the trust-window mechanism now priced safely; axis not
converged — sat/wins unmeasured here by design (SITVERB=0),
RETEND2 default OFF pending a flip call on current
substrate, voice coverage blanks open.

## Findings for coordinator (goal hidden_files not edited)
1. [open] RETEND2 GO pooled 16: trust-short 649->317,
   seasoned-days +438, staged/national 13->14, starvation
   7=7, vp +21, lost 4=4. Lands default OFF. Flip pricing
   is the next decision — fresh band, current substrate
   (CORPSEGEAR default ON since corpseflip), expect a
   thinner primary margin than -51% (margin was 7.5
   link-days; 155116 worsened +48). Do not reuse
   155101-155116.
2. [open] Silent floor refusal: 110 candidate dawns refused
   for pantry with no in-world line; drift warnings rise
   armed (3->11) while the answering verb is sometimes
   floor-blocked silently. A voice line for "would tend,
   pantry cannot spare it" is a small src/js arm if the
   flip lands. [needs-eyes] if built.
3. [open] Thin-village exclusion is measured: 155105 fired
   1/26 candidates, 155106 5/130 (58 pantry-skips) and was
   lost armed; surplus-only tending helps villages that
   already have surplus. Tribute-covered tending remains
   the untested complement for thin realms.
4. [open] Young-bonds misname did not reproduce as false on
   this band (27/28 lines, late firings coincide with age-0
   formations); seasoning finding 1 stands on its band, but
   armed re-tending does not worsen the voice.

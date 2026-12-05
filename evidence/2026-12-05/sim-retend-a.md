# Re-tend trust-short subordinate links — evidence (arm sim-retend-a)

Run: fleshout-20261205T1415Z (Loop A). Axis: scale-onramp.
Prereg: `sim-retend-a-prereg.md` (frozen, §14 binding; prereg
cca02274a, build c39b961f6). Policy-side only, NO src/js
change, no win price/deed gate/seasoning bar touched.
RETEND=1 default OFF.

## Verdict vs frozen bars
**NO-GO at pilot — killed-at-pilot on the extension rule,
guardrail breach.** Pilot 8 paired (154101-154108), 150d,
SITVERB=0 census. The mechanism and primary moved exactly as
diagnosed; the cost guardrail did not:
- GATE: PASS. Control trust-short link-days 213 pooled
  (bar >=50 pilot), 0 instrument errors both legs, corpus
  16/16 files.
- MECHANISM: PASS. Armed re-tends fired 32 pooled on 6/8
  seeds (bar >=10 on >=3/8), mean trust gain 8.0/fired
  (bar >=6; every fired tend paid full 1,500 kcal, 48,000
  pooled).
- PRIMARY: PASS. Trust-short link-days 213 -> 43 pooled
  (-80%, bar <=50% of control). Per-seed: 100->4, 0->0,
  22->5, 2->24, 80->5, 0->5, 9->0, 0->0.
- SECONDARY: PASS. Staged 8/8 = 8/8, national-ever 8/8 =
  8/8, seasoned-sub-days 2,227 -> 2,557 (+330).
- GUARDRAILS: **FAIL starvation** 3 -> 6 pooled (bar
  <= control+2). vp deaths 98 -> 111 (+13, bar +40 PASS),
  villages lost 3 -> 2 (PASS), median survival 149.5 ->
  151 (PASS).
- EXTENSION RULE: **FAIL** — armed starvation 6 > control
  3+1, so per the frozen prereg the confirm 8 seeds were
  NOT run. Judged on pilot only. No re-scoring: the
  primary/mechanism passes do not rescue the guardrail.
Kill taxonomy (§14a): **CONCEPT-DEAD as shaped** — the
mechanism was staged, the metric was fair, and the grain
price at a 4,500-kcal pantry floor starves a thin village
(see autopsy). A richer floor is a NEW arm with a new
prereg, not a re-score of this one. RETEND stays default
OFF; no flip proposed.

## Autopsy: where the starvation came from
All +3 starvation is one seed: 154103 armed starv 3 vs
control 0, village lost d89 vs d121. The policy fired 6
re-tends d46-56 (9,000 kcal pooled) on village_1/village_3/
village_2/village_0 at trust 27-37 — textbook window-miss
bonds, correctly identified — from a village that was
already heading thin. The 4,500 floor (never take pantry
below 3,000) is ~1.5 days of food for a mid roster; it
protects the pantry from the tend itself, not the village
from the week after. Everywhere else the cost was absorbed:
154105 armed survived to horizon where control lost the
village d132 (starv 1=1), 154104 armed lost d144 vs control
d123, villages lost pooled 2 vs 3. The lever trades realm
depth for food exactly where food is scarcest — the
seasoning non-stagers were also thin-pantry villages
(400 / 5,185 kcal at horizon), so a floor high enough to be
safe may exclude the villages that need the tend. That
tension is the next arm's design problem (e.g. pantry-days
floor scaled to roster, or tend only when tribute inflow
covers it), stated here, not solved here.

## Wall numbers (pilot 8 paired, 150d death-aware, SITVERB=0)
- Staged 8/8 both legs (days control 61-141, armed 61-122;
  154106 staged d141 -> d119 armed, the one staging-day
  improvement; all others identical staging day).
- National-ever 8/8 both; national-days 443 -> 477.
- Table-offered 8/8 both; sat/wins 0/8 both (SITVERB=0 pin,
  expected).
- Wave 4 unlocked 8/8 both; wave 5 7/8 both (154102 max
  wave 4 both legs, identical trajectory — zero re-tends
  fired there, a clean no-op seed; 154108 likewise).
- Median survival 149.5 -> 151 gameDays. Villages lost
  3 -> 2. Deaths pooled 799 -> 816; vp 98 -> 111;
  starvation 3 -> 6.
- Trust-short link-days 213 -> 43; seasoned-sub-days
  2,227 -> 2,557; max seasoned subs per seed up on 4/8
  (3->6, 5->7, 4->6, 6->6... 154101/105/106/107).
- Tend calls total 105 -> 125 (villager bonds tick + player
  re-tends; armed re-tends 32, candidates 38, skipped-pantry
  5, skipped-living 0).
- No non-stager on this pilot band either leg — consistent
  with the prereg sizing note (2/16 base rate; staging lift
  was never the primary). The blocker state the census
  named is nonetheless present in staged villages too
  (213 control link-days, mostly post-staging dissolution
  exposure: 154101 alone 100).

## Village assessment
Eight villages all staged a First Court and answered host
both legs; the realm-depth difference is in what happened
after. Control villages carried cold subordinate bonds for
weeks (154101: 100 trust-short link-days, max 3 seasoned —
a realm one cold bond from dissolving; armed: 4 link-days,
max 6 seasoned, re-tending splinter links at age 21-38 as
they cooled, trust 25-37 -> 33-45). Armed villages read as
maintained realms: bonds fed weekly before they drift.
The exception is 154103, where maintaining the realm
starved the fire: six grain sends in ten days while the
pantry thinned, three starvation deaths, village gone a
month earlier than control. Who thrived: 154105 (lost d132
control, survived armed, seasoned-sub-days 337 -> 552).
Who died and why: 154103's people, of food sent to
subordinates. Blank filled: the re-tend verb works and
erases the diagnosed blocker state. Blank documented: at
this pantry floor it is not safe to leave on.

## Sense-test (transcripts read, both legs)
- Re-tending reads like maintenance, not spam: 32 extra
  grain lines over 8 seeds x 150d, each the engine's own
  voice — *"🌾 Haven sends 1,500 kcal of grain to The
  Hungry Road II's fire — not tribute, the other way
  around. Someone's grandmother over there will remember
  who fed her. (Trust +8.)"* Weekly rhythm per link, named
  fires, honest price. No refusal spam (mourning/week
  pre-checks held; refused 0).
- Drift warnings: control 3 (*"⚠️ Emberhold's fire is
  drifting from ours — their speaker doesn't linger at the
  gate the way they used to..."* 154103 d118/d120, 154107
  d132), armed 0 — re-tending keeps trust from crossing
  down through 40, so the warning never needs to fire.
- The misnamed voice persists in BOTH legs: "These bonds
  are young; tend them, keep the trust, and the court will
  come" fires 15x control / 16x armed, including late
  formations (armed 154106 d84/93/99/103, 154107 d65-94)
  where older bonds were already cold. This arm does not
  fix the voice blank (seasoning finding 1 stands); a
  player hearing it in the armed leg is at least already
  doing what it says.

## Instruments / proof / panel / telemetry
- Analyzer `scripts/retend-analyze-20261205.js` over
  `perseed-retend-a/` (16 files) -> `retend-summary.json`
  (bars.go=false, guardStarv=false, all else true).
- Proof `scripts/test-sim-retend-a.js`: PASS 12/12
  pre-corpus, PASS 12/12 post-corpus (off zero-read/no ctx
  writes; armed tends old-cold + window-miss, healthy
  seasoned untouched; cap/floors/priority; analyzer bars
  per clause; live tendLink verb).
- Panel §15: **review_required** (8 paired competent pilot
  seeds, 150d, RETEND declared intervention; compare
  attached `retend-panel-compare.md`, panel.json.gz both
  legs, cases deleted; after-panel first attempt died in a
  VM restart at 6/9 jobs, re-run reused 6 cached cases).
  National access 1.0 = 1.0, table entry/sitting 0 = 0
  (SITVERB=0), community loss 0.375 -> 0.25
  no_material_signal; cost rows regression_watch: player
  deaths/run +0.25, village deaths/run +2.125. Panel =
  instrument, frozen bars = judge; the watch rows
  corroborate the pooled vp/starvation cost already judged
  above, no regression_signal row.
- Telemetry-check vs scale-wall baseline: attempted on
  armed glob — REFUSED recorder-corpus input (exit 2, rows
  carry anchorCommit), as prereg expected. Baseline NOT
  rolled. No LOUD lines produced.

## Metric review
Metrics held and judged as frozen; the extension rule did
its job (starvation +3 at pilot is exactly the spend it
exists to stop). Two notes for the next arm, not re-scores:
(1) trust-short link-days pool is dominated by post-staging
dissolution exposure on staged seeds, not only pre-staging
blockage — a future primary could split pre/post-staging
link-days; here both moved the right way (national-days
+34 corroborates). (2) Starvation pooled count is
single-seed-driven (154103 = all +3); the bar is pooled by
design and a per-seed clause would not have changed the
verdict (154103 alone breaches +2). The floor, not the
metric, is the design variable.

## Convergence state
Killed-at-pilot (guardrail). Scale-onramp staging on this
band 8/8 both legs; axis not converged — sat/wins
unmeasured here by design (SITVERB=0), voice blank open,
re-tend unsafe at this floor.

## Findings for coordinator (goal hidden_files not edited)
1. [open] Re-tend works, floor doesn't: RETEND erased
   trust-short link-days 213->43 and added +330
   seasoned-sub-days at pilot, but starvation 3->6 (all
   154103, 6 tends d46-56 from a thinning pantry) killed
   extension. Next arm needs a roster-scaled pantry-days
   floor or tribute-covered tending, fresh band (do not
   reuse 154101-154108; 154109-154116 remain unnamed —
   confirm seeds were never run, but pilot exposure makes
   the whole band named).
2. [open] Voice misname persists armed (16 young-bonds
   lines incl. late formations); seasoning finding 1
   unchanged. Drift warnings vanish armed (3->0).
3. [open] Post-staging dissolution exposure is the larger
   trust-short pool (154101 control 100 link-days after
   staging d61); realm maintenance, not just court
   formation, is where re-tending pays.

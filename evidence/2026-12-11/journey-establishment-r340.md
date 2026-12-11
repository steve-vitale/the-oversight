# Journey leg ESTABLISHMENT — r340 run note (2026-12-11, Lane A)

## Run
Run id `playtest-loop-20261211T1943Z` (scheduled Fri 2026-12-11 13:45
CST). Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation
read **1** → coordinator writes 1→2 at closeout. Base master
`60f7b555e` (journey crisis r339 evidence). Coordinator pre-flight:
lock created, main tree clean, disk 49%, pull up to date, reap done
(LOUD dirty sibling trees untouched); first register timed out
mid-checkout (partial removed, branch was master tip), re-register
exit 0; heartbeat loop through run. Prereg frozen before pilot:
`evidence/2026-12-11/journey-establishment-r340-prereg.md`, committed
with instruments `69265bccf` before the pilot ran (index clobber on
that commit repaired via ls-tree -r | update-index --add
--index-info, verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 181151–181158** (pilot 181151 first, 35s clean; panel
exit 0). Driver + analyzer are r335 clones verbatim except run/output
names, EVID date, + default seed (diff 5 lines each). Analyzer exit 0,
578 lines. Determinism: 181151 replayed after panel — JSON + convo
**byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 10–11) and at end (9–11);
waves 3–4; standing 25–199; deaths 35–82/seed (panel 490);
pantryEnd 15,632–103,889; 0 jam-days, 32 broken-water dawns (all
181154), 0 stranded runs, **0 arrivals**. No quiet village (min
standing 25). One win-plan store never woke (181158: standing 185,
wave 4, plans none, departures 0).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, EIGHTEENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs. Favor-cancel analyzer fix still unexercised in the wild;
  mechanism carried by proof cancel-press 31/31 re-green.
- **Q2 MOOT-CLOSE: GO — first live exercise in this sequence.** 1
  moot-close panel-wide (181156 d7, favor_forage_return), 0 closing a
  stranded run, **0 reappeared after moot day**. Proof mootclose-r269
  36/36 re-green.
- **Q3 SILENT-ARRIVAL: 0 silent, supply expectation FAILED.** **0
  arrivals on all 8 seeds.** Sequence now 0,0,0,0,9,0,4,0: supply is
  intermittent/variance-driven — four newcomers last band, nobody in
  45 days this band, in villages that were healthy and fat. The ≥1
  expectation keeps discriminating; supply re-opens for the build arm.
- **Q4 GUARDRAILS: FAIL — pantry abundance breach, BASELINE NOT
  ROLLED.** Vs the r335-rolled 72-seed baseline: deaths 61.3/seed vs
  51.3 (+19.4%, bar [35.9, 66.7] ✓), popAlive 10.1 vs 9.3 (+9.0%, bar
  [6.5, 12.1] ✓), pantry MEAN **62,249 vs 38,424 (+62.0%, bar
  [19,212, 57,636] ✗ — above ceiling)**, median 65,568,
  starvationDeaths **0** ✓. Per the frozen roll condition (all four
  within) the band does NOT pool; baseline stays 72 seeds. This is
  the abundance-side breach the r335 metric review named: pantry mean
  near ceiling two bands (+49.4%, +41.0%), now through it. Reads as
  a regime question (villages banking far more than the pooled era),
  not a regression — but the bar binds as written, and no roll.
  Telemetry check flagged 3 LOUD lines (−87/−88/−82% on sums) — the
  documented seed-count artifact (8 files vs 72-seed baseline sums);
  adjudicated on means above.
- **Q5 SPOTTER: GO.** Cumulative 117 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 8/8 (285 benefit plays in 384 bump calls), end-holding 87
  (8/8 >0), **LADDER 8/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 3 — WATCH.** Ming 181151 d11 (the expedition,
  inside Haven), Charlotte 181155 d34 (contest, haven-edge), Jasper
  181158 d35 (the wild, haven-edge). Haven-edge share **2/3** — the
  site question is live again after r335's silent band (counts:
  r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3, r335 0,
  r340 3). No unnamed causes.
- **Q7 SLEEP-RETRY: 72 tried, 72 advanced — 0 non-advances.**
  DAY-DESYNC net drift +10, all attributed, 0 unattributed — GO.
- **Q8 EXILE RATE: 2 — WATCH.** Both moot, both HEARD, 0 UNHEARD, 0
  PRESENT (Oliver + Priya 181157 d14, same case). Counts now 11, 8,
  3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2.
- **Q9 PEOPLE BARS (binding): FAIL 2 of 3.** Double-goodbye **1**
  unambiguous (Isaac 181155: "Alright — I should get back to it." →
  smiling "Come back anytime.", no player line between; bar 0);
  smiling closer on owed grief **0** (bar 0 — PASS; smiling closers
  Morris/Isaac/Enrique, none owed grief); fabricated settled claim
  **2** (Tamika 181151: "Good — what's been happening, settled."
  after a sitting that never said it; Benjamin 181156: "Good — that
  personal stuff, settled." after explicitly refusing to say it —
  bar 0). Same two families as r330+r335; neither r324 exact shape
  recurred. Documented, not fixed in-leg — both families already
  named for Steve/build arm; no new mechanism invented here.
- **Q1b WANT-RAISE: GO.** 88/489 (18.0%; bar ≥10%), zero-raise seeds
  0/8.
- **Q1 FAVORLESS ASK: GO.** 0/88 (0.0%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 6 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 41 sittings, 22 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 236 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 19 bows equipped** (r335: 20).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO on the bar, with a named hole.** Plans seeded 7/8
  (planSeeds 27); partyDepartures 114 on 7/8 seeds; partyFights 492;
  depart beats 112 ≤ departures. **181158's store never woke**
  (standing 185, wave 4, 0 plans/departures/fights) — a healthy
  village with no win-plan at all. **TRIO GAP: 0 trios, 0 quads —
  22nd straight run.** Pairs only.
- **END BAR: GO.** 13/13 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 319 plants panel-wide (r335: 303).
- **VILLAGE BAR: GO.** 8/8 alive at d40; near-collapse read: min
  aliveAt40 **10**, 8/8 seeds ≥5 — no near-collapse this band.
- **QUIET-VILLAGE WATCH: cleared.** Standing 25–199, none at 0.
- **Q10 NEW-CODE WATCHES:** no CAPVOICE, DOORBEAT, DOORFINAL,
  CHARTERVOICE, TRUSTVOICE, summons, or show-end lines in the convo
  corpus; JSON grep finds only the honest door-meet requirement line
  (door sense pass; no door-block sitting this band). No opt-in lever
  lines (W5SEEK/DEEDPARTY/TRADEPEER/TRUSTREMIND/LAUNCHREPEAT absent
  as expected). NV double/triple gesture **0**; question-then-slammed
  closers **0**; teach re-ask loops **0**; subject-dismissal stitches
  **1 variant** (Zoey "Look, forget it. You wanted something?");
  Columbus origin verbatim **0**; parting-after-parting
  (finished-farewell family) **4** beyond Isaac (Morris, Aregash,
  Valentina, Enrique); **meta resume quotes ×7/16 openings** (Tamika,
  Deirdre, Rebecca, Benjamin, Enrique, Alejandra, Naomi — Naomi
  quotes a parting line as the unfinished thread); "Good talk…"
  closer family ×4 sittings.

## Village assessment (plain words)
Eight villages, all standing at day 40 — 10 to 11 souls each, wave
3–4, pantries fat to overflowing (mean through the guardrail ceiling;
nobody starved). Nobody new walked in — not one arrival in eight
villages over 45 days, right after a band that drew four. Three
scholars died, two of them at the haven edge. The death toll ran high
(490: expedition 228, villager combat 224, combat 25, monster 5,
ambush 4, contest/Gavel/wild/expedition-scholar 1 each; 477 monsters,
9 villagers, 4 people). Two villagers were exiled together on day 14
after a moot, warned and heard. Knowledge spreads (spotter 117,
ladder 8/8), parties are still pairs, 22 runs straight. One strong
village (181158, standing 185) never formed a win-plan at all.

## People check — FAIL (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-11/
journey-establishment-r340-peoplecheck.md. Binding bars: Isaac
double-goodbye and Tamika/Benjamin fabricated settled claims breach
(above); smiling-grief-closer bar passes. Beyond the bars:
parting-after-parting ×4, meta resume quotes ×7/16 openings,
subject-dismissal ×1. Model sittings: Jamie 181152 (water ask, dawn
plan kept in the closer), Aregash 181152 (dead-promise debt, "I don't
like owing"), Valentina 181155 (comfort arc, thanks for listening),
Naomi 181158 (grief for Jasper — "not the fire's version. Mine.").
Want-driven sittings read like people; resume-driven openings and
template closers still leak meaning — the engine declares threads
settled that nobody settled.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Fabricated settled claims** (Tamika/Benjamin, third
straight band ×2) — engine declares a thread settled at sitting end
regardless of whether the sitting touched it, even after an explicit
refusal. (2) **Arrivals supply intermittent** — 0,0,0,0,9,0,4,0
across eight bands; healthy fat villages drew nobody this band.
(3) **Pantry abundance regime** — mean through the +50% ceiling;
baseline not rolled; whether banking outran the pooled era or this
band is fat variance is the build/measurement question, not a silent
re-baseline. (4) **Win-plan store never woke** on 181158 (standing
185, wave 4) — why one healthy village forms no plan. (5)
**Finished-farewell family** (Isaac + 4) — r329 Steve-call still open.
(6) **Meta resume quotes** ×7/16 openings. (7) Trio gap 22nd run.
Scholar haven-edge mortality live again (2/3).

## Reachable / fun / winnable
Reachable: yes — contests, exiles, moot-close (first live), win-plan
departures, wave 4 all fire in the d14–40 window; arrivals and
stranded runs did not. Fun: want-driven sittings (Jamie, Aregash,
Valentina, Naomi), fat pantries, and villages that hold together are
the good half; settled-claims nobody earned, double partings,
resume-quote openings, and a world nobody walks into are the leak.
Winnable: not judged on this leg — standing 25–199 by end, none near
national; establishment threats are scholar mortality at the haven
edge and arrivals variance, not food (starvation 0, pantry mean
through the ceiling).

## Metric review
1. **Q4 abundance breach is the regime question arriving:** pantry
   mean +49.4% / +41.0% / now +62.0% vs pooled across three bands —
   pooling each time lifted the ceiling and the mean outran it
   anyway. Bar bound as written; no roll. Next band: if pantry mean
   again exceeds the ceiling, propose a regime re-seed explicitly
   (dated, named) rather than letting repeated non-rolls freeze a
   stale baseline — decision for the next prereg, not this run.
2. **Arrivals expectation keeps discriminating:** 0,0,0,0,9,0,4,0 —
   keep ≥1; supply variance is the finding.
3. **Q2 moot-close finally exercised live** (1 close, 0 reappear) —
   proof test + wild now agree.
4. **Q6 haven-edge co-metric earned its keep:** silent at r335,
   2/3 this band — one clean band did not answer where scholars die.
5. **People bars discriminate shapes, families persist:** r324 exact
   shapes 0 again; settled-claim ×2 third straight band,
   finished-farewell ×5 total, meta resume ×7/16. Bars work;
   families need Steve/build calls, not wider bars.
6. **Win-plan bar passes while a store sleeps:** planSeeds>0 panel-
   wide hid 181158's zero. Propose next band: report seeds-with-plans
   as a named watch (≥7/8 descriptive) so a sleeping store is visible
   without moving the binding bar mid-sequence.
7. **Q1 analyzer fix still unexercised:** 0 stranded eighteenth
   band; proof tests carry it.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer + determinism
replay are the evidence. Telemetry LOUD lines adjudicated above
(seed-count artifact); baseline NOT rolled (Q4 pantry breach, frozen
condition unmet). Commits ready for coordinator merge — "merged
locally, pending ship" is the coordinator's to complete.

# Journey leg ESTABLISHMENT — r335 run note (2026-12-05, Lane A)

## Run
Run id `playtest-20261206T0345Z` (scheduled Sat 2026-12-05 21:45 CST).
Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation read
**1** → write 1→2 at closeout. Base master `33f4eec25`
(sim-riskfall-b evidence). Pre-flight: no lock existed; lock created
2026-12-06T03:43:41Z; main tree clean; disk 51%; pull up to date;
reap skipped (registry lock held by another reaper — no cleanup, not
a failure). First register exec killed by a service/VM restart
(uptime 0 min; no tree/branch/registry entry survived — verified
before retry); write probe OK; register re-run exit 0 (~8.5 min);
heartbeat loop through run. Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r335-prereg.md`, committed
with instruments `f5ce99563` before the pilot ran (index clobber on
that commit repaired via ls-tree -r | update-index --add
--index-info, verified clean).

## Panel
**FRESH band 111151–111158** (pilot 111151 first, 36s clean; panel
exit 0). Driver + analyzer are r330 clones verbatim except
run/output names + default seed (diff 4 lines each). Analyzer exit 0,
594 lines. Determinism: 111151 replayed after panel — JSON + convo
**byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 8–12) and at end (8–12);
waves 3–4; standing 0–120; deaths 46–74/seed (panel 439);
pantryEnd 6,600–142,190; 0 jam-days, 4 broken-water dawns (all
111154), 0 stranded runs, **4 arrivals**. One quiet/sick village
(111155: standing 0, pantry 6,600, four sickness deaths, heal asks
19 of 37 want-raises) — the rest healthy.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, SEVENTEENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs. Favor-cancel analyzer fix still unexercised in the wild;
  mechanism carried by proof cancel-press 31/31 re-green.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
  Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: GO — 0 silent, supply expectation MET.**
  **4 arrivals, all NARRATED-BY-NAME** (Grace/Aki/Katarina 111153
  d35–38; Ella 111155 d44). Sequence now 0,0,0,0,9,0,4: arrivals
  supply is intermittent/variance-driven, not dead and not
  recovered — healthy villages sometimes draw people, sometimes
  nobody for 45 days. Expectation ≥1 keeps earning its keep.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the r330-rolled 64-seed baseline: deaths 54.9/seed vs 50.9
  (+7.9%, bar [35.6, 66.2] ✓), popAlive 10.0 vs 9.2 (+8.7%, bar
  [6.4, 12.0] ✓), pantry MEAN 51,827 vs 36,749 (+41.0%, bar
  [18,375, 55,124] ✓ — near ceiling second straight band), median
  43,216, starvationDeaths **0** ✓. Per the frozen roll condition
  the band pools: baseline now 72 seeds (deaths 3696 / popAlive 669
  / pantryKcal 2,766,537 / starvation 0; means 51.3 / 9.3 /
  38,424), backup `establishment.json.20261205-pre-r335.bak`.
  Telemetry check flagged 3 LOUD lines (−87/−86/−82% on sums) — the
  documented seed-count artifact (8 files vs 64-seed baseline
  sums); adjudicated on means.
- **Q5 SPOTTER: GO.** Cumulative 109 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 7/8 (234 benefit plays in 297 bump calls), end-holding
  109 (8/8 >0), **LADDER 7/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 0 — best band yet.** No scholar died on any
  seed (counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0). Haven-edge share n/a (0/0) — the site question
  is untested this band, not answered.
- **Q7 SLEEP-RETRY: 57 tried, 55 advanced — 2 non-advances** (both
  111151, phase-attributed). DAY-DESYNC net drift +14, attribution
  16/16, 0 unattributed — GO (below the ≥5 unattributed question
  threshold).
- **Q8 EXILE RATE: 6 — WATCH.** All moot, all HEARD, 0 UNHEARD,
  0 PRESENT (Moshe/Quinn/Tariq 111153 d31 one case, same-day
  open+resolve; Honore/Zoe/Opanas 111157 d22). Counts now 11, 8, 3,
  6, 10, 13, 2, 2, 3, 5, 3, 6.
- **Q9 PEOPLE BARS (binding): FAIL 2 of 3.** Double-goodbye **1**
  unambiguous (Sung 111154: closing "Good talking. We'll figure it
  out." → "It's been a while. Glad we circled back to trading
  knowledge." — no player line between; bar 0); smiling closer on
  owed grief **0** (bar 0 — PASS; three smiling "Come back anytime"
  closers, Scott/Tariq/Rachel, none carried owed grief);
  fabricated settled claim **2** (Tariq 111155: "Good — that news,
  settled. Feels better said out loud." after a sitting that never
  said the news; Rachel 111157: "Good — that question, settled."
  after her question was deflected unanswered — bar 0). Same two
  families as r330 (finished-farewell, settled-claim); neither r324
  exact shape recurred. Documented, not fixed in-leg — both
  families already named for Steve/build arm; no new mechanism
  invented here.
- **Q1b WANT-RAISE: GO.** 101/553 (18.3%; bar ≥10%), zero-raise
  seeds 0/8, F5 floor shape absent (thinnest 9.0%, fattest 52.9% —
  the fattest is sick 111155, heal_help 19).
- **Q1 FAVORLESS ASK: GO.** 0/101 (0.0%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 6 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 32 sittings, 20 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 223 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 20 bows equipped** (r330: 15; 111155: 0).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 29); partyDepartures
  131 on 8/8 seeds; partyFights 523; depart beats 120 ≤ departures.
  **TRIO GAP: 0 trios, 0 quads — 21st straight run.** Pairs only.
- **END BAR: GO.** 14/14 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 303 plants panel-wide (r330: 281).
- **VILLAGE BAR: GO.** 8/8 alive at d40; near-collapse read: min
  aliveAt40 **8**, 8/8 seeds ≥5 — no near-collapse this band.
- **QUIET-VILLAGE WATCH: triggered.** 111155 standing 0 at end
  (pantry 6,600, sickness village); other seven standing 25–120.
- **Q10 NEW-CODE WATCHES:** no SITVERB, courtvoice, FLEESTAY,
  STAYVOICE, LAUNCHREPEAT, DOORVOICE, DOORREACT, or TRUSTVOICE
  lines anywhere in the corpus (grep over per-seed JSON + convo:
  zero hits each — door voice absent at 42d as expected; no
  formation-line text captured by these instruments). NV
  double/triple gesture **0**; question-then-slammed-shut closers
  **0**; teach re-ask loops **0**; subject-dismissal stitches **2**
  ("Never mind. You had something to say?" George + Domingo);
  Columbus origin verbatim **0**; parting-after-parting
  (finished-farewell family) **4** beyond Sung (Scott, Fritz,
  David, Penelope — winddown/pick-up-later then mood parting);
  meta resume quotes in openings **×8 of 16** (Fritz, Caleb,
  Esperanza, Tariq, Penelope, Anjali, Luz, Claire quote prior
  narration as spoken history — up from r330 ×3); "Good talk…"
  closer family ×5 sittings; ridge-with-a-view place template
  verbatim ×2 on one seed (Luz opening quote = Claire place line,
  111158). George 111154 is the door-block sense pass: water favor
  honestly blocked ("I'm out on the road, away from Haven — no dawn
  meet while I'm out"), recap accurate, table repeat acknowledged.

## Village assessment (plain words)
Eight villages, all standing at day 40 — 8 to 12 souls each, wave
3–4, pantries mostly fat (mean near the guardrail ceiling again).
Nobody starved, no scholar died — first clean scholar band in the
sequence. People arrived again: four newcomers walked in named, two
villages took them. The death toll ran mid (439: expedition 198,
villager combat 197, combat 30, monster 5, sickness 4, ambush 3,
Focus Group/Gavel 1 each; 425 monsters, 11 villagers, 3 people).
One village was genuinely miserable: 111155 lost four to sickness,
ended with standing 0 and a thin pantry, its people asking for
healing more than anything — and still took Ella in on day 44.
Knowledge spreads (spotter 109, ladder 7/8), parties are still
pairs, 21 runs straight.

## People check — FAIL (sense; all 16 sittings read)
Binding bars: Sung double-goodbye and Tariq/Rachel fabricated
settled claims breach (above); smiling-grief-closer bar passes.
Beyond the bars: parting-after-parting ×4, meta resume quotes ×8/16
openings, subject-dismissal ×2, Valeria's governance want dropped
for a haul favor and never returned to. Model sittings: Penelope
111156 (comforted, breathing again, thanks for listening), Anjali
111156 (Evelyn's burnt piece — grief with a habit attached),
Domingo 111157 (taken-kin pods, promise planted: "If it answers —
you'll tell me?"), George 111154 (honest road-block, accurate
recap). Want-driven sittings read like people; resume-driven
openings and template closers still leak meaning — the engine
declares threads settled that nobody settled.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Fabricated settled claims** (Tariq/Rachel, second
straight band ×2) — engine declares a thread settled at sitting end
regardless of whether the sitting touched it. (2)
**Finished-farewell family** (Sung + 4) — want-close then mood
parting; r329 Steve-call still open (house style vs one-goodbye).
(3) **Meta resume quotes** ×8/16 openings — half of sittings open by
quoting prior narration as if spoken. (4) **Arrivals supply
intermittent** — 0,0,0,0,9,0,4 across seven bands. (5) Trio gap
21st run. Scholar haven-edge mortality untested this band (0
deaths).

## Reachable / fun / winnable
Reachable: yes — contests, exiles, arrivals, win-plan departures,
wave 4 all fire in the d14–40 window; stranded runs did not. Fun:
want-driven sittings (Penelope, Anjali, Domingo, George), newcomers
walking in, and a scholar who finally survives the leg are the good
half; settled-claims nobody earned, double partings, and
resume-quote openings are the leak. Winnable: not judged on this
leg — standing 0–120 by end, none near national; establishment
threats are sickness (111155) and arrivals variance, not food
(starvation 0, pantry mean near ceiling).

## Metric review
1. **Arrivals expectation keeps discriminating:** 0,0,0,0,9,0,4 —
   retiring it after any single band would have hidden the variance.
   Keep ≥1.
2. **Q4 roll executed as frozen:** all four within → pooled 64→72
   seeds. Pantry mean near ceiling second straight band (+41% vs
   pooled); pooling lifts the pooled mean to 38,424, so the ceiling
   rises with it — watch whether abundance keeps outrunning the
   ±50% band; that is a regime question, not a regression.
3. **Q6 zero-death band:** count and site both silent — haven-edge
   co-metric stays; one clean band does not answer where scholars
   die.
4. **People bars discriminate shapes, families persist:** r324 exact
   shapes 0/0 again; settled-claim ×2 and finished-farewell ×5
   total recur across r330+r335. Bars work; families need
   Steve/build calls, not wider bars. Meta resume quotes ×8/16 is
   now frequent enough to name as its own watch next band.
5. **Q1 analyzer fix still unexercised:** 0 stranded seventeenth
   band; proof tests carry it.
6. **Quiet-village watch:** standing-0 trigger correctly singled
   out the sickness village (111155) against seven healthy bands —
   keep.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer +
determinism replay are the evidence. Telemetry LOUD lines
adjudicated above (seed-count artifact), baseline rolled per frozen
condition. Merged locally, pending ship (merge record in closeout
below / memory log).

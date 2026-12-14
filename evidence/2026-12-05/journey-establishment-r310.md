# Journey leg ESTABLISHMENT — r310 run note (2026-12-05, Lane A)

## Run
Run id `playtest-a-20261205T0645Z` (scheduled Sat 2026-12-05 00:45 CST).
Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation read
**1** → write 1→2 at closeout. Base master `95c7da498` (batch-ship
bump over r309 tip). Pre-flight: no lock existed; main-tree status
timed out under load (inconclusive), the 5 ship-bump files
hash-verified worktree == index == HEAD; disk 48%; pull up to date;
reap SKIP (registry lock held). INFRA: first registration killed by a
VM restart mid-checkout (tree present, index empty, no registry
entry) — own incomplete tree removed, re-registered clean (~16 min);
heartbeat loop setsid 600s. Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r310-prereg.md` (also in
goal hidden_files), committed with instruments `92428ad29` before the
pilot ran. Safe-commit index clobber on that commit — repaired via
ls-tree -r | update-index --add, verified clean.

## Panel
**FRESH band 109751–109758** (pilot 109751 first). Coordinator
candidate 109701–109708 REJECTED — already used by r293 deepening;
freshness search scope/result in prereg. Driver + analyzer are r306
clones verbatim except EVID date / default seed / run field / output
names (diff: 5 lines each). Pilot clean; panel exit 0; analyzer
exit 0, 532 lines. Determinism: 109751 replayed after the panel —
JSON + convo **byte-identical**.

All 8 villages alive at d40 (aliveAt40 10–12) and at end (9–11);
waves 3–4; standing 25–199 (every village gained standing — no quiet
village); deaths 31–81/seed (panel 428); pantryEnd 12,876–144,254;
0 jam-days, 0 broken-water dawns, 0 stranded runs, 0 arrivals.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWELFTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs, 0 stranded dawns. Mechanism carried by proof tests, re-green
  on this base: cancel-press 31/31, mootclose-r269 36/36.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
- **Q3 SILENT-ARRIVAL: NO-OPPORTUNITY.** 0 arrivals panel-wide —
  second straight establishment band with zero arrivals (r306 also
  0; r302 had 2, both narrated). Arrival supply is now a two-band
  watch, not a one-band shrug.
- **Q4 GUARDRAILS: NO-GO — pantry high again, starvation breaks
  zero; deaths back inside band. Baseline NOT rolled.** Vs the
  r302-rolled 40-seed baseline: deaths 53.5/seed vs 47.7 (**+12.2%**,
  inside [33.4, 62.0] ✓ — r306's +30.8% marginal miss did not
  repeat), popAlive 10.1 vs 9.2 ✓, pantry MEAN 67,941 vs 34,139
  (**+99.0%**, bar ±50% [17,070, 51,209] — clear miss, median
  60,408), starvationDeaths **1** (bar 0 ✗ — Ezra, the scholar,
  109754 d44, at the haven with 33,299 kcal in the pantry).
  Telemetry check flagged 3 LOUD lines (−78/−78/−60% on sums) — the
  documented seed-count artifact (8 files vs 40-seed baseline sums);
  adjudicated on the means. Per the prereg, the regime-moved verdict
  required BOTH deaths and pantry to miss high again — deaths did
  not, so that verdict does not fire. But pantry has now missed high
  two bands running (+51.8%, then +99.0%) while deaths oscillate
  around the band edge: the pantry baseline, not the death rate, is
  the stale number. Proposal for the next establishment run's metric
  review: deliberate pantry re-seed discussion (Steve-call), not a
  silent pool. This band does not pool (own roll condition failed).
- **Q5 SPOTTER: cumulative GO, LADDER MISS — joint read is
  weakening.** Cumulative 102 (bar ≥20), 8/8 seeds >0, FASTER-ID 8/8
  (194 benefit plays in 273 bump calls), but **LADDER 4/8** (bar
  ≥6/8) and end-holding 56 (6/8 >0), down from r306's 102 (8/8).
  Ladder sequence: 6/8, 6/8, 4/8 (r302), 8/8 (r306), 4/8 (r310) —
  joint judging says knowledge still spreads (cumulative + faster-id
  healthy) but fewer villagers hold 5+ spotter XP at end. Named for
  the build arm; not tuned here.
- **Q6 SCHOLAR DEATHS: 4 — WATCH, at the line** (≤4 watch, ≥5
  investigate). Michelle d35 the wild (109752, last dawn (4,4)
  atHaven, insideHaven=false); Samuel d38 the wild (109755, (4,5),
  atHaven=false); Ursula d44 the wild (109753, (4,4), atHaven=true,
  insideHaven=true); Ezra d44 starvation (109754, (4,4), atHaven,
  insideHaven=false). No unnamed-cause deaths. Up from r306's 1,
  below r302's 7.
- **Q7 SLEEP-RETRY: 77 tried, 76 advanced — 1 non-advance.**
  DAY-DESYNC net drift +8, all attributed, 0 unattributed — GO.
- **Q8 EXILE RATE: 2 — WATCH, batch shape shrunk.** Both on 109757
  d9, one moot: Kwame HEARD, Dwayne PRESENT-at-sentencing, 0
  UNHEARD. Down from r306's 13 (five batch moots); counts now 11, 8,
  3, 6, 10, 13, 2. The batch mechanism still exists (one case, two
  exiles) but this band it did not spend people the village could
  not spare (aliveAt40 10 on that seed).
- **Q1b WANT-RAISE: GO.** 118/547 (21.6%; bar ≥10%), zero-raise
  seeds 0/8.
- **Q1 FAVORLESS ASK: GO.** 1/118 (0.8%; r306 7.1%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 7 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 41 sittings, 28 delivered (2 via deepen arc),
  **0 engaged-unnamed** — r306's first occurrence (Chantal) did not
  recur.
- **COUNTER LABELS: clean.** 212 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 22 bows equipped** (r306: 23).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 27); partyDepartures
  116 on 8/8 seeds; partyFights 470; depart beats 98 on 8/8, beats ≤
  departures. **TRIO GAP: 0 trios, 0 quads — 16th straight run on
  this leg's count.** Pairs only, however much they fight.
- **END BAR: GO.** 12/12 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 318 plants panel-wide (r306: 300).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **QUIET-VILLAGE WATCH: CLEARED.** Standing 25–199 on all 8 seeds.
- **Q9 NEW-CODE WATCHES:** r308 one-goodbye arbitration holds on this
  leg — **double-goodbye 0/16 transcripts** (r307 deepening 73/113,
  r308 raise talks 12/12 pre-fix). No COUNTER_ANSWER-off, courtmail,
  holderlaunch, or defervoice anomaly lines named in the corpus;
  arrivals 0 means court/arrival surfaces went unexercised.

## Village assessment (plain words)
Eight villages, all standing at day 40 with 10–12 people, waves 3–4,
every one gaining standing. They fight in pairs constantly (470
party fights, departures on every seed) and the death toll is
ordinary for this regime now (428 deaths: villager combat 203,
expedition 183, combat 30; sickness 2). The pantry is the outlier:
mean 67,941 kcal, one village at 144,254 — these villages store far
more food than the baseline era did, yet the one starvation death
was a scholar at his own haven with 33k kcal stored. Scholars died
4 times, villagers paid the rest. Exile shrank to a single two-person
moot. Knowledge spreads but thins at the top (ladder 4/8). Nobody
arrived, again. Parties are still pairs — 16 runs straight.

## People check — PASS (5 full transcripts read)
Dante (109751, dockworker) — taken-kin pods dream, promise asked and
given, closing plants the callback ("If it answers — you'll tell
me?"); single goodbye. Angelo (109757, night security) — "Do we
count? Are we trying?" lands; stitch: the day-counting exchange
answers itself twice ("The days need witnesses" then "I count meals,
not days") — same double-answer stitch as r306's Abigail. Mutita
(109757, pottery instructor) — invite accepted with character ("I'm
not carrying your stuff"), kind-list line, comfortable silence,
honest closing. Saul (109754, lifeguard) — grieving Ezra by name
("I dreamed Ezra was still here. Woke up angry at the dream"),
teaching lands, single goodbye. Li (109754, florist) — succession-
aware opener ("You're wearing Ezra's shoes now — want to pick it
up?"), grief held honestly, closing resolves to the fire. Wants are
real, deflections honest, endings resolve or plant. Double-goodbye
0/16 — the r308 fix reads clean here.

## Blank filled / documented
No game change this run. Documented blanks for the build arm, in
order: (1) scholar starvation amid plenty — Ezra d44 at the haven,
pantry 33,299 kcal; policy-vs-engine eating path needs a look, and
it broke the starvation-zero guardrail; (2) pantry guardrail stale —
two consecutive high misses (+51.8%, +99.0%) with deaths back inside
band; deliberate re-seed is a Steve-call, not a silent pool;
(3) spotter ladder thinning — 4/8 with end-holding halved (102→56)
while cumulative stays healthy; (4) zero arrivals, second straight
band; (5) trio gap 16th run; (6) day-count double-answer stitch
recurs (Angelo, cf. r306 Abigail).

## Reachable / fun / winnable
Reachable: yes — contests, exiles, win-plan departures, wave 4 all
fire in the d14–40 window; arrivals did not fire, second band
running. Fun: transcripts read like people, including grief for a
dead scholar carried across the mantle; villages are busy, fed, and
gaining standing. Winnable: not judged on this leg — standing
25–199 by end, none near national; the establishment-leg threats are
villager attrition and a scholar who can starve next to a full
pantry, not scholar combat mortality.

## Metric review
1. **Q4 split verdict:** deaths +12.2% (inside) vs pantry +99.0%
   and starvation 1. The prereg's regime-moved condition (both miss
   high) did not fire, correctly — deaths were band noise in r306.
   Pantry is the moved regime: propose the next establishment prereg
   carry a deliberate pantry re-seed proposal for Steve, with the
   two-band evidence (+51.8%, +99.0%, medians 56,968 / 60,408 vs
   baseline mean 34,139). Bars kept frozen this run; baseline not
   rolled, band not pooled.
2. **LADDER joint judging** did its job again: cumulative GO alone
   would have hidden end-holding halving. Keep joint judging; add
   end-holding ≥6/8 seeds >0 as a named watch (this band exactly
   6/8).
3. **Q8 exile bar** worked: 13 INVESTIGATE → 2 WATCH distinguishes
   batch-spending from ordinary moot justice. Keep ≥11.
4. **Arrivals:** two zero bands make NO-OPPORTUNITY the wrong
   resting state; next prereg should name an arrivals-supply
   expectation (≥1 arrival panel-wide) as a watch with teeth.

## Gate / closeout
No src/js change (driver + analyzer + prereg + this note only).
Proof tests re-green: cancel-press 31/31, mootclose-r269 36/36.
Full gate not run — no game code touched; scripts syntax-checked,
panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact; means are the
signal). Master moved during the panel (lane B succession r306
landed, `2b26e128b`); branch rebased onto it before merge, proofs
re-run. Merged locally, pending ship.

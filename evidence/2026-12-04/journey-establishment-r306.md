# Journey leg ESTABLISHMENT — r306 run note (2026-12-04, Lane A)

## Run
Run id `playtest-loop-20261205T0157Z` (scheduled Fri 2026-12-04 19:45 CST).
Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation read
**1** → write 1→2 at closeout. Base master `5c6b8fd9d` (r305 tip).
Pre-flight: no lock existed, main tree clean, disk 50%, pull up to
date, reap LOUD only on other loops' dirty trees (11/16 active).
Heartbeat loop setsid 600s ticks. Prereg frozen before pilot:
`hidden_files/evidence/2026-12-04/journey-establishment-r306-prereg.md`.

## Panel
**FRESH band 109651–109658** (pilot 109651 first; freshness check in
prereg — zero hits). Driver + analyzer are r302 clones verbatim
except output names/default seed (diff-verified). Pilot clean;
panel exit 0; analyzer exit 0, 613 lines. Determinism: 109651
replayed after the panel — JSON + convo **byte-identical**.

All 8 villages alive at d40 (aliveAt40 8–11) and at end; waves 3–4;
standing 75–199 (every village gained standing — no quiet village);
deaths 28–108/seed (panel 499); pantryEnd 6,700–89,702; 0 jam-days,
0 broken-water dawns, 0 stranded runs, 0 arrivals.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, ELEVENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs, 0 stranded dawns. Mechanism carried by proof tests, re-green
  on this base: cancel-press 31/31, mootclose-r269 36/36.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
- **Q3 SILENT-ARRIVAL: NO-OPPORTUNITY.** 0 arrivals panel-wide
  (r302: 2, both narrated). Nothing silent; nothing arrived either.
- **Q4 GUARDRAILS: NO-GO — two marginal misses, baseline NOT
  rolled.** Vs the r302-rolled 40-seed pooled baseline: deaths
  62.4/seed vs 47.7 (**+30.8%**, bar ±30% — miss by 0.8pt),
  popAlive 9.3 vs 9.2 ✓, pantry MEAN 51,831 vs 34,139 (**+51.8%**,
  bar ±50% — miss by 1.8pt; median 56,968), starvationDeaths **0**
  ✓. Telemetry check flagged 3 LOUD lines (−74/−80/−70% on sums) —
  the documented seed-count artifact (8 files vs 40-seed baseline
  sums); adjudicated on the means above, which are the real signal:
  this band's villages fought far more (partyFights 539 vs r302
  326, departures 106 vs 75), died more, and stored more food.
  First establishment band with TIERSTRIKE default-on; whether the
  deaths rise is tier-strike fix-effect (more tier fights taken) or
  overreach is the build-arm question — this run documents, does
  not tune (combat-play gate). Band does not pool (own roll
  condition failed, per r302 metric review).
- **Q5 SPOTTER: GO, LADDER RECOVERED.** Cumulative 115 (bar ≥20),
  8/8 seeds >0, end-holding 102 (8/8 >0), FASTER-ID 8/8 (283
  benefit plays in 367 bump calls), **LADDER 8/8** (bar ≥6/8;
  r302 4/8 miss after two bands at bar). Judged jointly per r302
  metric review §2: cumulative + end-holding + ladder all healthy —
  the r302 ladder fall-through reads as band noise, not a trend.
- **Q6 SCHOLAR DEATHS: 1 — WATCH, down from r302's 7.** Marta d40
  (the arena), last dawn (4,4) atHaven=true insideHaven=false — the
  same last-dawn shape, but now one death, not the whole panel's
  mortality. No unnamed-cause deaths. The r302 INVESTIGATE does not
  recur on the first TIERSTRIKE default-on band; villager deaths
  rose while scholar deaths fell.
- **Q7 SLEEP-RETRY: 66 tried, 66 advanced — 0 non-advances.**
  DAY-DESYNC net drift +13, all attributed, 0 unattributed — GO.
- **Q8 EXILE RATE: 13 — INVESTIGATE, trend confirmed.** All 13
  HEARD, 0 PRESENT, 0 UNHEARD, all moot-path. The mechanism is
  batching: five moot days exiled 3+3+2+2+3 people at once
  (triples d35/d36/d29, pairs d19/d27). Counts by band: r285: 11,
  r286: 8, r292: 3, r298: 6, r302: 10, r306: 13 — second ≥11 band
  in the arc and the highest yet. Narration is honest every time;
  the question is whether one case should exile a batch, and
  whether villages are spending people they cannot spare (13
  exiles against aliveAt40 8–11). Named for the build arm.
- **Q1b WANT-RAISE: GO.** 98/568 (17.3%; bar ≥10%), zero-raise
  seeds 0/8.
- **Q1 FAVORLESS ASK: GO.** 7/98 (7.1%; r302 3.2%) — up, well
  under the 20% line.
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 3 engine-ended with closing
  beats.
- **WARN-HEED: FINDING.** 48 sittings, 31 delivered, **1
  engaged-unnamed** (seed 109655 d26 Chantal: heed/details pressed
  but no warning delivered; r302: 0). First engaged-unnamed in this
  arc — documented for the build arm, not fixed in-leg.
- **COUNTER LABELS: clean.** 224 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 23 bows equipped** (r302: 21).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 30); partyDepartures
  106 on 8/8 seeds; partyFights 539; depart beats 102 on 8/8,
  beats ≤ departures. **TRIO GAP: 0 trios, 0 quads — 15th straight
  run.** Pairs only, however much they fight.
- **END BAR: GO.** 12/12 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 300 plants panel-wide (r302: 274).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **QUIET-VILLAGE WATCH: CLEARED this band.** Standing 75–199 on
  all 8 seeds; the r292/r298/r302 standing-0 shape did not recur.

## Village assessment (plain words)
Eight villages, all standing at day 40 with 8–11 people, waves 3–4,
and every one of them gained standing — the quiet-village shape is
gone this band. They fight constantly now: 539 party fights,
departures on every seed, and the death toll shows it (499 deaths,
mostly expedition 253 + villager combat 227; starvation 0, sickness
nearly none). The pantry tells the other half: mean 51,831 kcal,
several villages rich — fighting and foraging at this tempo feeds
the village and bleeds it at the same time. Scholars survive (1
death); ordinary villagers pay. Exile has become batch justice:
13 people sent away in five moots, always warned, always heard.
Knowledge is healthy (300 plants, ladder 8/8). Parties are still
pairs, never trios — 15 runs straight.

## People check — PASS (4 full transcripts read)
Abigail (109651, infantry) — resumed belief thread, teaching both
ways, day-counting exchange lands ("The days need witnesses"); one
stitch: a second contradictory answer follows the first ("Why do
you ask? I count meals, not days") after the question already
resolved. Sung (109651, fishing guide) — unfinished-thread opener,
honest weariness, invite accepted, comfortable silence ending.
Marisol (109657, bush pilot) — secret place shown, hands question
answered in character; stitch nit ("Don't laugh yet — Useful").
Jalen (109657, social worker) — asks not to be alone, comfort arc
resolves, invite accepted reluctantly, honest quiet ending. Wants
are real, deflections honest, endings resolve or plant. Nits
documented, not landed: double-answer stitch, compliment stitch.

## Blank filled / documented
No game change this run. Documented blanks for the build arm, in
order: (1) exile batching — 13 exiles in five moots, INVESTIGATE
trend confirmed; (2) deaths/pantry guardrail misses on the first
TIERSTRIKE default-on band — fight tempo up 65%, villager deaths
up, scholar deaths down; (3) WARN-HEED first engaged-unnamed
(Chantal d26, 109655); (4) trio gap 15th run; (5) zero arrivals
panel-wide — arrival supply worth a watch next band.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, win-plan departures, wave 4 all
fire in the d14–40 window; arrivals did not fire this band. Fun:
transcripts read like people; villages are busy, fed, and gaining
standing. Winnable: not judged on this leg — standing 75–199 by
end, none near national; the establishment-leg threats are now
villager attrition and batch exile, not scholar mortality.

## Metric review
1. **Q4 marginal misses:** deaths +30.8% and pantry +51.8% both
   miss by <2pt on the first TIERSTRIKE default-on band. Bars kept
   as frozen — a miss is a miss, baseline not rolled. If the next
   band also misses high on both, the regime has moved and the
   baseline should be re-seeded deliberately, not pooled silently.
2. **LADDER:** 6/8, 6/8, 4/8, 8/8 — joint judging (cumulative +
   end-holding + ladder) worked as r302 proposed; keep it.
3. **Q8 exile bar:** ≥11 INVESTIGATE fired again (13) with the
   batch mechanism named. The metric works; the finding is real
   and now has a shape (one case, many exiles) for the build arm.

## Gate / closeout
No src/js change (driver + analyzer + this note only). Proof tests
re-green: cancel-press 31/31, mootclose-r269 36/36. Full gate not
run — no game code touched; scripts syntax-checked, panel +
analyzer + determinism replay are the evidence. Telemetry LOUD
lines adjudicated above (seed-count artifact; means are the
signal). Merged locally, pending ship.

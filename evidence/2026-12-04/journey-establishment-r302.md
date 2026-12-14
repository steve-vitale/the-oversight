# Journey leg ESTABLISHMENT — r302 run note (2026-12-04, Lane A)

## Run
Run id `playtest-loop-20261204T2100Z` (scheduled Fri 2026-12-04 14:45 CST).
Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation read
**1** → write 1→2 at closeout. Base master `4f74436d0` (r301 tip).
Pre-flight: no lock existed, main tree clean, disk 48%, pull up to
date, reap LOUD only on other loops' dirty trees (10/16 active).
Registration ~10 min under load; heartbeat loop setsid 600s ticks.
Prereg frozen before pilot:
`hidden_files/evidence/2026-12-04/journey-establishment-r302-prereg.md`.

## Panel
**FRESH band 109551–109558** (pilot 109551 first; freshness check in
prereg — 109301/109401/109451/109501/109601/109701/109801 bands all
taken, 109551–109558 zero hits in preregs + journey notes). Driver +
analyzer are r298 clones verbatim except output names/EVID date/
default seed (diff-verified: header comments only). Pilot clean;
panel exit 0; analyzer exit 0, 530 lines. Determinism: 109551
replayed after the panel — JSON + convo **byte-identical**.

All 8 villages alive at d40 (aliveAt40 7–10) and at end d45; waves
3–4; standing 0–165; deaths 25–65/seed (panel 362); pantryEnd
6,885–58,539; 0 jam-days, 0 broken-water dawns, 0 stranded runs.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TENTH BAND: NO-OPPORTUNITY.** 0 stranded runs,
  0 stranded dawns — fourth band running with nothing to close
  (r292/r298/r302 + deepening r299 closed its one in the wild).
  Mechanism carried by proof tests, re-green on this base:
  cancel-press 31/31, mootclose-r269 36/36.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes,
  0 reappearances.
- **Q3 SILENT-ARRIVAL: GO.** 2 arrivals, both NARRATED-BY-NAME,
  0 SILENT.
- **Q4 GUARDRAILS: GO — ALL FOUR PASS, BASELINE ROLLED.** Deaths
  45.3/seed vs pooled 48.3 (−6.2% ✓), popAlive 8.6 vs 9.3 (−7.5% ✓),
  pantry MEAN 25,120 within ±50% of 36,393 ✓ (median 12,342 vs pooled
  31,637, reported only — the pantry distribution is bimodal: three
  seeds under 10k, three over 44k), starvationDeaths **0** ✓ (r298's
  single starvation death did not recur). Telemetry check flagged 3
  LOUD lines (deaths/popAlive/pantry −77/−77/−83% on sums) — the
  documented seed-count artifact (8 files vs 32-seed baseline sums),
  adjudicated not-a-deviation on the means. Baseline rolled to
  r274+r277+r280+r285+r302 pooled, 40 seeds (deaths 1908, popAlive
  367, pantryKcal 1,365,547, starvation 0; means 47.7 / 9.2 /
  34,139). See metric review on why r286/r292/r298 were not pooled.
- **Q5 SPOTTER: GO on the binding bar, LADDER MISS.** Cumulative 117
  (bar ≥20), 8/8 seeds >0, end-holding 50 (8/8 >0), FASTER-ID 8/8
  (212 benefit plays in 290 bump calls, 73%) — but **LADDER 4/8**
  (bar ≥6/8; r292 6/8, r298 6/8, both exactly at bar). Max skill 2.
  The ladder was already at its floor two bands running; this band
  it fell through. Named finding for the build arm: spotter
  knowledge accumulates (cumulative healthy) but fewer villages
  climb the identification ladder to the top rung by d45.
- **Q6 SCHOLAR DEATHS: 7 — INVESTIGATE (bar ≥5).** Ernesto d33 (the
  wild), Gina d37 (the arena), Gianna d42 (the wild), Vy d26 (the
  expedition), Aisha d27 (the wild), Valentina d41 (the arena),
  Chloe d44 (the wild). No unnamed-cause deaths. ALL SEVEN last
  dawned at (4,4) atHaven=true, insideHaven=false — the shape now
  recurs an eighth band, and this time it is the whole panel's
  scholar mortality, not a subset. r298: 3, r292: 2. First
  establishment band with PARTYSTART default-on (companions fight
  from round 1); partyFights 326 vs r298 368, deaths/seed slightly
  DOWN — so the scholar-death rise is not a general lethality rise.
  Whether companions-from-round-1 puts the scholar in more fights
  the scholar personally loses is the build-arm question; this run
  documents, does not tune (combat-play gate).
- **Q7 SLEEP-RETRY: 75 tried, 75 advanced — 0 non-advances** (best
  shape held). DAY-DESYNC net drift +8, 8/8 attributed — GO.
- **Q8 EXILE RATE: WATCH — 10 exiles, one below the 11 investigate
  line.** All 10 HEARD, 0 PRESENT, 0 UNHEARD, all moot-path with
  advance notice. Batches: triple d18 (Franz/Sofia/Luis), triple
  (second seed), pair d22 (Tariq/James), pair d28. Counts by band:
  r285: 11, r286: 8, r292: 3, r298: 6, r302: 10 — the rate is
  climbing back toward the spike; one more ≥11 band makes it a
  trend. The narration is honest every time; the rate is the watch.
- **Q1b WANT-RAISE: GO.** 93/571 (16.3%; bar ≥10%), zero-raise seeds
  0/8. F5 FLOOR shape recurs (thinnest 4.3%, fattest 30.3%).
- **Q1 FAVORLESS ASK: GO.** 3/93 (3.2%; r298 1.3%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 2 engine-ended with closing
  beats.
- **COUNTER LABELS: clean.** 189 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 21 bows equipped** (r298: 20) — recovery holds.
- **WARN-HEED: GO.** 29 sittings, 16 delivered, 0 engaged-unnamed.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 21); partyDepartures
  75 on 7/8 seeds; partyFights 326; depart beats 64 on 6/8, beats ≤
  departures. **TRIO GAP: 0 trios, 0 quads — 14th straight run.**
  PARTYSTART default-on did not change party size, only who fights
  from round 1.
- **END BAR: GO.** 12/12 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 274 plants panel-wide (r298: 262).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **QUIET-VILLAGE WATCH: THIRD BAND.** Seed 109551 ends standing 0
  with activity (33 deaths, wave 3, pantry 7,925 — thin, not idle).
  Activity without standing, same shape as r292/r298. Still open:
  do such villages ever convert?

## Village assessment (plain words)
Eight villages, all standing at day 40, 7–10 people each, waves 3–4
reached, pantries from bare (6,885 kcal — under a day per person at
the end) to comfortable (58,539). People die mostly fighting:
villager combat + expedition = 313 of 362 deaths; sickness only 2,
starvation 0 — the village feeds itself now, it bleeds instead.
Scholars die often (7 deaths across 8 villages) and always after
dawning at the Haven edge; the mantle passes and the village
continues. Knowledge spreads (274 plants known, spotter cumulative
117) but the identification ladder tops out in only half the
villages. Exile is becoming a regular tool of village justice
(10 people sent away, all warned, all heard). Parties go out in
pairs, never trios — 14 runs straight. One village (109551) did
everything except gain standing.

## People check — PASS (4 full transcripts read)
Owen (109551, social worker) — "Just... talk" opener resolves into
teaching Black Walnut, an accepted invite ("Someone should watch
your back. Might as well be me"), honest closing. Hans (109551,
musician) — grief about laughing, gossip that is real village news
(Pit wins, Miguel leaving and returning), recap holds the thread.
Ustyna (109558, radio DJ) — hidden-injury secret, a walk aborted by
fresh tracks, promise kept, teaching lands; one stitch nit
("Thanks. ...Thanks for saying that. — or so they tell me").
Vasyl (109558, infantry) — resumed personal thread, honest invite
refusal ("Ask me when the work's done"), comfortable silence ending.
Wants are real, deflections honest, endings resolve or plant. Nits
documented, not landed: double closing thanks, the "or so they tell
me" stitch.

## Blank filled / documented
No game change this run. Documented blanks for the build arm, in
order: (1) scholar mortality 7/panel with the (4,4) last-dawn shape
on every death — investigate whether PARTYSTART default-on exposes
the scholar personally; (2) LADDER 4/8 after two bands exactly at
bar; (3) exile rate 10, one below investigate, climbing; (4) trio
gap 14th run; (5) quiet-village standing conversion, third band.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, arrivals, win-plan departures,
wave 4 all fire in the d14–40 window. Fun: the transcripts read
like people; the village bleeds but feeds itself. Winnable: not
judged on this leg — standing 0–165 by d45, no village near
national; the scholar-death rate is the establishment-leg threat
to any longer arc.

## Metric review
1. **Baseline roll scope (prereg flaw, corrected in execution):**
   the r298 prereg's roll label assumed r286+r292+r298 would be
   pooled (56 seeds). They never were — r298's roll was blocked by
   its starvation death. Pooling them now would import that death
   into a zero-starvation baseline and silently move the bar.
   Rolled r302 only (40 seeds), labeled honestly. Proposal for
   future preregs: a band pools only if its own roll condition
   passed.
2. **LADDER bar:** 6/8, 6/8, 4/8 — the bar sits at the regime's
   center, so it flips on band noise. Keep the bar (it caught a
   real fall-through) but judge the next band against cumulative +
   end-holding jointly before calling it a trend.
3. **Q6 threshold:** ≥5 investigate fired for the first time in
   this arc (2, 3, 7). The metric works; the finding is real.

## Gate / closeout
No src/js change (driver + analyzer + this note only). Proof tests
re-green: cancel-press 31/31, mootclose-r269 36/36. Full gate not
run — no game code touched; scripts syntax-checked, panel +
analyzer + determinism replay are the evidence.

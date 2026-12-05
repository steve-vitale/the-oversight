# Journey leg ESTABLISHMENT — r315 run note (2026-12-05, Lane A)

## Run
Run id `journey-establishment-20261205T1130Z-r315` (scheduled Sat
2026-12-05 04:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 1→2 at closeout. Base master
`d68b96af5` (sim-sitflip-a SITVERB default ON over landing r314).
Pre-flight: no lock existed; lock created 2026-12-05T11:29:15Z; main
tree clean (completed status, empty); disk 48%; pull already up to
date; reap SKIP (registry lock held). Worktree registered
(register-exit 0, ~7 min under load), heartbeat at registration +
setsid 600s loop + manual heartbeats. Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r315-prereg.md` (also in
goal hidden_files), committed with instruments `d1f6ed738` before the
pilot ran. Safe-commit index clobber on that commit — repaired via
ls-tree -r | update-index --add, hash-verified clean.

## Panel
**FRESH band 110051–110058** (pilot 110051 first; 109851–858 and
109951–958 rejected — used r303/r312; freshness scope in prereg).
Driver + analyzer are r310 clones verbatim except run/output names +
default seed (diff: 4 lines each). Pilot clean; panel exit 0;
analyzer exit 0, 594 lines. Determinism: 110051 replayed after the
panel — JSON + convo **byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 9–11) and at end (9–11);
waves 3–4; standing 25–175 (every village gained standing);
deaths 48–78/seed (panel 502); pantryEnd 22,902–112,008;
0 jam-days, 6 broken-water dawns (all 110056), 1 stranded run,
0 arrivals.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, THIRTEENTH BAND: NO-GO — first opportunity in
  bands, closed late.** 1 stranded run: Nina's water_haul (110056),
  bearer Eric died d35, first stranded d36, stranded dawns d36–d39
  (4). The cancel press DID fire — first Nina sitting after
  stranding was d39, urgentFavorEnd=true, picks=[dlg:favor_cancel],
  result favor-cancel, and strandedLog stops after d39 (ledger state
  broken, jointLedgerEnd stranded=false). Analyzer prints
  STRANDED-OPEN/"still open at end" because endLog carries no close
  entry for a favor-cancel close — instrument wording, corrected
  here from the per-seed JSON. Close landed 3 dawns after first
  stranding, outside the frozen ≤2 bar: NO-GO stands, no re-score.
  Attribution: engine offers the cancel first in any Nina sitting
  (r280 menu priority + r286 any-want, proof cancel-press 31/31
  re-green); the delay is sit rotation — no Nina sitting d36–d38 —
  plus no proactive surface telling the successor Nina's run is
  stranded awaiting its end. Documented blank #1 below.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
  Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: 0 SILENT, but SUPPLY FINDING.** 0 arrivals
  panel-wide — third straight zero band (r306 0, r310 0; r302 had 2,
  both narrated). The r310 metric-review watch adopted in the prereg
  (≥1 arrival panel-wide) MISSED. Arrivals supply is now a named
  finding for the build arm, not a watch.
- **Q4 GUARDRAILS: NO-GO — deaths marginal high, pantry third high
  miss, starvation clean. Baseline NOT rolled.** Vs the r302-rolled
  40-seed baseline: deaths 62.8/seed vs 47.7 (**+31.6%**, bar
  [33.4, 62.0] — marginal miss, 0.8/seed over), popAlive 9.9 vs 9.2
  ✓, pantry MEAN 54,614 vs 34,139 (**+60.0%**, bar [17,070, 51,209],
  median 54,130 — third straight high miss: +51.8%, +99.0%, +60.0%),
  starvationDeaths **0** ✓ (r310's starvation-amid-plenty did not
  recur). Telemetry check flagged 3 LOUD lines (−74/−78/−68% on
  sums) — the documented seed-count artifact (8 files vs 40-seed
  baseline sums); adjudicated on the means. Per prereg, the
  deliberate pantry re-seed proposal now escalates to Steve with
  three-band evidence; no silent pool, band does not pool.
- **Q5 SPOTTER: cumulative GO, LADDER MISS again — joint read still
  weakening at the top.** Cumulative 130 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 7/8 (257 benefit plays in 324 bump calls), end-holding
  69 (7/8 >0 — adopted watch ≥6/8 PASSES, up from r310's 56), but
  **LADDER 5/8** (bar ≥6/8). Ladder sequence: 6/8, 6/8, 4/8, 8/8,
  4/8, 5/8. Knowledge spreads and is held; fewer villages put a
  villager over 5+ spotter XP. Named for the build arm; not tuned.
- **Q6 SCHOLAR DEATHS: 7 — INVESTIGATE** (≤4 watch, ≥5 investigate).
  Madison d31 the wild (110051, (4,4) atHaven, insideHaven=false);
  Hermann d38 the wild (110051, same shape); Regina d39 sickness
  (110053, (4,4) atHaven, inside=false); Natalia d8 the wild (110055,
  (4,4) atHaven, inside=false); Shannon d34 sickness (110055, (4,5),
  atHaven=false); Eric d35 the wild (110056, (6,4), atHaven=false —
  the stranded run's bearer); Dakota d42 lockjaw (110058, (4,4)
  atHaven, inside=false). No unnamed-cause deaths, no starvation.
  Counts: r302 7, r306 1, r310 4, r315 7 — scholar mortality is
  oscillating at investigate level, mostly the wild at the haven
  edge (insideHaven=false on 5/7).
- **Q7 SLEEP-RETRY: 72 tried, 70 advanced — 2 non-advances**, both
  "Not in the middle of a fight" (110055 d21, 110056 d32), attributed.
  DAY-DESYNC net drift +1/seed, all attributed — GO.
- **Q8 EXILE RATE: 2 — WATCH, batch shape stays shrunk.** Both on
  110052 d14, one moot: Lena HEARD, Reagan HEARD, 0 UNHEARD,
  0 PRESENT. Counts now 11, 8, 3, 6, 10, 13, 2, 2.
- **Q1b WANT-RAISE: GO.** 99/578 (17.1%; bar ≥10%), zero-raise
  seeds 0/8. F5 floor shape recurs (thinnest 3.9% 110058, fattest
  37.7%) — reported, as before.
- **Q1 FAVORLESS ASK: GO.** 2/99 (2.0%; r310 0.8%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 2 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 28 sittings, 11 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 237 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 22 bows equipped** (r310: 22).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 29); partyDepartures
  129 on 8/8 seeds; partyFights 551; depart beats 126 ≤ departures.
  **TRIO GAP: 0 trios, 0 quads — 17th straight run on this leg's
  count.** Pairs only, however much they fight.
- **END BAR: GO.** 6/6 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 350 plants panel-wide (r310: 318).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **QUIET-VILLAGE WATCH: CLEARED.** Standing 25–175 on all 8 seeds.
- **Q9 NEW-CODE WATCHES:** no SITVERB, courtvoice, FLEESTAY, or
  LEADSHIELD lines anywhere in the corpus (grep over per-seed JSON +
  convo: zero hits each) — env-gated OFF levers stayed off, SITVERB
  never surfaced at establishment standing, court-silence voice
  unexercised (no court wait on this leg). Double-goodbye 0 in
  transcripts read; closer arbitration holds.

## Village assessment (plain words)
Eight villages, all standing at day 40 with 9–11 people, waves 3–4,
every one gaining standing (25–175). They fight in pairs constantly
(551 party fights, departures on every seed) and the death toll ran
hot this band (502 deaths: expedition 244, villager combat 224,
combat 19; sickness/lockjaw/wounds 5; the wild took 4 scholars).
Scholars died 7 times — the investigate line — mostly to the wild
at the haven edge, never starving: the pantry mean (54,614) is the
third straight band far above the baseline era, and this time nobody
starved next to it. One broken water run outlived its bearer and
waited three dawns for its ending because nobody sat with Nina.
Exile stayed shrunk (one two-person moot). Knowledge spreads and is
held (end-holding recovered to 69) but the ladder thins (5/8).
Nobody arrived, third band running. Parties are still pairs — 17
runs straight.

## People check — PASS (6 full transcripts read)
Madison (110056, veterinarian) — grief thread carried honestly
("We still owe grief a proper ending"), trap-line quiet, Columbus
line lands, single closing. Aisling (110056, exterminator) — anger
theory tested, ginseng teaching lands, invite accepted with
character ("Someone should watch your back. Might as well be me").
Gertrude (110052, zookeeper) — taken-kin pods want, promise asked
and given, callback planted ("If it answers — you'll tell me?");
stitch: day-count double-answer recurs verbatim ("The days need
witnesses" then "I count meals, not days" — r306 Abigail, r310
Angelo, now Gertrude; third band). Milton (110052, plumber) —
memory opener, making-do circularity with character, engine close
with closing beat. Jerome (110057, wild food forager) — water-run
want named with deadline, honest requirements answer, table talk
aware of repetition ("You asked me that before. It's a different
question now"), secret place shared. Logan (110057, interpreter) —
mid-thought thread resumed by name, comfortable silence, single
closing. Kai (110051, barber) — cut want, honest adjacency
requirement, promise thanked. Wants are real, deflections honest,
endings resolve or plant. No double-goodbye.

## Blank filled / documented
No game change this run. Documented blanks for the build arm, in
order: (1) stranded-run successor surface — Nina's broken water run
waited d36–d39 because the only close surface is sitting with Nina
and nothing tells the successor she is waiting; a dawn voice naming
the stranded partner (perception-honest: the successor inherits the
ledger) would close the ≤2-dawn bar in the wild; analyzer
STRANDED-OPEN wording also misreports a favor-cancel close as still
open (endLog carries no entry) — instrument fix owed. (2) Arrivals
supply — 0 arrivals three straight establishment bands; supply-side
look owed, not another watch. (3) Scholar deaths 7 INVESTIGATE,
5/7 atHaven-but-not-inside — haven-edge wild mortality shape.
(4) Pantry guardrail stale — three consecutive high misses
(+51.8%, +99.0%, +60.0%; medians 56,968 / 60,408 / 54,130 vs
baseline mean 34,139); deliberate re-seed is a Steve-call, escalated
with three-band evidence, not a silent pool. (5) Spotter ladder
5/8 with end-holding recovered — top-end thinning only. (6) Trio
gap 17th run. (7) Day-count double-answer stitch, third band.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, win-plan departures, wave 4, and
finally a stranded run all fire in the d14–40 window; arrivals did
not fire, third band running. Fun: transcripts read like people,
including grief carried across sittings and a table conversation
that knows it is a repeat; villages are busy, fed, and gaining
standing. Winnable: not judged on this leg — standing 25–175 by
end, none near national; the establishment-leg threats are scholar
mortality at the haven edge and villager attrition, not food.

## Metric review
1. **Q1 bar vs sit rotation:** the ≤2-dawn bar measures driver sit
   rotation as much as engine closeability — the press fired at the
   first Nina sitting. Bar kept frozen (NO-GO recorded); proposal
   for next prereg: report dawns-to-first-sitting-with-partner
   alongside dawns-to-close, so a future NO-GO attributes itself.
   Analyzer STRANDED-OPEN must learn favor-cancel closes (wedgeSits
   result favor-cancel + strandedLog stop) before the next band.
2. **Q4 pantry:** third high miss with deaths oscillating around
   the band edge (+30.8% / +12.2% / +31.6%) — pantry regime has
   moved, deaths are band-edge noise. Re-seed proposal escalated
   to Steve; bars unchanged until he rules.
3. **Arrivals watch had teeth and bit:** ≥1 expectation missed
   third band — correctly promoted from watch to supply finding.
   Keep the expectation in the next prereg so recovery is visible.
4. **LADDER joint judging** again: end-holding watch passed (7/8)
   while ladder missed (5/8) — the two numbers separate holding
   from topping. Keep both.
5. **Q6 scholar deaths** oscillate 7/1/4/7 across r302–r315; the
   investigate line fires every other band. Proposal: next prereg
   carries haven-edge shape (atHaven && !insideHaven share) as the
   named sub-metric so the investigation has a target.

## Gate / closeout
No src/js change (driver + analyzer + prereg + this note only).
Proof tests re-green: cancel-press 31/31, mootclose-r269 36/36.
Full gate not run — no game code touched; scripts syntax-checked,
panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact; means are the
signal), baseline not rolled. Merged locally, pending ship (merge
record in closeout below / memory log).

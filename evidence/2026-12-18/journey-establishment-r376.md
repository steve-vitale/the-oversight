# Journey leg ESTABLISHMENT — r376 run note (2026-12-18, Lane A)

## Run
Run id `playtest-20261219T0045Z-establishment` (scheduled Fri
2026-12-18 18:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`460bfd4d0`. Pre-flight: lock created (none before), disk 55%,
main-tree status empty (completed), pull up to date, reap timed out
at 120s under sibling load (noted, not forced). Registration: first
attempt timed out mid-checkout (partial removed, no registry entry);
second completed after ~44 min writing ~30GB of evidence at load
avg ~26; heartbeat loop running. Prereg frozen before pilot:
`evidence/2026-12-18/journey-establishment-r376-prereg.md`, committed
with instruments `efe6743b7` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 277101–277108** (each seed git-grep checked over
evidence/**/*.md + scripts/*.js: all free; hidden-files md grep
clean). Pilot 277101 first, exit 0; panel exit 0. Driver + analyzer
are r372 clones verbatim except run/output names + default seed
(diff-verified); opt-in env vars explicitly unset. Analyzer exit 0,
535 lines. Determinism: 277101 replayed after panel — JSON + convo
**byte-identical**.

All eight villages alive at end (8–12 souls; wave 4 on five seeds,
wave 3 on three; standing 0–199, two at the 199 pin); no collapse,
no jam-days, no broken-water dawns. Deaths 31–75/seed (panel 433);
pantryEnd 10,198–74,361; 0 stranded runs; **0 arrivals**; 0 exiles,
0 fled.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-SIXTH BAND: NO-OPPORTUNITY.** 0
  stranded runs, 0 stranded dawns. Mechanism carried by the
  cancel-press proof (31/31 re-green).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared,
  0 exiles. Proof mootclose 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  FAILED.** **0 arrivals** panel-wide. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0,0,1,0,0 — second straight zero, failed
  4 of the last 5 bands; in-window arrival still unproven. The
  supply-side look is owed, not another band of watching.
- **Q4 GUARDRAILS: GO — BASELINE ROLLED to 96 seeds.** Vs the
  88-seed baseline: deaths **54.1/seed vs 51.5 (+5.1%, bar
  [36.0, 66.9] ✓; hot-seed share top-2 = 139/433 = 32.1%)**,
  popAlive **10.0 vs 9.5 (+5.3%, bar [6.6, 12.3] ✓)**, pantry MEAN
  **44,991 vs 38,836 (+15.8%, bar [19,418, 58,254] ✓)**, median
  47,161, starvation **0 ✓**. All four within band — first roll
  since r362; pooled means now deaths 51.7 / popAlive 9.5 / pantry
  39,348. Pantry did not breach a second straight band, so the
  r372 regime re-seed proposal is **not triggered**. Telemetry
  check flagged 3 LOUD lines (−90/−90/−89% on sums) — the
  documented seed-count artifact (8 files vs 88-seed sums);
  adjudicated on means above.
- **Q5 SPOTTER: GO.** Cumulative 109 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 7/8 (198 benefit plays in 253 bump calls), end-holding
  73 (8/8 >0), **LADDER 6/8** (bar ≥6/8 — at the bar, down from
  7/8; 277105 and 277108 have no villager at 5+ spotter XP).
- **Q6 SCHOLAR DEATHS: 4 — WATCH, at the limit.** Carmela d28 a
  stranger (277101, off-haven), Kevin d8 the wild (277104,
  atHaven edge), Luigi d20 sickness (277104, atHaven edge), Logan
  d35 the arena (277105, atHaven edge). 3/4 haven-edge, one stranger
  kill, no unnamed causes. Counts: r302 7, r306 1, r310 4, r315 7,
  r320 5, r324 8, r330 3, r335 0, r340 3, r345 5, r349 3, r353 5,
  r358 2, r362 4, r367 2, r372 3, r376 4.
- **Q7 SLEEP-RETRY: 85 tried, 81 advanced — 4 non-advances.**
  DAY-DESYNC net drift +9, 11 attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 0 — WATCH.** No exiles, no fled. One village
  (277102) voiced the freeloader warning twice (d13 fire-talk, d17
  Pablo corners the scholar) and nobody was exiled. Counts now
  11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0, 2, 0, 0.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3.** Double-goodbye **0**
  (finished-farewell family **+3**, down from +5); **warm closer on
  owed grief 0** (no burial sitting sampled; Dorothy's shaking
  hands settle properly); fabricated settled claim **0**. Meta
  resume quotes **×8/16 openings — back up from ×5/16**; the r372
  drop did not hold.
- **Q1b WANT-RAISE: GO.** 64/554 (11.6%; bar ≥10%), zero-raise
  seeds 0/8. F5 shape recurs (thinnest 4.0%, fattest 16.0%).
- **Q1 FAVORLESS ASK: GO.** 0/64 (0.0%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 2 engine-ended with closing
  beats.
- **WARN-HEED: GO — 0 engaged-unnamed.** 30 warn_you sittings, 13
  delivered. Descriptive unsaid-warning repeats: Victor 277106 ×4
  (one delivered anyway), Dmitri 277104 ×4, Nora 277102 ×3, Yuki
  277104 ×3 — the Emma shape is now a panel-wide habit, not one
  villager.
- **COUNTER LABELS: clean.** 210 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 24 bows equipped** (r372: 22) — reported only; one
  village (277104) equips none.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO on the bar, quiet-village watch TRIGGERED (one).**
  Plans seeded 8/8 (planSeeds 24); partyDepartures 103 on **7/8
  seeds**, distribution **0,9,9,12,13,14,14,32** (r372:
  0,0,3,4,6,10,19,21); partyFights 442; depart beats 102 ≤
  departures. Seeds-with-plans watch (≥7/8): **8/8 — met**. But
  **277103 seeds a plan (Luis:party) and never departs once** (0
  departures, 0 fights, standing 75, wave 3, leanest pantry
  10,198). **TRIO GAP: 0 trios, 0 quads — 30th straight run.**
  Pairs only.
- **END BAR: GO.** 15/15 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 290 plants panel-wide (r372: 250).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥6 by the field (min 8,
  277104), and all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: triggered, narrower.** One zero-departure
  village (277103, above; r372 had two). Standing runs 0–199: two
  villages at the 199 pin (277101, 277102), five at wave 4 — but
  **277108 ends at standing 0** despite 12 departures and 56 party
  fights (wave 3, 10 souls, pantry 22,037): an active village the
  standing ladder never credited. Three villages still wave 3.
- **Q10 NEW-CODE WATCHES:** no opt-in lever lines
  (ASKSWEEP/ASKGATE/OPINIONWARM/HEALHANDS/CAPDAMP/etc.) in convo
  or JSON grep — no wiring surprise. Naming-voter ghost: no gone
  proposer observed in sample. NV fluent-English correction 0 (no
  NV sitting sampled); table-opener orphan 0 in sample. Role menu
  ×0; NV double/triple gesture **0**; teach re-ask loops **0**;
  question-then-closer unanswered **×1** (Kennedy); subject-
  dismissal stitches **×2**; Columbus **×2 sittings**; table line
  **×1** (Sanjay 277103, "the table's coming"); self-name template
  **×0**; gossip template ×3 lines in 3 sittings; "Good talk…"
  closer **×3**; **meta resume quotes ×8/16 openings**.

## Village assessment (plain words)
Eight villages standing at day 40 — 8 to 12 souls, five at wave 4,
two pinned at standing 199. Nobody collapsed; nobody starved;
nobody walked in; nobody was exiled or fled. Four scholars died
(stranger, wild, sickness, arena — three at the haven edge).
Pantries are back inside the guardrail (mean 44,991) after last
band's overshoot, so the pooled baseline finally rolls. Knowledge
spreads (spotter 109, codex 290) but the ladder thinned to exactly
its bar. The two sore spots are familiar: one village with a plan
that never leaves home (277103), and one busy village the standing
ladder scored at zero (277108). Parties are still pairs, 30 runs
straight.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-18/
journey-establishment-r376-peoplecheck.md. Dorothy's fear settling,
Luis's Columbus dream ("I believe neither"), Logan on slow trust,
and Susan wanting to name the place are the good half. The leak:
half the openings (×8/16) announce their own resume mechanics —
"We never finished talking about…" — before the person speaks;
the r372 improvement was variance, not a fix.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Arrivals supply 0 again** — sequence …1,0,0, failed
4 of last 5; supply-side look owed. (2) **Meta resume ×8/16** —
half of sittings open by narrating the conversation system.
(3) **Quiet village 277103** — plan seeded, zero departures, zero
fights, leanest pantry; seekflip defaults still don't launch every
village. (4) **Standing-0 active village 277108** — 12 departures,
56 fights, standing 0 at end. (5) **Unsaid warnings as habit** —
Victor/Dmitri ×4, Nora/Yuki ×3 warn_you sittings ending before
engagement. (6) Trio gap 30th run. Cleared this band: pantry
guardrail (mean back inside, baseline rolled to 96), finished-
farewell (+3, down), quiet villages two→one.

## Reachable / fun / winnable
Reachable: yes — mourning-adjacent fear, dreams, trust, naming,
teach and gossip sittings all fire in the d14–40 window; arrivals
do not. Fun: comfort that lands and people with inner lives are
the good half; resume-mechanics openings and villages that never
leave home are the leak. Winnable: not judged on this leg —
standing 0–199 by end (two at the 199 pin, three villages still
wave 3), none near national; the establishment threats are absent
arrivals, quiet/zero-standing villages, and scholar deaths at the
haven edge, not starvation.

## Metric review
1. **Q4 rolled at last.** All four guardrails inside vs the
   88-seed baseline; pooled to 96 (deaths 51.7 / popAlive 9.5 /
   pantry 39,348). The r372 same-side re-seed trigger did not
   fire — pantry came back inside on its own. Bars for next band
   vs 96-seed means: deaths [36.2, 67.2], popAlive [6.7, 12.4],
   pantry mean [19,674, 59,022], starvation 0.
2. **Hot-seed share:** 32.1% — deaths mean comfortably inside.
3. **Departures distribution (adopted r372 §3):** 0,9,9,12,13,14,
   14,32 — bimodal quiet-village shape visible in one line; keep.
4. **Arrivals expectation:** ≥1 kept; 0 again. Four failures in
   five bands is a supply finding, not a watch item.
5. **Want-raise:** 11.6%, bar met; F5 thin/fat (4.0% / 16.0%)
   persists descriptively.
6. **People bars:** meta resume ×8/16 reverses r372's ×5 — treat
   the surface as unmoved until a fix lands; finished-farewell
   +3 improving.
7. **Scholar deaths 4 — WATCH at the limit:** 3/4 haven-edge
   (atHaven, not inside) is the recurring shape; ≥5 next band is
   INVESTIGATE by the frozen bar.
8. **LADDER 6/8 at the bar:** spotter knowledge is concentrating
   in fewer villages (277108 cumulative 2); watch, bar unchanged.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; means
all inside); baseline ROLLED to 96 seeds (backup
establishment.json.20261218-pre-r376.bak). Commits ready for
coordinator merge — "merged locally, pending ship" is the
coordinator's to complete.

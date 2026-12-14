# Journey leg ESTABLISHMENT — r367 run note (2026-12-12, Lane A)

## Run
Run id `playtest-20261212T2345Z-establishment-r367` (scheduled Sat
2026-12-12 17:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`5d2540e12`. Pre-flight: lock created (none before), disk 56%,
main-tree status empty (completed), pull up to date, reap run (10/16
active; sibling dirty trees named, untouched). Registration ~3.5 min.
Heartbeat through run. Prereg frozen before pilot:
`evidence/2026-12-12/journey-establishment-r367-prereg.md`, committed
with instruments `43576db24` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 252101–252108** (git grep over evidence/**/*.md +
scripts/*.js: no 25210x; hidden-files md grep clean). Pilot 252101
first, exit 0; panel exit 0. Driver + analyzer are r362 clones
verbatim except run/output names + default seed (diff-verified).
Analyzer exit 0, 634 lines. Determinism: 252101 replayed after
panel — JSON + convo **byte-identical**.

All eight villages alive at end (8–12 souls, all wave 4, standing
100–199, two at the 199 pin); no collapse, no jam-days, broken-water
dawns 3 (252108). Deaths 52–98/seed (panel 538); pantryEnd
15,515–98,353; 1 stranded run (closed); **1 arrival** (Deirdre d45,
252102, descriptive); 2 exiles (252104, both HEARD).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-FOURTH BAND: GO (at the bar).** 1
  stranded run: Naran's forage_help (252106), bearer Kathleen killed
  by a stranger d28, first stranded dawn d29 (lag 1 dawn), end
  attempts d29/d30 blocked ("Finish the current event before
  foraging together."), closed d31 — 2 dawns, exactly the bar. The
  two blocked dawns are the named blank: the close mechanism waited
  on an unrelated event twice.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared
  (2 exiles, neither moot-closed a stranded run). Proof mootclose
  36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  MET.** **1 arrival** (Deirdre d45, NARRATED-DESCRIPTIVE "Haven
  grows by one"). Sequence now 0,0,0,0,9,0,4,0,3,7,4,0,0,1 — the
  two-band zero streak breaks, though the arrival lands in the tail
  past d40, not the establishment window proper.
- **Q4 GUARDRAILS: FAIL — deaths mean over the bar, BASELINE NOT
  ROLLED.** Vs the 88-seed baseline: deaths **67.3/seed vs 51.5
  (+30.6%, bar [36.0, 66.9] ✗ — over by 0.4/seed)**, popAlive 10.4
  vs 9.5 (+9.5%, bar [6.6, 12.3] ✓), pantry MEAN **49,992 vs 38,836
  (+28.7%, bar [19,418, 58,254] ✓)**, median 51,680, starvation
  **0 ✓**. Deaths creep continues: r358 band 45.6ish, r362 56.8,
  r367 67.3 — driven by two hot seeds (252107: 98, 252106: 84; rest
  52–63). Frozen roll condition not met; baseline stays 88 seeds.
  Telemetry check flagged 3 LOUD lines (−88/−90/−88% on sums) — the
  documented seed-count artifact (8 files vs 88-seed sums);
  adjudicated on means above, where deaths genuinely fail.
- **Q5 SPOTTER: GO.** Cumulative 128 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 8/8 (254 benefit plays in 332 bump calls), end-holding
  106 (8/8 >0), **LADDER 7/8** (bar ≥6/8 ✓).
- **Q6 SCHOLAR DEATHS: 2 — WATCH (low).** Salvatore d39 the night
  (252102, atHaven edge), Kathleen d28 a stranger (252106, wild
  edge (2,0)). Stranger kills 1; no unnamed causes. Counts: r302 7,
  r306 1, r310 4, r315 7, r320 5, r324 8, r330 3, r335 0, r340 3,
  r345 5, r349 3, r353 5, r358 2, r362 4, r367 2.
- **Q7 SLEEP-RETRY: 100 tried, 99 advanced — 1 non-advance.**
  DAY-DESYNC net drift +13, 13 attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 2 — WATCH.** Both on 252104, both HEARD (advance
  notice), 0 UNHEARD. Counts now 11, 8, 3, 6, 10, 13, 2, 2, 3, 5,
  3, 6, 2, 2, 2, 3, 0, 0, 2.
- **Q9 PEOPLE BARS (binding): PASS 2 of 3 — third-straight full
  pass ends.** Double-goodbye **0** (finished-farewell family **+2**,
  down from +6); **warm closer on owed grief 1** (Courtney 252103:
  opening owes grief a proper ending, sitting never touches it,
  closes "Good talk. I feel like I know you a little better now.");
  fabricated settled claim **0**. Meta resume quotes **×10/16
  openings — worse again** (r353/r358 ×5, r362 ×8).
- **Q1b WANT-RAISE: GO.** 62/588 (10.5%; bar ≥10%), zero-raise
  seeds 0/8. F5 floor shape recurs (thinnest 5.1%, fattest 24.0%).
- **Q1 FAVORLESS ASK: GO.** 3/62 (4.8%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 1 engine-ended with closing
  beats (Patrick).
- **WARN-HEED: FAIL — 2 engaged-unnamed** (252101 d16 David and
  Ava: heed/details pressed, no warning delivered that sitting;
  both villagers delivered warnings on other days — David d14, Ava
  d23). 74 warn_you sittings, 32 delivered. First engaged-unnamed
  in recent bands (r362: 0); named finding for the build arm.
- **COUNTER LABELS: clean.** 244 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 27 bows equipped** (r362: 27) — reported only.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 34);
  partyDepartures 142 on **8/8 seeds**; partyFights 650; depart
  beats 140 ≤ departures. Seeds-with-plans watch (≥7/8): **8/8 —
  met**. **TRIO GAP: 0 trios, 0 quads — 28th straight run.** Pairs
  only.
- **END BAR: GO.** 5/5 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 352 plants panel-wide (r362: 281).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥6 by the field (min 7,
  252102), and all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: cleared.** No zero-departure village;
  lowest standing 100 (252102, wave 4, 14 departures). Two villages
  at the 199 pin (252104, 252107).
- **Q10 NEW-CODE WATCHES:** stranger-line gate consistent (no
  "I don't know you" in any sitting); CAPVOICETRUTH lines not
  surfaced in these sittings. No opt-in lever lines
  (SEEKCONTACT/FRAGILEFLOOR/SIGNWEIGHT/CAPSPEND/CHARTERCOURT/etc.)
  in convo grep — no wiring surprise. Role menu ×1 (Taro, transfer
  voiced). NV double/triple gesture **0**; teach re-ask loops **0**;
  question-then-closer unanswered **×2**; subject-dismissal verbatim
  **×2**; Columbus **×3 sittings**; table line verbatim **×2**
  (different seeds); self-name template **×2** (Maureen, Finn);
  teach plant mismatch ×1 (Kayden Jewelweed→Purslane); gossip
  Lottery template ×2 in one sitting; "Good talk…" closer **×4**;
  **meta resume quotes ×10/16 openings**.

## Village assessment (plain words)
Eight villages standing at day 40 — 7 to 12 souls, all wave 4,
standing 100–199 with two at the 199 pin and no quiet village
(departures on 8/8 seeds). Nobody collapsed; nobody starved; one
person walked in (d45, tail), two were exiled with warning, twelve
villagers were killed across the panel. Two scholars died — the
night at the haven edge, a stranger at the wild edge. Pantries fat
(mean 49,992, median 51,680, one lean village at 15,515). Death toll
538, the hottest establishment band in the recent sequence, carried
by two seeds. Knowledge spreads everywhere (spotter 128, ladder
7/8, codex 352). Parties are still pairs, 28 runs straight.

## People check — PASS 2 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-12/
journey-establishment-r367-peoplecheck.md. Courtney's warm closer on
explicitly owed grief ends the third-straight full pass. Beyond the
bars: meta resume quotes ×10/16 and rising, finished-farewell +2
(down), Columbus ×3, self-name template ×2, "Good talk" ×4. Model
sittings: Nathan (mourning), Emmett (warning), Anjali (remembered),
Patrick (bond).

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Meta resume quotes ×10/16** — opening quotes now open
most sittings; separate surface from the snippet fix, still rising.
(2) **WARN-HEED engaged-unnamed ×2** (252101 d16) — heed pressed,
no warning delivered. (3) **Warm closer on owed grief** (Courtney)
— owed-grief flag in the opening does not bind the closer.
(4) **Deaths-mean creep** — 56.8 → 67.3, guardrail fail by
0.4/seed; two hot seeds, watch whether it is a regime. (5)
**Stranded close blocked by unrelated event** two dawns (252106).
(6) Trio gap 28th run. Cleared this band: arrivals supply (1,
tail), quiet village (none), finished-farewell (+2, down).

## Reachable / fun / winnable
Reachable: yes — role menu, bond proposal, warning sittings,
teach/gossip/mourning all fire in the d14–40 window; arrivals only
in the tail. Fun: mourning that carries, a warning naming the
monster, a bond asked for plainly are the good half; most sittings
opening by quoting the machinery and "Good talk" as the default
ending are the leak. Winnable: not judged on this leg — standing
100–199 by end (two at the 199 pin), none near national;
establishment threats are the deaths creep and the trio gap, not a
uniform squeeze.

## Metric review
1. **Q4 deaths FAIL is marginal in size, real in direction.** Bar
   unchanged; baseline not rolled per frozen condition. Proposal:
   report hot-seed share (top-2 seeds' share of panel deaths)
   alongside the mean next band so a two-seed spike reads as itself.
2. **Q1 GO at the bar with two event-blocked dawns:** keep bar;
   blocked-dawn count now reported (this band 2 of 2 dawns blocked).
3. **Arrivals expectation met in the tail only:** keep ≥1; note
   d45 arrival does not prove in-window supply.
4. **Q9 warm-closer-on-owed-grief counted on sense, quoted in
   full:** if Steve/coordinator reads the bar as literal-smiling
   only, the count revises to 0 — the quote stands either way.
5. **Want-raise:** 10.5%, bar met narrowly; F5 thin/fat shape
   (5.1% / 24.0%) recurs descriptively.
6. **People bars:** meta resume ×10/16 needs its own surface
   decision, not more watching.
7. **Scholar deaths 2 — WATCH low:** causes spread (night/stranger),
   no single shape to chase.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; deaths
mean genuinely over bar); baseline NOT rolled (roll condition
unmet). Commits ready for coordinator merge — "merged locally,
pending ship" is the coordinator's to complete.

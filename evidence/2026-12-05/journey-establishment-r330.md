# Journey leg ESTABLISHMENT — r330 run note (2026-12-05, Lane A)

## Run
Run id `playtest-loop-20261205T2345Z` (scheduled Sat 2026-12-05
17:45 CST). Leg 1 establishment, days 14–40 window, 42-day horizon.
Rotation read **1** → write 1→2 at closeout. Base master `1d4cf55d9`
(journey-landing r329). Pre-flight: no lock existed; lock created
2026-12-06T00:27:42Z; main tree initially 116 status lines — verified
pure safe-commit index clobber (all 111 files byte-identical to HEAD,
MM diffs cancel), index repaired via ls-tree -r | update-index --add
--index-info, completed status empty; disk 47%; pull up to date; reap
exit 0 (9/16). Worktree `journey-establishment` registered exit 0
(~9 min); heartbeat loop through run. Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r330-prereg.md`, committed
with instruments `f016ee08b` before the pilot ran (index clobber on
that commit repaired same way, verified clean).

## Panel
**FRESH band 110851–110858** (pilot 110851 first). Driver + analyzer
are r324 clones verbatim except run/output names + default seed
(diff 4 lines each). Pilot clean; panel exit 0; analyzer exit 0,
558 lines. Determinism: 110851 replayed after panel — JSON + convo
**byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 8–12) and at end (8–12);
waves 3–4; standing 50–140; deaths 38–86/seed (panel 456);
pantryEnd 10,789–85,441; 0 jam-days, 0 broken-water dawns,
0 stranded runs, **0 arrivals**. Healthiest establishment band in
the recent run: no near-collapse, no quiet village.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, SIXTEENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs. Favor-cancel analyzer fix still unexercised in the wild;
  mechanism carried by proof cancel-press 31/31 re-green.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
  Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: 0 silent — but SUPPLY EXPECTATION FAILS.**
  **0 arrivals panel-wide.** r324's 9-arrival recovery did not hold;
  sequence now 0,0,0,0,9,0. The ≥1 expectation fails this band:
  arrivals supply is intermittent/variance-driven, not recovered.
  Supply finding re-opens for the build arm — nobody new walked in
  across eight healthy villages in 45 days.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the r324-rolled 56-seed baseline: deaths 57.0/seed vs 50.0
  (+14.0%, bar [35.0, 65.0] ✓), popAlive 10.5 vs 9.0 (+16.7%, bar
  [6.3, 11.7] ✓), pantry MEAN 51,719 vs 34,610 (+49.4%, bar
  [17,305, 51,915] ✓ — inside by 196 kcal/seed, near ceiling),
  median 47,383, starvationDeaths **0** ✓. Per the frozen roll
  condition the band pools: baseline now 64 seeds (deaths 3257 /
  popAlive 589 / pantryKcal 2,351,925 / starvation 0; means
  50.9 / 9.2 / 36,749), backup
  `establishment.json.20261205-pre-r330.bak`. Telemetry check flagged
  3 LOUD lines (−84/−83/−79% on sums) — the documented seed-count
  artifact (8 files vs 56-seed baseline sums); adjudicated on means.
- **Q5 SPOTTER: GO.** Cumulative 121 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 7/8 (239 benefit plays in 306 bump calls), end-holding
  82 (8/8 >0), **LADDER 6/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 3 — WATCH, best band since r306.** Gabriela
  d41 the wild (110851), Ananya d27 lockjaw (110854), Jose d27
  lockjaw (110858). Haven-edge share: **3/3** — every scholar still
  died at (4,4) atHaven=true insideHaven=false. Counts: r302 7,
  r306 1, r310 4, r315 7, r320 5, r324 8, r330 3. Count improved;
  the haven edge remains the only scholar mortality site.
- **Q7 SLEEP-RETRY: 71 tried, 71 advanced — 0 non-advances.**
  DAY-DESYNC net drift +8, phase attribution 8/8, 0 unattributed — GO.
- **Q8 EXILE RATE: 3 — WATCH.** All moot, all HEARD, 0 UNHEARD,
  0 PRESENT (Hannah + Yuki + Thabo, all 110856 d17, one case).
  Counts now 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3.
- **Q9 PEOPLE BARS (binding): FAIL 2 of 3.** Double-goodbye **1**
  unambiguous (Hans 110852: "And... scene. Good talk." → "This was
  good." They mean it. — no player line between; bar 0); smiling
  closer on owed grief **0** (bar 0 — PASS; the two smiling "Come
  back anytime" closers, Landon/Howard 110858, carried no owed
  grief); fabricated settled claim **2** (Kyle 110855: opening owes
  "what they confided a proper ending", sitting never touches it,
  ends "Good — what's been happening, settled. Feels better said
  out loud."; Greta 110857: "that personal stuff, settled" after a
  sitting of expedition answers — bar 0). Neither r324 exact shape
  recurred (no pure-farewell want-close after winddown, no smiling
  grief closer — r324 fixes hold on their shapes); Hans is the
  finished-farewell family (r329 design-conflict, Steve-call:
  want-close then mood parting), Kyle/Greta are the settled-claim
  family. Documented, not fixed in-leg — both families already
  named for Steve/build arm; no new mechanism invented here.
- **Q1b WANT-RAISE: GO.** 76/558 (13.6%; bar ≥10%), zero-raise
  seeds 0/8, F5 floor shape absent (thinnest 8.0%, fattest 24.0%).
- **Q1 FAVORLESS ASK: GO.** 1/76 (1.3%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 4 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 24 sittings, 8 delivered, **0 engaged-unnamed**.
- **COUNTER LABELS: clean.** 235 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 15 bows equipped** (r324: 28).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 22); partyDepartures
  101 on 8/8 seeds; partyFights 467; depart beats 99 ≤ departures.
  **TRIO GAP: 0 trios, 0 quads — 20th straight run.** Pairs only.
- **END BAR: GO.** 15/15 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 281 plants panel-wide (r324: 282).
- **VILLAGE BAR: GO.** 8/8 alive at d40; near-collapse read
  (adopted this run): min aliveAt40 **8**, 8/8 seeds ≥5 — no
  near-collapse this band.
- **QUIET-VILLAGE WATCH: cleared.** Standing 50–140 all seeds
  (r324 triggered at 0).
- **Q10 NEW-CODE WATCHES:** no SITVERB, courtvoice, FLEESTAY,
  STAYVOICE, or LAUNCHREPEAT lines anywhere in the corpus (grep
  over per-seed JSON + convo: zero hits each — LAUNCHREPEAT opt-in
  default confirmed silent). NV double/triple gesture **0**;
  question-then-slammed-shut closers **0** (r324: ×3); teach re-ask
  loops **0** (r324: ×3); subject-dismissal stitches **2** (Piper
  "It's nothing, really", Yesenia "Look, forget it"); identical
  Columbus origin template **×2** (Hannah 110851 + Adrian 110852,
  verbatim dream line — r324: 0); parting-after-parting
  (finished-farewell family) **4** beyond Hans (Piper, Yesenia,
  Landon, Howard); meta resume quotes in openings ×3 (Gina, Kelly,
  Landon quote prior narration as spoken history).

## Village assessment (plain words)
Eight villages, all genuinely standing at day 40 — 8 to 12 souls
each, wave 3–4, standing 50–140, pantries fat (mean near the
guardrail ceiling). Nobody starved, nobody's village collapsed,
nobody went quiet. The death toll ran high-mid (456: villager
combat 230, expedition 199, combat 18, ambush/lockjaw/monster 2
each, contest/wild/Grief Counselor 1 each; 447 monsters, 7
villagers, 2 people). Scholars died only three times — but all
three at the haven edge, as always. The one absence: **nobody
arrived**. Eight healthy villages, 45 days, zero newcomers — after
r324's nine. Knowledge spreads (spotter 121, ladder 6/8), parties
are still pairs, 20 runs straight.

## People check — FAIL (sense; all 16 sittings read)
Binding bars: Hans double-goodbye and Kyle/Greta fabricated
settled claims breach (above); smiling-grief-closer bar passes and
neither r324 exact shape recurred. Beyond the bars: parting-after-
parting ×4, Columbus origin verbatim ×2, subject-dismissal ×2,
meta resume quotes ×3, "Good talk…" closer family ×5 sittings.
Model sittings: Wilhelm 110855 (regrets → sleep theology, want
engaged and answered) and Tanya 110857 (bond proposal accepted,
taken-kin want planted with a promise owed). Want-driven sittings
read like people; resume-driven sittings still leak meaning through
template closers that claim settlement nobody earned.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **arrivals supply intermittent** — 0,0,0,0,9,0 across
six bands; healthy villages draw nobody. (2) **Fabricated settled
claims** (Kyle/Greta) — engine declares a thread settled at
sitting end regardless of whether the sitting touched it.
(3) **Finished-farewell family** (Hans + 4) — want-close then mood
parting; r329 Steve-call still open (house style vs one-goodbye).
(4) **Scholar haven-edge mortality** — count down to 3, site
unchanged 3/3. (5) Columbus origin verbatim ×2. (6) Trio gap 20th
run.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, win-plan departures, wave 4 all
fire in the d14–40 window; arrivals and stranded runs did not.
Fun: want-driven sittings (Wilhelm, Tanya) and thriving villages
are the good half; settled-claims nobody earned and double
partings are the leak. Winnable: not judged on this leg — standing
50–140 by end, none near national; establishment threats are
arrivals supply and scholar haven-edge deaths, not food
(starvation 0, pantry mean near ceiling).

## Metric review
1. **Arrivals expectation earned its keep again:** retiring it
   after r324's 9 would have hidden the return to 0. Keep ≥1.
2. **Q4 roll executed as frozen:** all four within → pooled
   56→64 seeds. Pantry mean +49.4% nearly breached the ceiling —
   watch next band; if pantry keeps climbing the ±50% band will
   start failing on abundance, which is a regime question, not a
   regression.
3. **Near-collapse read adopted and clean:** min aliveAt40 8,
   8/8 ≥5. Keep alongside the alive bar.
4. **People bars discriminate shapes:** r324 exact shapes 0/0
   (fixes hold), adjacent families (finished-farewell, settled-
   claim) breach. Bars work; families need Steve/build calls, not
   wider bars.
5. **Q6 haven-edge co-metric:** 3/3. Count alone would read as
   solved; site says otherwise. Keep both.
6. **Q1 analyzer fix still unexercised:** 0 stranded sixteenth
   band; proof tests carry it.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer +
determinism replay are the evidence. Telemetry LOUD lines
adjudicated above (seed-count artifact), baseline rolled per frozen
condition. Merged locally, pending ship (merge record in closeout
below / memory log).

# Journey leg ESTABLISHMENT — r372 run note (2026-12-18, Lane A)

## Run
Run id `playtest-20261218T1945Z-establishment-r372` (scheduled Fri
2026-12-18 13:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`5fb9d2f24`. Pre-flight: lock created (none before), disk 52%,
main-tree status empty (completed), pull up to date, reap skipped
(registry lock held by a sibling — noted, not forced). Registration
was slow under load (restart kill, one mid-checkout timeout with the
partial tree removed, then a ~15-min registry-lock queue); heartbeat
loop running through the run. Prereg frozen before pilot:
`evidence/2026-12-18/journey-establishment-r372-prereg.md`, committed
with instruments `0f467780d` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 272101–272108** (git grep over evidence/**/*.md +
scripts/*.js: no 27210x; hidden-files md grep clean). Pilot 272101
first, exit 0; panel exit 0. Driver + analyzer are r367 clones
verbatim except run/output names + default seed (diff-verified).
Analyzer exit 0, 484 lines. Determinism: 272101 replayed after
panel — JSON + convo **byte-identical**.

All eight villages alive at end (9–11 souls; wave 3 on four seeds,
wave 4 on four; standing 25–199, one at the 199 pin); no collapse,
no jam-days, no broken-water dawns. Deaths 25–82/seed (panel 399);
pantryEnd 19,516–83,805; 0 stranded runs; **0 arrivals**; 0 exiles
(1 fled: Leo, 272102 d12).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-FIFTH BAND: NO-OPPORTUNITY.** 0
  stranded runs, 0 stranded dawns. Mechanism carried by the
  cancel-press proof (31/31 re-green).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared,
  0 exiles. Proof mootclose 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  FAILED.** **0 arrivals** panel-wide. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0,0,1,0 — the r367 tail arrival did not
  become supply; in-window arrivals still unproven.
- **Q4 GUARDRAILS: FAIL — pantry mean over the bar, BASELINE NOT
  ROLLED.** Vs the 88-seed baseline: deaths **49.9/seed vs 51.5
  (−3.1%, bar [36.0, 66.9] ✓ — the r367 creep 67.3 does not
  continue; hot-seed share top-2 = 156/399 = 39.1%)**, popAlive
  **10.3 vs 9.5 (+8.2%, bar [6.6, 12.3] ✓)**, pantry MEAN **62,796
  vs 38,836 (+61.7%, bar [19,418, 58,254] ✗ — over by 4,542/seed)**,
  median 65,741, starvation **0 ✓**. Seven of eight pantries end
  above 52k; only 272101 is lean (19,516). Frozen roll condition
  not met; baseline stays 88 seeds. Telemetry check flagged 3 LOUD
  lines (−91/−90/−88% on sums) — the documented seed-count artifact
  (8 files vs 88-seed sums); adjudicated on means above, where
  pantry genuinely fails on the high side.
- **Q5 SPOTTER: GO.** Cumulative 122 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 8/8 (338 benefit plays in 423 bump calls), end-holding
  85 (7/8 >0), **LADDER 7/8** (bar ≥6/8 ✓).
- **Q6 SCHOLAR DEATHS: 3 — WATCH.** Kavya d19 sickness (272102,
  off-haven), Maricela d29 the wild (272103, atHaven edge), Victor
  d44 the wild (272104, tail). No stranger kills, no unnamed causes.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2,
  r372 3.
- **Q7 SLEEP-RETRY: 100 tried, 96 advanced — 4 non-advances.**
  DAY-DESYNC net drift +9, 15 attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 0 — WATCH.** No exiles; 1 fled (Leo 272102 d12,
  non-death departure, no exile narration naming him — the d13
  fire-talk names Kavya, who then died of sickness d19). Counts now
  11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0, 2, 0.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3.** Double-goodbye **0**
  (finished-farewell family **+5**, up from +2); **warm closer on
  owed grief 0** (two burial openings close with an arm squeeze and
  a quiet nod; Lorenzo's mourning is engaged, not dropped);
  fabricated settled claim **0**. Meta resume quotes **×5/16
  openings — down from ×10/16**, first drop in the sequence.
- **Q1b WANT-RAISE: GO.** 62/578 (10.7%; bar ≥10%), zero-raise
  seeds 0/8. F5 floor shape recurs and widens (thinnest 3.8%,
  fattest 20.3%).
- **Q1 FAVORLESS ASK: GO.** 2/62 (3.2%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 5 engine-ended with closing
  beats.
- **WARN-HEED: GO — 0 engaged-unnamed** (r367 FAIL cleared). 28
  warn_you sittings, 14 delivered (1 via deepen arc). Descriptive:
  Emma 272105 opened 6 warn_you sittings that all ended before
  engagement — a warning that never gets said, six times.
- **COUNTER LABELS: clean.** 203 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 22 bows equipped** (r367: 27) — reported only; two
  villages (272106, 272108) equip none.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO on the bar, quiet-village watch TRIGGERED.** Plans
  seeded 8/8 (planSeeds 17); partyDepartures 63 on **6/8 seeds**
  (r367: 142 on 8/8); partyFights 324; depart beats = departures.
  Seeds-with-plans watch (≥7/8): **8/8 — met**. But **272106 and
  272108 seed a plan and never depart once** (0 departures, 0
  fights, standing 65/75, wave 3) — the quiet-village shape r367
  cleared is back, on the first band under seekflip defaults.
  **TRIO GAP: 0 trios, 0 quads — 29th straight run.** Seekflip
  defaults did not move trio formation in this leg. Pairs only.
- **END BAR: GO.** 11/11 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 250 plants panel-wide (r367: 352).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥6 by the field (min 9,
  272102), and all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: triggered.** Two zero-departure villages
  (above); lowest standing 25 (272102, wave 3, 3 departures, the
  scholar dead of sickness d19 and Leo fled d12). One village at
  the 199 pin (272107). Four of eight villages still wave 3 at end
  (r367: all wave 4, standing 100–199) — establishment progression
  is slower this band, substrate-attributed or band variance, not
  separable from one band.
- **Q10 NEW-CODE WATCHES:** seekflip defaults live in the shipped
  game; no opt-in lever lines (CAPDAMP/COURTWARM/CAPRESERVE/etc.)
  in convo grep — no wiring surprise. NV fluent-English correction
  0 (no NV sitting sampled); table-opener orphan 0 in sample.
  Stranger-line gate consistent (no "I don't know you" in any
  sitting). Role menu ×2 (holders named, no transfer); NV
  double/triple gesture **0**; teach re-ask loops **0**;
  question-then-closer unanswered **×1**; subject-dismissal
  stitches **×3**; Columbus **×2 sittings**; table line **×1**;
  self-name template **×1** (Clarence); gossip template ×4 lines
  in 2 sittings; gossip contradiction ×1 (Victor: Hassan won / you
  won the same contest); "Good talk…" closer **×3**; **meta resume
  quotes ×5/16 openings**.

## Village assessment (plain words)
Eight villages standing at day 40 — 9 to 11 souls, but only half
have reached wave 4 and standing runs 25 to 199, a slower
establishment than r367's all-wave-4 band. Nobody collapsed; nobody
starved; nobody walked in; nobody was exiled, though Leo fled one
village and two villages never sent a hunting party out at all
despite having a plan. Thirteen villagers died across the panel,
three of them scholars (sickness, the wild twice). Pantries are fat
to a fault (mean 62,796, median 65,741, one lean village at
19,516) — food is not the establishment constraint this band;
departures are. Knowledge still spreads (spotter 122, ladder 7/8)
but codex plants fell to 250. Parties are still pairs, 29 runs
straight, seekflip defaults notwithstanding.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-18/
journey-establishment-r372-peoplecheck.md. Two burial openings
close the way grief should close. Beyond the bars: meta resume
quotes ×5/16 (down), finished-farewell +5 (up), a gossip
contradiction, the "People are talking about X" template ×4.
Model sittings: Bridget (shaking hands), Hannah (taken kin),
Lorenzo (mourning), Clarence (a want with a reason).

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Two quiet villages** (272106, 272108) — plan seeded,
zero departures, zero fights in 42 days, on the first establishment
band under seekflip defaults; whatever seekflip fixed elsewhere, it
does not launch these villages. (2) **Arrivals supply 0 again** —
sequence …1,0; in-window arrival still unproven. (3) **Pantry
overshoot** — mean +61.7% over baseline, guardrail fail on the high
side; food abundance with slow standing suggests the constraint
moved, not that villagers are thriving. (4) **Emma's six unsaid
warnings** (272105) — warn_you sittings ending before engagement,
repeatedly, same villager. (5) **Finished-farewell +5** — the
settled/thanks template after an already-said goodbye is again the
dominant closer. (6) Trio gap 29th run. Cleared this band:
deaths creep (49.9, back inside), WARN-HEED engaged-unnamed (0),
meta resume quotes (×5, down), people bars (3/3).

## Reachable / fun / winnable
Reachable: yes — role menu, mourning, taken-kin, warning, teach
and gossip sittings all fire in the d14–40 window; arrivals do not.
Fun: comfort that lands, grief carried properly, a want with a
reason are the good half; template gossip, double closers, and
villages that never leave home are the leak. Winnable: not judged
on this leg — standing 25–199 by end (one at the 199 pin, four
villages still wave 3), none near national; the establishment
threats are quiet villages and absent arrivals, not starvation or
a deaths squeeze.

## Metric review
1. **Q4 pantry FAIL is the mirror of r367's deaths FAIL.** Bar
   unchanged; baseline not rolled per frozen condition. Two
   consecutive bands failing opposite guardrails says the 88-seed
   baseline may no longer describe the shipped substrate
   (seekflip defaults landed between bands) — proposal for the
   coordinator: if the next band also fails a guardrail on the
   same side, re-seed the baseline deliberately with the substrate
   change named, rather than pooling across it.
2. **Hot-seed share (adopted this band):** 39.1% — deaths mean
   inside the bar even with two hot seeds (82, 74); the r367 creep
   reads as band variance, not regime, for now.
3. **Quiet-village watch needs a number:** proposal — departures
   per seed reported as a distribution (this band 0,0,3,4,6,10,19,21)
   alongside the total, so a bimodal band cannot hide behind its
   sum. Adopted descriptively from next band if the coordinator
   agrees; bar unchanged.
4. **Arrivals expectation:** ≥1 kept; 0 again. The expectation has
   failed 3 of the last 4 bands — supply-side look is owed, not
   another band of watching.
5. **Want-raise:** 10.7%, bar met narrowly again; F5 thin/fat
   (3.8% / 20.3%) widens descriptively.
6. **People bars:** meta resume ×5/16 is the first improvement;
   finished-farewell +5 is the surface to watch now.
7. **Scholar deaths 3 — WATCH:** causes spread (sickness/wild),
   no single shape to chase.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; pantry
mean genuinely over bar); baseline NOT rolled (roll condition
unmet). Commits ready for coordinator merge — "merged locally,
pending ship" is the coordinator's to complete.

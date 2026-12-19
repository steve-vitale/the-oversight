# Journey leg ESTABLISHMENT — r385 run note (2026-12-19, Lane A)

## Run
Run id `playtest-20261219T0854Z-establishment-r385` (scheduled Sat
2026-12-19 02:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Base master `5e541b5e8`. Prereg frozen before pilot:
`evidence/2026-12-19/journey-establishment-r385-prereg.md`, committed
with instruments `ea04edfd2` before the pilot ran (index clobber on
that commit repaired via ls-tree -r | update-index --add
--index-info, verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred. This band is in
fact rougher than r380: one village lost, Q1 NO-GO, scholar deaths
9, ladder below bar.

## Panel
**FRESH band 291101–291108** (git-grep checked over evidence/**/*.md
+ scripts/*.js: all free; positive controls 283101/277101/290101
found). Pilot 291101–291103 exit 0; panel exit 0. Driver + analyzer
are r380 clones verbatim except run/output names + default seed
(diff-verified pure); opt-in env vars explicitly unset, no opt-in
lines in output grep. Analyzer exit 0, 510 lines. Determinism:
291101 replayed after panel — JSON + convo **byte-identical**.

Seven villages standing at end (6–11 souls, wave 4, standing
100–199); **291107 lost d33** (game over, pantry 0, 9 souls still
alive — arrivals had just refilled it; village_lost fired on the
empty pantry). Deaths 32–87/seed (panel 393); pantryEnd 0–101,548;
2 stranded runs; **6 arrivals** (5 on the collapsing thin village,
1 tail); 2 exiles, 0 fled; 1 starvation death.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-EIGHTH BAND: NO-GO.** 2 stranded runs:
  291105 closed 0 dawns (bearer-end); **291108 Gunther closed 3
  dawns after first stranding d11 — over the 2-dawn bar**,
  moot-closed d14. Attribution below; no src change (the exclusion
  is a stated design rule, fix is above this band).
- **Q2 MOOT-CLOSE: GO.** 1 moot-close (291108 d14, closing the
  stranded run), 0 reappeared. Proof mootclose 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent); supply counted.**
  **6 arrivals, 0 SILENT** (4 narrated-by-name, 2 descriptive) —
  first arrivals since r376, and they land exactly where r380's
  attribution predicted: 5 on 291107 after its roster fell to 5–6
  (auto-recruit roster<8: Owen/Tashi d29, Larissa/Ruby/Nikos d30,
  in-window), 1 tail arrival 291102 d45 (curious wanderer, roster
  thin at 6). **Curious-visitor supply: 12** "walks in like they
  belong here" visitors panel-wide (1,1,0,3,5,1,0,1) on the healthy
  villages, none invited — acceptance gate confirmed from the other
  side. Sequence now …1,0,0,0,6.
- **Q4 GUARDRAILS: NO-GO on starvation — BASELINE NOT ROLLED.**
  Vs the 104-seed baseline: deaths **49.1 vs 52.1 (−5.7%, bar
  [36.5, 67.7] ✓; hot-seed share top-2 = 146/393 = 37.2%)**,
  popAlive **9.1 vs 9.6 (−5.2%, bar [6.7, 12.4] ✓)**, pantry MEAN
  **43,120 vs 39,973 (+7.9%, bar [19,987, 59,960] ✓)**, median
  35,285, starvation **1 ✗** (291107 d25, pantry 0 — honest
  collapse, not the >10,000-kcal named finding). Three of four
  inside; roll condition (all four) not met, baseline stays at 104.
  Telemetry check flagged 3 LOUD lines (−93/−93/−92% on sums) —
  the documented seed-count artifact (8 files vs 104-seed sums);
  adjudicated on means above. No starvation LOUD (0→1 under
  threshold logic of the tool; the bar failure is recorded here).
- **Q5 SPOTTER: NO-GO on LADDER.** Cumulative 127 (bar ≥20 ✓),
  **8/8 seeds >0**, FASTER-ID 8/8 (267 benefit plays in 358 bump
  calls), end-holding 71 (8/8 >0), **LADDER 5/8 — below the ≥6/8
  bar** (r380: 8/8; knowledge concentrating again, three villages
  with no villager at 5+ spotter XP: 291102, 291105, 291107 — two
  of them scholar-turnover seeds).
- **Q6 SCHOLAR DEATHS: 9 — INVESTIGATE (bar ≥5).** Worst band in
  the series. 291102 ×3 (Kelsey d39 wild, Diana d41 wild, Brayden
  d45 arena — haven-edge), 291107 ×3 (Marco d12 sickness, Marcus
  d16 contest, Mia d28 sickness, all at (5,3) off-haven — the
  collapsing village), 291108 ×2 (Morris d10 stranger, Lucia d31
  stranger), 291105 ×1 (Pasquale d44 stranger). No unnamed causes;
  haven-edge share 1/9 — not the recurring haven-edge shape, this
  is turnover on sick/thin villages plus stranger deaths. Counts:
  r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3, r335 0,
  r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2, r372 3,
  r376 4, r380 1, r385 9.
- **Q7 SLEEP-RETRY: 114 tried, 104 advanced — 10 non-advances.**
  DAY-DESYNC net drift +13, 29 attributed / 0 unattributed — GO on
  attribution; non-advances concentrated on fight-locked seeds
  (291102, 291107 "Not in the middle of a fight").
- **Q8 EXILE RATE: 2 — WATCH.** Gladys + Clarence (291102, d12,
  moot path, both HEARD with advance notice, both voiced; case
  over Hassan). Counts now 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6,
  2, 2, 2, 3, 0, 0, 2, 0, 0, 2, 2.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3.** Double-goodbye **0**
  (finished-farewell family **+3**, up from +2); **warm closer on
  owed grief 0** (Thao/Egil honored, neither cheered); fabricated
  settled claim **0**. Meta resume quotes **×7/14 openings — up
  from ×5/16**, half of all openings. 14 sittings read (291107
  none — game over, no post-collapse sample).
- **Q1b WANT-RAISE: GO.** 58/516 (11.2%; bar ≥10%), zero-raise
  seeds 0/8. F5 shape absent (thinnest 7.2%, fattest 18.5%).
- **Q1 FAVORLESS ASK: GO.** 2/58 (3.4%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/14 CUT; 4 engine-ended with closing
  beats.
- **WARN-HEED: GO — 0 engaged-unnamed.** 8 warn_you sittings, 5
  delivered (down from 36/14 at r380 — fewer warn sittings this
  band).
- **COUNTER LABELS: clean.** 188 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 20 bows equipped** (r380: 25) — reported only; every
  village equips at least one.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO on the bar, quiet villages back.** Plans seeded
  8/8 (planSeeds 26); partyDepartures 56 on **6/8 seeds**,
  distribution **0,0,1,3,4,12,16,20** (r380: 7,8,11,11,15,22,26,27);
  partyFights 238; depart beats 55 ≤ departures. Seeds-with-plans
  watch (≥7/8): **8/8 — met**; seeds-with-departures 6/8 — two
  villages seed plans and never depart (291106, 291108).
  **TRIO GAP: 0 trios, 0 quads — 32nd straight run.** Pairs only.
- **END BAR: GO.** 14/14 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 277 plants panel-wide (r380: 301).
- **VILLAGE BAR: field GO, genuinely 7/8.** Analyzer reads 8/8
  aliveAt40 ≥6 (min 6, 291102), but 291107's aliveAt40=9 is the
  end-state carried past its d33 loss — genuinely standing at d40:
  7/8. The field does not distinguish lost villages; named here.
- **QUIET-VILLAGE WATCH: triggered.** 291106 (standing 165, pantry
  60,300, 10 souls, plan seeded, 0 departures, 0 party fights) and
  291108 (standing 100, 0 departures) — plans without departures,
  the r376 shape back after r380 cleared it. Standing 0–199: two
  at the 199 pin (291103, 291104), 291107 standing 0 (lost — not
  the standing-0-active shape; it was dying, not busy).
- **Q10 NEW-CODE WATCHES:** no opt-in lever lines
  (FEASTTIMING/FEASTVERB/THIRDSUPPLY/MEDADMIN/CABINETPOOL/
  SHAPECOMMIT) in convo or JSON grep — no wiring surprise.
  Secret-plain (fc8123fc9): no confession sitting sampled.
  Bundlesheet/tribute-roster: no surface in this leg's output.
  Succession mourning (94507cc53): grief sittings Thao/Egil read
  honored; no witness/bond variant identified by name in sample.
  Naming-voter ghost: none observed. Role menu ×1 (Amanda);
  NV double/triple gesture **0** (Yanina/Yara); teach re-ask **0**;
  question-then-closer unanswered **×1** (Egil — down from ×3);
  subject-dismissal stitches **×4**; Columbus **×2 sittings**;
  table line **×1**; self-name template **×1** (Willow); gossip
  template ×2; identical sunset line ×3 sittings; "Good talk…"
  closer **×2**; **meta resume quotes ×7/14 openings**.

## Q1 attribution (NO-GO, documented, no src change)
291108: Gunther's forage_help run, bearer Morris dead d10. Stranded
d11–d14. Each dawn the driver's end-sit found the ending ready
("This outing belonged to Morris, who is gone… close the books")
but the menu offered no `dlg:favor_cancel`: d11 menu was
gq:open answers, d12/d13 gq:yn answers. The r286 any-want cancel
injection (conversation.js) deliberately excludes question-owned
menus ("Never offered while a question… those answers still own
their sitting"), and the ans:/gq: early return pages nothing else.
Three straight question sittings = 3 dawns; moot-close ended it
d14. A human player answers the question and the cancel appears on
the rebuilt menu; the driver's end-sit breaks at turn 0 without
answering (frozen policy — changing it breaks comparability, and
offering cancel beside gq answers contradicts the stated
question-owns design). Options above this band: (1) inject cancel
after a gq answer within the same sitting (menu rebuild already
re-runs injection — verify the driver would then press it);
(2) exempt bearer-dead stranded runs from the question exclusion;
(3) accept question-lock as a close delay and re-scope the bar.
Watching is over; mechanism named, same shape as r380's Q3.

## Village assessment (plain words)
Seven villages standing, one lost. The lost one (291107) sickened
early — three scholars dead by d28, pantry empty from d24, a
starvation death d25 — then strangers walked in and refilled it to
nine souls, and it was declared lost anyway at d33 with the bins
still empty: people arrived, food didn't. The healthy villages are
fat (two pantries near 90–100k) but two of them never send a party
out despite seeding plans, knowledge is concentrating again
(ladder 5/8), and scholars died nine times — the worst band yet.
Arrivals finally happened, exactly and only where villages were
thin enough for auto-recruit; twelve curious visitors to healthy
villages still left uninvited. Exiles were heard and voiced.
Nobody starved with food in the bins.

## People check — PASS 3 of 3 (sense; all 14 sittings read)
Detail: hidden_files/evidence/2026-12-19/
journey-establishment-r385-peoplecheck.md. Taken-kin pods, the
stay-near favor, and the cistern haul are the good half. The leak:
half the openings announce their own resume mechanics (×7/14), the
identical sunset line served in three villages, finished-farewell
+3.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Q1 question-lock stranded close** — 3 dawns over bar,
mechanism + options above. (2) **Scholar deaths 9 INVESTIGATE** —
turnover on sick/thin villages + stranger deaths, not haven-edge.
(3) **Meta resume ×7/14** — worsened. (4) **Ladder 5/8** below bar.
(5) **Quiet villages back** (291106/291108 plans, 0 departures).
(6) **291107 lost with 9 souls** — arrivals refilled people, pantry
stayed 0, village_lost fired; and aliveAt40 field masks the loss.
(7) Trio gap 32nd run. Cleared/held: arrivals supply+acceptance
attribution confirmed in the wild; question-then-closer down to ×1;
bowcraft coverage every village.

## Reachable / fun / winnable
Reachable: yes — mourning, taken-kin, favor, gossip, role-menu and
NV sittings fire in-window; arrivals as members now proven
in-window on thin villages, still player-gated on healthy ones.
Fun: people with inner lives remain the good half; resume-mechanics
openings at half of sittings and a village lost with nine souls
aboard are the leak. Winnable: not judged on this leg — standing
0–199 (two at the 199 pin, one lost), none near national; the
establishment threats this band are scholar turnover, quiet
villages, and pairs-only parties, not starvation-with-food.

## Metric review
1. **Q4 not rolled.** Starvation 1 breaks the all-four condition;
   baseline stays 104 seeds (deaths 52.1 / popAlive 9.6 / pantry
   39,973). Bars unchanged next band. A single honest-collapse
   starvation blocking the roll is the instrument working, not
   noise to waive.
2. **Hot-seed share:** 37.2% — deaths mean inside, tail watch
   stands (291105: 87 deaths, standing 100).
3. **Departures distribution:** 0,0,1,3,4,12,16,20 — quiet shape
   back; r380's no-zero band was not a regime change. Keep watch.
4. **Arrivals:** curious-visitor count (12) + 0-silent bar worked
   as designed; arrivals 6 all thin-roster auto-recruit, confirming
   r380 attribution. Keep the re-scoped Q3 until intake decision.
5. **Want-raise:** 11.2% again, bar met; F5 shape absent this band.
6. **People bars:** meta resume ×7/14 worsens — the surface is not
   improving band over band; finished-farewell +3; sunset template
   ×3 is a new repetition watch.
7. **Scholar deaths 9:** ≥5 INVESTIGATE fired. One band after the
   best (1), the worst (9) — variance is the story until a second
   high band; do not tune on one band, do watch.
8. **LADDER 5/8:** below bar after 8/8 — same variance warning;
   two of three failing seeds are scholar-turnover seeds.

## Gate / closeout
No src change; jest not run (no src change). Inherited proofs
re-green: r324 winddown 6/6, cancel-press 31/31, mootclose 36/36,
resume-winddown-quote 17/17. Panel + analyzer + determinism replay
are the evidence. Telemetry LOUD lines adjudicated above
(seed-count artifact on sums; means inside, starvation bar failed);
baseline NOT rolled (stays 104, no backup taken, file untouched).
Commits ready for coordinator merge — "merged locally, pending
ship" is the coordinator's to complete.

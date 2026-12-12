# Journey leg ESTABLISHMENT — r349 run note (2026-12-12, Lane A)

## Run
Run id `playtest-a-20261212T0456Z` (scheduled Fri 2026-12-11 22:45
CST). Leg 1 establishment, days 14–40 window, 42-day horizon.
Rotation read **1** → write 2 at closeout. Base master `641268753`
(landing r348 evidence). Pre-flight: lock created (none before),
disk 54%, main-tree status empty, pull up to date, reap skipped
(registry lock held). Register queued ~13 min behind Lane B
succession on the registry flock (holders live), exit 0; heartbeat
loop through run. Prereg frozen before pilot:
`evidence/2026-12-12/journey-establishment-r349-prereg.md`, committed
with instruments `16b575a52` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 208101–208108** (203101 rejected pre-play — sibling
panel running it live; pilot 208101 first, 21s clean; panel exit 0,
3m07s). Driver + analyzer are r345 clones verbatim except
run/output names + default seed + evidence date (diff: driver 4
hunks, analyzer 5 hunks). Analyzer exit 0, 553 lines. Determinism:
208101 replayed after panel — JSON + convo **byte-identical**
(sha256 OK).

All eight villages alive at end (7–12 souls, wave 3–4, standing
90–199, three villages pinned at 199); no collapse, no broken-water
dawns panel-wide, 1 jam-day. Deaths 36–77/seed (panel 462);
pantryEnd 5,646–99,954; 1 stranded run; **7 arrivals** (analyzer
counted 6 — see Q3).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTIETH BAND: GO — favor-cancel press
  exercised in the wild for the first time in this sequence.** 1
  stranded run (208104 Finn forage_help; bearer Monique died d42,
  stranded d43) closed **same dawn d43 via the bearer-end
  favor-cancel press**, with honest copy ("This outing belonged to
  Monique, who is gone. Their share is lost with them."). Proof and
  wild now agree on all three close paths (honest end, moot-close
  r345, favor-cancel r349).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes panel-wide, 0
  reappeared. Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: GO, supply expectation MET.** **7 arrivals**
  (208101: Opanas/Ella/Arun; 208105: Jorge/Sari/Selinam/Klavdia),
  0 silent — every one narrated (by name or descriptive). Analyzer
  counted 6: Klavdia's roster day (d37) is one past her arrival
  line (d36, "a young mechanic walks in"), so the day-join missed
  her; instrument miss, not a silent arrival. Sequence now
  0,0,0,0,9,0,4,0,3,7.
- **Q4 GUARDRAILS: FAIL — starvation breach, BASELINE NOT ROLLED.**
  Vs the same 72-seed baseline: deaths 57.8/seed vs 51.3 (+12.6%,
  bar [35.9, 66.7] ✓), popAlive 10.3 vs 9.3 (+10.8%, bar [6.5,
  12.1] ✓), pantry MEAN **40,285 vs 38,424 (+4.8%, bar [19,212,
  57,636] ✓)**, median 29,667, starvationDeaths **1 vs bar 0 ✗**.
  The one death is the named shape this time: **Nora 208105 starved
  d27 with ~11,858 kcal in the pantry** (daily series 10,768–19,104
  across d20–30, never empty; village standing, pantryEnd 43,366)
  — starvation-with-food, not r345's collapse starvation. Per the
  frozen roll condition the band does NOT pool; baseline stays 72
  seeds. Telemetry check flagged 3 LOUD lines (−87/−88/−88% on
  sums) — the documented seed-count artifact (8 files vs 72-seed
  baseline sums); adjudicated on means above.
- **Q5 SPOTTER: FAIL on the letter.** Cumulative 106 (bar ≥20 ✓),
  but **7/8 seeds >0** (bar every seed ✗) — 208108 spotter 0 with
  bumpCalls 0 (the scholar never bump-foraged all run; wedgeSits
  78). FASTER-ID 7/8 (228 benefit plays in 309 bump calls),
  end-holding 89 (7/8 >0), **LADDER 6/8** (bar ≥6/8, exactly met).
  Knowledge spread is healthy where the scholar forages; the miss
  is one village where the scholar never did.
- **Q6 SCHOLAR DEATHS: 3 — WATCH.** Kieran 208101 d11 (the wild,
  haven-edge), Monique 208104 d42 (the wild, inside haven), Malik
  208108 d43 (the arena, haven-edge). Haven-edge share **2/3**; two
  of three deaths fall in the post-d40 tail. No disease, no unnamed
  causes. Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0, r340 3, r345 5, r349 3.
- **Q7 SLEEP-RETRY: 89 tried, 89 advanced — 0 non-advances.**
  DAY-DESYNC net drift +13, 13 attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 2 — WATCH.** Both moot, both HEARD, 0 UNHEARD, 0
  PRESENT (Oscar + Mario 208101 d10, same case). Counts now 11, 8,
  3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2.
- **Q9 PEOPLE BARS (binding): FAIL 1 of 3.** Double-goodbye **1**
  (Stan 208105: "I should go before I say something sincere." →
  "Thanks for... you know. Just listening.", no player line
  between; bar 0 — same shape as r345 Willow); smiling closer on
  owed grief **0** (PASS); fabricated settled claim **0** (PASS —
  one candidate, Ruben's "that question, settled", adjudicated not
  fabricated: the sitting touched and answered that question).
  First band in this sequence where the settled-claim bar passes.
- **Q1b WANT-RAISE: FAIL/WATCH, second straight miss.** 58/605
  (9.6%; bar ≥10%), zero-raise seeds 1/8 (any-want 603/605 — other
  wants present, WATCH shape not defect shape). r345 9.0%, r349
  9.6% after r340 18.0%: two misses at ~9–10% reads as a level
  shift to watch, not yet a defect claim.
- **Q1 FAVORLESS ASK: GO.** 5/58 (8.6%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 2 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 43 sittings, 20 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 220 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 32 bows equipped** (r345: 12) — reported only.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 7/8 (planSeeds 26); partyDepartures
  102 on 7/8 seeds; partyFights 456; depart beats 90 ≤ departures.
  Seeds-with-plans watch (≥7/8): **7/8 — met** (208101 store woke,
  seeded nothing). **TRIO GAP: 0 trios, 0 quads — 24th straight
  run.** Pairs only.
- **END BAR: GO.** 7/7 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 1 day (208108).
- **CODEX:** 287 plants panel-wide (r345: 288).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥7 by the field (min 8), and
  all eight genuinely standing at d40 (no dead-village carry this
  band — r345 metric review §8 reporting applied).
- **QUIET-VILLAGE WATCH: cleared.** Standing 90–199, none at 0;
  three villages at the 199 pin.
- **Q10 NEW-CODE WATCHES:** crisis-voice opener present and good
  (Megan 208106 muster/Reunion); no settled-favor resume quotes
  (279ff35c4 holding in corpus); no CAPVOICE, DOORBEAT, DOORFINAL,
  CHARTERVOICE, TRUSTVOICE, summons, or show-end lines. No opt-in
  lever lines (W5SEEK/VETSEEK/VETTRICK/HOLDERSUCC/COMPWIDE/
  DEEDPARTY/TRADEPEER/TRUSTREMIND/LAUNCHREPEAT/SIGNLAUNCH/
  SIGNSCHOLAR/MEETSUPPLY absent from convo grep, as expected; no
  INITSTAMP line, consistent with W5SEEK unset). ACCEPTVOICE pools:
  nothing identifiably broken. NV double/triple gesture **0**;
  question-then-slammed closers **0**; teach re-ask loops **0**;
  subject-dismissal stitches **3 variants**; Columbus origin
  verbatim **2** (Jasper, Tanisha); parting-after-parting
  (finished-farewell family) **3** beyond Stan; **meta resume
  quotes ×6/16 openings**; "Good talk…" closer family ×2 sittings.

## Village assessment (plain words)
Eight villages standing at day 40 — 8 to 12 souls, wave 3–4,
pantries healthy on average (mean 40,285, inside the guardrail
band), standing 90–199 with three villages at the 199 pin. Nobody
collapsed; water never broke. Seven newcomers walked in, all
named or described. Three scholars died (watch level), two of them
after day 40, two at the haven edge. One villager starved with
food in the pantry — Nora on 208105, day 27, ~11,858 kcal on hand;
that village also lost six people to sickness, the sickest village
on the panel. The death toll ran hot (462: villager combat 218,
expedition 194, combat 31, sickness 7, monster 4, wild 2, wound 2,
experiment/starvation/ambush/arena 1 each; 443 monsters, 18
villagers, 1 person). Two villagers were exiled together on day 10
after a moot, warned and heard. Knowledge spreads (spotter 106,
ladder 6/8) except in the one village whose scholar never
foraged. Parties are still pairs, 24 runs straight. Seven of eight
villages formed a win-plan.

## People check — FAIL 1 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-12/
journey-establishment-r349-peoplecheck.md. Binding bars: Stan
double-goodbye breaches; smiling-grief and fabricated-settled bars
pass (settled bar's first pass in this sequence). Beyond the bars:
parting-after-parting ×3, meta resume quotes ×6/16, Columbus
verbatim ×2, subject-dismissal ×3 variants. Model sittings: Nicole
(dead-promise debt), Megan (muster crisis voice), Sidney (0-liter
water haul), Marco (control-group theory), Carolina (burial
grief). Want- and crisis-driven sittings read like people; resume
openings and double partings still leak meaning.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Starvation-with-food** (Nora 208105 d27, pantry
~11,858 kcal, village healthy) — distribution/perception blank,
the named Q4 shape; whether she could perceive/reach the pantry
is the build question. (2) **Scholar never forages** (208108
bumpCalls 0, spotter 0, Q5 letter fail) — one village's scholar
spent the leg talking; whether that's policy, perception, or
opportunity is undetermined. (3) **Want-raise level shift**
(9.0% → 9.6%, two misses after 18.0%) — watch a third band before
calling it a trend. (4) **Finished-farewell family** (Stan + 3) —
r329 Steve-call still open. (5) **Meta resume quotes** ×6/16.
(6) Trio gap 24th run. (7) Analyzer arrival day-join misses
next-day roster stamps (Klavdia) — instrument note, not a game
blank. Arrivals supply, stranded-close (all three paths now wild-
proven), and settled-claims all cleared this band.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, bearer-end cancel close (first
wild firing), arrivals, win-plan departures, wave 4, arena death
all fire in the d14–40 window. Fun: crisis-voice and want-driven
sittings, newcomers walking in, villages at the standing pin are
the good half; a villager starving beside a stocked pantry and
double partings are the leak. Winnable: not judged on this leg —
standing 90–199 by end (three at the 199 pin, closer to the scale
conversation than r345's 25–155), none near national;
establishment threats are food distribution and scholar
mortality variance, not a uniform squeeze.

## Metric review
1. **Q4 starvation breached again, different shape:** r345
   collapse starvation (pantry 0) → r349 distribution starvation
   (pantry ~11,858). Pantry mean stayed inside (+4.8%); the
   regime re-seed proposal stays untriggered. Bar bound as
   written; no roll. Two straight starvation breaches with
   opposite shapes says the 0 bar is discriminating real blanks,
   not noise — keep it.
2. **Q1 complete:** all three stranded-close paths (honest end,
   moot-close, favor-cancel press) now exercised in the wild.
   The bar keeps binding; NO-OPPORTUNITY bands remain possible.
3. **Arrivals sequence extends:** 0,0,0,0,9,0,4,0,3,7 — keep ≥1.
   Analyzer day-join should tolerate roster day = line day +1
   (Klavdia miss) — instrument fix proposed for next clone, not
   applied mid-band.
4. **Q5 every-seed clause discriminated:** cumulative healthy
   (106) while one seed sat at 0 — the clause caught a real
   scholar-behavior blank the cumulative would have hidden. Keep
   both numbers binding.
5. **Want-raise two misses:** 18.0% → 9.0% → 9.6%. Bar unchanged;
   a third miss under 10% should be reported as a level shift for
   the build arm, not variance.
6. **People bars:** settled-claim first pass; double-goodbye
   persists (Stan, same shape as Willow). Bars work; the
   finished-farewell family still needs the Steve call.
7. **Village bar reporting:** field and genuine standing agreed
   this band (8/8 both) — the §8 carry-forward note stays in the
   prereg template.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer +
determinism replay are the evidence. Telemetry LOUD lines
adjudicated above (seed-count artifact); baseline NOT rolled (Q4
starvation breach, frozen condition unmet). Commits ready for
coordinator merge — "merged locally, pending ship" is the
coordinator's to complete.

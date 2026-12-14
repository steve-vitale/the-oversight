# Journey leg ESTABLISHMENT — r353 run note (2026-12-12, Lane A)

## Run
Run id `playtest-a-20261212T0843Z` (scheduled Sat 2026-12-12 02:45
CST). Leg 1 establishment, days 14–40 window, 42-day horizon.
Rotation read **1** → write 2 at closeout. Base master `e412e6299`.
Pre-flight: lock created (none before), disk 51%, main-tree status
empty, pull up to date, reap skipped (registry lock held). First
register attempt timed out at 600s in the flock/checkout queue
(unregistered partial tree + branch at base, no registry entry, no
work lost); retry at 1500s registered exit 0; heartbeat loop through
run. Prereg frozen before pilot:
`evidence/2026-12-12/journey-establishment-r353-prereg.md`, committed
with instruments `ab623247e` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 219101–219108** (217 rejected — live sibling
sim-tradeprice-b "band 217"; 218 rejected — live sim-organicstack-b
"band 218" plus 21810x in 2026-10-27 docs; pilot 219101 first, 31s
clean; panel exit 0, 2m41s for the remaining seven). Driver is an
r349 clone verbatim except run/output names + default seed.
Analyzer is an r349 clone + the frozen arrival-union instrument fix
(r349 metric review §3). Analyzer exit 0, 591 lines. Determinism:
219101 replayed after panel — JSON + convo **byte-identical**
(sha256 OK).

All eight villages alive at end (8–11 souls, wave 3–4, standing
95–199, three villages pinned at 199); no collapse, no broken-water
dawns, 0 jam-days. Deaths 51–82/seed (panel 486);
pantryEnd 23,269–144,464; 1 stranded run; **4 arrivals**, all on
219108.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-FIRST BAND: GO.** 1 stranded run
  (219106 forage_help) closed **same dawn d42 via bearer-end close**
  (0 dawns after first stranding, excused no-sit shape). All three
  close paths remain wild-proven.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes panel-wide, 0
  reappeared. Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: GO, supply expectation MET.** **4 arrivals**
  (219108: Francesca/Thabo/Elif/Lena, d34–38), 0 silent — 3
  narrated-by-name, 1 descriptive, under the new union count.
  Sequence now 0,0,0,0,9,0,4,0,3,7,4.
- **Q4 GUARDRAILS: FAIL — pantry-mean breach, BASELINE NOT ROLLED.**
  Vs the same 72-seed baseline: deaths 60.8/seed vs 51.3 (+18.5%,
  bar [35.9, 66.7] ✓), popAlive 10.0 vs 9.3 (+7.5%, bar [6.5,
  12.1] ✓), pantry MEAN **67,257 vs 38,424 (+75.1%, bar [19,212,
  57,636] ✗)**, median 60,640, starvationDeaths **0 ✓** (r349's
  starvation-with-food did not recur). Per the frozen roll
  condition the band does NOT pool; baseline stays 72 seeds.
  Telemetry check flagged 3 LOUD lines (−87/−88/−81% on sums) —
  the documented seed-count artifact (8 files vs 72-seed baseline
  sums); adjudicated on means above, where the pantry breach is
  real in mean terms, not an artifact. One seed drives part of it
  (219103 pantryEnd 144,464) but the median (60,640) also sits
  above the mean cap — this is a level shift, not one outlier.
  Confound named in prereg: competent staffing defaults
  (ROLETRIM/ROLEFIT/ROLEVACANCY) flipped ON since r349; whether
  better-staffed villages hoard more is a build-arm question, not
  adjudicated here.
- **Q5 SPOTTER: GO.** Cumulative 133 (bar ≥20 ✓), **8/8 seeds >0**
  (r349's zero-forage scholar shape did not recur; bumpCalls
  24–66 every seed), FASTER-ID 8/8 (233 benefit plays in 346 bump
  calls), end-holding 83 (8/8 >0), **LADDER 7/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 5 — INVESTIGATE.** Felicia 219101 d43
  (sickness, haven-edge), Anthony d17 (a stranger), Fernando d14
  (dehydration), Rosa d41 (a stranger), Pearl d31 (contest,
  haven-edge). Haven-edge share **2/5**; two stranger kills and a
  dehydration in the establishment window are the shapes to look
  at — no unnamed causes. Counts: r302 7, r306 1, r310 4, r315 7,
  r320 5, r324 8, r330 3, r335 0, r340 3, r345 5, r349 3, r353 5.
- **Q7 SLEEP-RETRY: 102 tried, 99 advanced — 3 non-advances**
  (below the ≥5 question line). DAY-DESYNC net drift +9, 13
  attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 3 — WATCH.** All moot, all HEARD, 0 UNHEARD, 0
  PRESENT (Emma + Meera + Aki, same case, d25). Counts now 11, 8,
  3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3.** Double-goodbye **0**
  (finished-farewell family +3 beyond the bar: Māia, Kofi, Lauren
  cant-close shape ×2); smiling closer on owed grief **0**;
  fabricated settled claim **0** (second straight pass). First
  full people-bar pass in this sequence.
- **Q1b WANT-RAISE: GO — level shift NOT confirmed.** 92/565
  (16.3%; bar ≥10%), zero-raise seeds 0/8. r340 18.0% → r345 9.0%
  → r349 9.6% → r353 16.3%: the two misses read as variance (or
  staffing-default effect), not a trend. Bar unchanged.
- **Q1 FAVORLESS ASK: GO.** 9/92 (9.8%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 3 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 50 sittings, 18 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 225 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 26 bows equipped** (r349: 32) — reported only.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 30); partyDepartures
  124 on 8/8 seeds; partyFights 493; depart beats 107 ≤ departures.
  Seeds-with-plans watch (≥7/8): **8/8 — met**. **TRIO GAP: 0
  trios, 0 quads — 25th straight run.** Pairs only.
- **END BAR: GO.** 10/10 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 337 plants panel-wide (r349: 287).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥7 by the field (min 9), and
  all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: cleared.** Standing 95–199, none at 0;
  three villages at the 199 pin.
- **Q10 NEW-CODE WATCHES:** crisis-voice openers present and good
  (Rina raid names, Leo/Owen raid kills, Kofi siege); role menu
  offered in a sitting with holders named (Lauren 219104) —
  staffing defaults visible; no repeated mourning shape (pool fix
  holding); no CAPVOICE, DOORBEAT, DOORFINAL, CHARTERVOICE,
  TRUSTVOICE, summons, or show-end lines. No opt-in lever lines
  (FIRSTCONTACT/FRAGILESWEEP/RANGERSTAMP/HOLDERBYPASS/W5SEEK/
  VETSEEK/VETTRICK/HOLDERSUCC/COMPWIDE/DEEDPARTY/TRADEPEER/
  TRUSTREMIND/LAUNCHREPEAT/SIGNLAUNCH/SIGNSCHOLAR/MEETSUPPLY
  absent from convo grep, as expected; no INITSTAMP line,
  consistent with W5SEEK unset). NV double/triple gesture **0**;
  question-then-slammed closers **0**; teach re-ask loops **0**;
  subject-dismissal stitches **5 variants**; Columbus origin
  verbatim **3** (Layla, Caroline, Leo); parting-after-parting
  (finished-farewell family) **3**; **meta resume quotes ×5/16
  openings**; "Good talk…" closer family ×5 sittings.

## Village assessment (plain words)
Eight villages standing at day 40 — 9 to 11 souls, wave 3–4,
standing 95–199 with three villages at the 199 pin. Nobody
collapsed; water never broke; nobody starved. Four newcomers
walked into one village (219108) over days 34–38, all narrated;
the other seven villages took in nobody. Five scholars died —
the investigate line — two killed by strangers, one dehydrated,
one sick at the haven edge, one in a contest. Pantries ran fat:
mean 67,257 kcal, median 60,640, one village at 144,464 — well
past the guardrail ceiling, the band's one binding failure.
The death toll ran hot (486: villager combat 225, expedition 206,
combat 38, monster 8, sickness 3, ambush/stranger 2 each,
dehydration/contest 1 each; 469 monsters, 15 villagers, 2 people).
Three villagers were exiled together on day 25 after a moot,
warned and heard. Knowledge spreads everywhere this band
(spotter 133, ladder 7/8, every scholar foraged). Parties are
still pairs, 25 runs straight. Every village formed a win-plan.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-12/
journey-establishment-r353-peoplecheck.md. Binding bars all pass —
first full pass in this sequence. Beyond the bars:
parting-after-parting ×3 (cant-close shape twice), meta resume
quotes ×5/16, Columbus verbatim ×3, subject-dismissal ×5 variants,
"Good talk…" ×5. Model sittings: Anthony/Hermann (taken kin,
promise planted), Leo/Owen (raid kills), Odhiambo (grief, shoes),
Jasper (buried bundle), Rina (raid at the treeline). Want- and
crisis-driven sittings read like people; resume openings and the
cant-close extra line still leak meaning.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Pantry level shift** (mean 67,257, +75% vs baseline,
median also over cap; Q4 breach) — whether staffing defaults,
forage yields, or consumption changed the regime is the build
question; the regime re-seed proposal from earlier metric reviews
revives if the next band also breaches on pantry (see metric
review). (2) **Scholar mortality shapes** (5 deaths, INVESTIGATE:
2 stranger kills + dehydration in-window) — whether stranger
encounters in establishment are survivable-by-skill is undetermined.
(3) **Finished-farewell family** (+3, cant-close shape ×2) — r329
Steve-call still open. (4) **Meta resume quotes** ×5/16. (5) Trio
gap 25th run. Cleared this band: starvation-with-food (0),
zero-forage scholar (8/8 foraged), want-raise level shift
(16.3% rebound), people bars (3/3), arrivals union instrument
(4/4 counted and narrated).

## Reachable / fun / winnable
Reachable: yes — contests, exiles, bearer-end close, arrivals,
win-plan departures, wave 4, stranger kills, role menus all fire
in the d14–40 window. Fun: crisis-voice and taken-kin sittings,
newcomers walking in, villages at the standing pin are the good
half; scholars dying to strangers and dehydration, and pantries
so fat food pressure vanishes, are the leak. Winnable: not judged
on this leg — standing 95–199 by end (three at the 199 pin), none
near national; establishment threats are scholar mortality
variance and food-pressure loss, not a uniform squeeze.

## Metric review
1. **Q4 pantry breached high:** r345 starvation (collapse) → r349
   starvation-with-food → r353 pantry-mean ceiling. Three straight
   Q4 breaches, three different shapes — the guardrail set is
   discriminating regime changes, not noise. Keep bars; baseline
   not rolled. If the next establishment band also breaches pantry
   mean high, revive the dated regime re-seed proposal explicitly
   (new pooled baseline with the staffing-default substrate named)
   rather than silently re-baselining.
2. **Q1 complete and holding:** bearer-end close again same-dawn.
   Bar keeps binding; NO-OPPORTUNITY bands remain possible.
3. **Arrivals union instrument works:** 4 arrivals counted and
   narrated; sequence 0,0,0,0,9,0,4,0,3,7,4 — keep ≥1.
4. **Q5 every-seed clause:** passed 8/8 this band after catching
   the r349 blank — keep both numbers binding.
5. **Want-raise:** 18.0% → 9.0% → 9.6% → 16.3%. Level-shift
   hypothesis rejected on the third band as pre-registered; bar
   unchanged.
6. **People bars:** first 3/3 pass. Bars work; finished-farewell
   family still needs the Steve call.
7. **Scholar deaths at the investigate line (5):** shapes named
   (stranger ×2, dehydration, sickness, contest). One band at the
   line after 3 is variance until a second band confirms; the
   stranger-kill shape is the one to watch next band.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer +
determinism replay are the evidence. Telemetry LOUD lines
adjudicated above (seed-count artifact on sums; pantry mean
breach real); baseline NOT rolled (Q4 pantry breach, frozen
condition unmet). Commits ready for coordinator merge — "merged
locally, pending ship" is the coordinator's to complete.
